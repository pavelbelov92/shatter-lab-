-- Analytics for the web test (Supabase project "sing-it-home", us-east-1). Applied 29.11.2026.
-- The page can only add rows (insert); nobody can read raw rows with the public key. Two read-only functions give totals.
create table public.events (
  id bigint generated always as identity primary key,
  ts timestamptz not null default now(),
  device text not null check (char_length(device) between 8 and 40), -- random id made on the phone, no name or account
  sess text check (char_length(sess) <= 40),
  env text check (char_length(env) <= 16),   -- inapp / ios-safari / ios-other / android / desktop
  src text check (char_length(src) <= 16),   -- ?src= / utm_source
  ab text check (char_length(ab) <= 4),      -- tour pass test group: a or b
  name text not null check (char_length(name) between 1 and 24),
  key text check (char_length(key) <= 50),
  day int,                                    -- Daily Drop number
  props jsonb check (props is null or pg_column_size(props) < 1000)
);
create index events_name_key on public.events (name, key);
create index events_day on public.events (day) where day is not null;
create index events_ts on public.events (ts);
alter table public.events enable row level security;
create policy "anyone can add events" on public.events for insert to anon, authenticated with check (true);
revoke select, update, delete on public.events from anon, authenticated;
grant insert on public.events to anon, authenticated;

create or replace function public.daily_stats(p_day int)
returns json language sql stable security definer set search_path = public as $$
  select json_build_object('players', count(distinct device), 'got', count(distinct device) filter (where key = 'got'))
  from public.events where name = 'daily' and key in ('got', 'miss') and day = p_day;
$$;
create or replace function public.funnel(p_days int default 30)
returns table(name text, key text, env text, phones bigint, events bigint)
language sql stable security definer set search_path = public as $$
  select e.name, e.key, e.env, count(distinct e.device), count(*)
  from public.events e where e.ts > now() - make_interval(days => least(greatest(p_days, 1), 365))
  group by 1, 2, 3;
$$;
revoke all on function public.daily_stats(int) from public;
revoke all on function public.funnel(int) from public;
grant execute on function public.daily_stats(int) to anon, authenticated;
grant execute on function public.funnel(int) to anon, authenticated;
