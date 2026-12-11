// Contenido inicial de Livingsai: menú "Living San Andrés", banners y mapa de
// descanso. Se usa cuando la base de datos todavía no tiene las tablas nuevas
// (ver supabase/livingsai.sql); todo se puede editar desde el Panel Admin.
import { IMG } from './seed.js';
import { REST_POINTS } from './restPoints.js';

const names = (en, pt, fr, ko, zh, ru) => ({ en, pt, fr, ko, zh, ru });
// Arma el campo i18n a partir de títulos por idioma y cuerpos opcionales.
const i18n = (titles, extra = {}) => Object.fromEntries(Object.entries(titles).map(([lang, title]) => [lang, { title, ...(extra[lang] || {}) }]));

export const SECTIONS = [
  // 1. Welcome to San Andrés
  {
    id: 'welcome', parentId: null, kind: 'tile', emoji: '👋', tone: 'yellow', sortOrder: 1, active: true,
    title: 'Bienvenido a San Andrés', subtitle: 'Conoce la isla antes de recorrerla', image: IMG.aerialCoast, link: '',
    body: 'San Andrés es una isla del Caribe colombiano rodeada por el famoso "mar de siete colores". Aquí la cultura raizal, el kriol, la música y la cocina de mar se viven en cada esquina.',
    i18n: i18n(names('Welcome to San Andrés', 'Bem-vindo a San Andrés', 'Bienvenue à San Andrés', '산안드레스에 오신 것을 환영합니다', '欢迎来到圣安德烈斯', 'Добро пожаловать на Сан-Андрес'), {
      en: { subtitle: 'Get to know the island before exploring it', body: 'San Andrés is an island in the Colombian Caribbean surrounded by the famous "sea of seven colors". Raizal culture, Kriol, music and seafood are part of everyday life here.' },
    }),
  },
  {
    id: 'historia', parentId: 'welcome', kind: 'tile', emoji: '📜', tone: 'blue', sortOrder: 1, active: true,
    title: 'Historia corta de San Andrés', subtitle: 'De refugio caribeño a destino del mundo', image: IMG.church, link: '',
    body: `San Andrés forma parte del archipiélago de San Andrés, Providencia y Santa Catalina, en el mar Caribe, mucho más cerca de Centroamérica que del continente colombiano.

En el siglo XVII llegaron colonos ingleses puritanos a las islas, y con ellos personas africanas esclavizadas. De esa mezcla nació el pueblo raizal, con su propia lengua —el kriol—, su fe bautista y una cultura caribeña única.

Durante siglos la isla vivió de la pesca, el coco y el comercio por mar. Las historias de piratas, como la leyenda del tesoro de Henry Morgan, siguen vivas en lugares como la Cueva de Morgan.

En 1822 el archipiélago se unió a la naciente República de Colombia. En 1953 fue declarado puerto libre, lo que impulsó el comercio y el turismo y trajo a muchas familias del continente.

La Constitución de 1991 reconoció al pueblo raizal y su lengua, y en el año 2000 la UNESCO declaró la Reserva de Biosfera Seaflower, que protege los arrecifes y el mar que rodean las islas.`,
    i18n: i18n(names('A short history of San Andrés', 'Breve história de San Andrés', 'Petite histoire de San Andrés', '산안드레스 짧은 역사', '圣安德烈斯简史', 'Краткая история Сан-Андреса'), {
      en: { subtitle: 'From Caribbean refuge to world destination', body: `San Andrés belongs to the archipelago of San Andrés, Providencia and Santa Catalina, in the Caribbean Sea, much closer to Central America than to mainland Colombia.

In the 17th century English Puritan settlers arrived on the islands, along with enslaved African people. From that mix came the Raizal people, with their own language —Kriol—, their Baptist faith and a unique Caribbean culture.

For centuries the island lived from fishing, coconuts and sea trade. Pirate stories, such as the legend of Henry Morgan's treasure, are still alive in places like Morgan's Cave.

In 1822 the archipelago joined the young Republic of Colombia. In 1953 it was declared a free port, which boosted trade and tourism and brought many families from the mainland.

The 1991 Constitution recognized the Raizal people and their language, and in 2000 UNESCO declared the Seaflower Biosphere Reserve, which protects the reefs and sea around the islands.` },
    }),
  },

  // 2. Explore the Island
  {
    id: 'explore', parentId: null, kind: 'tile', emoji: '🧭', tone: 'blue', sortOrder: 2, active: true,
    title: 'Explora la isla', subtitle: 'Sabores, lugares y planes', image: IMG.aerialBoats, link: '', body: '',
    i18n: i18n(names('Explore the Island', 'Explore a ilha', "Explorez l'île", '섬 둘러보기', '探索海岛', 'Исследуйте остров'), { en: { subtitle: 'Flavors, places and plans' } }),
  },
  {
    id: 'gastronomia', parentId: 'explore', kind: 'tile', emoji: '🍽️', tone: 'yellow', sortOrder: 1, active: true,
    title: 'Gastronomía', subtitle: 'El sabor del Caribe isleño', image: IMG.rondon, link: '',
    body: 'La cocina de San Andrés mezcla el mar, el coco y la herencia afrocaribeña. Prueba el rondón (sopa de pescado, caracol y bola de harina en leche de coco), el crab back (cangrejo gratinado), el pescado frito con patacón y los dulces de coco.',
    i18n: i18n(names('Gastronomy', 'Gastronomia', 'Gastronomie', '음식', '美食', 'Гастрономия'), {
      en: { subtitle: 'The taste of the island Caribbean', body: 'San Andrés cuisine blends the sea, coconut and Afro-Caribbean heritage. Try rondón (a fish, conch and dumpling soup in coconut milk), crab back, fried fish with patacón and coconut sweets.' },
    }),
  },
  {
    id: 'eat-local', parentId: 'gastronomia', kind: 'tile', emoji: '🐟', tone: 'blue', sortOrder: 1, active: true,
    title: 'Come como local', subtitle: 'Restaurantes recomendados', image: IMG.seafood, link: 'descanso?cat=comida-local',
    body: 'Te recomendamos restaurantes de comida típica isleña y de mar. Abre el mapa para ver dónde están, cómo llegar y qué tan cerca te quedan.',
    i18n: i18n(names('Eat like a local', 'Coma como um local', 'Mangez comme un local', '현지인처럼 먹기', '像本地人一样吃', 'Ешьте как местные'), {
      en: { subtitle: 'Recommended restaurants', body: 'Our picks for island and seafood restaurants. Open the map to see where they are, how to get there and how close they are to you.' },
    }),
  },
  {
    id: 'things-to-do', parentId: 'explore', kind: 'tile', emoji: '📍', tone: 'yellow', sortOrder: 2, active: true,
    title: 'Qué hacer', subtitle: 'Puntos turísticos', image: IMG.turquoiseTree, link: 'explorar', body: '',
    i18n: i18n(names('Things to do', 'O que fazer', 'Que faire', '즐길 거리', '玩什么', 'Чем заняться'), { en: { subtitle: 'Tourist spots' } }),
  },
  {
    id: 'planes', parentId: 'explore', kind: 'tile', emoji: '🗺️', tone: 'blue', sortOrder: 3, active: true,
    title: 'Itinerarios', subtitle: 'Planes listos para disfrutar', image: IMG.yacht, link: 'itinerarios', body: '',
    i18n: i18n(names('Itineraries', 'Roteiros', 'Itinéraires', '일정', '行程', 'Маршруты'), { en: { subtitle: 'Ready-made plans' } }),
  },

  // 3. Local culture
  {
    id: 'culture', parentId: null, kind: 'tile', emoji: '🪘', tone: 'yellow', sortOrder: 3, active: true,
    title: 'Cultura local', subtitle: 'Raíces raizales', image: IMG.colorful, link: '', body: '',
    i18n: i18n(names('Local culture', 'Cultura local', 'Culture locale', '현지 문화', '本地文化', 'Местная культура'), { en: { subtitle: 'Raizal roots' } }),
  },
  {
    id: 'tradiciones', parentId: 'culture', kind: 'tile', emoji: '🏡', tone: 'blue', sortOrder: 1, active: true,
    title: 'Tradiciones', subtitle: 'La vida raizal', image: IMG.church, link: '',
    body: `El pueblo raizal es el pueblo nativo de las islas. Conserva el kriol, la fe bautista —la Primera Iglesia Bautista de La Loma es una de sus casas más antiguas— y las casas de madera de estilo caribeño, pintadas de colores.

La pesca artesanal, la cocina con coco y las reuniones familiares alrededor de la música son parte del día a día. El Festival Green Moon celebra la identidad, la música y la cultura del Caribe isleño.

Visita La Loma y San Luis para conocer de cerca esta cultura, y compra artesanías directamente a los artesanos locales.`,
    i18n: i18n(names('Traditions', 'Tradições', 'Traditions', '전통', '传统', 'Традиции'), {
      en: { subtitle: 'Raizal life', body: `The Raizal people are the native people of the islands. They keep Kriol, the Baptist faith —the First Baptist Church in La Loma is one of its oldest homes— and colorful Caribbean-style wooden houses.

Small-scale fishing, cooking with coconut and family gatherings around music are part of daily life. The Green Moon Festival celebrates the identity, music and culture of the island Caribbean.

Visit La Loma and San Luis to experience this culture up close, and buy crafts directly from local artisans.` },
    }),
  },
  {
    id: 'bailes', parentId: 'culture', kind: 'tile', emoji: '💃', tone: 'yellow', sortOrder: 2, active: true,
    title: 'Bailes', subtitle: 'Música y movimiento', image: IMG.sunsetBeach, link: '',
    body: `Los bailes tradicionales raizales vienen de los salones europeos y se mezclaron con el ritmo del Caribe: schottische, polka, mazurca, vals y cuadrilla se bailan en pareja, con violín, guitarra, mandolina, maracas y la tradicional "tináfono" (bajo de tina).

Hoy también suenan el calypso, el mento, la soca y el reggae. Pregunta en restaurantes y espacios culturales por presentaciones en vivo, sobre todo los fines de semana.`,
    i18n: i18n(names('Dances', 'Danças', 'Danses', '춤', '舞蹈', 'Танцы'), {
      en: { subtitle: 'Music and movement', body: `Traditional Raizal dances came from European ballrooms and mixed with Caribbean rhythm: schottische, polka, mazurka, waltz and quadrille are danced in pairs, with violin, guitar, mandolin, maracas and the traditional washtub bass.

Today you will also hear calypso, mento, soca and reggae. Ask at restaurants and cultural venues about live shows, especially on weekends.` },
    }),
  },
  {
    id: 'nights', parentId: 'culture', kind: 'tile', emoji: '🌙', tone: 'blue', sortOrder: 3, active: true,
    title: 'San Andrés nights', subtitle: 'La isla de noche', image: IMG.terrace, link: 'descanso?cat=bares',
    body: `Cuando cae el sol, la peatonal de Spratt Bight se llena de música, comida y brisa de mar. Hay bares, clubs de playa y noches de reggae y calypso.

Disfruta con responsabilidad: nunca conduzcas después de tomar alcohol, usa transporte autorizado y cuida tus pertenencias.`,
    i18n: i18n(names('San Andrés nights', 'Noites de San Andrés', 'Les nuits de San Andrés', '산안드레스의 밤', '圣安德烈斯之夜', 'Ночи Сан-Андреса'), {
      en: { subtitle: 'The island at night', body: `When the sun goes down, the Spratt Bight boardwalk fills with music, food and sea breeze. There are bars, beach clubs and reggae and calypso nights.

Enjoy responsibly: never drive after drinking, use authorized transport and keep an eye on your belongings.` },
    }),
  },

  // 4. Tak inna Kriol
  {
    id: 'kriol', parentId: null, kind: 'tile', emoji: '🗣️', tone: 'blue', sortOrder: 4, active: true,
    title: 'Tak inna Kriol', subtitle: 'Habla como un isleño', image: IMG.palmTurquoise, link: '',
    body: `El kriol sanandresano es la lengua del pueblo raizal, de base inglesa y raíces africanas. La escritura varía; si tienes dudas, pregunta a un isleño cómo se dice. ¡Les encantará que lo intentes!

Gud maanin — Buenos días
Gud aftanuun — Buenas tardes
Gud nait — Buenas noches
Hou yu du? — ¿Cómo estás?
Mi gud, tanks — Estoy bien, gracias
We yu niem? — ¿Cómo te llamas?
Mi niem… — Me llamo…
Hou moch? — ¿Cuánto cuesta?
Tengk yu — Gracias
Si yu leta — Hasta luego`,
    i18n: i18n(names('Tak inna Kriol', 'Tak inna Kriol', 'Tak inna Kriol', 'Tak inna Kriol', 'Tak inna Kriol', 'Tak inna Kriol'), {
      en: { subtitle: 'Talk like an islander', body: `San Andrés Kriol is the language of the Raizal people, English-based with African roots. Spelling varies; if in doubt, ask an islander how to say it. They will love that you try!

Gud maanin — Good morning
Gud aftanuun — Good afternoon
Gud nait — Good night
Hou yu du? — How are you?
Mi gud, tanks — I'm fine, thanks
We yu niem? — What's your name?
Mi niem… — My name is…
Hou moch? — How much is it?
Tengk yu — Thank you
Si yu leta — See you later` },
    }),
  },
  {
    id: 'kriol-traductor', parentId: 'kriol', kind: 'tile', emoji: '🔁', tone: 'yellow', sortOrder: 1, active: true,
    title: 'Traductor', subtitle: 'Escribe o habla en tu idioma', image: '', link: 'kriol', body: '',
    i18n: i18n(names('Translator', 'Tradutor', 'Traducteur', '번역기', '翻译器', 'Переводчик'), { en: { subtitle: 'Type or speak in your language' } }),
  },
  {
    id: 'kriol-frases', parentId: 'kriol', kind: 'tile', emoji: '💬', tone: 'blue', sortOrder: 2, active: true,
    title: 'Frases turísticas', subtitle: 'Aeropuerto, hotel, playa, emergencias…', image: '', link: 'kriol?tab=frases', body: '',
    i18n: i18n(names('Travel phrases', 'Frases turísticas', 'Phrases touristiques', '여행 문장', '旅游常用语', 'Туристические фразы'), { en: { subtitle: 'Airport, hotel, beach, emergencies…' } }),
  },
  {
    id: 'kriol-diccionario', parentId: 'kriol', kind: 'tile', emoji: '📖', tone: 'white', sortOrder: 3, active: true,
    title: 'Diccionario', subtitle: 'Palabras y expresiones', image: '', link: 'kriol?tab=diccionario', body: '',
    i18n: i18n(names('Dictionary', 'Dicionário', 'Dictionnaire', '사전', '词典', 'Словарь'), { en: { subtitle: 'Words and expressions' } }),
  },

  // 5. Island tips
  {
    id: 'tips', parentId: null, kind: 'tile', emoji: '💡', tone: 'yellow', sortOrder: 5, active: true,
    title: 'Consejos de la isla', subtitle: 'Viaja tranquilo', image: IMG.palmsBeach, link: '',
    body: `☀️ El sol es fuerte: usa protector solar, gorra y toma agua con frecuencia.
💧 Prefiere agua embotellada.
🪸 No toques ni pises los corales y no alimentes a los peces.
🛺 Si alquilas buggy o moto: no parquees en la zona centro, usa el parqueadero pago y calcula la gasolina dentro de tu recorrido.
🌊 Las salidas en lancha dependen del estado del mar: confirma con operadores autorizados.
💵 Lleva algo de efectivo; no todos los negocios reciben tarjeta.
🚑 Emergencias: línea 123.`,
    i18n: i18n(names('Island tips', 'Dicas da ilha', "Conseils de l'île", '섬 여행 팁', '海岛小贴士', 'Советы по острову'), {
      en: { subtitle: 'Travel with peace of mind', body: `☀️ The sun is strong: wear sunscreen and a hat and drink water often.
💧 Prefer bottled water.
🪸 Don't touch or step on corals and don't feed the fish.
🛺 If you rent a buggy or scooter: don't park in the downtown area, use the paid parking lot and plan fuel within your route.
🌊 Boat trips depend on sea conditions: check with authorized operators.
💵 Carry some cash; not every business takes cards.
🚑 Emergencies: dial 123.` },
    }),
  },

  // Página del mapa "¿Necesitas un descanso?" (no aparece como tarjeta)
  {
    id: 'descanso', parentId: null, kind: 'page', emoji: '☕', tone: 'blue', sortOrder: 99, active: true,
    title: '¿Necesitas un descanso?', subtitle: 'Restaurantes, bares, gasolineras y más', image: '', link: '',
    body: `🛑 No parquees en la zona centro. Hay un parqueadero pago (búscalo en el mapa como "Parqueadero").
⛽ Calcula la gasolina dentro de tu recorrido.
🆘 Servicio de desvare a domicilio en toda la isla: +57 315 303 9469.`,
    i18n: i18n(names('Need a break?', 'Precisa de uma pausa?', "Besoin d'une pause ?", '잠깐 쉬어 갈까요?', '需要休息一下吗？', 'Нужен перерыв?'), {
      en: { subtitle: 'Restaurants, bars, gas stations and more', body: `🛑 Don't park in the downtown area. There is a paid parking lot (find it on the map as "Parking").
⛽ Plan fuel within your route.
🆘 Roadside assistance anywhere on the island: +57 315 303 9469.` },
    }),
  },
];

