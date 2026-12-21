-- =====================================================================
-- Livingsai · Analítica, clientes e itinerarios por días
-- Cómo usarlo: Supabase → SQL Editor → New query → pega TODO el archivo → Run.
-- Ejecútalo DESPUÉS de schema.sql y livingsai.sql. Se puede ejecutar varias
-- veces: no borra ningún dato.
-- =====================================================================

-- 1. Visitas y acciones ------------------------------------------------
-- visitor_id y session_id son números al azar que genera el navegador. No se
-- guarda la IP ni ningún dato personal en esta tabla.
create table if not exists public.analytics_events (
  id         bigint generated always as identity primary key,
  visitor_id uuid not null,
  session_id uuid not null,
  event      text not null check (event in ('view', 'plan', 'custom_route', 'preset_route', 'install')),
  path       text check (path is null or char_length(path) <= 120),
  lang       text check (lang is null or char_length(lang) <= 8),
  device     text check (device is null or device in ('celular', 'tablet', 'computador')),
  timezone   text check (timezone is null or char_length(timezone) <= 60),
  country    text check (country is null or country ~ '^[A-Z]{2}$'),
  created_at timestamptz not null default now()
);
create index if not exists analytics_events_created_idx on public.analytics_events (created_at desc);
create index if not exists analytics_events_visitor_idx on public.analytics_events (visitor_id);

-- La app manda el país según la zona horaria del teléfono. Si la red de Supabase
-- informa el país de la conexión (encabezado cf-ipcountry), se usa ese.
create or replace function public.analytics_fill()
returns trigger
language plpgsql
as $$
declare c text;
begin
  new.created_at := now();
  begin
    c := upper(nullif(current_setting('request.headers', true), '')::json ->> 'cf-ipcountry');
  exception when others then
    c := null;
  end;
  if c ~ '^[A-Z]{2}$' and c <> 'XX' then
    new.country := c;
  end if;
  return new;
end;
$$;
drop trigger if exists analytics_events_fill on public.analytics_events;
create trigger analytics_events_fill before insert on public.analytics_events for each row execute function public.analytics_fill();

