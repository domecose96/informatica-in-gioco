-- Report the student's local suspended state during reconnect/polling so the
-- teacher monitor can reconcile a browser lock with a cloud record.
begin;

alter function public.examlab_v1_student(text, text, text, text, text, jsonb)
  rename to examlab_v1_student_clipboard_previous;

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
  updated_record jsonb;
begin
  body := coalesce(body, '{}'::jsonb);

  if action = 'poll' and body ? 'clientLocked' then
    result := public.examlab_v1_student_clipboard_previous(
      session_code, student_name, access_pin, access_token, 'poll', '{}'::jsonb
    );
    update public.examlab_participants p
    set record = jsonb_set(
          p.record,
          '{clientLocked}',
          to_jsonb(coalesce((body->>'clientLocked')::boolean, false)),
          true
        ),
        updated_at = now()
    where p.session_code = session_code
      and p.student_name = student_name
      and p.access_token_hash = public.examlab_hash(access_token)
      and p.record is not null
    returning p.record into updated_record;
    if updated_record is not null then
      result := jsonb_set(result, '{record}', updated_record, true);
    end if;
    return result;
  end if;

  return public.examlab_v1_student_clipboard_previous(
    session_code, student_name, access_pin, access_token, action, body
  );
end
$$;

revoke all on function public.examlab_v1_student(text, text, text, text, text, jsonb) from public;
grant execute on function public.examlab_v1_student(text, text, text, text, text, jsonb) to anon, authenticated;
revoke all on function public.examlab_v1_student_clipboard_previous(text, text, text, text, text, jsonb) from public, anon, authenticated;

commit;