export const BANNERS = [
  {
    id: 'banner-itinerarios', title: 'Vive la isla a tu ritmo', subtitle: 'Planes de playa, cultura y sabor listos para ti', ctaLabel: 'Ver itinerarios', link: 'itinerarios',
    image: IMG.aerialBoats, style: 'blue', sortOrder: 1, active: true,
    i18n: {
      en: { title: 'Live the island at your pace', subtitle: 'Beach, culture and food plans ready for you', ctaLabel: 'See itineraries' },
      pt: { title: 'Viva a ilha no seu ritmo', subtitle: 'Roteiros de praia, cultura e sabor prontos para você', ctaLabel: 'Ver roteiros' },
      fr: { title: "Vivez l'île à votre rythme", subtitle: 'Plage, culture et saveurs : des plans prêts pour vous', ctaLabel: 'Voir les itinéraires' },
      ko: { title: '내 속도로 즐기는 섬', subtitle: '해변, 문화, 음식 일정이 준비되어 있어요', ctaLabel: '일정 보기' },
      zh: { title: '按自己的节奏畅游海岛', subtitle: '海滩、文化、美食行程已为你备好', ctaLabel: '查看行程' },
      ru: { title: 'Остров в вашем ритме', subtitle: 'Готовые планы: пляжи, культура и вкусы', ctaLabel: 'Маршруты' },
    },
  },
  {
    id: 'banner-kriol', title: 'Tak inna Kriol', subtitle: 'Traductor turístico: habla con la comunidad raizal', ctaLabel: 'Traducir', link: 'kriol',
    image: IMG.colorful, style: 'yellow', sortOrder: 2, active: true,
    i18n: {
      en: { subtitle: 'Travel translator: talk with the Raizal community', ctaLabel: 'Translate' },
      pt: { subtitle: 'Tradutor turístico: converse com a comunidade raizal', ctaLabel: 'Traduzir' },
      fr: { subtitle: 'Traducteur touristique : parlez avec la communauté raizal', ctaLabel: 'Traduire' },
      ko: { subtitle: '여행 번역기: 라이살 공동체와 대화하세요', ctaLabel: '번역하기' },
      zh: { subtitle: '旅游翻译：与赖萨尔社区交流', ctaLabel: '翻译' },
      ru: { subtitle: 'Туристический переводчик: общайтесь с райсалами', ctaLabel: 'Перевести' },
    },
  },
];

