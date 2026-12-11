-- =====================================================================
-- Livingsai · tablas nuevas (menú "Living San Andrés", banners, mapa
-- "¿Necesitas un descanso?" y traductor Kriol raizal). Ejecuta este archivo completo en el
-- SQL Editor de Supabase DESPUÉS de schema.sql. Se puede ejecutar varias
-- veces: no borra ni sobrescribe lo que edites desde el Panel Admin (si ya lo
-- ejecutaste antes, vuelve a ejecutarlo para crear el traductor Kriol).
-- =====================================================================

-- 1. Menú y páginas de contenido -------------------------------------
create table if not exists public.sections (
  id         text primary key,
  parent_id  text references public.sections(id) on delete cascade,
  kind       text not null default 'tile' check (kind in ('tile', 'page')),
  title      text not null,
  subtitle   text,
  emoji      text,
  tone       text not null default 'blue',
  body       text,
  image_url  text,
  link       text,
  sort_order integer not null default 0,
  active     boolean not null default true,
  i18n       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create index if not exists sections_parent_idx on public.sections (parent_id, sort_order);

-- 2. Banners editables ------------------------------------------------
create table if not exists public.banners (
  id         text primary key default gen_random_uuid()::text,
  title      text not null,
  subtitle   text,
  cta_label  text,
  link       text,
  image_url  text,
  style      text not null default 'blue',
  sort_order integer not null default 0,
  active     boolean not null default true,
  i18n       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 3. Mapa de descanso: categorías y puntos GPS -------------------------
create table if not exists public.rest_categories (
  id         text primary key,
  name       text not null,
  emoji      text not null default '📍',
  color      text not null default '#1668f0',
  sort_order integer not null default 0,
  active     boolean not null default true,
  i18n       jsonb not null default '{}'::jsonb
);

create table if not exists public.rest_points (
  id          text primary key default gen_random_uuid()::text,
  name        text not null,
  category_id text references public.rest_categories(id) on delete set null,
  note        text,
  phone       text,
  lat         numeric(9, 6) not null,
  lng         numeric(9, 6) not null,
  sort_order  integer not null default 0,
  active      boolean not null default true,
  i18n        jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);
create index if not exists rest_points_category_idx on public.rest_points (category_id);

drop trigger if exists sections_touch on public.sections;
create trigger sections_touch before update on public.sections for each row execute function public.touch_updated_at();
drop trigger if exists banners_touch on public.banners;
create trigger banners_touch before update on public.banners for each row execute function public.touch_updated_at();
drop trigger if exists rest_points_touch on public.rest_points;
create trigger rest_points_touch before update on public.rest_points for each row execute function public.touch_updated_at();

-- 4. Seguridad: lectura pública de lo activo, el admin lo gestiona todo --
alter table public.sections        enable row level security;
alter table public.banners         enable row level security;
alter table public.rest_categories enable row level security;
alter table public.rest_points     enable row level security;

grant select on public.sections, public.banners, public.rest_categories, public.rest_points to anon, authenticated;
grant select, insert, update, delete on public.sections, public.banners, public.rest_categories, public.rest_points to authenticated;

drop policy if exists "secciones: lectura" on public.sections;
create policy "secciones: lectura" on public.sections for select using (active or public.is_admin());
drop policy if exists "secciones: admin" on public.sections;
create policy "secciones: admin" on public.sections for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "banners: lectura" on public.banners;
create policy "banners: lectura" on public.banners for select using (active or public.is_admin());
drop policy if exists "banners: admin" on public.banners;
create policy "banners: admin" on public.banners for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "categorias descanso: lectura" on public.rest_categories;
create policy "categorias descanso: lectura" on public.rest_categories for select using (active or public.is_admin());
drop policy if exists "categorias descanso: admin" on public.rest_categories;
create policy "categorias descanso: admin" on public.rest_categories for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "puntos descanso: lectura" on public.rest_points;
create policy "puntos descanso: lectura" on public.rest_points for select using (active or public.is_admin());
drop policy if exists "puntos descanso: admin" on public.rest_points;
create policy "puntos descanso: admin" on public.rest_points for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- 5. Traductor turístico Kriol raizal ------------------------------------
create table if not exists public.kriol_categories (
  id         text primary key,
  name       text not null,
  emoji      text not null default '💬',
  sort_order integer not null default 0,
  active     boolean not null default true,
  i18n       jsonb not null default '{}'::jsonb
);

create table if not exists public.kriol_entries (
  id          text primary key default gen_random_uuid()::text,
  kriol       text not null,
  pron        text,
  kind        text not null default 'phrase' check (kind in ('word', 'phrase')),
  category_id text references public.kriol_categories(id) on delete set null,
  tr          jsonb not null default '{}'::jsonb,  -- traducciones: {"es": "...", "en": "...", "fr", "pt", "de", "it"}
  notes       text,
  audio_url   text,                                -- grabación de un hablante raizal (bucket "imagenes", carpeta kriol/)
  verified    boolean not null default false,      -- revisada por un hablante raizal
  sort_order  integer not null default 0,
  active      boolean not null default true,
  updated_at  timestamptz not null default now()
);
create index if not exists kriol_entries_category_idx on public.kriol_entries (category_id, sort_order);

drop trigger if exists kriol_entries_touch on public.kriol_entries;
create trigger kriol_entries_touch before update on public.kriol_entries for each row execute function public.touch_updated_at();

alter table public.kriol_categories enable row level security;
alter table public.kriol_entries    enable row level security;
grant select on public.kriol_categories, public.kriol_entries to anon, authenticated;
grant select, insert, update, delete on public.kriol_categories, public.kriol_entries to authenticated;

drop policy if exists "kriol categorias: lectura" on public.kriol_categories;
create policy "kriol categorias: lectura" on public.kriol_categories for select using (active or public.is_admin());
drop policy if exists "kriol categorias: admin" on public.kriol_categories;
create policy "kriol categorias: admin" on public.kriol_categories for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "kriol: lectura" on public.kriol_entries;
create policy "kriol: lectura" on public.kriol_entries for select using (active or public.is_admin());
drop policy if exists "kriol: admin" on public.kriol_entries;
create policy "kriol: admin" on public.kriol_entries for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Memoria del traductor: frases que buscan los turistas y no están en el diccionario.
-- Se guardan sin datos personales; cualquiera puede registrar una, solo el admin las lee o borra.
create table if not exists public.kriol_misses (
  id         bigint generated always as identity primary key,
  query      text not null check (char_length(query) between 2 and 120),
  lang       text not null default 'es' check (char_length(lang) <= 8),
  created_at timestamptz not null default now()
);
create index if not exists kriol_misses_query_idx on public.kriol_misses (query);
alter table public.kriol_misses enable row level security;
grant insert on public.kriol_misses to anon, authenticated;
grant select, delete on public.kriol_misses to authenticated;
drop policy if exists "kriol busquedas: registrar" on public.kriol_misses;
create policy "kriol busquedas: registrar" on public.kriol_misses for insert to anon, authenticated with check (true);
drop policy if exists "kriol busquedas: admin lee" on public.kriol_misses;
create policy "kriol busquedas: admin lee" on public.kriol_misses for select to authenticated using (public.is_admin());
drop policy if exists "kriol busquedas: admin borra" on public.kriol_misses;
create policy "kriol busquedas: admin borra" on public.kriol_misses for delete to authenticated using (public.is_admin());

-- Permite subir audios (grabaciones del kriol) al bucket de imágenes.
update storage.buckets
set allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif',
                               'audio/webm', 'audio/ogg', 'audio/mpeg', 'audio/mp4', 'audio/aac', 'audio/wav', 'audio/x-wav', 'audio/x-m4a']
where id = 'imagenes';

-- El banner "Tak inna Kriol" ahora abre el traductor (solo si el admin no lo ha cambiado).
update public.banners
set link = 'kriol', subtitle = 'Traductor turístico: habla con la comunidad raizal', cta_label = 'Traducir',
    i18n = '{"en":{"subtitle":"Travel translator: talk with the Raizal community","ctaLabel":"Translate"},"pt":{"subtitle":"Tradutor turístico: converse com a comunidade raizal","ctaLabel":"Traduzir"},"fr":{"subtitle":"Traducteur touristique : parlez avec la communauté raizal","ctaLabel":"Traduire"},"ko":{"subtitle":"여행 번역기: 라이살 공동체와 대화하세요","ctaLabel":"번역하기"},"zh":{"subtitle":"旅游翻译：与赖萨尔社区交流","ctaLabel":"翻译"},"ru":{"subtitle":"Туристический переводчик: общайтесь с райсалами","ctaLabel":"Перевести"}}'::jsonb
where id = 'banner-kriol' and link = 'seccion/kriol' and subtitle = 'Aprende a saludar como un isleño';

-- 6. Tiempo real -------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['sections', 'banners', 'rest_categories', 'rest_points', 'kriol_categories', 'kriol_entries'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
exception when undefined_object then
  raise notice 'Publicación supabase_realtime no encontrada; se omite el tiempo real.';
end;
$$;

-- 7. Correcciones de ortografía (diciembre 2026) ------------------------
-- La primera versión del diccionario usaba formas como "Wich paat" u "Ou moch". Según el estudio
-- APiCS (Bartens) y la ortografía del Comité de Ortografía (1999/2001) se escriben "Wa paat",
-- "Hou moch", "We", "waahn", "trii"... Las entradas viejas se borran SOLO si el admin no las
-- editó, revisó ni les grabó audio; las corregidas se cargan en la sección 8.
delete from public.kriol_entries e
using (values
  ('k-ou-yu-du', 'Ou yu du?'),
  ('k-wa-yu-niem', 'Wa yu niem?'),
  ('k-ou-yu-se-inna-kriol', 'Ou yu se ... inna Kriol?'),
  ('k-mi-waan-go-a-di-eyapuot', 'Mi waan go a di eyapuot'),
  ('k-wich-paat-mi-bagij-de', 'Wich paat mi bagij de?'),
  ('k-wich-paat-mi-kyan-get-wan-taksi', 'Wich paat mi kyan get wan taksi?'),
  ('k-wa-taim-brekfas', 'Wa taim brekfas?'),
  ('k-mi-waan-si-di-menyu-pliiz', 'Mi waan si di menyu, pliiz'),
  ('k-wa-yu-rekomen', 'Wa yu rekomen?'),
  ('k-mi-waan-rondon', 'Mi waan rondon'),
  ('k-wich-paat-di-biich-de', 'Wich paat di biich de?'),
  ('k-ou-moch-fi-rent-wan-chier', 'Ou moch fi rent wan chier?'),
  ('k-tek-mi-tu-pliiz', 'Tek mi tu..., pliiz'),
  ('k-ou-moch-fi-go-a-sentro', 'Ou moch fi go a sentro?'),
  ('k-wich-paat-di-bos-stap', 'Wich paat di bos stap?'),
  ('k-ou-faar-it-de', 'Ou faar it de?'),
  ('k-ou-moch', 'Ou moch?'),
  ('k-wich-paat-di-haaspital-de', 'Wich paat di haaspital de?'),
  ('k-it-hat-mi-ya', 'It hat mi ya'),
  ('k-mi-waan', 'Mi waan...'),
  ('k-dem', 'dem'),
  ('k-pikni', 'pikni'),
  ('k-tudie', 'tudie'),
  ('k-yestudie', 'yestudie'),
  ('k-waan', 'waan')
) as v(id, kriol)
where e.id = v.id and e.kriol = v.kriol and e.audio_url is null and e.verified = false;

-- "ih" es "eso" (cosas); "él / ella" es "ihn". "chrii" es "árbol"; "tres" es "trii".
update public.kriol_entries set tr = '{"es":"eso / ello (cosas)","en":"it","fr":"ça / il (chose)","pt":"isso","de":"es","it":"esso / ciò"}'::jsonb where id = 'k-ih' and tr->>'es' = 'él / ella';
update public.kriol_entries set tr = '{"es":"árbol","en":"tree","fr":"arbre","pt":"árvore","de":"Baum","it":"albero"}'::jsonb where id = 'k-chrii' and tr->>'es' = 'tres';

-- Texto de la tarjeta "Tak inna Kriol" con la misma ortografía.
update public.sections
set body = replace(replace(replace(body, 'Ou yu du?', 'Hou yu du?'), 'Wa yu niem?', 'We yu niem?'), 'Ou moch?', 'Hou moch?'),
    i18n = case when i18n->'en'->>'body' is null then i18n
                else jsonb_set(i18n, '{en,body}', to_jsonb(replace(replace(replace(i18n->'en'->>'body', 'Ou yu du?', 'Hou yu du?'), 'Wa yu niem?', 'We yu niem?'), 'Ou moch?', 'Hou moch?'))) end
where id = 'kriol';

-- 8. Datos iniciales (generados desde src/data/content.js y src/data/kriol.js)
-- @@SEED@@
insert into public.sections (id, parent_id, kind, title, subtitle, emoji, tone, body, image_url, link, sort_order, active, i18n) values
  ('welcome', null, 'tile', 'Bienvenido a San Andrés', 'Conoce la isla antes de recorrerla', '👋', 'yellow', 'San Andrés es una isla del Caribe colombiano rodeada por el famoso "mar de siete colores". Aquí la cultura raizal, el kriol, la música y la cocina de mar se viven en cada esquina.', 'https://images.unsplash.com/photo-1505228395891-9a51e7e86bf6?auto=format&fit=crop&w=1000&q=80', null, 1, true, '{"en":{"title":"Welcome to San Andrés","subtitle":"Get to know the island before exploring it","body":"San Andrés is an island in the Colombian Caribbean surrounded by the famous \"sea of seven colors\". Raizal culture, Kriol, music and seafood are part of everyday life here."},"pt":{"title":"Bem-vindo a San Andrés"},"fr":{"title":"Bienvenue à San Andrés"},"ko":{"title":"산안드레스에 오신 것을 환영합니다"},"zh":{"title":"欢迎来到圣安德烈斯"},"ru":{"title":"Добро пожаловать на Сан-Андрес"}}'::jsonb),
  ('explore', null, 'tile', 'Explora la isla', 'Sabores, lugares y planes', '🧭', 'blue', null, 'https://images.unsplash.com/photo-1506929562872-bb421503ef21?auto=format&fit=crop&w=1000&q=80', null, 2, true, '{"en":{"title":"Explore the Island","subtitle":"Flavors, places and plans"},"pt":{"title":"Explore a ilha"},"fr":{"title":"Explorez l''île"},"ko":{"title":"섬 둘러보기"},"zh":{"title":"探索海岛"},"ru":{"title":"Исследуйте остров"}}'::jsonb),
  ('culture', null, 'tile', 'Cultura local', 'Raíces raizales', '🪘', 'yellow', null, 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=1000&q=80', null, 3, true, '{"en":{"title":"Local culture","subtitle":"Raizal roots"},"pt":{"title":"Cultura local"},"fr":{"title":"Culture locale"},"ko":{"title":"현지 문화"},"zh":{"title":"本地文化"},"ru":{"title":"Местная культура"}}'::jsonb),
  ('kriol', null, 'tile', 'Tak inna Kriol', 'Habla como un isleño', '🗣️', 'blue', 'El kriol sanandresano es la lengua del pueblo raizal, de base inglesa y raíces africanas. La escritura varía; si tienes dudas, pregunta a un isleño cómo se dice. ¡Les encantará que lo intentes!

Gud maanin — Buenos días
Gud aftanuun — Buenas tardes
Gud nait — Buenas noches
Hou yu du? — ¿Cómo estás?
Mi gud, tanks — Estoy bien, gracias
We yu niem? — ¿Cómo te llamas?
Mi niem… — Me llamo…
Hou moch? — ¿Cuánto cuesta?
Tengk yu — Gracias
Si yu leta — Hasta luego', 'https://images.unsplash.com/photo-1515238152791-8216bfdf89a7?auto=format&fit=crop&w=1000&q=80', null, 4, true, '{"en":{"title":"Tak inna Kriol","subtitle":"Talk like an islander","body":"San Andrés Kriol is the language of the Raizal people, English-based with African roots. Spelling varies; if in doubt, ask an islander how to say it. They will love that you try!\n\nGud maanin — Good morning\nGud aftanuun — Good afternoon\nGud nait — Good night\nHou yu du? — How are you?\nMi gud, tanks — I''m fine, thanks\nWe yu niem? — What''s your name?\nMi niem… — My name is…\nHou moch? — How much is it?\nTengk yu — Thank you\nSi yu leta — See you later"},"pt":{"title":"Tak inna Kriol"},"fr":{"title":"Tak inna Kriol"},"ko":{"title":"Tak inna Kriol"},"zh":{"title":"Tak inna Kriol"},"ru":{"title":"Tak inna Kriol"}}'::jsonb),
  ('tips', null, 'tile', 'Consejos de la isla', 'Viaja tranquilo', '💡', 'yellow', '☀️ El sol es fuerte: usa protector solar, gorra y toma agua con frecuencia.
💧 Prefiere agua embotellada.
🪸 No toques ni pises los corales y no alimentes a los peces.
🛺 Si alquilas buggy o moto: no parquees en la zona centro, usa el parqueadero pago y calcula la gasolina dentro de tu recorrido.
🌊 Las salidas en lancha dependen del estado del mar: confirma con operadores autorizados.
💵 Lleva algo de efectivo; no todos los negocios reciben tarjeta.
🚑 Emergencias: línea 123.', 'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=1000&q=80', null, 5, true, '{"en":{"title":"Island tips","subtitle":"Travel with peace of mind","body":"☀️ The sun is strong: wear sunscreen and a hat and drink water often.\n💧 Prefer bottled water.\n🪸 Don''t touch or step on corals and don''t feed the fish.\n🛺 If you rent a buggy or scooter: don''t park in the downtown area, use the paid parking lot and plan fuel within your route.\n🌊 Boat trips depend on sea conditions: check with authorized operators.\n💵 Carry some cash; not every business takes cards.\n🚑 Emergencies: dial 123."},"pt":{"title":"Dicas da ilha"},"fr":{"title":"Conseils de l''île"},"ko":{"title":"섬 여행 팁"},"zh":{"title":"海岛小贴士"},"ru":{"title":"Советы по острову"}}'::jsonb),
  ('descanso', null, 'page', '¿Necesitas un descanso?', 'Restaurantes, bares, gasolineras y más', '☕', 'blue', '🛑 No parquees en la zona centro. Hay un parqueadero pago (búscalo en el mapa como "Parqueadero").
⛽ Calcula la gasolina dentro de tu recorrido.
🆘 Servicio de desvare a domicilio en toda la isla: +57 315 303 9469.', null, null, 99, true, '{"en":{"title":"Need a break?","subtitle":"Restaurants, bars, gas stations and more","body":"🛑 Don''t park in the downtown area. There is a paid parking lot (find it on the map as \"Parking\").\n⛽ Plan fuel within your route.\n🆘 Roadside assistance anywhere on the island: +57 315 303 9469."},"pt":{"title":"Precisa de uma pausa?"},"fr":{"title":"Besoin d''une pause ?"},"ko":{"title":"잠깐 쉬어 갈까요?"},"zh":{"title":"需要休息一下吗？"},"ru":{"title":"Нужен перерыв?"}}'::jsonb),
  ('historia', 'welcome', 'tile', 'Historia corta de San Andrés', 'De refugio caribeño a destino del mundo', '📜', 'blue', 'San Andrés forma parte del archipiélago de San Andrés, Providencia y Santa Catalina, en el mar Caribe, mucho más cerca de Centroamérica que del continente colombiano.

En el siglo XVII llegaron colonos ingleses puritanos a las islas, y con ellos personas africanas esclavizadas. De esa mezcla nació el pueblo raizal, con su propia lengua —el kriol—, su fe bautista y una cultura caribeña única.

Durante siglos la isla vivió de la pesca, el coco y el comercio por mar. Las historias de piratas, como la leyenda del tesoro de Henry Morgan, siguen vivas en lugares como la Cueva de Morgan.

En 1822 el archipiélago se unió a la naciente República de Colombia. En 1953 fue declarado puerto libre, lo que impulsó el comercio y el turismo y trajo a muchas familias del continente.

La Constitución de 1991 reconoció al pueblo raizal y su lengua, y en el año 2000 la UNESCO declaró la Reserva de Biosfera Seaflower, que protege los arrecifes y el mar que rodean las islas.', 'https://images.unsplash.com/photo-1438032005730-c779502df39b?auto=format&fit=crop&w=1000&q=80', null, 1, true, '{"en":{"title":"A short history of San Andrés","subtitle":"From Caribbean refuge to world destination","body":"San Andrés belongs to the archipelago of San Andrés, Providencia and Santa Catalina, in the Caribbean Sea, much closer to Central America than to mainland Colombia.\n\nIn the 17th century English Puritan settlers arrived on the islands, along with enslaved African people. From that mix came the Raizal people, with their own language —Kriol—, their Baptist faith and a unique Caribbean culture.\n\nFor centuries the island lived from fishing, coconuts and sea trade. Pirate stories, such as the legend of Henry Morgan''s treasure, are still alive in places like Morgan''s Cave.\n\nIn 1822 the archipelago joined the young Republic of Colombia. In 1953 it was declared a free port, which boosted trade and tourism and brought many families from the mainland.\n\nThe 1991 Constitution recognized the Raizal people and their language, and in 2000 UNESCO declared the Seaflower Biosphere Reserve, which protects the reefs and sea around the islands."},"pt":{"title":"Breve história de San Andrés"},"fr":{"title":"Petite histoire de San Andrés"},"ko":{"title":"산안드레스 짧은 역사"},"zh":{"title":"圣安德烈斯简史"},"ru":{"title":"Краткая история Сан-Андреса"}}'::jsonb),
  ('gastronomia', 'explore', 'tile', 'Gastronomía', 'El sabor del Caribe isleño', '🍽️', 'yellow', 'La cocina de San Andrés mezcla el mar, el coco y la herencia afrocaribeña. Prueba el rondón (sopa de pescado, caracol y bola de harina en leche de coco), el crab back (cangrejo gratinado), el pescado frito con patacón y los dulces de coco.', 'https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=1000&q=80', null, 1, true, '{"en":{"title":"Gastronomy","subtitle":"The taste of the island Caribbean","body":"San Andrés cuisine blends the sea, coconut and Afro-Caribbean heritage. Try rondón (a fish, conch and dumpling soup in coconut milk), crab back, fried fish with patacón and coconut sweets."},"pt":{"title":"Gastronomia"},"fr":{"title":"Gastronomie"},"ko":{"title":"음식"},"zh":{"title":"美食"},"ru":{"title":"Гастрономия"}}'::jsonb),
  ('things-to-do', 'explore', 'tile', 'Qué hacer', 'Puntos turísticos', '📍', 'yellow', null, 'https://images.unsplash.com/photo-1535262412227-85541e910204?auto=format&fit=crop&w=1000&q=80', 'explorar', 2, true, '{"en":{"title":"Things to do","subtitle":"Tourist spots"},"pt":{"title":"O que fazer"},"fr":{"title":"Que faire"},"ko":{"title":"즐길 거리"},"zh":{"title":"玩什么"},"ru":{"title":"Чем заняться"}}'::jsonb),
  ('planes', 'explore', 'tile', 'Itinerarios', 'Planes listos para disfrutar', '🗺️', 'blue', null, 'https://images.unsplash.com/photo-1567899378494-47b22a2ae96a?auto=format&fit=crop&w=1000&q=80', 'itinerarios', 3, true, '{"en":{"title":"Itineraries","subtitle":"Ready-made plans"},"pt":{"title":"Roteiros"},"fr":{"title":"Itinéraires"},"ko":{"title":"일정"},"zh":{"title":"行程"},"ru":{"title":"Маршруты"}}'::jsonb),
  ('tradiciones', 'culture', 'tile', 'Tradiciones', 'La vida raizal', '🏡', 'blue', 'El pueblo raizal es el pueblo nativo de las islas. Conserva el kriol, la fe bautista —la Primera Iglesia Bautista de La Loma es una de sus casas más antiguas— y las casas de madera de estilo caribeño, pintadas de colores.

La pesca artesanal, la cocina con coco y las reuniones familiares alrededor de la música son parte del día a día. El Festival Green Moon celebra la identidad, la música y la cultura del Caribe isleño.

Visita La Loma y San Luis para conocer de cerca esta cultura, y compra artesanías directamente a los artesanos locales.', 'https://images.unsplash.com/photo-1438032005730-c779502df39b?auto=format&fit=crop&w=1000&q=80', null, 1, true, '{"en":{"title":"Traditions","subtitle":"Raizal life","body":"The Raizal people are the native people of the islands. They keep Kriol, the Baptist faith —the First Baptist Church in La Loma is one of its oldest homes— and colorful Caribbean-style wooden houses.\n\nSmall-scale fishing, cooking with coconut and family gatherings around music are part of daily life. The Green Moon Festival celebrates the identity, music and culture of the island Caribbean.\n\nVisit La Loma and San Luis to experience this culture up close, and buy crafts directly from local artisans."},"pt":{"title":"Tradições"},"fr":{"title":"Traditions"},"ko":{"title":"전통"},"zh":{"title":"传统"},"ru":{"title":"Традиции"}}'::jsonb),
  ('bailes', 'culture', 'tile', 'Bailes', 'Música y movimiento', '💃', 'yellow', 'Los bailes tradicionales raizales vienen de los salones europeos y se mezclaron con el ritmo del Caribe: schottische, polka, mazurca, vals y cuadrilla se bailan en pareja, con violín, guitarra, mandolina, maracas y la tradicional "tináfono" (bajo de tina).

Hoy también suenan el calypso, el mento, la soca y el reggae. Pregunta en restaurantes y espacios culturales por presentaciones en vivo, sobre todo los fines de semana.', 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80', null, 2, true, '{"en":{"title":"Dances","subtitle":"Music and movement","body":"Traditional Raizal dances came from European ballrooms and mixed with Caribbean rhythm: schottische, polka, mazurka, waltz and quadrille are danced in pairs, with violin, guitar, mandolin, maracas and the traditional washtub bass.\n\nToday you will also hear calypso, mento, soca and reggae. Ask at restaurants and cultural venues about live shows, especially on weekends."},"pt":{"title":"Danças"},"fr":{"title":"Danses"},"ko":{"title":"춤"},"zh":{"title":"舞蹈"},"ru":{"title":"Танцы"}}'::jsonb),
  ('nights', 'culture', 'tile', 'San Andrés nights', 'La isla de noche', '🌙', 'blue', 'Cuando cae el sol, la peatonal de Spratt Bight se llena de música, comida y brisa de mar. Hay bares, clubs de playa y noches de reggae y calypso.

Disfruta con responsabilidad: nunca conduzcas después de tomar alcohol, usa transporte autorizado y cuida tus pertenencias.', 'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1000&q=80', 'descanso?cat=bares', 3, true, '{"en":{"title":"San Andrés nights","subtitle":"The island at night","body":"When the sun goes down, the Spratt Bight boardwalk fills with music, food and sea breeze. There are bars, beach clubs and reggae and calypso nights.\n\nEnjoy responsibly: never drive after drinking, use authorized transport and keep an eye on your belongings."},"pt":{"title":"Noites de San Andrés"},"fr":{"title":"Les nuits de San Andrés"},"ko":{"title":"산안드레스의 밤"},"zh":{"title":"圣安德烈斯之夜"},"ru":{"title":"Ночи Сан-Андреса"}}'::jsonb),
  ('kriol-traductor', 'kriol', 'tile', 'Traductor', 'Escribe o habla en tu idioma', '🔁', 'yellow', null, null, 'kriol', 1, true, '{"en":{"title":"Translator","subtitle":"Type or speak in your language"},"pt":{"title":"Tradutor"},"fr":{"title":"Traducteur"},"ko":{"title":"번역기"},"zh":{"title":"翻译器"},"ru":{"title":"Переводчик"}}'::jsonb),
  ('kriol-frases', 'kriol', 'tile', 'Frases turísticas', 'Aeropuerto, hotel, playa, emergencias…', '💬', 'blue', null, null, 'kriol?tab=frases', 2, true, '{"en":{"title":"Travel phrases","subtitle":"Airport, hotel, beach, emergencies…"},"pt":{"title":"Frases turísticas"},"fr":{"title":"Phrases touristiques"},"ko":{"title":"여행 문장"},"zh":{"title":"旅游常用语"},"ru":{"title":"Туристические фразы"}}'::jsonb),
  ('kriol-diccionario', 'kriol', 'tile', 'Diccionario', 'Palabras y expresiones', '📖', 'white', null, null, 'kriol?tab=diccionario', 3, true, '{"en":{"title":"Dictionary","subtitle":"Words and expressions"},"pt":{"title":"Dicionário"},"fr":{"title":"Dictionnaire"},"ko":{"title":"사전"},"zh":{"title":"词典"},"ru":{"title":"Словарь"}}'::jsonb),
  ('eat-local', 'gastronomia', 'tile', 'Come como local', 'Restaurantes recomendados', '🐟', 'blue', 'Te recomendamos restaurantes de comida típica isleña y de mar. Abre el mapa para ver dónde están, cómo llegar y qué tan cerca te quedan.', 'https://images.unsplash.com/photo-1615141982883-c7ad0e69fd62?auto=format&fit=crop&w=1000&q=80', 'descanso?cat=comida-local', 1, true, '{"en":{"title":"Eat like a local","subtitle":"Recommended restaurants","body":"Our picks for island and seafood restaurants. Open the map to see where they are, how to get there and how close they are to you."},"pt":{"title":"Coma como um local"},"fr":{"title":"Mangez comme un local"},"ko":{"title":"현지인처럼 먹기"},"zh":{"title":"像本地人一样吃"},"ru":{"title":"Ешьте как местные"}}'::jsonb)
on conflict (id) do nothing;

insert into public.banners (id, title, subtitle, cta_label, link, image_url, style, sort_order, active, i18n) values
  ('banner-itinerarios', 'Vive la isla a tu ritmo', 'Planes de playa, cultura y sabor listos para ti', 'Ver itinerarios', 'itinerarios', 'https://images.unsplash.com/photo-1506929562872-bb421503ef21?auto=format&fit=crop&w=1000&q=80', 'blue', 1, true, '{"en":{"title":"Live the island at your pace","subtitle":"Beach, culture and food plans ready for you","ctaLabel":"See itineraries"},"pt":{"title":"Viva a ilha no seu ritmo","subtitle":"Roteiros de praia, cultura e sabor prontos para você","ctaLabel":"Ver roteiros"},"fr":{"title":"Vivez l''île à votre rythme","subtitle":"Plage, culture et saveurs : des plans prêts pour vous","ctaLabel":"Voir les itinéraires"},"ko":{"title":"내 속도로 즐기는 섬","subtitle":"해변, 문화, 음식 일정이 준비되어 있어요","ctaLabel":"일정 보기"},"zh":{"title":"按自己的节奏畅游海岛","subtitle":"海滩、文化、美食行程已为你备好","ctaLabel":"查看行程"},"ru":{"title":"Остров в вашем ритме","subtitle":"Готовые планы: пляжи, культура и вкусы","ctaLabel":"Маршруты"}}'::jsonb),
  ('banner-kriol', 'Tak inna Kriol', 'Traductor turístico: habla con la comunidad raizal', 'Traducir', 'kriol', 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=1000&q=80', 'yellow', 2, true, '{"en":{"subtitle":"Travel translator: talk with the Raizal community","ctaLabel":"Translate"},"pt":{"subtitle":"Tradutor turístico: converse com a comunidade raizal","ctaLabel":"Traduzir"},"fr":{"subtitle":"Traducteur touristique : parlez avec la communauté raizal","ctaLabel":"Traduire"},"ko":{"subtitle":"여행 번역기: 라이살 공동체와 대화하세요","ctaLabel":"번역하기"},"zh":{"subtitle":"旅游翻译：与赖萨尔社区交流","ctaLabel":"翻译"},"ru":{"subtitle":"Туристический переводчик: общайтесь с райсалами","ctaLabel":"Перевести"}}'::jsonb)
on conflict (id) do nothing;

insert into public.rest_categories (id, name, emoji, color, sort_order, active, i18n) values
  ('recorrido', 'Recorrido sugerido', '🛺', '#1668f0', 1, true, '{"en":{"name":"Suggested route"},"pt":{"name":"Roteiro sugerido"},"fr":{"name":"Parcours suggéré"},"ko":{"name":"추천 코스"},"zh":{"name":"推荐路线"},"ru":{"name":"Рекомендуемый маршрут"}}'::jsonb),
  ('gasolineras', 'Gasolineras', '⛽', '#e0a100', 2, true, '{"en":{"name":"Gas stations"},"pt":{"name":"Postos de gasolina"},"fr":{"name":"Stations-service"},"ko":{"name":"주유소"},"zh":{"name":"加油站"},"ru":{"name":"Заправки"}}'::jsonb),
  ('parqueadero', 'Parqueadero', '🅿️', '#0b4fd8', 3, true, '{"en":{"name":"Parking"},"pt":{"name":"Estacionamento"},"fr":{"name":"Parking"},"ko":{"name":"주차장"},"zh":{"name":"停车场"},"ru":{"name":"Парковка"}}'::jsonb),
  ('restaurantes', 'Restaurantes', '🍽️', '#1668f0', 4, true, '{"en":{"name":"Restaurants"},"pt":{"name":"Restaurantes"},"fr":{"name":"Restaurants"},"ko":{"name":"식당"},"zh":{"name":"餐厅"},"ru":{"name":"Рестораны"}}'::jsonb),
  ('restaurantes-sur', 'Restaurantes del sur', '🐠', '#0e8fb3', 5, true, '{"en":{"name":"South of the island"},"pt":{"name":"Restaurantes do sul"},"fr":{"name":"Restaurants du sud"},"ko":{"name":"남부 식당"},"zh":{"name":"南部餐厅"},"ru":{"name":"Рестораны юга"}}'::jsonb),
  ('comida-local', 'Comida local', '🐟', '#f5b400', 6, true, '{"en":{"name":"Local food"},"pt":{"name":"Comida local"},"fr":{"name":"Cuisine locale"},"ko":{"name":"현지 음식"},"zh":{"name":"本地美食"},"ru":{"name":"Местная кухня"}}'::jsonb),
  ('beach-clubs', 'Clubs de playa', '🍹', '#0e8fb3', 7, true, '{"en":{"name":"Beach clubs"},"pt":{"name":"Clubes de praia"},"fr":{"name":"Clubs de plage"},"ko":{"name":"비치 클럽"},"zh":{"name":"海滩俱乐部"},"ru":{"name":"Пляжные клубы"}}'::jsonb),
  ('street-food', 'Street food', '🌮', '#e0a100', 8, true, '{"en":{"name":"Street food"},"pt":{"name":"Comida de rua"},"fr":{"name":"Street food"},"ko":{"name":"길거리 음식"},"zh":{"name":"街头小吃"},"ru":{"name":"Уличная еда"}}'::jsonb),
  ('desayunos', 'Desayunos', '🥞', '#f5b400', 9, true, '{"en":{"name":"Breakfast"},"pt":{"name":"Café da manhã"},"fr":{"name":"Petit-déjeuner"},"ko":{"name":"아침 식사"},"zh":{"name":"早餐"},"ru":{"name":"Завтраки"}}'::jsonb),
  ('bares', 'Bares', '🍸', '#0b4fd8', 10, true, '{"en":{"name":"Bars"},"pt":{"name":"Bares"},"fr":{"name":"Bars"},"ko":{"name":"바"},"zh":{"name":"酒吧"},"ru":{"name":"Бары"}}'::jsonb)
on conflict (id) do nothing;

insert into public.rest_points (id, name, category_id, note, phone, lat, lng, sort_order, active, i18n) values
  ('parqueadero-centro', 'Parqueadero zona centro (pago)', 'parqueadero', 'Parqueadero pago. No parquees en la vía de la zona centro.', null, 12.5845404, -81.693484, 1, true, '{"en":{"note":"Paid parking. Do not park on the street in the downtown area."}}'::jsonb),
  ('recorrido-letrero-i-love-san-andres', '1. Letrero I love San Andrés', 'recorrido', 'Atracción turística', null, 12.588913, -81.7003179, 1, true, '{}'::jsonb),
  ('recorrido-casa-museo-islena', '2. Casa Museo Isleña', 'recorrido', 'Museo', null, 12.5602589, -81.7291074, 2, true, '{}'::jsonb),
  ('recorrido-museo-cueva-de-morgan', '3. Museo Cueva de Morgan', 'recorrido', 'Museo', null, 12.5426162, -81.7293465, 3, true, '{}'::jsonb),
  ('recorrido-laguna-big-pond', '4. Laguna Big Pond', 'recorrido', 'Reserva natural', null, 12.548587, -81.7196114, 4, true, '{}'::jsonb),
  ('recorrido-el-mirador', '5. El Mirador', 'recorrido', 'Atracción turística', null, 12.5603759, -81.7169936, 5, true, '{}'::jsonb),
  ('recorrido-primera-iglesia-bautista', '6. Primera Iglesia Bautista', 'recorrido', 'Iglesia', null, 12.5618042, -81.7169099, 6, true, '{}'::jsonb),
  ('recorrido-mirador-i-love-sai', '7. Mirador I Love Sai', 'recorrido', 'Mirador', null, 12.5306953, -81.7356258, 7, true, '{}'::jsonb),
  ('recorrido-eco-parque-west-view', '8. Eco Parque West View', 'recorrido', 'Parque acuático', null, 12.5210032, -81.7290783, 8, true, '{}'::jsonb),
  ('recorrido-faro-oeste', '9. Faro Oeste', 'recorrido', 'Atracción turística', null, 12.5159735, -81.7296512, 9, true, '{}'::jsonb),
  ('recorrido-mirador-hoyo-soplador', '10. Mirador Hoyo Soplador', 'recorrido', 'Atracción turística', null, 12.4814156, -81.7312115, 10, true, '{}'::jsonb),
  ('recorrido-palm-road-calle-de-las-palmas', '11. Palm Road (calle de las palmas)', 'recorrido', 'Atracción turística', null, 12.4814152, -81.7277325, 11, true, '{}'::jsonb),
  ('recorrido-playa-charquitos', '12. Playa Charquitos', 'recorrido', 'Playa', null, 12.489808, -81.7227024, 12, true, '{}'::jsonb),
  ('recorrido-bengue-place', '13. Bengue Place', 'recorrido', 'Bar', null, 12.5803277, -81.6939296, 13, true, '{}'::jsonb),
  ('recorrido-playa-sound-bay', '14. Playa Sound Bay', 'recorrido', 'Playa', null, 12.5208523, -81.7137216, 14, true, '{}'::jsonb),
  ('recorrido-playa-yellow-moon', '15. Playa Yellow Moon', 'recorrido', 'Playa', null, 12.5287104, -81.7082184, 15, true, '{}'::jsonb),
  ('recorrido-jardin-botanico-de-san-andres', '16. Jardín Botánico de San Andrés', 'recorrido', 'Jardín botánico', null, 12.5374175, -81.7111135, 16, true, '{}'::jsonb),
  ('recorrido-rocky-cay', '17. Rocky Cay', 'recorrido', 'Playa', null, 12.5417536, -81.7018756, 17, true, '{}'::jsonb),
  ('recorrido-miss-vivid', '18. Miss Vivid', 'recorrido', 'Helados', null, 12.5526046, -81.7045225, 18, true, '{}'::jsonb),
  ('recorrido-ecofiwi', '19. Ecofiwi', 'recorrido', 'Kayak y canoa en el manglar', null, 12.561565, -81.708993, 19, true, '{}'::jsonb),
  ('recorrido-playa-spratt-bight', '20. Playa Spratt Bight', 'recorrido', 'Playa', null, 12.5839026, -81.6913506, 20, true, '{}'::jsonb),
  ('recorrido-simmer-down-guest-house', '21. Simmer Down Guest House', 'recorrido', 'Alojamiento', null, 12.5904987, -81.7032796, 21, true, '{}'::jsonb),
  ('gasolineras-estacion-de-servicio-texaco', 'Estación De Servicio Texaco', 'gasolineras', '★ 4,5 · Gasolinera', null, 12.5496429, -81.7310341, 1, true, '{}'::jsonb),
  ('gasolineras-estacion-de-servicio-texaco-2', 'Estación De Servicio Texaco', 'gasolineras', '★ 4,0 · Gasolinera', null, 12.5743579, -81.7076212, 2, true, '{}'::jsonb),
  ('gasolineras-estacion-de-servicio-texaco-2-2', 'Estación De Servicio Texaco', 'gasolineras', '★ 3,5 · Gasolinera', null, 12.5850031, -81.6974225, 3, true, '{}'::jsonb),
  ('gasolineras-nene-s-marina', 'Nene''s Marina', 'gasolineras', '★ 4,1 · Puerto deportivo', null, 12.5785675, -81.6979113, 4, true, '{}'::jsonb),
  ('restaurantes-serrana-marisqueria', 'Serrana Marisquería', 'restaurantes', '★ 4,7 · $60-120 k · Restaurante', null, 12.5802512, -81.6898083, 1, true, '{}'::jsonb),
  ('restaurantes-restaurante-varka-aquamare-hotel', 'Restaurante Varka Aquamare Hotel', 'restaurantes', '★ 4,5 · Restaurante', null, 12.5819249, -81.6915605, 2, true, '{}'::jsonb),
  ('restaurantes-la-regatta', 'La Regatta', 'restaurantes', '★ 4,6 · $80-200 k · Marisco', null, 12.5805203, -81.6915755, 3, true, '{}'::jsonb),
  ('restaurantes-casa-bonita-restaurante', 'Casa Bonita Restaurante', 'restaurantes', '★ 4,2 · Italiana', null, 12.5826337, -81.6918478, 4, true, '{}'::jsonb),
  ('restaurantes-wata-at-nattivo-collection-hotel', 'Wata at Nattivo Collection Hotel', 'restaurantes', '★ 3,7 · $60-160 k · Restaurante', null, 12.5826888, -81.6918772, 5, true, '{}'::jsonb),
  ('restaurantes-mediterraneo-pizzeria-sports-bar', 'Mediterraneo Pizzeria & Sports Bar', 'restaurantes', '★ 4,6 · $40.000-60.000 · Pizza', null, 12.5847912, -81.6969771, 6, true, '{}'::jsonb),
  ('restaurantes-hotel-casablanca-san-andres', 'Hotel Casablanca San Andrés', 'restaurantes', '★ 4,4 · Hotel', null, 12.5841096, -81.6924496, 7, true, '{}'::jsonb),
  ('restaurantes-sea-avenue-hotel', 'Sea Avenue Hotel', 'restaurantes', '★ 4,3 · Hotel', null, 12.5846355, -81.6952567, 8, true, '{}'::jsonb),
  ('restaurantes-restaurante-barbaro', 'Restaurante Bárbaro', 'restaurantes', '★ 4,2 · Cerrado temporalmente', null, 12.5803198, -81.6897892, 9, true, '{}'::jsonb),
  ('restaurantes-sushi-house', 'Sushi House', 'restaurantes', '★ 4,5 · $40.000-60.000 · Japonesa', null, 12.583599, -81.6921664, 10, true, '{}'::jsonb),
  ('restaurantes-peru-wok-san-andres', 'Perú Wok - San Andrés', 'restaurantes', '★ 4,6 · $60-140 k · Peruana', null, 12.5827225, -81.6887953, 11, true, '{}'::jsonb),
  ('restaurantes-el-peruano', 'EL PERUANO', 'restaurantes', '★ 4,6 · $40-140 k · Peruana', null, 12.585582, -81.6956796, 12, true, '{}'::jsonb),
  ('restaurantes-la-pizzetta-florio', 'La Pizzetta Florio', 'restaurantes', '★ 4,5 · $40.000-60.000 · Pizza', null, 12.5835156, -81.6922153, 13, true, '{}'::jsonb),
  ('restaurantes-restaurante-matza', 'Restaurante Matza', 'restaurantes', '★ 4,7 · $40.000-60.000 · Restaurante', null, 12.5832878, -81.696598, 14, true, '{}'::jsonb),
  ('restaurantes-sur-capi-beach-restaurant', 'Capi Beach Restaurant', 'restaurantes-sur', '★ 4,5 · $60-120 k · Restaurante · Comida de mar', null, 12.5212248, -81.7139935, 1, true, '{}'::jsonb),
  ('restaurantes-sur-rest-el-paraiso', 'Rest. El Paraíso', 'restaurantes-sur', '★ 4,2 · $60.000-80.000 · Restaurante · Comida de mar', null, 12.5216326, -81.7138715, 2, true, '{}'::jsonb),
  ('restaurantes-sur-restaurante-lydia', 'Restaurante Lydia', 'restaurantes-sur', '★ 4,4 · $40.000-60.000 · Restaurante · Comida de mar', null, 12.5262371, -81.7120892, 3, true, '{}'::jsonb),
  ('restaurantes-sur-booby-rock-ocean-club', 'Booby Rock Ocean Club', 'restaurantes-sur', '★ 3,8 · $40-100 k · Restaurante bar spa · Comida de mar, coctelería', null, 12.5111944, -81.7300226, 4, true, '{}'::jsonb),
  ('comida-local-pescadero', 'Pescadero', 'comida-local', '★ 3,6 · $40.000-60.000 · Restaurante', null, 12.5906548, -81.7007471, 1, true, '{}'::jsonb),
  ('comida-local-capitan-mandy', 'Capitán Mandy', 'comida-local', '★ 4,5 · $60.000-80.000 · Restaurante', null, 12.5808472, -81.6984828, 2, true, '{}'::jsonb),
  ('comida-local-restaurante-nikos-sea-food', 'Restaurante Nikos Sea Food', 'comida-local', '★ 4,3 · $60-160 k · Restaurante', null, 12.5821382, -81.6882326, 3, true, '{}'::jsonb),
  ('beach-clubs-massally-ocean-lounge', 'Massally Ocean Lounge', 'beach-clubs', '★ 4,0 · $40-160 k · Marisco', null, 12.5214313, -81.7287834, 1, true, '{}'::jsonb),
  ('beach-clubs-namaste-beach-club-restaurante-bar', 'Namaste Beach Club, Restaurante & Bar', 'beach-clubs', '★ 4,7 · Restaurante', null, 12.5436001, -81.7056922, 2, true, '{}'::jsonb),
  ('beach-clubs-playa-marrakech-club-de-playa', 'Playa Marrakech - Club de Playa', 'beach-clubs', '★ 3,6 · $40-100 k · Bar con música en directo', null, 12.5218613, -81.7139424, 3, true, '{}'::jsonb),
  ('beach-clubs-rocky-cay-restaurant-bar-beach', 'Rocky Cay Restaurant Bar & Beach', 'beach-clubs', '★ 4,3 · $40.000-80.000 · Restaurante', null, 12.5438318, -81.7041421, 4, true, '{}'::jsonb),
  ('beach-clubs-aqua-beach-club', 'Aqua Beach Club', 'beach-clubs', '★ 4,4 · $40-120 k · Restaurante', null, 12.5434388, -81.7049102, 5, true, '{}'::jsonb),
  ('street-food-barrita-burrito-san-andres', 'Barrita Burrito San Andrés', 'street-food', '★ 4,2 · $20.000-40.000 · Restaurante', null, 12.5838356, -81.6955996, 1, true, '{}'::jsonb),
  ('street-food-beer-station-san-andres', 'Beer Station - San Andrés', 'street-food', '★ 4,1 · $40.000-60.000 · Parrilla', null, 12.5833231, -81.6898043, 2, true, '{}'::jsonb),
  ('street-food-kokonut-cocina', 'Kokonut Cocina', 'street-food', '★ 4,6 · $40.000-60.000 · Restaurante', null, 12.5843922, -81.7006931, 3, true, '{}'::jsonb),
  ('street-food-nattivo-collection-hotel', 'Nattivo Collection Hotel', 'street-food', '★ 4,1 · Hotel', null, 12.58262, -81.691605, 4, true, '{}'::jsonb),
  ('street-food-sandwich-qbano-av-20-de-julio', 'Sándwich Qbano Av. 20 de Julio', 'street-food', '★ 4,0 · Cerrado temporalmente', null, 12.5856147, -81.6954148, 5, true, '{}'::jsonb),
  ('street-food-el-patio-food-and-drinks', 'El Patio Food and Drinks', 'street-food', '★ 4,0 · $40.000-60.000 · Restaurante', null, 12.5820733, -81.6920768, 6, true, '{}'::jsonb),
  ('street-food-hasbi', 'HASBI', 'street-food', '★ 4,4 · $40.000-60.000 · Restaurante', null, 12.5820654, -81.694531, 7, true, '{}'::jsonb),
  ('street-food-seaweed', 'Seaweed', 'street-food', '★ 4,4 · $20-100 k · Restaurante', null, 12.580882, -81.6947178, 8, true, '{}'::jsonb),
  ('street-food-shawarma-super-exito', 'Shawarma Súper Éxito', 'street-food', '★ 4,0 · $20.000-40.000 · Oriente Medio', null, 12.5845359, -81.6958172, 9, true, '{}'::jsonb),
  ('street-food-theran-co', 'Theran & Co', 'street-food', '★ 4,2 · $40.000-60.000 · Hamburguesa', null, 12.5836653, -81.6968759, 10, true, '{}'::jsonb),
  ('street-food-el-corral-san-andres', 'El Corral San Andrés', 'street-food', '★ 4,2 · $40.000-60.000 · Restaurante', null, 12.5832669, -81.6899324, 11, true, '{}'::jsonb),
  ('street-food-domino-s-san-andres', 'Domino''s San Andrés', 'street-food', '★ 4,1 · $20.000-60.000 · Pizza', null, 12.5856044, -81.6946268, 12, true, '{}'::jsonb),
  ('street-food-presto', 'Presto', 'street-food', '★ 3,8 · $40.000-60.000 · Restaurante', null, 12.5853056, -81.6939646, 13, true, '{}'::jsonb),
  ('street-food-subway', 'Subway', 'street-food', '★ 4,4 · $20.000-40.000 · Sándwiches', null, 12.5790061, -81.6984252, 14, true, '{}'::jsonb),
  ('street-food-subway-centro', 'Subway Centro', 'street-food', '★ 4,2 · $20.000-40.000 · Sándwiches', null, 12.5854799, -81.6943659, 15, true, '{}'::jsonb),
  ('desayunos-mintii-coffee-shop', 'Mintii Coffee Shop', 'desayunos', '★ 4,8 · $20.000-40.000 · Cafetería', null, 12.5833032, -81.6935184, 1, true, '{}'::jsonb),
  ('desayunos-sweet-avenue-by-marwa', 'Sweet Avenue by Marwa', 'desayunos', '★ 4,4 · Repostería', null, 12.5847223, -81.6952465, 2, true, '{}'::jsonb),
  ('desayunos-bite-me-desserts-sai', 'Bite Me Desserts SAI', 'desayunos', '★ 4,7 · Postres', null, 12.5808848, -81.6946789, 3, true, '{}'::jsonb),
  ('desayunos-bread-fruit', 'Bread Fruit', 'desayunos', '★ 4,2 · $20.000-40.000 · Cafetería', null, 12.5837304, -81.6923104, 4, true, '{}'::jsonb),
  ('desayunos-la-cordobesa', 'La Cordobesa', 'desayunos', '★ 4,4 · Cerrado temporalmente', null, 12.5810861, -81.6960144, 5, true, '{}'::jsonb),
  ('desayunos-juan-valdez-cafe-zona-rosa', 'Juan Valdez Café · Zona Rosa', 'desayunos', '★ 4,2 · $20.000-40.000 · Cafetería', null, 12.5831168, -81.6900713, 6, true, '{}'::jsonb),
  ('desayunos-juan-valdez-san-andres', 'Juan Valdez San Andrés', 'desayunos', '★ 4,0 · $20.000-40.000 · Cafetería', null, 12.582672, -81.6923977, 7, true, '{}'::jsonb),
  ('desayunos-aquamare-hotel', 'Aquamare Hotel', 'desayunos', '★ 4,6 · Hotel', null, 12.5819365, -81.6913921, 8, true, '{}'::jsonb),
  ('desayunos-mr-bono', 'Mr Bono', 'desayunos', '★ 3,6 · $1-20.000 · Panadería', null, 12.5815986, -81.6969268, 9, true, '{}'::jsonb),
  ('bares-restaurante-varka-aquamare-hotel', 'Restaurante Varka Aquamare Hotel', 'bares', '★ 4,5 · Restaurante', null, 12.5819249, -81.6915605, 1, true, '{}'::jsonb),
  ('bares-banzai-surf-bar', 'Banzai surf bar', 'bares', '★ 4,5 · $20.000-40.000 · Bar', null, 12.580814, -81.6940869, 2, true, '{}'::jsonb),
  ('bares-interstate-80s-food-drinks', 'Interstate 80s Food & Drinks', 'bares', '★ 4,5 · $40.000-60.000 · Restaurante', null, 12.5807947, -81.6941539, 3, true, '{}'::jsonb)
on conflict (id) do nothing;

insert into public.kriol_categories (id, name, emoji, sort_order, active, i18n) values
  ('saludos', 'Saludos y básicos', '👋', 1, true, '{"en":{"name":"Greetings & basics"},"pt":{"name":"Saudações e básico"},"fr":{"name":"Salutations"},"ko":{"name":"인사와 기본 표현"},"zh":{"name":"问候与基本用语"},"ru":{"name":"Приветствия"}}'::jsonb),
  ('aeropuerto', 'Aeropuerto', '✈️', 2, true, '{"en":{"name":"Airport"},"pt":{"name":"Aeroporto"},"fr":{"name":"Aéroport"},"ko":{"name":"공항"},"zh":{"name":"机场"},"ru":{"name":"Аэропорт"}}'::jsonb),
  ('hotel', 'Hotel', '🏨', 3, true, '{"en":{"name":"Hotel"},"pt":{"name":"Hotel"},"fr":{"name":"Hôtel"},"ko":{"name":"호텔"},"zh":{"name":"酒店"},"ru":{"name":"Отель"}}'::jsonb),
  ('restaurante', 'Restaurante', '🍽️', 4, true, '{"en":{"name":"Restaurant"},"pt":{"name":"Restaurante"},"fr":{"name":"Restaurant"},"ko":{"name":"식당"},"zh":{"name":"餐厅"},"ru":{"name":"Ресторан"}}'::jsonb),
  ('playa', 'Playa', '🏖️', 5, true, '{"en":{"name":"Beach"},"pt":{"name":"Praia"},"fr":{"name":"Plage"},"ko":{"name":"해변"},"zh":{"name":"海滩"},"ru":{"name":"Пляж"}}'::jsonb),
  ('transporte', 'Transporte', '🛺', 6, true, '{"en":{"name":"Transport"},"pt":{"name":"Transporte"},"fr":{"name":"Transport"},"ko":{"name":"교통"},"zh":{"name":"交通"},"ru":{"name":"Транспорт"}}'::jsonb),
  ('compras', 'Compras', '🛍️', 7, true, '{"en":{"name":"Shopping"},"pt":{"name":"Compras"},"fr":{"name":"Shopping"},"ko":{"name":"쇼핑"},"zh":{"name":"购物"},"ru":{"name":"Покупки"}}'::jsonb),
  ('emergencias', 'Emergencias', '🚑', 8, true, '{"en":{"name":"Emergencies"},"pt":{"name":"Emergências"},"fr":{"name":"Urgences"},"ko":{"name":"긴급 상황"},"zh":{"name":"紧急情况"},"ru":{"name":"Экстренные случаи"}}'::jsonb),
  ('vocabulario', 'Vocabulario', '📖', 9, true, '{"en":{"name":"Vocabulary"},"pt":{"name":"Vocabulário"},"fr":{"name":"Vocabulaire"},"ko":{"name":"어휘"},"zh":{"name":"词汇"},"ru":{"name":"Словарь"}}'::jsonb)
on conflict (id) do nothing;

insert into public.kriol_entries (id, kriol, pron, kind, category_id, tr, notes, audio_url, verified, sort_order, active) values
  ('k-helo', 'Helo', null, 'phrase', 'saludos', '{"es":"Hola","en":"Hello / Hi","fr":"Bonjour / Salut","pt":"Olá / Oi","de":"Hallo","it":"Ciao / Salve"}'::jsonb, null, null, false, 1, true),
  ('k-gud-maanin', 'Gud maanin', null, 'phrase', 'saludos', '{"es":"Buenos días","en":"Good morning","fr":"Bonjour","pt":"Bom dia","de":"Guten Morgen","it":"Buongiorno"}'::jsonb, null, null, false, 2, true),
  ('k-gud-aftanuun', 'Gud aftanuun', null, 'phrase', 'saludos', '{"es":"Buenas tardes","en":"Good afternoon","fr":"Bon après-midi","pt":"Boa tarde","de":"Guten Tag","it":"Buon pomeriggio"}'::jsonb, null, null, false, 3, true),
  ('k-gud-iivnin', 'Gud iivnin', null, 'phrase', 'saludos', '{"es":"Buenas noches (al llegar)","en":"Good evening","fr":"Bonsoir","pt":"Boa noite","de":"Guten Abend","it":"Buonasera"}'::jsonb, null, null, false, 4, true),
  ('k-gud-nait', 'Gud nait', null, 'phrase', 'saludos', '{"es":"Buenas noches (al despedirse)","en":"Good night","fr":"Bonne nuit","pt":"Boa noite","de":"Gute Nacht","it":"Buonanotte"}'::jsonb, null, null, false, 5, true),
  ('k-hou-yu-du', 'Hou yu du?', null, 'phrase', 'saludos', '{"es":"¿Cómo estás? / ¿Cómo está?","en":"How are you?","fr":"Comment ça va ? / Comment allez-vous ?","pt":"Como vai? / Como você está?","de":"Wie geht es dir? / Wie geht es Ihnen?","it":"Come stai? / Come sta?"}'::jsonb, null, null, false, 6, true),
  ('k-mi-gud-tengk-yu', 'Mi gud, tengk yu', null, 'phrase', 'saludos', '{"es":"Estoy bien, gracias","en":"I''m fine, thank you","fr":"Je vais bien, merci","pt":"Estou bem, obrigado","de":"Mir geht es gut, danke","it":"Sto bene, grazie"}'::jsonb, null, null, false, 7, true),
  ('k-we-yu-niem', 'We yu niem?', null, 'phrase', 'saludos', '{"es":"¿Cómo te llamas? / ¿Cómo se llama?","en":"What''s your name?","fr":"Comment tu t''appelles ? / Comment vous appelez-vous ?","pt":"Como você se chama? / Qual é o seu nome?","de":"Wie heißt du? / Wie heißen Sie?","it":"Come ti chiami? / Come si chiama?"}'::jsonb, null, null, false, 8, true),
  ('k-mi-niem', 'Mi niem...', null, 'phrase', 'saludos', '{"es":"Me llamo... / Mi nombre es...","en":"My name is...","fr":"Je m''appelle...","pt":"Meu nome é... / Eu me chamo...","de":"Ich heiße...","it":"Mi chiamo..."}'::jsonb, null, null, false, 9, true),
  ('k-nais-fi-miit-yu', 'Nais fi miit yu', null, 'phrase', 'saludos', '{"es":"Mucho gusto / Encantado de conocerte","en":"Nice to meet you","fr":"Enchanté","pt":"Muito prazer / Prazer em conhecer você","de":"Freut mich","it":"Piacere"}'::jsonb, null, null, false, 10, true),
  ('k-mi-kom-fram', 'Mi kom fram...', null, 'phrase', 'saludos', '{"es":"Soy de... / Vengo de...","en":"I come from... / I''m from...","fr":"Je viens de...","pt":"Eu sou de... / Venho de...","de":"Ich komme aus...","it":"Vengo da... / Sono di..."}'::jsonb, null, null, false, 11, true),
  ('k-mi-waahn', 'Mi waahn...', null, 'phrase', 'saludos', '{"es":"Quiero... / Me gustaría...","en":"I want... / I would like...","fr":"Je veux... / Je voudrais...","pt":"Eu quero... / Eu gostaria de...","de":"Ich möchte... / Ich will...","it":"Voglio... / Vorrei..."}'::jsonb, null, null, false, 12, true),
  ('k-tengk-yu', 'Tengk yu', null, 'phrase', 'saludos', '{"es":"Gracias","en":"Thank you / Thanks","fr":"Merci","pt":"Obrigado / Obrigada","de":"Danke","it":"Grazie"}'::jsonb, null, null, false, 13, true),
  ('k-tengk-yu-veri-moch', 'Tengk yu veri moch', null, 'phrase', 'saludos', '{"es":"Muchas gracias","en":"Thank you very much","fr":"Merci beaucoup","pt":"Muito obrigado / Muito obrigada","de":"Vielen Dank","it":"Grazie mille"}'::jsonb, null, null, false, 14, true),
  ('k-pliiz', 'Pliiz', null, 'phrase', 'saludos', '{"es":"Por favor","en":"Please","fr":"S''il vous plaît / S''il te plaît","pt":"Por favor","de":"Bitte","it":"Per favore"}'::jsonb, null, null, false, 15, true),
  ('k-eskyuuz-mi', 'Eskyuuz mi', null, 'phrase', 'saludos', '{"es":"Disculpe / Perdón / Permiso","en":"Excuse me / Sorry","fr":"Excusez-moi / Pardon","pt":"Com licença / Desculpe","de":"Entschuldigung","it":"Mi scusi / Scusa"}'::jsonb, null, null, false, 16, true),
  ('k-gud-bai', 'Gud bai', null, 'phrase', 'saludos', '{"es":"Adiós","en":"Goodbye / Bye","fr":"Au revoir","pt":"Tchau / Adeus","de":"Auf Wiedersehen / Tschüss","it":"Arrivederci"}'::jsonb, null, null, false, 17, true),
  ('k-si-yu-leta', 'Si yu leta', null, 'phrase', 'saludos', '{"es":"Hasta luego / Nos vemos","en":"See you later","fr":"À plus tard / À bientôt","pt":"Até logo / Até mais","de":"Bis später","it":"A dopo / Ci vediamo"}'::jsonb, null, null, false, 18, true),
  ('k-mi-no-andastan', 'Mi no andastan', null, 'phrase', 'saludos', '{"es":"No entiendo","en":"I don''t understand","fr":"Je ne comprends pas","pt":"Não entendo","de":"Ich verstehe nicht","it":"Non capisco"}'::jsonb, null, null, false, 19, true),
  ('k-yu-taak-ingglish', 'Yu taak Ingglish?', null, 'phrase', 'saludos', '{"es":"¿Hablas inglés? / ¿Habla inglés?","en":"Do you speak English?","fr":"Parlez-vous anglais ?","pt":"Você fala inglês?","de":"Sprechen Sie Englisch?","it":"Parla inglese?"}'::jsonb, null, null, false, 20, true),
  ('k-yu-taak-spanish', 'Yu taak Spanish?', null, 'phrase', 'saludos', '{"es":"¿Hablas español? / ¿Habla español?","en":"Do you speak Spanish?","fr":"Parlez-vous espagnol ?","pt":"Você fala espanhol?","de":"Sprechen Sie Spanisch?","it":"Parla spagnolo?"}'::jsonb, null, null, false, 21, true),
  ('k-taak-sloa-pliiz', 'Taak sloa, pliiz', null, 'phrase', 'saludos', '{"es":"Habla despacio, por favor","en":"Speak slowly, please","fr":"Parlez lentement, s''il vous plaît","pt":"Fale devagar, por favor","de":"Sprechen Sie bitte langsam","it":"Parli lentamente, per favore"}'::jsonb, null, null, false, 22, true),
  ('k-hou-yu-se-iina-kriol', 'Hou yu se ... iina Kriol?', null, 'phrase', 'saludos', '{"es":"¿Cómo se dice ... en kriol?","en":"How do you say ... in Kriol?","fr":"Comment dit-on ... en kriol ?","pt":"Como se diz ... em kriol?","de":"Wie sagt man ... auf Kriol?","it":"Come si dice ... in kriol?"}'::jsonb, null, null, false, 23, true),
  ('k-mi-no-nuo', 'Mi no nuo', null, 'phrase', 'saludos', '{"es":"No sé","en":"I don''t know","fr":"Je ne sais pas","pt":"Não sei","de":"Ich weiß nicht","it":"Non lo so"}'::jsonb, null, null, false, 24, true),
  ('k-kom-ya', 'Kom ya', null, 'phrase', 'saludos', '{"es":"Ven acá / Ven aquí","en":"Come here","fr":"Viens ici","pt":"Venha cá","de":"Komm her","it":"Vieni qui"}'::jsonb, null, null, false, 25, true),
  ('k-les-go', 'Les go', null, 'phrase', 'saludos', '{"es":"Vamos","en":"Let''s go","fr":"Allons-y","pt":"Vamos","de":"Lass uns gehen / Los geht''s","it":"Andiamo"}'::jsonb, null, null, false, 26, true),
  ('k-mi-waahn-go-a-di-eyapuot', 'Mi waahn go a di eyapuot', null, 'phrase', 'aeropuerto', '{"es":"Quiero ir al aeropuerto","en":"I want to go to the airport","fr":"Je veux aller à l''aéroport","pt":"Quero ir ao aeroporto","de":"Ich möchte zum Flughafen","it":"Voglio andare all''aeroporto"}'::jsonb, null, null, false, 27, true),
  ('k-wa-paat-mi-bagij-de', 'Wa paat mi bagij de?', null, 'phrase', 'aeropuerto', '{"es":"¿Dónde está mi equipaje?","en":"Where is my luggage?","fr":"Où sont mes bagages ?","pt":"Onde está minha bagagem?","de":"Wo ist mein Gepäck?","it":"Dov''è il mio bagaglio?"}'::jsonb, null, null, false, 28, true),
  ('k-mi-flait-liiv-at', 'Mi flait liiv at...', null, 'phrase', 'aeropuerto', '{"es":"Mi vuelo sale a las...","en":"My flight leaves at...","fr":"Mon vol part à...","pt":"Meu voo sai às...","de":"Mein Flug geht um...","it":"Il mio volo parte alle..."}'::jsonb, null, null, false, 29, true),
  ('k-wa-paat-mi-kyan-get-wan-taksi', 'Wa paat mi kyan get wan taksi?', null, 'phrase', 'aeropuerto', '{"es":"¿Dónde puedo tomar un taxi?","en":"Where can I get a taxi?","fr":"Où puis-je prendre un taxi ?","pt":"Onde posso pegar um táxi?","de":"Wo bekomme ich ein Taxi?","it":"Dove posso prendere un taxi?"}'::jsonb, null, null, false, 30, true),
  ('k-mi-de-pan-vakieshan', 'Mi de pan vakieshan', null, 'phrase', 'aeropuerto', '{"es":"Estoy de vacaciones","en":"I''m on vacation","fr":"Je suis en vacances","pt":"Estou de férias","de":"Ich bin im Urlaub","it":"Sono in vacanza"}'::jsonb, null, null, false, 31, true),
  ('k-mi-ha-wan-rizovieshan', 'Mi ha wan rizovieshan', null, 'phrase', 'hotel', '{"es":"Tengo una reserva","en":"I have a reservation","fr":"J''ai une réservation","pt":"Tenho uma reserva","de":"Ich habe eine Reservierung","it":"Ho una prenotazione"}'::jsonb, null, null, false, 32, true),
  ('k-yu-ha-wan-ruum-fi-tunait', 'Yu ha wan ruum fi tunait?', null, 'phrase', 'hotel', '{"es":"¿Tienen una habitación para esta noche?","en":"Do you have a room for tonight?","fr":"Avez-vous une chambre pour ce soir ?","pt":"Vocês têm um quarto para esta noite?","de":"Haben Sie ein Zimmer für heute Nacht?","it":"Avete una camera per stanotte?"}'::jsonb, null, null, false, 33, true),
  ('k-we-taim-brekfas', 'We taim brekfas?', null, 'phrase', 'hotel', '{"es":"¿A qué hora es el desayuno?","en":"What time is breakfast?","fr":"À quelle heure est le petit-déjeuner ?","pt":"A que horas é o café da manhã?","de":"Wann gibt es Frühstück?","it":"A che ora è la colazione?"}'::jsonb, null, null, false, 34, true),
  ('k-di-eya-kandishan-no-wok', 'Di eya kandishan no wok', null, 'phrase', 'hotel', '{"es":"El aire acondicionado no funciona","en":"The air conditioning doesn''t work","fr":"La climatisation ne marche pas","pt":"O ar-condicionado não funciona","de":"Die Klimaanlage funktioniert nicht","it":"L''aria condizionata non funziona"}'::jsonb, null, null, false, 35, true),
  ('k-mi-kyaan-fain-mi-kii', 'Mi kyaan fain mi kii', null, 'phrase', 'hotel', '{"es":"No encuentro mi llave","en":"I can''t find my key","fr":"Je ne trouve pas ma clé","pt":"Não encontro minha chave","de":"Ich finde meinen Schlüssel nicht","it":"Non trovo la mia chiave"}'::jsonb, null, null, false, 36, true),
  ('k-mi-hongri', 'Mi hongri', null, 'phrase', 'restaurante', '{"es":"Tengo hambre","en":"I''m hungry","fr":"J''ai faim","pt":"Estou com fome","de":"Ich habe Hunger","it":"Ho fame"}'::jsonb, null, null, false, 37, true),
  ('k-mi-waahn-si-di-menyu-pliiz', 'Mi waahn si di menyu, pliiz', null, 'phrase', 'restaurante', '{"es":"Quiero ver el menú, por favor / La carta, por favor","en":"I''d like to see the menu, please","fr":"Je voudrais voir le menu, s''il vous plaît","pt":"Quero ver o cardápio, por favor","de":"Die Speisekarte, bitte","it":"Vorrei vedere il menù, per favore"}'::jsonb, null, null, false, 38, true),
  ('k-we-yu-rekomen', 'We yu rekomen?', null, 'phrase', 'restaurante', '{"es":"¿Qué me recomienda? / ¿Qué recomiendas?","en":"What do you recommend?","fr":"Que me recommandez-vous ?","pt":"O que você recomenda?","de":"Was empfehlen Sie?","it":"Cosa mi consiglia?"}'::jsonb, null, null, false, 39, true),
  ('k-mi-waahn-rondon', 'Mi waahn rondon', null, 'phrase', 'restaurante', '{"es":"Quiero rondón","en":"I''d like rondón / I want rundown","fr":"Je voudrais du rondón","pt":"Quero rondón","de":"Ich möchte Rondón","it":"Vorrei il rondón"}'::jsonb, 'Plato típico raizal: pescado, caracol, plátano y yuca cocinados en leche de coco.', null, false, 40, true),
  ('k-wan-wata-pliiz', 'Wan wata, pliiz', null, 'phrase', 'restaurante', '{"es":"Un agua, por favor","en":"A water, please","fr":"Une eau, s''il vous plaît","pt":"Uma água, por favor","de":"Ein Wasser, bitte","it":"Un''acqua, per favore"}'::jsonb, null, null, false, 41, true),
  ('k-di-fuud-swiit', 'Di fuud swiit!', null, 'phrase', 'restaurante', '{"es":"¡La comida está deliciosa! / ¡Está muy rico!","en":"The food is delicious!","fr":"C''est délicieux !","pt":"A comida está deliciosa!","de":"Das Essen ist köstlich!","it":"Il cibo è delizioso!"}'::jsonb, null, null, false, 42, true),
  ('k-di-bil-pliiz', 'Di bil, pliiz', null, 'phrase', 'restaurante', '{"es":"La cuenta, por favor","en":"The bill, please / The check, please","fr":"L''addition, s''il vous plaît","pt":"A conta, por favor","de":"Die Rechnung, bitte","it":"Il conto, per favore"}'::jsonb, null, null, false, 43, true),
  ('k-mi-no-iit-miit', 'Mi no iit miit', null, 'phrase', 'restaurante', '{"es":"No como carne / Soy vegetariano","en":"I don''t eat meat / I''m vegetarian","fr":"Je ne mange pas de viande","pt":"Não como carne / Sou vegetariano","de":"Ich esse kein Fleisch","it":"Non mangio carne"}'::jsonb, null, null, false, 44, true),
  ('k-mi-alorjik-tu', 'Mi alorjik tu...', null, 'phrase', 'restaurante', '{"es":"Soy alérgico a... / Soy alérgica a...","en":"I''m allergic to...","fr":"Je suis allergique à...","pt":"Sou alérgico a...","de":"Ich bin allergisch gegen...","it":"Sono allergico a..."}'::jsonb, null, null, false, 45, true),
  ('k-wa-paat-di-biich-de', 'Wa paat di biich de?', null, 'phrase', 'playa', '{"es":"¿Dónde está la playa?","en":"Where is the beach?","fr":"Où est la plage ?","pt":"Onde fica a praia?","de":"Wo ist der Strand?","it":"Dov''è la spiaggia?"}'::jsonb, null, null, false, 46, true),
  ('k-di-sii-saif-fi-swim', 'Di sii saif fi swim?', null, 'phrase', 'playa', '{"es":"¿Es seguro nadar aquí? / ¿El mar es seguro para nadar?","en":"Is it safe to swim here?","fr":"Peut-on nager ici sans danger ?","pt":"É seguro nadar aqui?","de":"Kann man hier sicher schwimmen?","it":"È sicuro nuotare qui?"}'::jsonb, null, null, false, 47, true),
  ('k-hou-moch-fi-rent-wan-chier', 'Hou moch fi rent wan chier?', null, 'phrase', 'playa', '{"es":"¿Cuánto cuesta alquilar una silla?","en":"How much to rent a chair?","fr":"Combien coûte la location d''une chaise ?","pt":"Quanto custa alugar uma cadeira?","de":"Was kostet ein Liegestuhl?","it":"Quanto costa noleggiare una sedia?"}'::jsonb, null, null, false, 48, true),
  ('k-wen-di-bot-liiv', 'Wen di bot liiv?', null, 'phrase', 'playa', '{"es":"¿A qué hora sale la lancha?","en":"When does the boat leave?","fr":"Quand part le bateau ?","pt":"Quando sai o barco?","de":"Wann fährt das Boot ab?","it":"Quando parte la barca?"}'::jsonb, null, null, false, 49, true),
  ('k-wat-a-byuutiful-sii', 'Wat a byuutiful sii!', null, 'phrase', 'playa', '{"es":"¡Qué mar tan hermoso!","en":"What a beautiful sea!","fr":"Quelle belle mer !","pt":"Que mar lindo!","de":"Was für ein schönes Meer!","it":"Che mare bellissimo!"}'::jsonb, null, null, false, 50, true),
  ('k-ker-mi-tu-pliiz', 'Ker mi tu..., pliiz', null, 'phrase', 'transporte', '{"es":"Lléveme a..., por favor","en":"Take me to..., please","fr":"Emmenez-moi à..., s''il vous plaît","pt":"Leve-me até..., por favor","de":"Bringen Sie mich bitte zu...","it":"Mi porti a..., per favore"}'::jsonb, null, null, false, 51, true),
  ('k-hou-moch-fi-go-a-sentro', 'Hou moch fi go a sentro?', null, 'phrase', 'transporte', '{"es":"¿Cuánto cuesta ir al centro?","en":"How much to go downtown?","fr":"Combien pour aller au centre ?","pt":"Quanto custa ir ao centro?","de":"Was kostet es ins Zentrum?","it":"Quanto costa andare in centro?"}'::jsonb, null, null, false, 52, true),
  ('k-wa-paat-di-bos-stap', 'Wa paat di bos stap?', null, 'phrase', 'transporte', '{"es":"¿Dónde para el bus? / ¿Dónde está la parada del bus?","en":"Where is the bus stop?","fr":"Où est l''arrêt de bus ?","pt":"Onde fica o ponto de ônibus?","de":"Wo ist die Bushaltestelle?","it":"Dov''è la fermata dell''autobus?"}'::jsonb, null, null, false, 53, true),
  ('k-stap-ya-pliiz', 'Stap ya, pliiz', null, 'phrase', 'transporte', '{"es":"Pare aquí, por favor","en":"Stop here, please","fr":"Arrêtez-vous ici, s''il vous plaît","pt":"Pare aqui, por favor","de":"Halten Sie hier, bitte","it":"Si fermi qui, per favore"}'::jsonb, null, null, false, 54, true),
  ('k-mi-laas', 'Mi laas', null, 'phrase', 'transporte', '{"es":"Estoy perdido / Estoy perdida","en":"I''m lost","fr":"Je suis perdu","pt":"Estou perdido","de":"Ich habe mich verlaufen","it":"Mi sono perso"}'::jsonb, null, null, false, 55, true),
  ('k-hou-faar-ih-de', 'Hou faar ih de?', null, 'phrase', 'transporte', '{"es":"¿Qué tan lejos queda? / ¿Está lejos?","en":"How far is it?","fr":"C''est loin ?","pt":"Fica longe?","de":"Wie weit ist es?","it":"Quanto è lontano?"}'::jsonb, null, null, false, 56, true),
  ('k-hou-moch', 'Hou moch?', null, 'phrase', 'compras', '{"es":"¿Cuánto cuesta? / ¿Cuánto vale?","en":"How much is it?","fr":"Combien ça coûte ?","pt":"Quanto custa?","de":"Wie viel kostet das?","it":"Quanto costa?"}'::jsonb, null, null, false, 57, true),
  ('k-dat-tuu-dier', 'Dat tuu dier', null, 'phrase', 'compras', '{"es":"Es muy caro","en":"That''s too expensive","fr":"C''est trop cher","pt":"Isso é muito caro","de":"Das ist zu teuer","it":"È troppo caro"}'::jsonb, null, null, false, 58, true),
  ('k-yu-tek-kyaad', 'Yu tek kyaad?', null, 'phrase', 'compras', '{"es":"¿Aceptan tarjeta?","en":"Do you take cards?","fr":"Acceptez-vous la carte ?","pt":"Vocês aceitam cartão?","de":"Nehmen Sie Karte?","it":"Accettate la carta?"}'::jsonb, null, null, false, 59, true),
  ('k-mi-wuda-laik-dis-wan', 'Mi wuda laik dis wan', null, 'phrase', 'compras', '{"es":"Me gustaría este / Quiero este","en":"I''d like this one","fr":"Je voudrais celui-ci","pt":"Eu gostaria deste","de":"Ich hätte gern dieses","it":"Vorrei questo"}'::jsonb, null, null, false, 60, true),
  ('k-mi-jos-di-luk', 'Mi jos di luk', null, 'phrase', 'compras', '{"es":"Solo estoy mirando","en":"I''m just looking","fr":"Je regarde seulement","pt":"Só estou olhando","de":"Ich schaue nur","it":"Sto solo guardando"}'::jsonb, null, null, false, 61, true),
  ('k-help-mi-pliiz', 'Help mi, pliiz!', null, 'phrase', 'emergencias', '{"es":"¡Ayúdeme, por favor! / ¡Ayuda!","en":"Help me, please! / Help!","fr":"Aidez-moi, s''il vous plaît ! / Au secours !","pt":"Me ajude, por favor! / Socorro!","de":"Helfen Sie mir, bitte! / Hilfe!","it":"Mi aiuti, per favore! / Aiuto!"}'::jsonb, null, null, false, 62, true),
  ('k-kaal-wan-dakta', 'Kaal wan dakta!', null, 'phrase', 'emergencias', '{"es":"¡Llame a un médico!","en":"Call a doctor!","fr":"Appelez un médecin !","pt":"Chame um médico!","de":"Rufen Sie einen Arzt!","it":"Chiami un medico!"}'::jsonb, null, null, false, 63, true),
  ('k-wa-paat-di-haaspital-de', 'Wa paat di haaspital de?', null, 'phrase', 'emergencias', '{"es":"¿Dónde está el hospital?","en":"Where is the hospital?","fr":"Où est l''hôpital ?","pt":"Onde fica o hospital?","de":"Wo ist das Krankenhaus?","it":"Dov''è l''ospedale?"}'::jsonb, null, null, false, 64, true),
  ('k-kaal-di-polis', 'Kaal di polis!', null, 'phrase', 'emergencias', '{"es":"¡Llame a la policía!","en":"Call the police!","fr":"Appelez la police !","pt":"Chame a polícia!","de":"Rufen Sie die Polizei!","it":"Chiami la polizia!"}'::jsonb, null, null, false, 65, true),
  ('k-mi-sik', 'Mi sik', null, 'phrase', 'emergencias', '{"es":"Me siento enfermo / Estoy enfermo","en":"I feel sick / I''m sick","fr":"Je suis malade","pt":"Estou doente / Estou passando mal","de":"Mir geht es schlecht / Ich bin krank","it":"Mi sento male"}'::jsonb, null, null, false, 66, true),
  ('k-ih-hort-mi-ya', 'Ih hort mi ya', null, 'phrase', 'emergencias', '{"es":"Me duele aquí","en":"It hurts here","fr":"J''ai mal ici","pt":"Dói aqui","de":"Es tut hier weh","it":"Mi fa male qui"}'::jsonb, null, null, false, 67, true),
  ('k-mi-laas-mi-paaspuot', 'Mi laas mi paaspuot', null, 'phrase', 'emergencias', '{"es":"Perdí mi pasaporte","en":"I lost my passport","fr":"J''ai perdu mon passeport","pt":"Perdi meu passaporte","de":"Ich habe meinen Pass verloren","it":"Ho perso il passaporto"}'::jsonb, null, null, false, 68, true),
  ('k-yes', 'Yes', null, 'word', 'vocabulario', '{"es":"sí","en":"yes","fr":"oui","pt":"sim","de":"ja","it":"sì"}'::jsonb, null, null, false, 69, true),
  ('k-no', 'No', null, 'word', 'vocabulario', '{"es":"no","en":"no","fr":"non","pt":"não","de":"nein","it":"no"}'::jsonb, null, null, false, 70, true),
  ('k-mi', 'mi', null, 'word', 'vocabulario', '{"es":"yo / mí / mi","en":"I / me / my","fr":"je / moi / mon","pt":"eu / me / meu","de":"ich / mich / mein","it":"io / me / mio"}'::jsonb, null, null, false, 71, true),
  ('k-yu', 'yu', null, 'word', 'vocabulario', '{"es":"tú / usted / te","en":"you","fr":"tu / vous","pt":"você / tu","de":"du / Sie","it":"tu / lei"}'::jsonb, null, null, false, 72, true),
  ('k-ihn', 'ihn', null, 'word', 'vocabulario', '{"es":"él / ella","en":"he / she","fr":"il / elle","pt":"ele / ela","de":"er / sie","it":"lui / lei"}'::jsonb, null, null, false, 73, true),
  ('k-ih', 'ih', null, 'word', 'vocabulario', '{"es":"eso / ello (cosas)","en":"it","fr":"ça / il (chose)","pt":"isso","de":"es","it":"esso / ciò"}'::jsonb, null, null, false, 74, true),
  ('k-wi', 'wi', null, 'word', 'vocabulario', '{"es":"nosotros / nosotras","en":"we / us","fr":"nous","pt":"nós","de":"wir","it":"noi"}'::jsonb, null, null, false, 75, true),
  ('k-unu', 'unu', null, 'word', 'vocabulario', '{"es":"ustedes","en":"you (plural) / you all","fr":"vous","pt":"vocês","de":"ihr","it":"voi"}'::jsonb, null, null, false, 76, true),
  ('k-dehn', 'dehn', null, 'word', 'vocabulario', '{"es":"ellos / ellas","en":"they / them","fr":"ils / elles","pt":"eles / elas","de":"sie","it":"loro"}'::jsonb, null, null, false, 77, true),
  ('k-wan', 'wan', null, 'word', 'vocabulario', '{"es":"uno / un / una","en":"one / a","fr":"un / une","pt":"um / uma","de":"eins / ein","it":"uno / un"}'::jsonb, null, null, false, 78, true),
  ('k-tuu', 'tuu', null, 'word', 'vocabulario', '{"es":"dos","en":"two","fr":"deux","pt":"dois","de":"zwei","it":"due"}'::jsonb, null, null, false, 79, true),
  ('k-trii', 'trii', null, 'word', 'vocabulario', '{"es":"tres","en":"three","fr":"trois","pt":"três","de":"drei","it":"tre"}'::jsonb, null, null, false, 80, true),
  ('k-wata', 'wata', null, 'word', 'vocabulario', '{"es":"agua","en":"water","fr":"eau","pt":"água","de":"Wasser","it":"acqua"}'::jsonb, null, null, false, 81, true),
  ('k-fuud', 'fuud', null, 'word', 'vocabulario', '{"es":"comida","en":"food","fr":"nourriture","pt":"comida","de":"Essen","it":"cibo"}'::jsonb, null, null, false, 82, true),
  ('k-fish', 'fish', null, 'word', 'vocabulario', '{"es":"pescado / pez","en":"fish","fr":"poisson","pt":"peixe","de":"Fisch","it":"pesce"}'::jsonb, null, null, false, 83, true),
  ('k-rondon', 'rondon', null, 'word', 'vocabulario', '{"es":"rondón","en":"rondón / rundown","fr":"rondón","pt":"rondón","de":"Rondón","it":"rondón"}'::jsonb, 'Sopa espesa de pescado y caracol con leche de coco, el plato más típico de la isla.', null, false, 84, true),
  ('k-iit', 'iit', null, 'word', 'vocabulario', '{"es":"comer","en":"eat / to eat","fr":"manger","pt":"comer","de":"essen","it":"mangiare"}'::jsonb, null, null, false, 85, true),
  ('k-dringk', 'dringk', null, 'word', 'vocabulario', '{"es":"beber / tomar","en":"drink / to drink","fr":"boire","pt":"beber","de":"trinken","it":"bere"}'::jsonb, null, null, false, 86, true),
  ('k-biich', 'biich', null, 'word', 'vocabulario', '{"es":"playa","en":"beach","fr":"plage","pt":"praia","de":"Strand","it":"spiaggia"}'::jsonb, null, null, false, 87, true),
  ('k-sii', 'sii', null, 'word', 'vocabulario', '{"es":"mar","en":"sea","fr":"mer","pt":"mar","de":"Meer","it":"mare"}'::jsonb, null, null, false, 88, true),
  ('k-bot', 'bot', null, 'word', 'vocabulario', '{"es":"lancha / bote / barco","en":"boat","fr":"bateau","pt":"barco","de":"Boot","it":"barca"}'::jsonb, null, null, false, 89, true),
  ('k-ailan', 'ailan', null, 'word', 'vocabulario', '{"es":"isla","en":"island","fr":"île","pt":"ilha","de":"Insel","it":"isola"}'::jsonb, null, null, false, 90, true),
  ('k-son', 'son', null, 'word', 'vocabulario', '{"es":"sol","en":"sun","fr":"soleil","pt":"sol","de":"Sonne","it":"sole"}'::jsonb, null, null, false, 91, true),
  ('k-rien', 'rien', null, 'word', 'vocabulario', '{"es":"lluvia","en":"rain","fr":"pluie","pt":"chuva","de":"Regen","it":"pioggia"}'::jsonb, null, null, false, 92, true),
  ('k-moni', 'moni', null, 'word', 'vocabulario', '{"es":"dinero / plata","en":"money","fr":"argent","pt":"dinheiro","de":"Geld","it":"soldi"}'::jsonb, null, null, false, 93, true),
  ('k-fren', 'fren', null, 'word', 'vocabulario', '{"es":"amigo / amiga","en":"friend","fr":"ami / amie","pt":"amigo / amiga","de":"Freund / Freundin","it":"amico / amica"}'::jsonb, null, null, false, 94, true),
  ('k-hous', 'hous', null, 'word', 'vocabulario', '{"es":"casa","en":"house / home","fr":"maison","pt":"casa","de":"Haus","it":"casa"}'::jsonb, null, null, false, 95, true),
  ('k-ruum', 'ruum', null, 'word', 'vocabulario', '{"es":"habitación / cuarto","en":"room","fr":"chambre","pt":"quarto","de":"Zimmer","it":"camera"}'::jsonb, null, null, false, 96, true),
  ('k-piknini', 'piknini', null, 'word', 'vocabulario', '{"es":"niño / niña","en":"child / kid","fr":"enfant","pt":"criança","de":"Kind","it":"bambino / bambina"}'::jsonb, null, null, false, 97, true),
  ('k-uman', 'uman', null, 'word', 'vocabulario', '{"es":"mujer","en":"woman","fr":"femme","pt":"mulher","de":"Frau","it":"donna"}'::jsonb, null, null, false, 98, true),
  ('k-man', 'man', null, 'word', 'vocabulario', '{"es":"hombre","en":"man","fr":"homme","pt":"homem","de":"Mann","it":"uomo"}'::jsonb, null, null, false, 99, true),
  ('k-gud', 'gud', null, 'word', 'vocabulario', '{"es":"bueno / bien","en":"good / well","fr":"bon / bien","pt":"bom / bem","de":"gut","it":"buono / bene"}'::jsonb, null, null, false, 100, true),
  ('k-bad', 'bad', null, 'word', 'vocabulario', '{"es":"malo / mal","en":"bad","fr":"mauvais","pt":"ruim / mau","de":"schlecht","it":"cattivo / male"}'::jsonb, null, null, false, 101, true),
  ('k-hat', 'hat', null, 'word', 'vocabulario', '{"es":"caliente / calor","en":"hot","fr":"chaud","pt":"quente","de":"heiß","it":"caldo"}'::jsonb, null, null, false, 102, true),
  ('k-kuol', 'kuol', null, 'word', 'vocabulario', '{"es":"frío","en":"cold","fr":"froid","pt":"frio","de":"kalt","it":"freddo"}'::jsonb, null, null, false, 103, true),
  ('k-big', 'big', null, 'word', 'vocabulario', '{"es":"grande","en":"big","fr":"grand","pt":"grande","de":"groß","it":"grande"}'::jsonb, null, null, false, 104, true),
  ('k-likl', 'likl', null, 'word', 'vocabulario', '{"es":"pequeño / poquito","en":"little / small","fr":"petit","pt":"pequeno","de":"klein","it":"piccolo"}'::jsonb, null, null, false, 105, true),
  ('k-tudei', 'tudei', null, 'word', 'vocabulario', '{"es":"hoy","en":"today","fr":"aujourd''hui","pt":"hoje","de":"heute","it":"oggi"}'::jsonb, null, null, false, 106, true),
  ('k-tumaro', 'tumaro', null, 'word', 'vocabulario', '{"es":"mañana","en":"tomorrow","fr":"demain","pt":"amanhã","de":"morgen","it":"domani"}'::jsonb, null, null, false, 107, true),
  ('k-yestudei', 'yestudei', null, 'word', 'vocabulario', '{"es":"ayer","en":"yesterday","fr":"hier","pt":"ontem","de":"gestern","it":"ieri"}'::jsonb, null, null, false, 108, true),
  ('k-nou', 'nou', null, 'word', 'vocabulario', '{"es":"ahora","en":"now","fr":"maintenant","pt":"agora","de":"jetzt","it":"adesso / ora"}'::jsonb, null, null, false, 109, true),
  ('k-ya', 'ya', null, 'word', 'vocabulario', '{"es":"aquí / acá","en":"here","fr":"ici","pt":"aqui","de":"hier","it":"qui"}'::jsonb, null, null, false, 110, true),
  ('k-de', 'de', null, 'word', 'vocabulario', '{"es":"allá / allí","en":"there","fr":"là / là-bas","pt":"lá / ali","de":"dort","it":"là / lì"}'::jsonb, null, null, false, 111, true),
  ('k-taak', 'taak', null, 'word', 'vocabulario', '{"es":"hablar","en":"talk / speak","fr":"parler","pt":"falar","de":"sprechen","it":"parlare"}'::jsonb, null, null, false, 112, true),
  ('k-go', 'go', null, 'word', 'vocabulario', '{"es":"ir","en":"go / to go","fr":"aller","pt":"ir","de":"gehen","it":"andare"}'::jsonb, null, null, false, 113, true),
  ('k-kom', 'kom', null, 'word', 'vocabulario', '{"es":"venir","en":"come / to come","fr":"venir","pt":"vir","de":"kommen","it":"venire"}'::jsonb, null, null, false, 114, true),
  ('k-waahn', 'waahn', null, 'word', 'vocabulario', '{"es":"querer","en":"want / to want","fr":"vouloir","pt":"querer","de":"wollen","it":"volere"}'::jsonb, null, null, false, 115, true),
  ('k-lov', 'lov', null, 'word', 'vocabulario', '{"es":"amor / amar","en":"love","fr":"amour / aimer","pt":"amor / amar","de":"Liebe / lieben","it":"amore / amare"}'::jsonb, null, null, false, 116, true),
  ('k-dakta', 'dakta', null, 'word', 'vocabulario', '{"es":"médico / doctor","en":"doctor","fr":"médecin","pt":"médico","de":"Arzt","it":"medico"}'::jsonb, null, null, false, 117, true),
  ('k-haaspital', 'haaspital', null, 'word', 'vocabulario', '{"es":"hospital","en":"hospital","fr":"hôpital","pt":"hospital","de":"Krankenhaus","it":"ospedale"}'::jsonb, null, null, false, 118, true),
  ('k-polis', 'polis', null, 'word', 'vocabulario', '{"es":"policía","en":"police","fr":"police","pt":"polícia","de":"Polizei","it":"polizia"}'::jsonb, null, null, false, 119, true),
  ('k-taksi', 'taksi', null, 'word', 'vocabulario', '{"es":"taxi","en":"taxi","fr":"taxi","pt":"táxi","de":"Taxi","it":"taxi"}'::jsonb, null, null, false, 120, true),
  ('k-huu', 'huu', null, 'word', 'vocabulario', '{"es":"quién","en":"who","fr":"qui","pt":"quem","de":"wer","it":"chi"}'::jsonb, null, null, false, 121, true),
  ('k-we', 'we', null, 'word', 'vocabulario', '{"es":"qué","en":"what","fr":"quoi / que","pt":"o quê / que","de":"was","it":"che cosa"}'::jsonb, null, null, false, 122, true),
  ('k-wa-paat', 'wa paat', null, 'word', 'vocabulario', '{"es":"dónde","en":"where","fr":"où","pt":"onde","de":"wo","it":"dove"}'::jsonb, null, null, false, 123, true),
  ('k-hou', 'hou', null, 'word', 'vocabulario', '{"es":"cómo","en":"how","fr":"comment","pt":"como","de":"wie","it":"come"}'::jsonb, null, null, false, 124, true),
  ('k-wai', 'wai', null, 'word', 'vocabulario', '{"es":"por qué","en":"why","fr":"pourquoi","pt":"por quê","de":"warum","it":"perché"}'::jsonb, null, null, false, 125, true),
  ('k-wen', 'wen', null, 'word', 'vocabulario', '{"es":"cuándo","en":"when","fr":"quand","pt":"quando","de":"wann","it":"quando"}'::jsonb, null, null, false, 126, true),
  ('k-moch', 'moch', null, 'word', 'vocabulario', '{"es":"mucho (cantidad)","en":"much","fr":"beaucoup","pt":"muito","de":"viel","it":"molto"}'::jsonb, null, null, false, 127, true),
  ('k-plenti', 'plenti', null, 'word', 'vocabulario', '{"es":"mucho / bastante","en":"plenty / a lot","fr":"beaucoup","pt":"bastante","de":"viel / reichlich","it":"tanto / parecchio"}'::jsonb, null, null, false, 128, true),
  ('k-nof', 'nof', null, 'word', 'vocabulario', '{"es":"suficiente","en":"enough","fr":"assez","pt":"suficiente","de":"genug","it":"abbastanza"}'::jsonb, null, null, false, 129, true),
  ('k-gwain', 'gwain', null, 'word', 'vocabulario', '{"es":"va a / voy a","en":"going to","fr":"aller (futur proche)","pt":"vai / vou","de":"werden (bald)","it":"stare per"}'::jsonb, null, null, false, 130, true),
  ('k-don', 'don', null, 'word', 'vocabulario', '{"es":"ya / terminado","en":"already / finished / done","fr":"déjà / fini","pt":"já / terminado","de":"schon / fertig","it":"già / finito"}'::jsonb, null, null, false, 131, true),
  ('k-neva', 'neva', null, 'word', 'vocabulario', '{"es":"nunca","en":"never","fr":"jamais","pt":"nunca","de":"nie","it":"mai"}'::jsonb, null, null, false, 132, true),
  ('k-kyan', 'kyan', null, 'word', 'vocabulario', '{"es":"poder","en":"can","fr":"pouvoir","pt":"poder","de":"können","it":"potere"}'::jsonb, null, null, false, 133, true),
  ('k-kyaan', 'kyaan', null, 'word', 'vocabulario', '{"es":"no poder / no puedo","en":"cannot / can''t","fr":"ne pas pouvoir","pt":"não poder","de":"nicht können","it":"non potere"}'::jsonb, null, null, false, 134, true),
  ('k-nuo', 'nuo', null, 'word', 'vocabulario', '{"es":"saber / conocer","en":"know","fr":"savoir / connaître","pt":"saber / conhecer","de":"wissen / kennen","it":"sapere / conoscere"}'::jsonb, null, null, false, 135, true),
  ('k-gat', 'gat', null, 'word', 'vocabulario', '{"es":"tener","en":"have / got","fr":"avoir","pt":"ter","de":"haben","it":"avere"}'::jsonb, null, null, false, 136, true),
  ('k-nyam', 'nyam', null, 'word', 'vocabulario', '{"es":"comer","en":"eat","fr":"manger","pt":"comer","de":"essen","it":"mangiare"}'::jsonb, null, null, false, 137, true),
  ('k-kuk', 'kuk', null, 'word', 'vocabulario', '{"es":"cocinar","en":"cook","fr":"cuisiner","pt":"cozinhar","de":"kochen","it":"cucinare"}'::jsonb, null, null, false, 138, true),
  ('k-luk', 'luk', null, 'word', 'vocabulario', '{"es":"mirar / buscar","en":"look / look for","fr":"regarder / chercher","pt":"olhar / procurar","de":"schauen / suchen","it":"guardare / cercare"}'::jsonb, null, null, false, 139, true),
  ('k-tel', 'tel', null, 'word', 'vocabulario', '{"es":"decir / contar","en":"tell","fr":"dire / raconter","pt":"dizer / contar","de":"sagen / erzählen","it":"dire / raccontare"}'::jsonb, null, null, false, 140, true),
  ('k-ker', 'ker', null, 'word', 'vocabulario', '{"es":"llevar","en":"carry / take (someone)","fr":"porter / emmener","pt":"levar","de":"bringen / tragen","it":"portare"}'::jsonb, null, null, false, 141, true),
  ('k-piipl', 'piipl', null, 'word', 'vocabulario', '{"es":"gente / personas","en":"people","fr":"gens","pt":"pessoas / gente","de":"Leute","it":"gente"}'::jsonb, null, null, false, 142, true),
  ('k-langwij', 'langwij', null, 'word', 'vocabulario', '{"es":"idioma / lengua","en":"language","fr":"langue","pt":"idioma / língua","de":"Sprache","it":"lingua"}'::jsonb, null, null, false, 143, true),
  ('k-chorch', 'chorch', null, 'word', 'vocabulario', '{"es":"iglesia","en":"church","fr":"église","pt":"igreja","de":"Kirche","it":"chiesa"}'::jsonb, null, null, false, 144, true),
  ('k-suup', 'suup', null, 'word', 'vocabulario', '{"es":"sopa","en":"soup","fr":"soupe","pt":"sopa","de":"Suppe","it":"zuppa"}'::jsonb, null, null, false, 145, true),
  ('k-chiiz', 'chiiz', null, 'word', 'vocabulario', '{"es":"queso","en":"cheese","fr":"fromage","pt":"queijo","de":"Käse","it":"formaggio"}'::jsonb, null, null, false, 146, true),
  ('k-kangks', 'kangks', null, 'word', 'vocabulario', '{"es":"caracol de mar","en":"conch","fr":"lambi / conque","pt":"caramujo / concha","de":"Fechterschnecke","it":"strombo"}'::jsonb, null, null, false, 147, true),
  ('k-daag', 'daag', null, 'word', 'vocabulario', '{"es":"perro","en":"dog","fr":"chien","pt":"cachorro / cão","de":"Hund","it":"cane"}'::jsonb, null, null, false, 148, true),
  ('k-bwai', 'bwai', null, 'word', 'vocabulario', '{"es":"muchacho / niño","en":"boy","fr":"garçon","pt":"menino / rapaz","de":"Junge","it":"ragazzo"}'::jsonb, null, null, false, 149, true),
  ('k-gyal', 'gyal', null, 'word', 'vocabulario', '{"es":"muchacha / chica","en":"girl","fr":"fille","pt":"menina / moça","de":"Mädchen","it":"ragazza"}'::jsonb, null, null, false, 150, true),
  ('k-haat', 'haat', null, 'word', 'vocabulario', '{"es":"corazón","en":"heart","fr":"cœur","pt":"coração","de":"Herz","it":"cuore"}'::jsonb, null, null, false, 151, true),
  ('k-chrii', 'chrii', null, 'word', 'vocabulario', '{"es":"árbol","en":"tree","fr":"arbre","pt":"árvore","de":"Baum","it":"albero"}'::jsonb, null, null, false, 152, true),
  ('k-iina', 'iina', null, 'word', 'vocabulario', '{"es":"en / dentro de","en":"in / inside","fr":"dans","pt":"em / dentro de","de":"in","it":"in / dentro"}'::jsonb, null, null, false, 153, true),
  ('k-faahn', 'faahn', null, 'word', 'vocabulario', '{"es":"desde / de","en":"from","fr":"de / depuis","pt":"de / desde","de":"von / aus","it":"da"}'::jsonb, null, null, false, 154, true),
  ('k-wid', 'wid', null, 'word', 'vocabulario', '{"es":"con","en":"with","fr":"avec","pt":"com","de":"mit","it":"con"}'::jsonb, null, null, false, 155, true),
  ('k-bot-2', 'bot', null, 'word', 'vocabulario', '{"es":"pero","en":"but","fr":"mais","pt":"mas","de":"aber","it":"ma"}'::jsonb, null, null, false, 156, true),
  ('k-bikaaz', 'bikaaz', null, 'word', 'vocabulario', '{"es":"porque","en":"because","fr":"parce que","pt":"porque","de":"weil","it":"perché (causa)"}'::jsonb, null, null, false, 157, true),
  ('k-dis', 'dis', null, 'word', 'vocabulario', '{"es":"este / esto","en":"this","fr":"ce / cette","pt":"este / isto","de":"dieser / diese","it":"questo / questa"}'::jsonb, null, null, false, 158, true),
  ('k-dat', 'dat', null, 'word', 'vocabulario', '{"es":"ese / esa / eso","en":"that","fr":"ce / cela","pt":"esse / essa","de":"das / jener","it":"quello / quella"}'::jsonb, null, null, false, 159, true),
  ('k-di', 'di', null, 'word', 'vocabulario', '{"es":"el / la / los / las","en":"the","fr":"le / la / les","pt":"o / a / os / as","de":"der / die / das","it":"il / la"}'::jsonb, null, null, false, 160, true)
on conflict (id) do nothing;
