# Livingsai (antes San Andrés Explorer) — PWA

Guía turística instalable (PWA) para San Andrés Islas, hecha con React + Vite y conectada a Supabase.

**Publicada en:** https://cashlessmot2026.github.io/guia/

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
