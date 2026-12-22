-- =====================================================================
-- Livingsai · Marketing: banners de pantalla completa, promociones de
-- aliados, notificaciones push y geocercas.
-- Cómo usarlo: Supabase → SQL Editor → New query → pega TODO el archivo → Run.
-- Ejecútalo DESPUÉS de schema.sql, livingsai.sql y analitica.sql. Se puede
-- ejecutar varias veces: no borra ningún dato.
-- =====================================================================

-- 1. Banners de pantalla completa (se ven al abrir la app) ---------------
create table if not exists public.promo_screens (
  id            uuid primary key default gen_random_uuid(),
  title         text not null check (char_length(title) between 1 and 120), -- nombre interno
  image_url     text not null,          -- imagen vertical (celular)
  image_wide    text,                   -- imagen horizontal (PC), opcional
  link          text,                   -- "negocio/<id>", "promo/<id>" o https://…
  cta_label     text check (cta_label is null or char_length(cta_label) <= 40),
  seconds       int  not null default 5 check (seconds between 2 and 60),
  max_views     int  default 2 check (max_views is null or max_views between 1 and 50), -- null = siempre
  allow_skip    boolean not null default true,
  starts_at     timestamptz,
  ends_at       timestamptz,
  active        boolean not null default true,
  sort_order    int not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
drop trigger if exists promo_screens_touch on public.promo_screens;
create trigger promo_screens_touch before update on public.promo_screens for each row execute function public.touch_updated_at();

-- 2. Promociones de tours e itinerarios de negocios aliados --------------
create table if not exists public.promotions (
  id            uuid primary key default gen_random_uuid(),
  business_id   uuid references public.businesses (id) on delete cascade,
  kind          text not null default 'tour' check (kind in ('tour', 'itinerario', 'oferta')),
  title         text not null check (char_length(title) between 1 and 120),
  subtitle      text check (subtitle is null or char_length(subtitle) <= 160),
  description   text check (description is null or char_length(description) <= 3000),
  image_url     text,
  price_text    text check (price_text is null or char_length(price_text) <= 60),
  link          text,
  starts_at     timestamptz,
  ends_at       timestamptz,
  active        boolean not null default true,
  sort_order    int not null default 0,
  i18n          jsonb not null default '{}'::jsonb,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists promotions_business_idx on public.promotions (business_id);
drop trigger if exists promotions_touch on public.promotions;
create trigger promotions_touch before update on public.promotions for each row execute function public.touch_updated_at();

-- 3. Geocercas: aviso cuando el turista pasa cerca de un aliado ----------
create table if not exists public.geofences (
  id             uuid primary key default gen_random_uuid(),
  business_id    uuid references public.businesses (id) on delete cascade,
  lat            numeric(9, 6) not null check (lat between -90 and 90),
  lng            numeric(9, 6) not null check (lng between -180 and 180),
  radius_m       int not null default 150 check (radius_m between 30 and 5000),
  title          text not null check (char_length(title) between 1 and 80),
  body           text check (body is null or char_length(body) <= 200),
  link           text,
  cooldown_hours int not null default 24 check (cooldown_hours between 1 and 720),
  active         boolean not null default true,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index if not exists geofences_business_idx on public.geofences (business_id);
drop trigger if exists geofences_touch on public.geofences;
create trigger geofences_touch before update on public.geofences for each row execute function public.touch_updated_at();

-- 4. Suscripciones push (un registro por navegador que aceptó avisos) ----
create table if not exists public.push_subscriptions (
  id          uuid primary key default gen_random_uuid(),
  endpoint    text not null unique check (char_length(endpoint) <= 1000),
  p256dh      text not null check (char_length(p256dh) <= 200),
  auth        text not null check (char_length(auth) <= 100),
  visitor_id  uuid,
  lang        text check (lang is null or char_length(lang) <= 8),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists push_subscriptions_created_idx on public.push_subscriptions (created_at);
drop trigger if exists push_subscriptions_touch on public.push_subscriptions;
create trigger push_subscriptions_touch before update on public.push_subscriptions for each row execute function public.touch_updated_at();

-- Historial de mensajes enviados desde el Panel Admin.
create table if not exists public.push_campaigns (
  id          bigint generated always as identity primary key,
  title       text not null check (char_length(title) between 1 and 80),
  body        text check (body is null or char_length(body) <= 300),
  link        text,
  image_url   text,
  sent        int not null default 0,
  failed      int not null default 0,
  created_by  uuid default auth.uid(),
  created_at  timestamptz not null default now()
);

-- 5. Seguridad -----------------------------------------------------------
alter table public.promo_screens      enable row level security;
alter table public.promotions         enable row level security;
alter table public.geofences          enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.push_campaigns     enable row level security;

-- Banners, promociones y geocercas: todos leen los activos; el admin gestiona.
drop policy if exists "promo_screens: lectura" on public.promo_screens;
create policy "promo_screens: lectura" on public.promo_screens for select using (active or public.is_admin());
drop policy if exists "promo_screens: admin" on public.promo_screens;
create policy "promo_screens: admin" on public.promo_screens for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "promotions: lectura" on public.promotions;
create policy "promotions: lectura" on public.promotions for select using (active or public.is_admin());
drop policy if exists "promotions: admin" on public.promotions;
create policy "promotions: admin" on public.promotions for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "geofences: lectura" on public.geofences;
create policy "geofences: lectura" on public.geofences for select using (active or public.is_admin());
drop policy if exists "geofences: admin" on public.geofences;
create policy "geofences: admin" on public.geofences for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Suscripciones: nadie las lee salvo el admin (el Worker de Cloudflare entra
-- con la sesión del admin). Los turistas se suscriben con las funciones de abajo.
revoke all on public.push_subscriptions from anon, authenticated;
grant select, delete on public.push_subscriptions to authenticated;
drop policy if exists "push: admin" on public.push_subscriptions;
create policy "push: admin" on public.push_subscriptions for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "campañas: admin" on public.push_campaigns;
create policy "campañas: admin" on public.push_campaigns for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 6. Funciones que usa la app -------------------------------------------
create or replace function public.save_push_subscription(p jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(p ->> 'endpoint', '') !~ '^https://' then raise exception 'Suscripción no válida'; end if;
  insert into public.push_subscriptions (endpoint, p256dh, auth, visitor_id, lang)
  values (p ->> 'endpoint', p ->> 'p256dh', p ->> 'auth', nullif(p ->> 'visitor_id', '')::uuid, left(p ->> 'lang', 8))
  on conflict (endpoint) do update
    set p256dh = excluded.p256dh, auth = excluded.auth, visitor_id = excluded.visitor_id, lang = excluded.lang;
end;
$$;
revoke all on function public.save_push_subscription(jsonb) from public;
grant execute on function public.save_push_subscription(jsonb) to anon, authenticated;

create or replace function public.remove_push_subscription(p_endpoint text)
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.push_subscriptions where endpoint = p_endpoint;
$$;
revoke all on function public.remove_push_subscription(text) from public;
grant execute on function public.remove_push_subscription(text) to anon, authenticated;

-- 7. Analítica de marketing ----------------------------------------------
-- Permite registrar vistas y toques de banners, aperturas de push y avisos
-- de geocerca en la tabla de analítica (si analitica.sql ya se ejecutó).
do $$
begin
  if to_regclass('public.analytics_events') is not null then
    alter table public.analytics_events drop constraint if exists analytics_events_event_check;
    alter table public.analytics_events add constraint analytics_events_event_check check (event in (
      'view', 'plan', 'custom_route', 'preset_route', 'install',
      'promo_view', 'promo_click', 'promo_skip', 'push_optin', 'push_open', 'geo_alert', 'offer_view'
    ));
  else
    raise notice 'Falta ejecutar analitica.sql: las estadísticas de marketing no se guardarán.';
  end if;
end $$;

create or replace function public.marketing_stats(p_days int default 30)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare since timestamptz := now() - make_interval(days => greatest(1, least(p_days, 366)));
begin
  if not public.is_admin() then raise exception 'Solo administradores'; end if;
  return jsonb_build_object(
    'subscribers', (select count(*) from public.push_subscriptions),
    'events', coalesce((
      select jsonb_agg(jsonb_build_object('event', event, 'path', path, 'total', total, 'people', people))
      from (
        select event, path, count(*) as total, count(distinct visitor_id) as people
        from public.analytics_events
        where created_at >= since and event in ('promo_view', 'promo_click', 'promo_skip', 'push_optin', 'push_open', 'geo_alert', 'offer_view')
        group by event, path
      ) x
    ), '[]'::jsonb)
  );
exception when undefined_table then
  return jsonb_build_object('subscribers', (select count(*) from public.push_subscriptions), 'events', '[]'::jsonb);
end;
$$;
revoke all on function public.marketing_stats(int) from public;
grant execute on function public.marketing_stats(int) to authenticated;

-- 8. Tiempo real (la app se actualiza sola cuando el admin guarda) --------
do $$
declare t text;
begin
  foreach t in array array['promo_screens', 'promotions', 'geofences'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
exception when undefined_object then
  raise notice 'Publicación supabase_realtime no encontrada; se omite el tiempo real.';
end $$;

-- Revisión rápida: debe mostrar 5 filas.
select table_name from information_schema.tables
where table_schema = 'public' and table_name in ('promo_screens', 'promotions', 'geofences', 'push_subscriptions', 'push_campaigns');
