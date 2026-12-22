-- =====================================================================
-- Livingsai · Itinerarios creados por el admin
-- Cómo usarlo: Supabase → SQL Editor → New query → pega TODO el archivo → Run.
-- Ejecútalo DESPUÉS de schema.sql y livingsai.sql. Se puede ejecutar varias
-- veces: no borra ningún dato.
-- =====================================================================

-- 1. Campos nuevos del itinerario -----------------------------------------
alter table public.itineraries add column if not exists featured   boolean not null default false; -- se muestra en la portada
alter table public.itineraries add column if not exists price_text text;
alter table public.itineraries add column if not exists i18n       jsonb not null default '{}'::jsonb;

-- Los 3 itinerarios más populares quedan en la portada la primera vez.
update public.itineraries set featured = true
where id in ('esencial', 'snorkel', 'familia')
  and not exists (select 1 from public.itineraries where featured);

-- 2. Paradas: un lugar, un punto del mapa de descanso o un negocio aliado --
alter table public.itinerary_stops alter column place_id drop not null;
alter table public.itinerary_stops add column if not exists rest_point_id text references public.rest_points (id) on update cascade on delete cascade;
alter table public.itinerary_stops add column if not exists business_id   uuid references public.businesses (id) on delete cascade;
alter table public.itinerary_stops add column if not exists note          text check (note is null or char_length(note) <= 200);

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'itinerary_stops_one_target') then
    alter table public.itinerary_stops add constraint itinerary_stops_one_target
      check (num_nonnulls(place_id, rest_point_id, business_id) = 1);
  end if;
end $$;

-- 3. Guardar un itinerario con sus paradas en un solo paso ------------------
-- p = { id, title, subtitle, badge, badge_icon, color, duration, description,
--       image_url, price_text, rating, featured, active, sort_order, i18n,
--       stops: [ { place_id | rest_point_id | business_id, note } ] }
create or replace function public.save_itinerary(p jsonb)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id text := nullif(trim(p ->> 'id'), '');
begin
  if not public.is_admin() then raise exception 'Solo administradores'; end if;
  if v_id is null then raise exception 'Falta el identificador del itinerario'; end if;
  if coalesce(trim(p ->> 'title'), '') = '' then raise exception 'El título es obligatorio'; end if;

  insert into public.itineraries (id, title, subtitle, badge, badge_icon, color, duration, description, image_url, price_text, rating, featured, active, sort_order, i18n)
  values (
    v_id, trim(p ->> 'title'), nullif(p ->> 'subtitle', ''), nullif(p ->> 'badge', ''), nullif(p ->> 'badge_icon', ''),
    coalesce(nullif(p ->> 'color', ''), 'blue'), nullif(p ->> 'duration', ''), nullif(p ->> 'description', ''), nullif(p ->> 'image_url', ''),
    nullif(p ->> 'price_text', ''), nullif(p ->> 'rating', '')::numeric, coalesce((p ->> 'featured')::boolean, false),
    coalesce((p ->> 'active')::boolean, true), coalesce(nullif(p ->> 'sort_order', '')::int, 100), coalesce(p -> 'i18n', '{}'::jsonb)
  )
  on conflict (id) do update set
    title = excluded.title, subtitle = excluded.subtitle, badge = excluded.badge, badge_icon = excluded.badge_icon, color = excluded.color,
    duration = excluded.duration, description = excluded.description, image_url = excluded.image_url, price_text = excluded.price_text,
    rating = excluded.rating, featured = excluded.featured, active = excluded.active, sort_order = excluded.sort_order, i18n = excluded.i18n;

  delete from public.itinerary_stops where itinerary_id = v_id;
  insert into public.itinerary_stops (itinerary_id, position, place_id, rest_point_id, business_id, note)
  select v_id, s.n::int,
         nullif(s.value ->> 'place_id', ''), nullif(s.value ->> 'rest_point_id', ''), nullif(s.value ->> 'business_id', '')::uuid,
         nullif(left(s.value ->> 'note', 200), '')
  from jsonb_array_elements(coalesce(p -> 'stops', '[]'::jsonb)) with ordinality as s(value, n);

  return v_id;
end;
$$;
revoke all on function public.save_itinerary(jsonb) from public;
grant execute on function public.save_itinerary(jsonb) to authenticated;

-- 4. Tiempo real: la portada se actualiza cuando el admin publica ----------
do $$
declare t text;
begin
  foreach t in array array['itineraries', 'itinerary_stops'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
exception when undefined_object then
  raise notice 'Publicación supabase_realtime no encontrada; se omite el tiempo real.';
end $$;

-- Revisión rápida: itinerarios y cuántos están en la portada.
select count(*) as itinerarios, count(*) filter (where featured) as en_portada from public.itineraries;
