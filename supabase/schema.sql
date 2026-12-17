-- Encore database schema (Supabase / Postgres).
-- Browsers never touch the tables directly: row level security is on with no
-- policies, and every read or write goes through the security definer
-- functions below, called with the public (anon / publishable) key.

create schema if not exists private;

-- One row per browser/device. The id is a random UUID the app keeps in localStorage.
create table if not exists public.devices (
  id          uuid primary key,
  name        text not null default '',
  user_agent  text not null default '',
  created_at  timestamptz not null default now(),
  last_seen   timestamptz not null default now()
);

-- One vote per device, deck and song. Re-voting overwrites the earlier vote.
-- vote: -1 = not for me, 1 = like, 2 = love.
create table if not exists public.votes (
  device_id    uuid not null references public.devices(id) on delete cascade,
  deck         text not null,
  song_id      text not null,
  vote         smallint not null check (vote in (-1, 1, 2)),
  listened_sec integer not null default 0 check (listened_sec >= 0),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  primary key (device_id, deck, song_id)
);
create index if not exists votes_deck_song_idx on public.votes (deck, song_id);

-- Secret that unlocks the results page (one row).
create table if not exists private.settings (
  id         boolean primary key default true check (id),
  admin_key  text not null
);

alter table public.devices enable row level security;
alter table public.votes   enable row level security;

-- Register or refresh a device and its display name.
create or replace function public.register_device(p_device uuid, p_name text, p_user_agent text)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.devices (id, name, user_agent)
  values (p_device, left(coalesce(p_name, ''), 60), left(coalesce(p_user_agent, ''), 400))
  on conflict (id) do update
    set name = excluded.name,
        user_agent = excluded.user_agent,
        last_seen = now();
$$;

-- Save one vote.
create or replace function public.cast_vote(p_device uuid, p_deck text, p_song text, p_vote smallint, p_listened integer)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.devices (id) values (p_device) on conflict (id) do update set last_seen = now();
  insert into public.votes (device_id, deck, song_id, vote, listened_sec)
  values (p_device, left(p_deck, 60), left(p_song, 80), p_vote, greatest(0, least(coalesce(p_listened, 0), 36000)))
  on conflict (device_id, deck, song_id) do update
    set vote = excluded.vote,
        listened_sec = greatest(public.votes.listened_sec, excluded.listened_sec),
        updated_at = now();
$$;

-- Take a vote back (undo).
create or replace function public.remove_vote(p_device uuid, p_deck text, p_song text)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.votes where device_id = p_device and deck = p_deck and song_id = p_song;
$$;

-- A device's own votes, so progress survives a cleared browser cache on that device.
create or replace function public.my_votes(p_device uuid, p_deck text)
returns table (song_id text, vote smallint, listened_sec integer, updated_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select v.song_id, v.vote, v.listened_sec, v.updated_at
  from public.votes v
  where v.device_id = p_device and v.deck = p_deck;
$$;

-- Every vote of a deck, with who cast it. Needs the admin key.
create or replace function public.deck_results(p_deck text, p_key text)
returns table (device_id uuid, device_name text, user_agent text, last_seen timestamptz,
               song_id text, vote smallint, listened_sec integer, updated_at timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from private.settings s where s.admin_key = p_key) then
    raise exception 'wrong key' using errcode = '28000';
  end if;
  return query
    select d.id, d.name, d.user_agent, d.last_seen, v.song_id, v.vote, v.listened_sec, v.updated_at
    from public.votes v
    join public.devices d on d.id = v.device_id
    where v.deck = p_deck
    order by d.last_seen desc, v.updated_at;
end;
$$;

revoke all on function public.register_device(uuid, text, text) from public;
revoke all on function public.cast_vote(uuid, text, text, smallint, integer) from public;
revoke all on function public.remove_vote(uuid, text, text) from public;
revoke all on function public.my_votes(uuid, text) from public;
revoke all on function public.deck_results(text, text) from public;
grant execute on function public.register_device(uuid, text, text) to anon, authenticated;
grant execute on function public.cast_vote(uuid, text, text, smallint, integer) to anon, authenticated;
grant execute on function public.remove_vote(uuid, text, text) to anon, authenticated;
grant execute on function public.my_votes(uuid, text) to anon, authenticated;
grant execute on function public.deck_results(text, text) to anon, authenticated;

-- Set the results key once, outside version control:
-- insert into private.settings (admin_key) values ('choose-a-long-random-key')
--   on conflict (id) do update set admin_key = excluded.admin_key;