-- 2. Clientes: solo quienes dejan sus datos y aceptan que se usen --------
create table if not exists public.clients (
  id           uuid primary key,            -- el mismo número al azar del navegador
  name         text not null check (char_length(name) between 1 and 80),
  email        text check (email is null or char_length(email) <= 120),
  phone        text check (phone is null or char_length(phone) <= 30),
  country      text check (country is null or char_length(country) <= 60),
  arrival_date date,
  people       int check (people is null or people between 1 and 50),
  lang         text check (lang is null or char_length(lang) <= 8),
  admin_notes  text check (admin_notes is null or char_length(admin_notes) <= 1000),
  consent_at   timestamptz not null default now(),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists clients_created_idx on public.clients (created_at desc);
drop trigger if exists clients_touch on public.clients;
create trigger clients_touch before update on public.clients for each row execute function public.touch_updated_at();

-- 3. Itinerarios por días creados en la app -----------------------------
create table if not exists public.client_plans (
  id         uuid primary key,
  visitor_id uuid not null,                 -- se une con clients.id si el cliente dejó sus datos
  title      text not null default 'Itinerario' check (char_length(title) <= 80),
  start_date date,
  days       int not null check (days between 1 and 15),
  people     int not null default 1 check (people between 1 and 50),
  cost_min   bigint not null default 0 check (cost_min >= 0),
  cost_max   bigint not null default 0 check (cost_max >= 0),
  stops      jsonb not null default '[]'::jsonb, -- un arreglo de ids de rest_points por día
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists client_plans_visitor_idx on public.client_plans (visitor_id);
create index if not exists client_plans_created_idx on public.client_plans (created_at desc);
drop trigger if exists client_plans_touch on public.client_plans;
create trigger client_plans_touch before update on public.client_plans for each row execute function public.touch_updated_at();

-- 4. Seguridad ----------------------------------------------------------
-- Los turistas solo pueden registrar visitas. Nadie que no sea administrador
-- puede leer visitas, clientes ni itinerarios. Los datos del cliente y su
-- itinerario entran por las funciones de la sección 5.
alter table public.analytics_events enable row level security;
alter table public.clients          enable row level security;
alter table public.client_plans     enable row level security;

revoke all on public.analytics_events, public.clients, public.client_plans from anon, authenticated;
grant insert (visitor_id, session_id, event, path, lang, device, timezone, country) on public.analytics_events to anon, authenticated;
grant select on public.analytics_events to authenticated;
grant select, update, delete on public.clients, public.client_plans to authenticated;

drop policy if exists "analitica: registrar" on public.analytics_events;
create policy "analitica: registrar" on public.analytics_events for insert to anon, authenticated with check (true);
drop policy if exists "analitica: admin lee" on public.analytics_events;
create policy "analitica: admin lee" on public.analytics_events for select to authenticated using (public.is_admin());

drop policy if exists "clientes: admin" on public.clients;
create policy "clientes: admin" on public.clients for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "planes: admin" on public.client_plans;
create policy "planes: admin" on public.client_plans for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 5. Funciones que usa la app -------------------------------------------
-- Guarda o actualiza el itinerario de este navegador (nunca el de otro).
create or replace function public.save_client_plan(p jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare v uuid := (p ->> 'visitor_id')::uuid;
begin
  if v is null or p ->> 'id' is null then raise exception 'Faltan datos del itinerario'; end if;
  if jsonb_typeof(p -> 'stops') is distinct from 'array' or pg_column_size(p -> 'stops') > 20000 then raise exception 'Itinerario no válido'; end if;
  if (select count(*) from public.client_plans where visitor_id = v and id <> (p ->> 'id')::uuid) >= 50 then raise exception 'Demasiados itinerarios'; end if;
  insert into public.client_plans as cp (id, visitor_id, title, start_date, days, people, cost_min, cost_max, stops)
  values ((p ->> 'id')::uuid, v, coalesce(nullif(left(p ->> 'title', 80), ''), 'Itinerario'), nullif(p ->> 'start_date', '')::date,
          (p ->> 'days')::int, coalesce((p ->> 'people')::int, 1), coalesce((p ->> 'cost_min')::bigint, 0), coalesce((p ->> 'cost_max')::bigint, 0), p -> 'stops')
  on conflict (id) do update
    set title = excluded.title, start_date = excluded.start_date, days = excluded.days, people = excluded.people,
        cost_min = excluded.cost_min, cost_max = excluded.cost_max, stops = excluded.stops
    where cp.visitor_id = excluded.visitor_id;
end;
$$;

-- Guarda los datos del cliente. Exige que haya aceptado el uso de sus datos.
create or replace function public.save_client(p jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if (p ->> 'consent')::boolean is not true then raise exception 'Falta aceptar el uso de los datos'; end if;
  if coalesce(trim(p ->> 'name'), '') = '' then raise exception 'Falta el nombre'; end if;
  if coalesce(trim(p ->> 'email'), '') = '' and coalesce(trim(p ->> 'phone'), '') = '' then raise exception 'Falta el correo o el WhatsApp'; end if;
  insert into public.clients (id, name, email, phone, country, arrival_date, people, lang)
  values ((p ->> 'id')::uuid, trim(p ->> 'name'), nullif(trim(p ->> 'email'), ''), nullif(trim(p ->> 'phone'), ''), nullif(trim(p ->> 'country'), ''),
          nullif(p ->> 'arrival_date', '')::date, (p ->> 'people')::int, p ->> 'lang')
  on conflict (id) do update
    set name = excluded.name, email = excluded.email, phone = excluded.phone, country = excluded.country,
        arrival_date = excluded.arrival_date, people = excluded.people, lang = excluded.lang, consent_at = now();
end;
$$;

-- El cliente puede borrar sus datos personales cuando quiera (Ley 1581 de 2012).
create or replace function public.forget_client(p_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.clients where id = p_id;
$$;

-- Resumen para el Panel Admin: últimos p_days días, en hora de Colombia.
create or replace function public.admin_analytics(p_days int default 30)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  n        int := greatest(1, least(coalesce(p_days, 30), 365));
  today    date := (now() at time zone 'America/Bogota')::date;
  first    date := today - (n - 1);
  since    timestamptz := first::timestamp at time zone 'America/Bogota';
  result   jsonb;
begin
  if not public.is_admin() then raise exception 'Solo para administradores'; end if;
  with ev as materialized (
    select *, (created_at at time zone 'America/Bogota')::date as day from public.analytics_events where created_at >= since
  ), views as (
    select * from ev where event = 'view'
  )
  select jsonb_build_object(
    'views',          (select count(*) from views),
    'visitors',       (select count(distinct visitor_id) from views),
    'sessions',       (select count(distinct session_id) from views),
    'views_total',    (select count(*) from public.analytics_events where event = 'view'),
    'installs',       (select count(*) from ev where event = 'install'),
    'plans',          (select count(*) from ev where event = 'plan'),
    'custom_routes',  (select count(*) from ev where event = 'custom_route'),
    'preset_routes',  (select count(*) from ev where event = 'preset_route'),
    'planners',       (select count(distinct visitor_id) from ev where event in ('plan', 'custom_route')),
    'clients',        (select count(*) from public.clients where created_at >= since),
    'clients_total',  (select count(*) from public.clients),
    'by_day',         (select coalesce(jsonb_agg(jsonb_build_object('day', d.day, 'views', coalesce(x.views, 0), 'visitors', coalesce(x.visitors, 0)) order by d.day), '[]')
                         from (select generate_series(first, today, interval '1 day')::date as day) d
                         left join (select day, count(*) as views, count(distinct visitor_id) as visitors from views group by day) x on x.day = d.day),
    'pages',          (select coalesce(jsonb_agg(to_jsonb(x) order by x.views desc), '[]') from
                         (select coalesce(path, 'inicio') as path, count(*) as views, count(distinct visitor_id) as visitors from views group by 1 order by 2 desc limit 40) x),
    'countries',      (select coalesce(jsonb_agg(to_jsonb(x) order by x.visitors desc, x.views desc), '[]') from
                         (select country, count(*) as views, count(distinct visitor_id) as visitors from views group by 1) x),
    'zones',          (select coalesce(jsonb_agg(to_jsonb(x) order by x.visitors desc, x.views desc), '[]') from
                         (select timezone, country, count(*) as views, count(distinct visitor_id) as visitors from views where timezone is not null group by 1, 2 order by 4 desc limit 60) x),
    'devices',        (select coalesce(jsonb_agg(to_jsonb(x) order by x.visitors desc), '[]') from
                         (select device as name, count(distinct visitor_id) as visitors from views where device is not null group by 1) x),
    'langs',          (select coalesce(jsonb_agg(to_jsonb(x) order by x.visitors desc), '[]') from
                         (select lang as name, count(distinct visitor_id) as visitors from views where lang is not null group by 1) x),
    'top_places',     (select coalesce(jsonb_agg(to_jsonb(x) order by x.plans desc), '[]') from
                         (select s.id, count(distinct cp.id) as plans
                            from public.client_plans cp
                            cross join lateral jsonb_array_elements(cp.stops) as d(ids)
                            cross join lateral jsonb_array_elements_text(case when jsonb_typeof(d.ids) = 'array' then d.ids else '[]'::jsonb end) as s(id)
                           where cp.created_at >= since group by 1 order by 2 desc limit 10) x)
  ) into result;
  return result;
end;
$$;

revoke all on function public.save_client_plan(jsonb), public.save_client(jsonb), public.forget_client(uuid), public.admin_analytics(int) from public, anon, authenticated;
grant execute on function public.save_client_plan(jsonb), public.save_client(jsonb), public.forget_client(uuid) to anon, authenticated;
grant execute on function public.admin_analytics(int) to authenticated;

-- Avisa a la API de Supabase que hay tablas y funciones nuevas.
notify pgrst, 'reload schema';
