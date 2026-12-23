# Livingsai (antes San Andrés Explorer) — PWA

Guía turística instalable (PWA) para San Andrés Islas, hecha con React + Vite y conectada a Supabase.

**Publicada en:** https://livingsanandres.online/

## Pantallas
Bienvenida · Inicio · Itinerarios · Mi Ruta (mapa satelital con recorrido parada por parada) · Negocios prioritarios · Detalle de negocio con reservas · Mi Viaje (favoritos, reservas, mapa offline, asistente) · Panel Admin.

## Configurar la base de datos (una sola vez)
1. Supabase → **SQL Editor** → pega todo `supabase/schema.sql` → **Run**.
2. **Authentication → Users → Add user**: crea tu correo y contraseña (marca *Auto Confirm User*).
3. En el SQL Editor ejecuta, con tu correo:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'tu-correo@ejemplo.com'
   on conflict do nothing;
   ```
4. En la app: menú ☰ → **Acceso administrador**.
   La contraseña se cambia en Panel Admin → **Ajustes** → Cambiar contraseña.

Mientras la base de datos no esté configurada, la app funciona con los datos incluidos en `src/data/seed.js`.

## Desarrollo
```bash
npm install
npm run dev      # servidor local
npm run build    # versión de producción en dist/
```
Requiere Node.js 20.19 o superior.

## Publicación
Cada `git push` a `main` compila y publica automáticamente en GitHub Pages (`.github/workflows/deploy.yml`).
En *Settings → Pages* la fuente debe ser **GitHub Actions**. También funciona en Vercel o Netlify (detectan Vite solos).

## Dónde cambiar cosas
| Qué | Archivo |
| --- | --- |
| URL y llave de Supabase | `src/config.js` (o variables en `.env`, ver `.env.example`) |
| Datos de respaldo | `src/data/seed.js` |
| Respuestas del asistente | `src/lib/agent.js` |
| Estilos y colores | `src/styles.css` |
| Instalación / modo offline | `public/manifest.webmanifest`, `public/sw.js` |

La llave *publishable* de Supabase está pensada para ir en el navegador; la seguridad la dan las políticas RLS de `schema.sql` (los turistas solo leen y reservan; solo los administradores editan).

## Livingsai v3: contenido editable, mapa de descanso e idiomas

Ejecuta una sola vez `supabase/livingsai.sql` en el SQL Editor de Supabase. Crea las tablas `sections` (menú de inicio), `banners`, `rest_categories` y `rest_points` (mapa "¿Necesitas un descanso?") y les carga el contenido inicial.
Mientras no se ejecute, la app muestra el contenido de `src/data/content.js`, pero el Panel Admin no podrá guardar cambios.
Idiomas: español (por defecto), inglés, portugués, francés, coreano, mandarín y ruso (`src/lib/i18n.js`).

### Traductor Turístico Kriol Raizal (`#/kriol`)
- Traduce desde español, inglés, francés, portugués, alemán e italiano al kriol (y al revés), escribiendo o por voz (Web Speech API: Chrome, Edge, Safari).
- Usa el diccionario de las tablas `kriol_entries` y `kriol_categories`, no un traductor automático. Busca la frase exacta, luego una parecida y, si no la encuentra, traduce palabra por palabra.
- Pronunciación: si la entrada tiene un audio grabado por un hablante raizal (Panel Admin → Kriol → Grabar), se reproduce ese audio; si no, una voz sintética aproximada.
- Sin conexión: el diccionario queda guardado con el catálogo, y los audios se descargan a la caché `sax-audio`.
- El contenido inicial (`src/data/kriol.js`) está marcado como "pendiente de revisión". Debe revisarlo un hablante raizal antes de promocionarlo.

