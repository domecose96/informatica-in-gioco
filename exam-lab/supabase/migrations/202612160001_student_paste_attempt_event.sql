-- Adds a non-blocking audit event for paste attempts during an exam.
-- The original student RPC is retained under a private implementation name.
begin;

alter function public.examlab_v1_student(text, text, text, text, text, jsonb)
  rename to examlab_v1_student_previous;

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
declare
  result jsonb;
  event_id text;
  event_at bigint;
  updated_record jsonb;
begin
  body := coalesce(body, '{}'::jsonb);
  if action <> 'paste_attempt' then
    return public.examlab_v1_student_previous(
      session_code, student_name, access_pin, access_token, action, body
    );
  end if;

  event_id := body->>'eventId';
  if event_id is null or event_id !~ '^[A-Za-z0-9_-]{8,80}$' then
    raise exception 'Evento non valido';
  end if;

  -- Reuse the established token, PIN, session, approval and deadline checks.
  result := public.examlab_v1_student_previous(
    session_code, student_name, access_pin, access_token, 'poll', '{}'::jsonb
  );
  event_at := public.examlab_now_ms();

  update public.examlab_participants p
  set record = jsonb_set(
        jsonb_set(
          coalesce(p.record, '{}'::jsonb),
          '{events}',
          coalesce(p.record->'events', '[]'::jsonb) || jsonb_build_array(
            jsonb_build_object('id', event_id, 'type', 'paste_attempt', 'reason', 'Tentativo di incolla', 'at', event_at)
          ),
          true
        ),
        '{lastSeen}', to_jsonb(event_at), true
      ),
      updated_at = now()
  where p.session_code = session_code
    and p.student_name = student_name
    and p.access_token_hash = public.examlab_hash(access_token)
    and p.record is not null
    and p.record->>'submitted' is null
    and not coalesce((p.record->>'blocked')::boolean, false)
    and not exists (
      select 1 from jsonb_array_elements(coalesce(p.record->'events', '[]'::jsonb)) ev
      where ev->>'id' = event_id
    )
  returning p.record into updated_record;

  if updated_record is not null then
    result := jsonb_set(result, '{record}', updated_record, true);
  end if;
  return result;
end
$$;

revoke all on function public.examlab_v1_student(text, text, text, text, text, jsonb) from public;
grant execute on function public.examlab_v1_student(text, text, text, text, text, jsonb) to anon, authenticated;
revoke all on function public.examlab_v1_student_previous(text, text, text, text, text, jsonb) from public, anon, authenticated;

commit;
