// Conexión a Supabase. La llave "publishable" está pensada para usarse en el navegador:
// la seguridad la dan las políticas RLS definidas en supabase/schema.sql.
// Puedes sobrescribir estos valores con variables de entorno (ver .env.example).
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://bqiyybghnzjpnvkvntqg.supabase.co';
export const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_sq-MhdfPI3kddGGZsacMGw_DzsMrHJ_';
export const STORAGE_BUCKET = 'imagenes';
export const TILE_URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
export const STREET_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
export const ISLAND_CENTER = [12.55, -81.71];
// Notificaciones push: Worker de Cloudflare (cloudflare/push-worker) y su llave
// pública VAPID. La llave privada solo vive como secreto en el Worker.
export const PUSH_WORKER_URL = import.meta.env.VITE_PUSH_WORKER_URL || 'https://livingsai-push.santiagoroperosagra2025.workers.dev';
export const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY || 'BHPgBzWGXGK_23QPBjfDBOp6yIwgx4WpGszAdnHN4kBZJjl4nbIFNzo4S7k25udSa8sLB4BVvrFm9Hk6Z5HKa6c';
// Desarrollador: contacto para publicidad y negocios (WhatsApp con indicativo de Colombia).
export const DEV_CONTACT = { whatsapp: '573225137525', phoneLabel: '322 513 7525', email: 'dfurueta@hotmail.com' };
