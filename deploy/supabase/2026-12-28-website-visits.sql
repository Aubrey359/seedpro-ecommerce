-- Visitor numbers for the website (migration name: website_visits).
--
-- Keeps daily totals only: how often each page was opened, how many visitors
-- came, and how often a product was added to a bag or ordered on WhatsApp. No
-- names, phone numbers, addresses or device details are stored.
--
-- To undo:
--   drop function public.website_visit_report(int);
--   drop function public.record_website_visit(text, text, boolean);
--   drop table public.website_visits;

create table public.website_visits (
  day  date   not null,
  kind text   not null check (kind in ('view', 'visitor', 'bag', 'whatsapp')),
  key  text   not null default '' check (length(key) <= 80),
  n    bigint not null default 0,
  primary key (day, kind, key)
);

-- Reached only through the two functions below.
alter table public.website_visits enable row level security;
revoke all on public.website_visits from anon, authenticated;

create function public.record_website_visit(p_kind text, p_key text, p_first boolean default false)
returns void
language plpgsql
security definer
set search_path to ''
as $$
declare
  v_day date := (now() at time zone 'Africa/Nairobi')::date;
begin
  if p_kind is null or p_kind not in ('view', 'bag', 'whatsapp') or p_key is null or p_key !~ '^[a-z0-9/-]{1,80}$' then
    return;
  end if;
  -- The website key is public, so cap how many different rows a day can hold.
  if not exists (select 1 from public.website_visits where day = v_day and kind = p_kind and key = p_key)
     and (select count(*) from public.website_visits where day = v_day) >= 500 then
    return;
  end if;
  insert into public.website_visits as w (day, kind, key, n) values (v_day, p_kind, p_key, 1)
  on conflict (day, kind, key) do update set n = w.n + 1;
  if p_first then
    insert into public.website_visits as w (day, kind, key, n) values (v_day, 'visitor', '', 1)
    on conflict (day, kind, key) do update set n = w.n + 1;
  end if;
end $$;

create function public.website_visit_report(p_days int default 7)
returns jsonb
language plpgsql
stable
security definer
set search_path to ''
as $$
declare
  v_today date := (now() at time zone 'Africa/Nairobi')::date;
  v_from  date := v_today - (least(greatest(coalesce(p_days, 7), 1), 90) - 1);
begin
  if not public.has_role(array['admin', 'manager']::public.staff_role[]) then
    raise exception 'Not allowed' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'days', (
      select jsonb_agg(jsonb_build_object(
        'day', d::date,
        'visitors', coalesce((select n from public.website_visits where day = d::date and kind = 'visitor'), 0),
        'views', coalesce((select sum(n) from public.website_visits where day = d::date and kind = 'view'), 0),
        'orders', (select count(*) from public.online_orders o
                    where (o.created_at at time zone 'Africa/Nairobi')::date = d::date and o.status <> 'cancelled')
      ) order by d)
      from generate_series(v_from::timestamp, v_today::timestamp, interval '1 day') d
    ),
    'products', (
      select coalesce(jsonb_agg(to_jsonb(p) order by p.views desc, p.bag desc, p.slug), '[]'::jsonb) from (
        select case when kind = 'view' then substr(key, 10) else key end as slug,
               coalesce(sum(n) filter (where kind = 'view'), 0) as views,
               coalesce(sum(n) filter (where kind = 'bag'), 0) as bag,
               coalesce(sum(n) filter (where kind = 'whatsapp'), 0) as whatsapp
        from public.website_visits
        where day >= v_from and (kind = 'bag' or (kind = 'whatsapp' and key <> 'bag') or (kind = 'view' and key like '/product/%'))
        group by 1 order by 2 desc, 3 desc, 1 limit 15
      ) p
    ),
    'pages', (
      select coalesce(jsonb_agg(to_jsonb(p) order by p.views desc, p.path), '[]'::jsonb) from (
        select key as path, sum(n) as views from public.website_visits
        where day >= v_from and kind = 'view' and key not like '/product/%'
        group by 1 order by 2 desc, 1 limit 10
      ) p
    ),
    'whatsapp', (select coalesce(sum(n), 0) from public.website_visits where day >= v_from and kind = 'whatsapp')
  );
end $$;

revoke all on function public.record_website_visit(text, text, boolean) from public, anon, authenticated;
revoke all on function public.website_visit_report(int) from public, anon, authenticated;
grant execute on function public.record_website_visit(text, text, boolean) to anon;
grant execute on function public.website_visit_report(int) to authenticated;
