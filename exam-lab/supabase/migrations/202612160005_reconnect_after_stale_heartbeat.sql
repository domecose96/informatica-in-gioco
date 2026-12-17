-- A reconnect after a stale exam heartbeat must wait for teacher approval.
-- The browser may have been closed or disconnected before it could report an
-- exit, so the join RPC repairs that case once, using the last approved time.
begin;

alter function public.examlab_v1_student(text, text, text, text, text, jsonb)
  rename to examlab_v1_student_reconnect_previous;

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
  -- a reconnect after 15 seconds away creates one exit and a server lock.
  if last_seen_ms = 0 or last_seen_ms <= approved_at_ms
    or now_ms - last_seen_ms < 15000 then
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

revoke all on function public.examlab_v1_student(text, text, text, text, text, jsonb) from public;
grant execute on function public.examlab_v1_student(text, text, text, text, text, jsonb) to anon, authenticated;
revoke all on function public.examlab_v1_student_reconnect_previous(text, text, text, text, text, jsonb) from public, anon, authenticated;

commit;
