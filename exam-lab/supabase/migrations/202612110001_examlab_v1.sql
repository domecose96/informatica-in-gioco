-- Exam Lab v1: archivio docente, sessioni autoritative e consegne studenti.
-- Applicare con Supabase CLI (`supabase db push`) o dal SQL editor.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.examlab_teacher_state (
  owner_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('classes', 'exams', 'security')),
  payload jsonb not null default '[]'::jsonb,
  revision bigint not null default 1 check (revision > 0),
  updated_at timestamptz not null default now(),
  primary key (owner_id, kind)
);

create table if not exists public.examlab_sessions (
  code text primary key check (code ~ '^[A-Z2-9]{6}$'),
  owner_id uuid not null references auth.users(id) on delete cascade,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.examlab_participants (
  session_code text not null references public.examlab_sessions(code) on delete cascade,
  student_name text not null check (student_name ~ '^[a-z0-9][a-z0-9_.-]{0,99}$'),
  pin_hash text,
  access_token_hash text,
  revoked_token_hash text,
  lobby jsonb,
  record jsonb,
  updated_at timestamptz not null default now(),
  primary key (session_code, student_name)
);

create index if not exists examlab_sessions_owner_created_idx
  on public.examlab_sessions(owner_id, created_at desc);
create index if not exists examlab_participants_session_idx
  on public.examlab_participants(session_code);

alter table public.examlab_teacher_state enable row level security;
alter table public.examlab_sessions enable row level security;
alter table public.examlab_participants enable row level security;

drop policy if exists examlab_teacher_state_select_own on public.examlab_teacher_state;
create policy examlab_teacher_state_select_own on public.examlab_teacher_state
  for select to authenticated using (owner_id = auth.uid());
drop policy if exists examlab_teacher_state_insert_own on public.examlab_teacher_state;
create policy examlab_teacher_state_insert_own on public.examlab_teacher_state
  for insert to authenticated with check (owner_id = auth.uid());
drop policy if exists examlab_teacher_state_update_own on public.examlab_teacher_state;
create policy examlab_teacher_state_update_own on public.examlab_teacher_state
  for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
drop policy if exists examlab_teacher_state_delete_own on public.examlab_teacher_state;
create policy examlab_teacher_state_delete_own on public.examlab_teacher_state
  for delete to authenticated using (owner_id = auth.uid());

-- Sessioni e partecipanti sono accessibili soltanto attraverso le RPC.
revoke all on public.examlab_sessions from anon, authenticated;
revoke all on public.examlab_participants from anon, authenticated;
grant select, insert, update, delete on public.examlab_teacher_state to authenticated;

create or replace function public.examlab_now_ms()
returns bigint
language sql stable
set search_path = public, pg_temp
as $$
  select floor(extract(epoch from clock_timestamp()) * 1000)::bigint
$$;

create or replace function public.examlab_hash(value text)
returns text
language sql immutable strict
set search_path = public, extensions, pg_temp
as $$
  select encode(digest(value, 'sha256'), 'hex')
$$;

create or replace function public.examlab_teacher_snapshot(owner uuid)
returns jsonb
language sql stable security definer
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'now', public.examlab_now_ms(),
    'partial', false,
    'sessions', coalesce(jsonb_agg(
      jsonb_build_object(
        'session', s.payload,
        'participants', coalesce((
          select jsonb_agg(
            jsonb_strip_nulls(jsonb_build_object(
              'name', p.student_name,
              'lobby', p.lobby,
              'record', p.record
            )) order by p.student_name
          )
          from public.examlab_participants p
          where p.session_code = s.code
        ), '[]'::jsonb)
      ) order by s.created_at
    ), '[]'::jsonb)
  )
  from public.examlab_sessions s
  where s.owner_id = owner
$$;

