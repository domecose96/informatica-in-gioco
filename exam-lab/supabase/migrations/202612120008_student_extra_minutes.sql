-- Individual time accommodations chosen by the teacher at session creation.
begin;

create or replace function public.examlab_validate_extra_minutes()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  extra_minutes jsonb := new.payload->'extraMinutes';
begin
  if extra_minutes is null then return new; end if;
  if jsonb_typeof(extra_minutes) <> 'object' then
    raise exception 'Minuti extra non validi';
  end if;
  if exists (
    select 1
    from jsonb_each(extra_minutes) as entry(student, minutes)
    where not coalesce((new.payload->'roster') ? entry.student, false)
      or jsonb_typeof(entry.minutes) <> 'number'
      or entry.minutes::text !~ '^(0|[1-9][0-9]?|1[01][0-9]|120)$'
  ) then
    raise exception 'Minuti extra non validi: inserisci un numero intero tra 0 e 120 per ogni alunno';
  end if;
  return new;
end
$$;

drop trigger if exists examlab_sessions_validate_extra_minutes on public.examlab_sessions;
create trigger examlab_sessions_validate_extra_minutes
before insert on public.examlab_sessions
for each row execute function public.examlab_validate_extra_minutes();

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
    (session_payload - 'roster' - 'assignments' - 'pins' - 'extraMinutes')
    || jsonb_build_object('studentExtraMinutes',
      coalesce(session_payload #> array['extraMinutes', student], '0'::jsonb)),
    '{exam,variants}',
    selected.variants,
    true
  )
  from selected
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
begin
  body := coalesce(body, '{}'::jsonb);
  if session_code !~ '^[A-Z2-9]{6}$' or student_name !~ '^[a-z0-9][a-z0-9_.-]{0,99}$' then
    raise exception 'Accesso non valido';
  end if;
  if access_token !~ '^[0-9a-f]{64}$' then raise exception 'Token non valido'; end if;
  token_hash := public.examlab_hash(access_token);

  if action = 'enter' then
    -- Coordinate entry with the teacher's session update without serializing students.
    select * into session_row from public.examlab_sessions where code = session_code for share;
  else
    select * into session_row from public.examlab_sessions where code = session_code;
  end if;
  if not found then raise exception 'SESSION_NOT_FOUND'; end if;
  select * into participant from public.examlab_participants
    where public.examlab_participants.session_code = session_code
      and public.examlab_participants.student_name = student_name for update;
  if not found then raise exception 'STUDENT_NOT_FOUND'; end if;
  now_ms := public.examlab_now_ms();

  if participant.revoked_token_hash = token_hash then raise exception 'ACCESS_REVOKED'; end if;

  if action = 'join' then
    if session_row.payload->>'closedAt' is not null then raise exception 'SESSION_CLOSED'; end if;
    if participant.pin_hash is not null and (
      access_pin is null or participant.pin_hash <> public.examlab_hash(upper(access_pin))
    ) then raise exception 'PIN_REQUIRED'; end if;
    if participant.access_token_hash is not null and participant.access_token_hash <> token_hash then
      raise exception 'ACCESS_OCCUPIED';
    end if;
    approved := coalesce((participant.lobby->>'approved')::boolean,
      not coalesce((session_row.payload->>'requireApproval')::boolean, false));
    update public.examlab_participants set
      access_token_hash = token_hash,
      lobby = jsonb_build_object('lastSeen', now_ms, 'left', false, 'approved', approved),
      updated_at = now()
      where public.examlab_participants.session_code = session_code
        and public.examlab_participants.student_name = student_name;
  else
    if participant.access_token_hash is distinct from token_hash then raise exception 'ACCESS_OCCUPIED'; end if;
    approved := coalesce((participant.lobby->>'approved')::boolean,
      not coalesce((session_row.payload->>'requireApproval')::boolean, false));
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
      duration_ms := ((session_row.payload#>>'{exam,duration}')::bigint
        + coalesce((session_row.payload #>> array['extraMinutes', student_name])::bigint, 0)) * 60000;
      start_ms := case when session_row.payload->>'mode' = 'sync'
        then (session_row.payload->>'openedAt')::bigint else now_ms end;
      deadline_ms := start_ms + duration_ms;
      if participant.record->>'submitted' is not null then
        raise exception 'SUBMISSION_FINAL';
      end if;
      if now_ms >= coalesce((participant.record->>'deadline')::bigint, deadline_ms) then
        raise exception 'EXAM_EXPIRED';
      end if;
      if participant.record is null then
        participant.record := jsonb_build_object(
          'code', '', 'startedAt', start_ms, 'deadline', deadline_ms,
          'lastSeen', now_ms, 'exits', 0, 'blocked', false,
          'approvedAt', null, 'lastEvent', null, 'revision', 0, 'submitted', null
        );
      end if;
      update public.examlab_participants set record = participant.record,
        lobby = jsonb_set(jsonb_set(coalesce(lobby, '{}'::jsonb), '{lastSeen}', to_jsonb(now_ms), true), '{left}', 'false'::jsonb, true),
        updated_at = now()
        where public.examlab_participants.session_code = session_code
          and public.examlab_participants.student_name = student_name;
    elsif action = 'poll' and (participant.record is null or not approved) then
      -- Refresh lobby presence before entry or while awaiting reapproval.
      update public.examlab_participants
        set lobby = jsonb_set(coalesce(lobby, '{}'::jsonb), '{lastSeen}', to_jsonb(now_ms), true),
            updated_at = now()
        where public.examlab_participants.session_code = session_code
          and public.examlab_participants.student_name = student_name;
    elsif action in ('poll', 'save', 'incident', 'submit') then
      if not approved then raise exception 'ACCESS_PENDING'; end if;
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
    'session', case
      when participant.record is not null and approved
        then public.examlab_student_session(session_row.payload, student_name)
      else jsonb_set(public.examlab_student_session(session_row.payload, student_name), '{exam,variants}', '[]'::jsonb)
    end,
    'lobby', participant.lobby,
    'record', case when approved then participant.record end
  ));
end
$$;

commit;