const cat = (id, name, emoji, color, sortOrder, tr) => ({ id, name, emoji, color, sortOrder, active: true, i18n: Object.fromEntries(Object.entries(tr).map(([k, v]) => [k, { name: v }])) });

export const REST_CATEGORIES = [
  cat('recorrido', 'Recorrido sugerido', '🛺', '#1668f0', 1, names('Suggested route', 'Roteiro sugerido', 'Parcours suggéré', '추천 코스', '推荐路线', 'Рекомендуемый маршрут')),
  cat('gasolineras', 'Gasolineras', '⛽', '#e0a100', 2, names('Gas stations', 'Postos de gasolina', 'Stations-service', '주유소', '加油站', 'Заправки')),
  cat('parqueadero', 'Parqueadero', '🅿️', '#0b4fd8', 3, names('Parking', 'Estacionamento', 'Parking', '주차장', '停车场', 'Парковка')),
  cat('restaurantes', 'Restaurantes', '🍽️', '#1668f0', 4, names('Restaurants', 'Restaurantes', 'Restaurants', '식당', '餐厅', 'Рестораны')),
  cat('restaurantes-sur', 'Restaurantes del sur', '🐠', '#0e8fb3', 5, names('South of the island', 'Restaurantes do sul', "Restaurants du sud", '남부 식당', '南部餐厅', 'Рестораны юга')),
  cat('comida-local', 'Comida local', '🐟', '#f5b400', 6, names('Local food', 'Comida local', 'Cuisine locale', '현지 음식', '本地美食', 'Местная кухня')),
  cat('beach-clubs', 'Clubs de playa', '🍹', '#0e8fb3', 7, names('Beach clubs', 'Clubes de praia', 'Clubs de plage', '비치 클럽', '海滩俱乐部', 'Пляжные клубы')),
  cat('street-food', 'Street food', '🌮', '#e0a100', 8, names('Street food', 'Comida de rua', 'Street food', '길거리 음식', '街头小吃', 'Уличная еда')),
  cat('desayunos', 'Desayunos', '🥞', '#f5b400', 9, names('Breakfast', 'Café da manhã', 'Petit-déjeuner', '아침 식사', '早餐', 'Завтраки')),
  cat('bares', 'Bares', '🍸', '#0b4fd8', 10, names('Bars', 'Bares', 'Bars', '바', '酒吧', 'Бары')),
];

export { REST_POINTS };
