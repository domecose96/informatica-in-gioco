-- 1) Un calo breve della rete non blocca più la prova: il rientro dopo un
--    contatto perso diventa un'uscita solo oltre 45 secondi (prima 15).
--    Ridefinisce la funzione della migrazione 202612160005 (oggi rinominata
--    examlab_v1_student_late_incident_previous) cambiando solo la soglia.
-- 2) Alla scadenza, chi è sospeso viene consegnato con l'ultimo codice salvato
--    dal server: la consegna per tempo non viene più rifiutata con EXAM_BLOCKED,
--    e l'elenco del docente chiude da solo le prove scadute non consegnate.
begin;

create or replace function public.examlab_v1_student_late_incident_previous(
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
  result jsonb;
  current_record jsonb;
  updated_record jsonb;
  event_list jsonb;
  event_id text;
  now_ms bigint;
  last_seen_ms bigint;
  approved_at_ms bigint;
  last_exit_ms bigint;
  strict_mode boolean;
begin
  body := coalesce(body, '{}'::jsonb);

  -- A teacher approval is authoritative over a stale client-side lock marker.
  -- The prior heartbeat wrapper records clientLocked from the poll body; clear
  -- that marker when the teacher approved after the last recorded exit.
  if action = 'poll' then
    result := public.examlab_v1_student_reconnect_previous(
      session_code, student_name, access_pin, access_token, action, body
    );

    select p.record into current_record
    from public.examlab_participants p
    where p.session_code = session_code
      and p.student_name = student_name
      and p.access_token_hash = public.examlab_hash(access_token)
    for update;

    if current_record is null then
      return result;
    end if;

    approved_at_ms := coalesce((current_record->>'approvedAt')::bigint, 0);
    last_exit_ms := coalesce((current_record#>>'{lastExit,at}')::bigint, 0);
    if approved_at_ms > 0 and (last_exit_ms = 0 or approved_at_ms >= last_exit_ms) then
      updated_record := jsonb_set(current_record, '{clientLocked}', 'false'::jsonb, true);
      update public.examlab_participants p
      set record = updated_record, updated_at = now()
      where p.session_code = session_code
        and p.student_name = student_name
        and p.access_token_hash = public.examlab_hash(access_token)
      returning p.record into updated_record;

      if updated_record is not null then
        result := jsonb_set(result, '{record}', updated_record, true);
      end if;
    end if;
    return result;
  end if;

  if action <> 'join' then
    return public.examlab_v1_student_reconnect_previous(
      session_code, student_name, access_pin, access_token, action, body
    );
  end if;

  result := public.examlab_v1_student_reconnect_previous(
    session_code, student_name, access_pin, access_token, action, body
  );
  strict_mode := coalesce((result#>>'{session,security,strict}')::boolean, true);
  if not strict_mode then
    return result;
  end if;

  select p.record into current_record
  from public.examlab_participants p
  where p.session_code = session_code
    and p.student_name = student_name
    and p.access_token_hash = public.examlab_hash(access_token)
  for update;

  if current_record is null or current_record->>'submitted' is not null
    or coalesce((current_record->>'blocked')::boolean, false) then
    return result;
  end if;

  now_ms := public.examlab_now_ms();
  last_seen_ms := coalesce((current_record->>'lastSeen')::bigint, 0);
  approved_at_ms := coalesce((current_record->>'approvedAt')::bigint, 0);

  -- A teacher approval made after the last contact is authoritative. Otherwise
  -- a reconnect after 45 seconds away creates one exit and a server lock.
  if last_seen_ms = 0 or last_seen_ms <= approved_at_ms
    or now_ms - last_seen_ms < 45000 then
    return result;
  end if;

  event_id := gen_random_uuid()::text;
  select coalesce(jsonb_agg(item.value order by item.ordinality), '[]'::jsonb)
    into event_list
  from jsonb_array_elements(coalesce(current_record->'events', '[]'::jsonb))
    with ordinality as item(value, ordinality)
  where item.ordinality > greatest(
    jsonb_array_length(coalesce(current_record->'events', '[]'::jsonb)) - 99,
    0
  );

  updated_record := jsonb_set(
    coalesce(current_record, '{}'::jsonb),
    '{exits}',
    to_jsonb(coalesce((current_record->>'exits')::integer, 0) + 1),
    true
  );
  updated_record := jsonb_set(updated_record, '{lastSeen}', to_jsonb(now_ms), true);
  updated_record := jsonb_set(
    updated_record,
    '{lastExit}',
    jsonb_build_object('reason', 'Riconnessione dopo interruzione del contatto', 'at', now_ms),
    true
  );
  updated_record := jsonb_set(updated_record, '{lastEvent}', to_jsonb(event_id), true);
  updated_record := jsonb_set(updated_record, '{blocked}', 'true'::jsonb, true);
  updated_record := jsonb_set(updated_record, '{approvedAt}', 'null'::jsonb, true);
  updated_record := jsonb_set(
    updated_record,
    '{events}',
    coalesce(event_list, '[]'::jsonb) || jsonb_build_array(
      jsonb_build_object(
        'id', event_id,
        'type', 'exit',
        'reason', 'Riconnessione dopo interruzione del contatto',
        'at', now_ms
      )
    ),
    true
  );

  update public.examlab_participants p
  set record = updated_record, updated_at = now()
  where p.session_code = session_code
    and p.student_name = student_name
    and p.access_token_hash = public.examlab_hash(access_token)
  returning p.record into updated_record;

  if updated_record is not null then
    result := jsonb_set(result, '{record}', updated_record, true);
  end if;
  return result;
end
$$;

revoke all on function public.examlab_v1_student_late_incident_previous(text, text, text, text, text, jsonb)
  from public, anon, authenticated;

-- Consegna per tempo delle prove scadute e non consegnate di una sessione.
create or replace function public.examlab_finalize_expired(target_session text, target_student text default null)
returns void
language sql security definer
set search_path = public, extensions, pg_temp
as $fn$
  update public.examlab_participants p
  set record = jsonb_set(
        jsonb_set(p.record, '{submitted}', to_jsonb((p.record->>'deadline')::bigint), true),
        '{reason}', to_jsonb('time'::text), true
      ),
      updated_at = now()
  where p.session_code = target_session
    and (target_student is null or p.student_name = target_student)
    and p.record is not null
    and p.record->>'submitted' is null
    and p.record->>'deadline' is not null
    and public.examlab_now_ms() >= (p.record->>'deadline')::bigint;
$fn$;

revoke all on function public.examlab_finalize_expired(text, text) from public, anon, authenticated;

alter function public.examlab_v1_student(text, text, text, text, text, jsonb)
  rename to examlab_v1_student_deadline_previous;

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
begin
  -- Una prova sospesa che arriva alla scadenza viene consegnata con il codice
  -- già salvato dal server, poi si risponde come a un normale aggiornamento.
  if action = 'submit' and coalesce(body->>'reason', '') = 'time' and exists (
    select 1 from public.examlab_participants p
    where p.session_code = session_code
      and p.student_name = student_name
      and p.access_token_hash = public.examlab_hash(access_token)
      and p.record is not null
      and p.record->>'submitted' is null
      and coalesce((p.record->>'blocked')::boolean, false)
      and public.examlab_now_ms() >= (p.record->>'deadline')::bigint
  ) then
    perform public.examlab_finalize_expired(session_code, student_name);
    return public.examlab_v1_student_deadline_previous(
      session_code, student_name, access_pin, access_token, 'poll', '{}'::jsonb
    );
  end if;
  return public.examlab_v1_student_deadline_previous(
    session_code, student_name, access_pin, access_token, action, body
  );
end
$$;

revoke all on function public.examlab_v1_student(text, text, text, text, text, jsonb) from public;
grant execute on function public.examlab_v1_student(text, text, text, text, text, jsonb) to anon, authenticated;
revoke all on function public.examlab_v1_student_deadline_previous(text, text, text, text, text, jsonb)
  from public, anon, authenticated;

alter function public.examlab_v1_teacher(text, text, jsonb)
  rename to examlab_v1_teacher_deadline_previous;

create or replace function public.examlab_v1_teacher(action text, session_code text, body jsonb default '{}'::jsonb)
returns jsonb
language plpgsql security definer
set search_path = public, extensions, pg_temp
as $$
#variable_conflict use_variable
declare
  owned text;
begin
  -- Prima di mostrare l'elenco, chiude per tempo le prove scadute del docente.
  if action = 'list' and auth.uid() is not null then
    for owned in
      select s.code from public.examlab_sessions s
      where s.owner_id = auth.uid()
        and exists (
          select 1 from public.examlab_participants p
          where p.session_code = s.code and p.record is not null
            and p.record->>'submitted' is null
            and public.examlab_now_ms() >= (p.record->>'deadline')::bigint
        )
    loop
      perform public.examlab_finalize_expired(owned);
    end loop;
  end if;
  return public.examlab_v1_teacher_deadline_previous(action, session_code, body);
end
$$;

revoke all on function public.examlab_v1_teacher(text, text, jsonb) from public, anon;
grant execute on function public.examlab_v1_teacher(text, text, jsonb) to authenticated;
revoke all on function public.examlab_v1_teacher_deadline_previous(text, text, jsonb)
  from public, anon, authenticated;

commit;