### Itinerario por días (`#/plan`)
- El cliente elige días (1 a 15), personas, ritmo, presupuesto y gustos; la app reparte los puntos del mapa "¿Necesitas un descanso?" en cada día con horario y gasto aproximados. Después puede mover, quitar o agregar cualquiera de los lugares.
- El cálculo está en `src/lib/planner.js` (sin red, funciona sin conexión) y se prueba con `npm test`.
- Precios: Panel Admin → Mapa → **Precios**. Se guardan en `app_settings` (`point_prices` y `plan_extras`). Mientras el admin no escriba un precio se usa el rango de la nota del punto; si no hay ninguno se muestra "Precio por confirmar".

### Analítica y clientes
Ejecuta una sola vez `supabase/analitica.sql` en el SQL Editor (después de `schema.sql` y `livingsai.sql`). Crea `analytics_events`, `clients` y `client_plans`.
- Panel Admin → Dashboard → **Analítica**: vistas, visitantes, itinerarios creados, pestañas más visitadas, países, dispositivos e idiomas.
- Panel Admin → Dashboard → **Clientes**: ver, editar y borrar los datos de quienes los dejaron en su itinerario.
- Privacidad: las visitas usan un número al azar por navegador, sin IP ni GPS. Los datos personales solo se guardan si el cliente acepta, y puede borrarlos desde su itinerario. Las visitas con sesión de administrador no se cuentan.

### Marketing (Panel Admin → Dashboard → **Marketing**, o la pestaña Marketing de la barra)
Ejecuta una sola vez `supabase/marketing.sql` en el SQL Editor (después de `analitica.sql`). Crea `promo_screens`, `promotions`, `geofences`, `push_subscriptions` y `push_campaigns`.
- **Banners de pantalla completa**: imagen (o video .mp4) que se ve al abrir la app durante los segundos que elige el admin; luego aparece la portada. Opción "Mostrar solo unas veces a cada usuario" (por defecto 2), botón Saltar opcional, enlace, fechas y vista previa.
- **Notificaciones push**: llegan aunque la app esté cerrada o minimizada a quienes tocaron "Activar avisos". En iPhone solo con la app instalada en la pantalla de inicio (iOS 16.4+). Botón "Enviarme una prueba" e historial de envíos.
- **Tours y ofertas**: tours, itinerarios u ofertas de los negocios aliados. Se ven en Inicio, Negocios y la ficha del negocio (`#/oferta/<id>`), con WhatsApp; se pueden enviar como push.
- **Geocercas**: círculo alrededor de un aliado; al entrar, el turista recibe "Estás cerca de…". Funciona con la app abierta o recién minimizada: un navegador no entrega la ubicación de una página cerrada (para eso haría falta una app nativa).
- **Ubicación de aliados**: Negocios → editar → mapa (puntero, GPS o enlace de Google Maps). Los turistas los ven en Negocios → Mapa y en la ficha de cada negocio.

El envío de push lo hace el Worker de Cloudflare `cloudflare/push-worker` (https://livingsai-push.santiagoroperosagra2025.workers.dev). Comprueba con Supabase que quien envía es administrador; no guarda datos. La llave privada VAPID es un secreto del Worker (`npx wrangler secret put VAPID_PRIVATE_KEY`); la pública está en `src/config.js` y `wrangler.toml`. Para volver a publicarlo: `cd cloudflare/push-worker && npx wrangler deploy`.

### Itinerarios del admin en la portada (Panel Admin → Dashboard → **Itinerarios**)
Ejecuta una sola vez `supabase/itinerarios.sql` en el SQL Editor. Agrega a los itinerarios "En la portada", precio y traducciones, y permite paradas de tres tipos.
- Crear, editar, ordenar, publicar (o dejar como borrador) y eliminar itinerarios. Cada parada puede ser un lugar, un punto del mapa de descanso o un negocio aliado, con una nota opcional (hora, qué incluye).
- Los marcados con ★ "En la portada" salen en Inicio, en la sección "Elige tu itinerario". Si no hay ninguno marcado, se muestran los 3 primeros. El turista lo abre, toca "Elegir este itinerario" y queda en Mi Ruta con el mapa.
- Se guarda todo junto (datos + paradas) con la función `save_itinerary`, que solo acepta administradores.
