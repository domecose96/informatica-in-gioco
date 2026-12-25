begin;

create schema if not exists arcade_private;

create table if not exists arcade_private.cards (
  id text primary key
);

insert into arcade_private.cards (id)
values ('archivio-ombra'), ('programma-il-robot'), ('rete-zero'),
       ('atelier-java'), ('java-missions'), ('sql'), ('assembly'), ('exam-lab'),
       ('dentro-la-traccia')
on conflict do nothing;

create table if not exists arcade_private.likes (
  card_id text not null references arcade_private.cards (id),
  voter_id uuid not null references auth.users (id) on delete cascade,
  primary key (card_id, voter_id)
);

alter table arcade_private.likes enable row level security;
revoke all on schema arcade_private from public, anon, authenticated;

create or replace function public.arcade_feedback(p_card_id text default null)
returns table (card_id text, likes bigint, liked boolean)
language sql stable security definer set search_path = ''
as $$
  select c.id, count(l.voter_id),
         coalesce(bool_or(l.voter_id = (select auth.uid())), false)
  from arcade_private.cards c
  left join arcade_private.likes l on l.card_id = c.id
  where p_card_id is null or c.id = p_card_id
  group by c.id
$$;

create or replace function public.arcade_set_like(p_card_id text, p_liked boolean)
returns table (card_id text, likes bigint, liked boolean)
language plpgsql security definer set search_path = ''
as $$
declare voter uuid := auth.uid();
begin
  if voter is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if p_liked is null or not exists (
    select 1 from arcade_private.cards c where c.id = p_card_id
  ) then
    raise exception 'Invalid vote' using errcode = '22023';
  end if;
  if p_liked then
    insert into arcade_private.likes values (p_card_id, voter)
    on conflict on constraint likes_pkey do nothing;
  else
    delete from arcade_private.likes l
    where l.card_id = p_card_id and l.voter_id = voter;
  end if;
  return query select * from public.arcade_feedback(p_card_id);
end
$$;

revoke all on function public.arcade_feedback(text) from public, anon, authenticated;
revoke all on function public.arcade_set_like(text, boolean) from public, anon, authenticated;
grant execute on function public.arcade_feedback(text) to anon, authenticated;
grant execute on function public.arcade_set_like(text, boolean) to authenticated;

commit;
