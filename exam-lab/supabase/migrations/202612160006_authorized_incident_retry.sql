-- A delayed or retried exit must not undo a teacher approval, and must not
-- increment the exit counter more than once for the same client event.
begin;

alter function public.examlab_v1_student(text, text, text, text, text, jsonb)
  rename to examlab_v1_student_late_incident_previous;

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
  original_last_exit jsonb;
  event_id text;
  event_at_ms bigint;
  approved_at_ms bigint;
  original_last_exit_ms bigint;
  preserve_approval boolean := false;
begin
  body := coalesce(body, '{}'::jsonb);

  if action <> 'incident' then
    return public.examlab_v1_student_late_incident_previous(
      session_code, student_name, access_pin, access_token, action, body
    );
  end if;

  event_id := body->>'eventId';
  if event_id is null or event_id !~ '^[A-Za-z0-9_-]{8,80}$' then
    return public.examlab_v1_student_late_incident_previous(
      session_code, student_name, access_pin, access_token, action, body
    );
  end if;

  select p.record into current_record
  from public.examlab_participants p
  where p.session_code = session_code
    and p.student_name = student_name
    and p.access_token_hash = public.examlab_hash(access_token)
  for update;

  -- Lost responses can cause the browser to retry the same incident. Validate
  -- the token through the normal RPC, but do not count an event twice.
  if current_record is not null and (
    current_record->>'lastEvent' = event_id
    or exists (
      select 1
      from jsonb_array_elements(coalesce(current_record->'events', '[]'::jsonb)) ev
      where ev->>'id' = event_id
    )
  ) then
    return public.examlab_v1_student_late_incident_previous(
      session_code, student_name, access_pin, access_token, 'poll', '{}'::jsonb
    );
  end if;

  event_at_ms := coalesce(nullif(body->>'at', '')::bigint, public.examlab_now_ms());
  approved_at_ms := coalesce((current_record->>'approvedAt')::bigint, 0);
  original_last_exit := current_record->'lastExit';
  original_last_exit_ms := coalesce((original_last_exit->>'at')::bigint, 0);
  preserve_approval := current_record is not null
    and not coalesce((current_record->>'blocked')::boolean, false)
    and approved_at_ms > 0
    and approved_at_ms >= greatest(event_at_ms, original_last_exit_ms);

  result := public.examlab_v1_student_late_incident_previous(
    session_code, student_name, access_pin, access_token, action, body
  );

  if not preserve_approval then
    return result;
  end if;

  select p.record into updated_record
  from public.examlab_participants p
  where p.session_code = session_code
    and p.student_name = student_name
    and p.access_token_hash = public.examlab_hash(access_token)
  for update;

  if updated_record is null then
    return result;
  end if;

  updated_record := jsonb_set(updated_record, '{blocked}', 'false'::jsonb, true);
  updated_record := jsonb_set(updated_record, '{approvedAt}', to_jsonb(approved_at_ms), true);
  updated_record := jsonb_set(updated_record, '{clientLocked}', 'false'::jsonb, true);
  if original_last_exit_ms >= event_at_ms then
    updated_record := jsonb_set(updated_record, '{lastExit}', original_last_exit, true);
  else
    updated_record := jsonb_set(
      updated_record,
      '{lastExit}',
      jsonb_build_object(
        'reason', coalesce(body->>'reason', 'Perdita del focus'),
        'at', event_at_ms
      ),
      true
    );
  end if;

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
revoke all on function public.examlab_v1_student_late_incident_previous(text, text, text, text, text, jsonb) from public, anon, authenticated;

commit;
