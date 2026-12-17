-- Prefer RPC parameters over same-named table columns in the event logger.
-- Without this directive, event inserts fail with an ambiguous session_code
-- reference, so neither exit counts nor clipboard events reach the monitor.
begin;

create or replace function public.examlab_v1_student_clipboard_previous(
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
  event_id text;
  event_at bigint;
  event_reason text;
  event_type text;
  clipboard_kind text;
  updated_record jsonb;
begin
  body := coalesce(body, '{}'::jsonb);

  if action not in ('paste_attempt', 'incident') then
    return public.examlab_v1_student_previous(
      session_code, student_name, access_pin, access_token, action, body
    );
  end if;

  if action = 'paste_attempt' then
    event_id := body->>'eventId';
    clipboard_kind := coalesce(body->>'kind', 'paste');
    if clipboard_kind not in ('copy', 'cut', 'paste') then
      raise exception 'Tipo evento appunti non valido';
    end if;
    if event_id is null or event_id !~ '^[A-Za-z0-9_-]{8,80}$' then
      raise exception 'Evento non valido';
    end if;
    -- Reuse the established token, PIN, session, approval and deadline checks.
    result := public.examlab_v1_student_previous(
      session_code, student_name, access_pin, access_token, 'poll', '{}'::jsonb
    );
    event_at := public.examlab_now_ms();
    event_type := clipboard_kind || '_attempt';
    event_reason := case clipboard_kind
      when 'copy' then 'Copia negli appunti'
      when 'cut' then 'Taglio negli appunti'
      else 'Tentativo di incolla'
    end;
  else
    event_id := body->>'eventId';
    result := public.examlab_v1_student_previous(
      session_code, student_name, access_pin, access_token, action, body
    );
    if event_id is null or result#>>'{record,lastEvent}' is distinct from event_id then
      return result;
    end if;
    event_at := coalesce((result#>>'{record,lastExit,at}')::bigint, public.examlab_now_ms());
    event_type := 'exit';
    event_reason := coalesce(body->>'reason', 'Perdita del focus');
  end if;

  update public.examlab_participants p
  set record = jsonb_set(
        coalesce(p.record, '{}'::jsonb),
        '{events}',
        (
          select coalesce(jsonb_agg(item.value order by item.ordinality), '[]'::jsonb)
          from jsonb_array_elements(coalesce(p.record->'events', '[]'::jsonb)) with ordinality as item(value, ordinality)
          where item.ordinality > greatest(jsonb_array_length(coalesce(p.record->'events', '[]'::jsonb)) - 99, 0)
        ) || jsonb_build_array(
          jsonb_build_object('id', event_id, 'type', event_type, 'reason', event_reason, 'at', event_at)
        ),
        true
      ),
      updated_at = now()
  where p.session_code = session_code
    and p.student_name = student_name
    and p.access_token_hash = public.examlab_hash(access_token)
    and p.record is not null
    and not exists (
      select 1 from jsonb_array_elements(coalesce(p.record->'events', '[]'::jsonb)) ev
      where ev->>'id' = event_id
    )
    and (action = 'incident' and p.record->>'lastEvent' = event_id
      or action = 'paste_attempt' and p.record->>'submitted' is null
        and not coalesce((p.record->>'blocked')::boolean, false))
  returning p.record into updated_record;

  if updated_record is not null then
    result := jsonb_set(result, '{record}', updated_record, true);
  end if;
  return result;
end
$$;

revoke all on function public.examlab_v1_student_clipboard_previous(text, text, text, text, text, jsonb)
  from public, anon, authenticated;

commit;
