-- Exam Lab: rimozione schema legacy e conservazione automatica delle sessioni.

-- Le tabelle v27 non sono più usate dal frontend corrente. Niente CASCADE:
-- eventuali dipendenze inattese devono bloccare la migrazione.
drop table if exists public.examlab_participants_v27;
drop table if exists public.examlab_sessions_v27;

create or replace function public.examlab_apply_session_retention()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  retention_days integer;
begin
  retention_days := case
    when new.payload->>'retentionDays' in ('90', '120')
      then (new.payload->>'retentionDays')::integer
    else 120
  end;

  new.payload := jsonb_set(
    new.payload,
    '{retentionDays}',
    to_jsonb(retention_days),
    true
  );
  new.payload := jsonb_set(
    new.payload,
    '{expiresAt}',
    to_jsonb(
      floor(extract(epoch from (
        coalesce(new.created_at, now()) + make_interval(days => retention_days)
      )) * 1000)::bigint
    ),
    true
  );
  return new;
end
$$;

drop trigger if exists examlab_sessions_retention_before_insert
  on public.examlab_sessions;
create trigger examlab_sessions_retention_before_insert
before insert on public.examlab_sessions
for each row execute function public.examlab_apply_session_retention();

-- Le sessioni già presenti ricevono 120 giorni dalla data di creazione,
-- salvo una scelta valida già memorizzata.
with retention as (
  select
    code,
    case when payload->>'retentionDays' in ('90', '120')
      then (payload->>'retentionDays')::integer
      else 120
    end as retention_days
  from public.examlab_sessions
)
update public.examlab_sessions s
set payload = jsonb_set(
  jsonb_set(s.payload, '{retentionDays}', to_jsonb(r.retention_days), true),
  '{expiresAt}',
  to_jsonb(
    floor(extract(epoch from (
      s.created_at + make_interval(days => r.retention_days)
    )) * 1000)::bigint
  ),
  true
)
from retention r
where r.code = s.code;

create or replace function public.examlab_purge_expired_sessions()
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  removed integer;
begin
  with deleted as (
    delete from public.examlab_sessions
    where payload->>'expiresAt' ~ '^[0-9]+$'
      and (payload->>'expiresAt')::bigint
      <= floor(extract(epoch from clock_timestamp()) * 1000)::bigint
    returning 1
  )
  select count(*) into removed from deleted;
  return removed;
end
$$;

revoke all on function public.examlab_apply_session_retention()
  from public, anon, authenticated;
revoke all on function public.examlab_purge_expired_sessions()
  from public, anon, authenticated;

create extension if not exists pg_cron with schema pg_catalog;
grant usage on schema cron to postgres;
grant all privileges on all tables in schema cron to postgres;

-- Ogni giorno alle 03:17 UTC. Un job con lo stesso nome viene aggiornato.
select cron.schedule(
  'examlab-retention-daily',
  '17 3 * * *',
  'select public.examlab_purge_expired_sessions()'
);