create or replace function public.examlab_student_session(session_payload jsonb, student text)
returns jsonb
language sql immutable
set search_path = public, pg_temp
as $$
  with selected as (
    select coalesce(jsonb_agg(v), '[]'::jsonb) as variants
    from jsonb_array_elements(coalesce(session_payload #> '{exam,variants}', '[]'::jsonb)) v
    where v->>'id' = session_payload #>> array['assignments', student]
  )
  select jsonb_set(
    session_payload - 'roster' - 'assignments' - 'pins',
    '{exam,variants}',
    selected.variants,
    true
  )
  from selected
$$;

create or replace function public.examlab_v1_teacher(
  action text,
  session_code text default null,
  body jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql security definer
set search_path = public, extensions, pg_temp
as $$
#variable_conflict use_variable
declare
  teacher uuid := auth.uid();
  now_ms bigint := public.examlab_now_ms();
  session_row public.examlab_sessions%rowtype;
  session_payload jsonb;
  pins jsonb;
  roster_count integer;
  student text;
  minutes integer;
begin
  if teacher is null then raise exception 'AUTH_REQUIRED'; end if;
  body := coalesce(body, '{}'::jsonb);

  if action = 'list' then
    return public.examlab_teacher_snapshot(teacher);
  end if;

  if action = 'create' then
    if session_code is null or session_code !~ '^[A-Z2-9]{6}$' then
      raise exception 'Codice sessione non valido';
    end if;
    if jsonb_typeof(body->'roster') <> 'array' or jsonb_typeof(body#>'{exam,variants}') <> 'array' then
      raise exception 'Sessione incompleta';
    end if;
    select count(*), count(distinct value) into roster_count, minutes
      from jsonb_array_elements_text(body->'roster');
    if roster_count < 1 or roster_count > 100 or roster_count <> minutes then
      raise exception 'La classe deve contenere da 1 a 100 nomi univoci';
    end if;
    if coalesce((body#>>'{exam,duration}')::integer, 0) not between 1 and 300 then
      raise exception 'Durata non valida';
    end if;
    pins := coalesce(body->'pins', '{}'::jsonb);
    session_payload := body - 'pins';
    session_payload := jsonb_set(session_payload, '{code}', to_jsonb(session_code), true);
    session_payload := jsonb_set(session_payload, '{started}', to_jsonb(now_ms), true);
    session_payload := jsonb_set(session_payload, '{closedAt}', 'null'::jsonb, true);
    session_payload := jsonb_set(
      session_payload,
      '{openedAt}',
      case when body->>'mode' = 'sync' then 'null'::jsonb else to_jsonb(now_ms) end,
      true
    );
    insert into public.examlab_sessions(code, owner_id, payload)
      values (session_code, teacher, session_payload);
    insert into public.examlab_participants(session_code, student_name, pin_hash)
      select session_code, value,
        case when pins ? value then public.examlab_hash(pins->>value) end
      from jsonb_array_elements_text(body->'roster');
    return public.examlab_teacher_snapshot(teacher);
  end if;

  select * into session_row from public.examlab_sessions
    where code = session_code and owner_id = teacher for update;
  if not found then raise exception 'SESSION_NOT_FOUND'; end if;

  if action = 'sources' then
    return jsonb_build_object(
      'now', now_ms,
      'session', session_row.payload,
      'participants', coalesce((
        select jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
          'name', p.student_name, 'lobby', p.lobby, 'record', p.record
        )) order by p.student_name)
        from public.examlab_participants p where p.session_code = session_code
      ), '[]'::jsonb)
    );
  elsif action = 'start' then
    if session_row.payload->>'closedAt' is not null then raise exception 'SESSION_CLOSED'; end if;
    if session_row.payload->>'mode' <> 'sync' then raise exception 'Sessione non simultanea'; end if;
    if session_row.payload->>'openedAt' is null then
      session_payload := jsonb_set(session_row.payload, '{openedAt}', to_jsonb(now_ms), true);
      update public.examlab_sessions set payload = session_payload, updated_at = now() where code = session_code;
    end if;
  elsif action = 'close' then
    session_payload := jsonb_set(session_row.payload, '{closedAt}', to_jsonb(now_ms), true);
    update public.examlab_sessions set payload = session_payload, updated_at = now() where code = session_code;
    update public.examlab_participants
      set record = jsonb_set(
        jsonb_set(record, '{submitted}', to_jsonb(least(now_ms, coalesce((record->>'deadline')::bigint, now_ms))), true),
        '{reason}', to_jsonb('teacher'::text), true
      ), updated_at = now()
      where public.examlab_participants.session_code = session_code
        and record is not null and record->>'submitted' is null;
  elsif action in ('approve', 'revoke_access', 'unlock', 'extend', 'finish_student') then
    student := body->>'name';
    if student is null then raise exception 'Studente mancante'; end if;
    perform 1 from public.examlab_participants
      where public.examlab_participants.session_code = session_code and student_name = student for update;
    if not found then raise exception 'STUDENT_NOT_FOUND'; end if;
    if action = 'approve' then
      update public.examlab_participants set
        lobby = jsonb_set(coalesce(lobby, '{}'::jsonb), '{approved}', 'true'::jsonb, true), updated_at = now()
        where public.examlab_participants.session_code = session_code and student_name = student;
    elsif action = 'revoke_access' then
      update public.examlab_participants set
        revoked_token_hash = access_token_hash, access_token_hash = null,
        lobby = jsonb_set(coalesce(lobby, '{}'::jsonb), '{left}', 'true'::jsonb, true), updated_at = now()
        where public.examlab_participants.session_code = session_code and student_name = student;
    elsif action = 'unlock' then
      update public.examlab_participants set
        record = jsonb_set(jsonb_set(record, '{blocked}', 'false'::jsonb, true), '{approvedAt}', to_jsonb(now_ms), true),
        updated_at = now()
        where public.examlab_participants.session_code = session_code and student_name = student
          and record is not null and record->>'submitted' is null;
    elsif action = 'extend' then
      minutes := coalesce((body->>'minutes')::integer, 0);
      if minutes not between 1 and 120 then raise exception 'Minuti non validi'; end if;
      update public.examlab_participants set
        record = jsonb_set(record, '{deadline}', to_jsonb((record->>'deadline')::bigint + minutes::bigint * 60000), true),
        updated_at = now()
        where public.examlab_participants.session_code = session_code and student_name = student
          and record is not null and record->>'submitted' is null;
    elsif action = 'finish_student' then
      update public.examlab_participants set
        record = jsonb_set(jsonb_set(record, '{submitted}', to_jsonb(now_ms), true), '{reason}', to_jsonb('teacher'::text), true),
        updated_at = now()
        where public.examlab_participants.session_code = session_code and student_name = student
          and record is not null and record->>'submitted' is null;
    end if;
  elsif action = 'approve_all' then
    update public.examlab_participants set
      lobby = jsonb_set(coalesce(lobby, '{}'::jsonb), '{approved}', 'true'::jsonb, true), updated_at = now()
      where public.examlab_participants.session_code = session_code and lobby is not null;
  elsif action = 'delete' then
    if body->>'confirmCode' is distinct from session_code then raise exception 'Conferma non valida'; end if;
    delete from public.examlab_sessions where code = session_code and owner_id = teacher;
  else
    raise exception 'Azione docente non supportata: %', action;
  end if;

  return public.examlab_teacher_snapshot(teacher);
end
$$;

create or replace function public.examlab_v1_student(
  session_code text,
  student_name text,
  access_pin text,
  access_token text,
  action text,
  body jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql security definer
set search_path = public, extensions, pg_temp
as $$
#variable_conflict use_variable
declare
  now_ms bigint := public.examlab_now_ms();
  session_row public.examlab_sessions%rowtype;
  participant public.examlab_participants%rowtype;
  token_hash text;
  duration_ms bigint;
  start_ms bigint;
  deadline_ms bigint;
  revision_in bigint;
  revision_now bigint;
  strict_mode boolean;
  approved boolean;
  starter text := E'#include <stdio.h>\n\nint main() {\n    printf("Ciao mondo!");\n    return 0;\n}\n';
begin
  body := coalesce(body, '{}'::jsonb);
  if session_code !~ '^[A-Z2-9]{6}$' or student_name !~ '^[a-z0-9][a-z0-9_.-]{0,99}$' then
    raise exception 'Accesso non valido';
  end if;
  if access_token !~ '^[0-9a-f]{64}$' then raise exception 'Token non valido'; end if;
  token_hash := public.examlab_hash(access_token);

  select * into session_row from public.examlab_sessions where code = session_code;
  if not found then raise exception 'SESSION_NOT_FOUND'; end if;
  select * into participant from public.examlab_participants
    where public.examlab_participants.session_code = session_code
      and public.examlab_participants.student_name = student_name for update;
  if not found then raise exception 'STUDENT_NOT_FOUND'; end if;

  if participant.revoked_token_hash = token_hash then raise exception 'ACCESS_REVOKED'; end if;

  if action = 'join' then
    if session_row.payload->>'closedAt' is not null then raise exception 'SESSION_CLOSED'; end if;
    if participant.pin_hash is not null and (
      access_pin is null or participant.pin_hash <> public.examlab_hash(upper(access_pin))
    ) then raise exception 'PIN_REQUIRED'; end if;
    if participant.access_token_hash is not null and participant.access_token_hash <> token_hash then
      raise exception 'ACCESS_OCCUPIED';
    end if;
    approved := not coalesce((session_row.payload->>'requireApproval')::boolean, false)
      or coalesce((participant.lobby->>'approved')::boolean, false);
    update public.examlab_participants set
      access_token_hash = token_hash,
      lobby = jsonb_build_object('lastSeen', now_ms, 'left', false, 'approved', approved),
      updated_at = now()
      where public.examlab_participants.session_code = session_code
        and public.examlab_participants.student_name = student_name;
  else
    if participant.access_token_hash is distinct from token_hash then raise exception 'ACCESS_OCCUPIED'; end if;
    approved := not coalesce((session_row.payload->>'requireApproval')::boolean, false)
      or coalesce((participant.lobby->>'approved')::boolean, false);
    if action = 'leave' or action = 'exit' then
      update public.examlab_participants set
        lobby = jsonb_set(jsonb_set(coalesce(lobby, '{}'::jsonb), '{lastSeen}', to_jsonb(now_ms), true), '{left}', 'true'::jsonb, true),
        updated_at = now()
        where public.examlab_participants.session_code = session_code
          and public.examlab_participants.student_name = student_name;
    elsif action = 'enter' then
      if not approved then raise exception 'ACCESS_PENDING'; end if;
      if session_row.payload->>'closedAt' is not null then raise exception 'SESSION_CLOSED'; end if;
      if session_row.payload->>'mode' = 'sync' and session_row.payload->>'openedAt' is null then
        raise exception 'SESSION_WAITING';
      end if;
      duration_ms := (session_row.payload#>>'{exam,duration}')::bigint * 60000;
      start_ms := case when session_row.payload->>'mode' = 'sync'
        then (session_row.payload->>'openedAt')::bigint else now_ms end;
      deadline_ms := start_ms + duration_ms;
      if participant.record is null then
        participant.record := jsonb_build_object(
          'code', starter, 'startedAt', start_ms, 'deadline', deadline_ms,
          'lastSeen', now_ms, 'exits', 0, 'blocked', false,
          'approvedAt', null, 'lastEvent', null, 'revision', 0, 'submitted', null
        );
      end if;
      update public.examlab_participants set record = participant.record,
        lobby = jsonb_set(jsonb_set(coalesce(lobby, '{}'::jsonb), '{lastSeen}', to_jsonb(now_ms), true), '{left}', 'false'::jsonb, true),
        updated_at = now()
        where public.examlab_participants.session_code = session_code
          and public.examlab_participants.student_name = student_name;
    elsif action in ('poll', 'save', 'incident', 'submit') then
      if participant.record is null then raise exception 'EXAM_NOT_STARTED'; end if;
      deadline_ms := (participant.record->>'deadline')::bigint;
      if participant.record->>'submitted' is null and now_ms >= deadline_ms
        and not (action = 'submit' and body->>'reason' = 'time') then
        participant.record := jsonb_set(
          jsonb_set(participant.record, '{submitted}', to_jsonb(deadline_ms), true),
          '{reason}', to_jsonb('time'::text), true
        );
      end if;
      revision_now := coalesce((participant.record->>'revision')::bigint, 0);
      revision_in := coalesce((body->>'revision')::bigint, revision_now);
      if action in ('save', 'incident', 'submit') and revision_in <> revision_now then
        raise exception 'Versione sorgente non aggiornata';
      end if;
      if action = 'save' then
        if participant.record->>'submitted' is not null then raise exception 'SUBMISSION_FINAL'; end if;
        if coalesce((participant.record->>'blocked')::boolean, false) then raise exception 'EXAM_BLOCKED'; end if;
        if length(coalesce(body->>'code', '')) > 1048576 then raise exception 'Sorgente troppo grande'; end if;
        participant.record := jsonb_set(participant.record, '{code}', to_jsonb(coalesce(body->>'code', '')), true);
        participant.record := jsonb_set(participant.record, '{revision}', to_jsonb(revision_now + 1), true);
      elsif action = 'incident' then
        strict_mode := coalesce((session_row.payload#>>'{security,strict}')::boolean, true);
        participant.record := jsonb_set(participant.record, '{code}', to_jsonb(coalesce(body->>'code', participant.record->>'code')), true);
        participant.record := jsonb_set(participant.record, '{exits}', to_jsonb(coalesce((participant.record->>'exits')::integer, 0) + 1), true);
        participant.record := jsonb_set(participant.record, '{lastExit}', jsonb_build_object('reason', coalesce(body->>'reason', 'Perdita del focus'), 'at', now_ms), true);
        participant.record := jsonb_set(participant.record, '{lastEvent}', to_jsonb(body->>'eventId'), true);
        participant.record := jsonb_set(participant.record, '{blocked}', to_jsonb(strict_mode), true);
        participant.record := jsonb_set(participant.record, '{approvedAt}', 'null'::jsonb, true);
        participant.record := jsonb_set(participant.record, '{revision}', to_jsonb(revision_now + 1), true);
      elsif action = 'submit' and participant.record->>'submitted' is null then
        if coalesce((participant.record->>'blocked')::boolean, false) then raise exception 'EXAM_BLOCKED'; end if;
        if length(coalesce(body->>'code', '')) > 1048576 then raise exception 'Sorgente troppo grande'; end if;
        participant.record := jsonb_set(participant.record, '{code}', to_jsonb(coalesce(body->>'code', participant.record->>'code')), true);
        participant.record := jsonb_set(participant.record, '{submitted}', to_jsonb(least(now_ms, deadline_ms)), true);
        participant.record := jsonb_set(participant.record, '{reason}', to_jsonb(case when body->>'reason' = 'time' then 'time' else 'manual' end), true);
        participant.record := jsonb_set(participant.record, '{revision}', to_jsonb(revision_now + 1), true);
      end if;
      participant.record := jsonb_set(participant.record, '{lastSeen}', to_jsonb(now_ms), true);
      update public.examlab_participants set record = participant.record,
        lobby = jsonb_set(coalesce(lobby, '{}'::jsonb), '{lastSeen}', to_jsonb(now_ms), true), updated_at = now()
        where public.examlab_participants.session_code = session_code
          and public.examlab_participants.student_name = student_name;
    else
      raise exception 'Azione studente non supportata: %', action;
    end if;
  end if;

  select * into participant from public.examlab_participants
    where public.examlab_participants.session_code = session_code
      and public.examlab_participants.student_name = student_name;
  return jsonb_strip_nulls(jsonb_build_object(
    'now', public.examlab_now_ms(),
    'session', public.examlab_student_session(session_row.payload, student_name),
    'lobby', participant.lobby,
    'record', participant.record
  ));
end
$$;

revoke all on function public.examlab_v1_teacher(text, text, jsonb) from public, anon;
grant execute on function public.examlab_v1_teacher(text, text, jsonb) to authenticated;
revoke all on function public.examlab_v1_student(text, text, text, text, text, jsonb) from public;
grant execute on function public.examlab_v1_student(text, text, text, text, text, jsonb) to anon, authenticated;
revoke all on function public.examlab_now_ms() from public, anon, authenticated;
revoke all on function public.examlab_teacher_snapshot(uuid) from public, anon, authenticated;
revoke all on function public.examlab_student_session(jsonb, text) from public, anon, authenticated;
revoke all on function public.examlab_hash(text) from public, anon, authenticated;

