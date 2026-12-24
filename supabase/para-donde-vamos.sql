-- Cambia el título de la página del mapa a "¿Para dónde vamos?" en todos los idiomas.
-- Ejecútalo una vez en el SQL Editor de Supabase. Conserva los demás textos.
update public.sections set
  title = '¿Para dónde vamos?',
  i18n = coalesce(i18n, '{}'::jsonb) || jsonb_build_object(
    'en', coalesce(i18n->'en', '{}'::jsonb) || '{"title":"Where are we going?"}'::jsonb,
    'pt', coalesce(i18n->'pt', '{}'::jsonb) || '{"title":"Para onde vamos?"}'::jsonb,
    'fr', coalesce(i18n->'fr', '{}'::jsonb) || '{"title":"On va où ?"}'::jsonb,
    'ko', coalesce(i18n->'ko', '{}'::jsonb) || '{"title":"어디로 갈까요?"}'::jsonb,
    'zh', coalesce(i18n->'zh', '{}'::jsonb) || '{"title":"我们去哪儿？"}'::jsonb,
    'ru', coalesce(i18n->'ru', '{}'::jsonb) || '{"title":"Куда поедем?"}'::jsonb
  )
where id = 'descanso';
