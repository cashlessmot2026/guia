// Traducciones de la interfaz. La clave es el texto en español y el valor la
// lista [inglés, portugués, francés, coreano, mandarín, ruso].
// Los textos que escribe el administrador (menú, banners, puntos del mapa) se
// traducen desde el Panel Admin en el campo "i18n" de cada registro.

export const LANGS = [
  { code: 'es', label: 'Español', flag: '🇨🇴', locale: 'es-CO' },
  { code: 'en', label: 'English', flag: '🇺🇸', locale: 'en-US' },
  { code: 'pt', label: 'Português', flag: '🇧🇷', locale: 'pt-BR' },
  { code: 'fr', label: 'Français', flag: '🇫🇷', locale: 'fr-FR' },
  { code: 'ko', label: '한국어', flag: '🇰🇷', locale: 'ko-KR' },
  { code: 'zh', label: '中文', flag: '🇨🇳', locale: 'zh-CN' },
  { code: 'ru', label: 'Русский', flag: '🇷🇺', locale: 'ru-RU' },
];
const ORDER = ['en', 'pt', 'fr', 'ko', 'zh', 'ru'];

const DICT = {
  // Marca y portada
  'Más que un souvenir, una experiencia': ["More than a souvenir. It's an experience", 'Mais que um souvenir, uma experiência', "Plus qu'un souvenir, une expérience", '기념품 그 이상, 하나의 경험', '不只是纪念品，更是一种体验', 'Больше, чем сувенир, — это впечатление'],
  // Frases de las tarjetas de la portada
  'Descubre la magia del Caribe': ['Discover the magic of the Caribbean', 'Descubra a magia do Caribe', 'Découvrez la magie des Caraïbes', '카리브해의 매력을 발견하세요', '发现加勒比的魅力', 'Откройте магию Карибов'],
  'Aventuras bajo el mar': ['Adventures under the sea', 'Aventuras no fundo do mar', 'Aventures sous la mer', '바닷속 모험', '海底探险', 'Приключения под водой'],
  'Vive nuestras raíces': ['Live our roots', 'Viva nossas raízes', 'Vivez nos racines', '우리의 뿌리를 경험하세요', '感受我们的根', 'Почувствуйте наши корни'],
  'Aprende nuestra lengua': ['Learn our language', 'Aprenda nosso idioma', 'Apprenez notre langue', '우리 말을 배워 보세요', '学习我们的语言', 'Выучите наш язык'],
  'Tips para tu viaje': ['Tips for your trip', 'Dicas para sua viagem', 'Conseils pour votre voyage', '여행 팁', '旅行小贴士', 'Советы для поездки'],
  'Tu guía para vivir San Andrés Islas': ['Your guide to living San Andrés Island', 'Seu guia para viver San Andrés', 'Votre guide pour vivre San Andrés', '산안드레스 섬을 즐기는 가이드', '畅游圣安德烈斯岛的指南', 'Ваш гид по острову Сан-Андрес'],
  'Comenzar': ['Start', 'Começar', 'Commencer', '시작하기', '开始', 'Начать'],
  'Elige tu idioma': ['Choose your language', 'Escolha seu idioma', 'Choisissez votre langue', '언어를 선택하세요', '选择语言', 'Выберите язык'],
  'Idioma': ['Language', 'Idioma', 'Langue', '언어', '语言', 'Язык'],

  // Inicio
  '¡Hola, {name}!': ['Hello, {name}!', 'Olá, {name}!', 'Bonjour, {name} !', '안녕하세요, {name}님!', '你好，{name}！', 'Привет, {name}!'],
  'Viajero': ['Traveler', 'Viajante', 'Voyageur', '여행자', '旅行者', 'Путешественник'],
  '¿Qué te gustaría hacer hoy?': ['What would you like to do today?', 'O que você gostaria de fazer hoje?', "Que voulez-vous faire aujourd'hui ?", '오늘 무엇을 하고 싶으세요?', '今天想做什么？', 'Чем хотите заняться сегодня?'],
  'Buscar lugares, actividades...': ['Search places, activities...', 'Buscar lugares, atividades...', 'Rechercher lieux, activités...', '장소, 활동 검색...', '搜索地点、活动……', 'Поиск мест, занятий...'],
  'Buscar': ['Search', 'Buscar', 'Rechercher', '검색', '搜索', 'Поиск'],
  'Recomendados para ti': ['Recommended for you', 'Recomendados para você', 'Recommandés pour vous', '추천 장소', '为你推荐', 'Рекомендуем вам'],
  'Ver más': ['See more', 'Ver mais', 'Voir plus', '더 보기', '查看更多', 'Ещё'],
  'Ver todos': ['See all', 'Ver todos', 'Voir tout', '모두 보기', '查看全部', 'Все'],
  'Negocios prioritarios': ['Featured businesses', 'Negócios em destaque', 'Commerces à la une', '추천 업체', '精选商家', 'Избранные заведения'],
  'Itinerarios para ti': ['Itineraries for you', 'Roteiros para você', 'Itinéraires pour vous', '추천 일정', '为你准备的行程', 'Маршруты для вас'],
  '{n} paradas': ['{n} stops', '{n} paradas', '{n} étapes', '{n}곳', '{n} 站', 'Остановок: {n}'],
  '¿Necesitas un descanso?': ['Need a break?', 'Precisa de uma pausa?', "Besoin d'une pause ?", '잠깐 쉬어 갈까요?', '需要休息一下吗？', 'Нужен перерыв?'],
  'Restaurantes, bares, gasolineras y más en el mapa': ['Restaurants, bars, gas stations and more on the map', 'Restaurantes, bares, postos de gasolina e mais no mapa', 'Restaurants, bars, stations-service et plus sur la carte', '지도에서 식당, 바, 주유소 등을 찾아보세요', '在地图上查找餐厅、酒吧、加油站等', 'Рестораны, бары, заправки и не только — на карте'],
  'Ver el mapa': ['Open the map', 'Ver o mapa', 'Voir la carte', '지도 보기', '查看地图', 'Открыть карту'],
  '¿Necesitas ayuda?': ['Need help?', 'Precisa de ajuda?', "Besoin d'aide ?", '도움이 필요하세요?', '需要帮助吗？', 'Нужна помощь?'],
  'Pregunta a nuestro Agente Turístico': ['Ask our travel assistant', 'Pergunte ao nosso assistente turístico', 'Demandez à notre assistant touristique', '여행 도우미에게 물어보세요', '咨询我们的旅游助手', 'Спросите нашего туристического помощника'],
  'Chatear ahora': ['Chat now', 'Conversar agora', 'Discuter', '채팅하기', '立即聊天', 'Написать'],
  'Reservar Ahora': ['Book now', 'Reservar agora', 'Réserver', '지금 예약', '立即预订', 'Забронировать'],
  'Abrir': ['Open', 'Abrir', 'Ouvrir', '열기', '打开', 'Открыть'],
  'Contenido en preparación.': ['Content coming soon.', 'Conteúdo em preparação.', 'Contenu bientôt disponible.', '콘텐츠 준비 중입니다.', '内容准备中。', 'Материал готовится.'],

  // Navegación
  'Inicio': ['Home', 'Início', 'Accueil', '홈', '首页', 'Главная'],
  'Itinerarios': ['Itineraries', 'Roteiros', 'Itinéraires', '일정', '行程', 'Маршруты'],
  'Mapa': ['Map', 'Mapa', 'Carte', '지도', '地图', 'Карта'],
  'Mi Viaje': ['My Trip', 'Minha Viagem', 'Mon voyage', '내 여행', '我的旅程', 'Моя поездка'],
  'Explorar lugares': ['Explore places', 'Explorar lugares', 'Explorer les lieux', '장소 둘러보기', '探索地点', 'Места'],
  'Mi Ruta': ['My Route', 'Minha Rota', 'Mon parcours', '내 경로', '我的路线', 'Мой маршрут'],
  'Negocios aliados': ['Partner businesses', 'Negócios parceiros', 'Commerces partenaires', '제휴 업체', '合作商家', 'Партнёры'],
  'Mis favoritos': ['My favorites', 'Meus favoritos', 'Mes favoris', '즐겨찾기', '我的收藏', 'Избранное'],
  'Mis reservas': ['My bookings', 'Minhas reservas', 'Mes réservations', '내 예약', '我的预订', 'Мои брони'],
  'Instalar aplicación': ['Install app', 'Instalar aplicativo', "Installer l'application", '앱 설치', '安装应用', 'Установить приложение'],
  'Acceso administrador': ['Admin access', 'Acesso administrador', 'Accès administrateur', '관리자 로그인', '管理员入口', 'Вход для администратора'],
  'Panel Admin': ['Admin panel', 'Painel Admin', 'Panneau admin', '관리자 패널', '管理面板', 'Панель администратора'],
  'Abrir menú': ['Open menu', 'Abrir menu', 'Ouvrir le menu', '메뉴 열기', '打开菜单', 'Открыть меню'],
  'Cerrar': ['Close', 'Fechar', 'Fermer', '닫기', '关闭', 'Закрыть'],
  'Volver': ['Back', 'Voltar', 'Retour', '뒤로', '返回', 'Назад'],
  'Notificaciones': ['Notifications', 'Notificações', 'Notifications', '알림', '通知', 'Уведомления'],
  'No tienes notificaciones nuevas.': ['You have no new notifications.', 'Você não tem notificações novas.', "Vous n'avez pas de nouvelles notifications.", '새 알림이 없습니다.', '没有新通知。', 'Новых уведомлений нет.'],
  'Recorrido en curso': ['Tour in progress', 'Passeio em andamento', 'Parcours en cours', '진행 중인 일정', '行程进行中', 'Маршрут в процессе'],
  'Tu siguiente parada es {name}.': ['Your next stop is {name}.', 'Sua próxima parada é {name}.', 'Votre prochaine étape : {name}.', '다음 장소는 {name}입니다.', '下一站：{name}。', 'Следующая остановка — {name}.'],
  'Consejo de tu guía': ['Guide tip', 'Dica do seu guia', 'Conseil de votre guide', '가이드 팁', '导游小贴士', 'Совет гида'],
  'Lleva agua, gorra y protector solar. Haz pausas a la sombra.': ['Bring water, a hat and sunscreen. Take breaks in the shade.', 'Leve água, boné e protetor solar. Faça pausas na sombra.', "Emportez de l'eau, une casquette et de la crème solaire. Faites des pauses à l'ombre.", '물, 모자, 자외선 차단제를 챙기고 그늘에서 쉬세요.', '带上水、帽子和防晒霜，在阴凉处休息。', 'Возьмите воду, кепку и солнцезащитный крем. Отдыхайте в тени.'],
  'Sin conexión · mostrando datos guardados': ['Offline · showing saved data', 'Sem conexão · mostrando dados salvos', 'Hors ligne · données enregistrées', '오프라인 · 저장된 정보 표시 중', '离线 · 显示已保存的数据', 'Нет сети · показаны сохранённые данные'],

  // Instalar
  'Instalar la app': ['Install the app', 'Instalar o app', "Installer l'app", '앱 설치하기', '安装应用', 'Установить приложение'],
  'Para dispositivos iPhone: puedes descargar la app y colocarla como acceso directo.': ['For iPhone devices: you can download the app and place it as a shortcut.', 'Para dispositivos iPhone: você pode baixar o app e colocá-lo como atalho.', "Pour les iPhone : vous pouvez télécharger l'app et la placer comme raccourci.", 'iPhone 사용자: 앱을 다운로드하여 바로가기로 추가할 수 있습니다.', 'iPhone 用户：您可以下载应用并将其设为快捷方式。', 'Для iPhone: вы можете скачать приложение и добавить его как ярлык.'],
  'Toca Compartir y elige “Añadir a pantalla de inicio”.': ['Tap Share and choose “Add to Home Screen”.', 'Toque em Compartilhar e escolha “Adicionar à Tela de Início”.', "Touchez Partager puis « Sur l'écran d'accueil ».", '공유를 누르고 “홈 화면에 추가”를 선택하세요.', '点击“分享”，选择“添加到主屏幕”。', 'Нажмите «Поделиться» и выберите «На экран “Домой”».'],
  'Abre el menú ⋮ y elige “Instalar aplicación”.': ['Open the ⋮ menu and choose “Install app”.', 'Abra o menu ⋮ e escolha “Instalar aplicativo”.', "Ouvrez le menu ⋮ et choisissez « Installer l'application ».", '⋮ 메뉴에서 “앱 설치”를 선택하세요.', '打开 ⋮ 菜单，选择“安装应用”。', 'Откройте меню ⋮ и выберите «Установить приложение».'],
  'Usa el icono de instalación en la barra de direcciones.': ['Use the install icon in the address bar.', 'Use o ícone de instalação na barra de endereço.', "Utilisez l'icône d'installation dans la barre d'adresse.", '주소창의 설치 아이콘을 누르세요.', '使用地址栏中的安装图标。', 'Нажмите значок установки в адресной строке.'],
  'Instalar app': ['Install app', 'Instalar app', "Installer l'app", '앱 설치', '安装应用', 'Установить'],
  'Preparando instalación…': ['Getting ready to install…', 'Preparando a instalação…', "Préparation de l'installation…", '설치 준비 중…', '正在准备安装…', 'Подготовка к установке…'],
  'Instálala gratis: abre más rápido, ocupa poco espacio y funciona sin internet.': ['Install it for free: it opens faster, takes little space and works offline.', 'Instale grátis: abre mais rápido, ocupa pouco espaço e funciona sem internet.', "Installez-la gratuitement : elle s'ouvre plus vite, prend peu de place et marche hors ligne.", '무료로 설치하세요: 더 빨리 열리고, 공간을 적게 차지하며, 인터넷 없이도 작동합니다.', '免费安装：打开更快，占用空间小，离线也能用。', 'Установите бесплатно: открывается быстрее, занимает мало места и работает без интернета.'],
  'Si el botón no se activa, abre el menú ⋮ de Chrome y toca “Instalar aplicación”.': ['If the button stays disabled, open the Chrome ⋮ menu and tap “Install app”.', 'Se o botão não ativar, abra o menu ⋮ do Chrome e toque em “Instalar app”.', "Si le bouton ne s'active pas, ouvrez le menu ⋮ de Chrome et touchez « Installer l'application ».", '버튼이 활성화되지 않으면 Chrome의 ⋮ 메뉴에서 “앱 설치”를 누르세요.', '如果按钮无法点击，请打开 Chrome 的 ⋮ 菜单并点击“安装应用”。', 'Если кнопка не активна, откройте меню ⋮ в Chrome и нажмите «Установить приложение».'],
  'En iPhone la app se instala desde Safari en 3 pasos:': ['On iPhone, install the app from Safari in 3 steps:', 'No iPhone, instale o app pelo Safari em 3 passos:', "Sur iPhone, installez l'app depuis Safari en 3 étapes :", 'iPhone에서는 Safari에서 3단계로 설치합니다:', '在 iPhone 上，用 Safari 三步安装：', 'На iPhone приложение устанавливается из Safari за 3 шага:'],
  'Toca el botón Compartir': ['Tap the Share button', 'Toque no botão Compartilhar', 'Touchez le bouton Partager', '공유 버튼을 누르세요', '点击“分享”按钮', 'Нажмите кнопку «Поделиться»'],
  'Elige “Añadir a pantalla de inicio”.': ['Choose “Add to Home Screen”.', 'Escolha “Adicionar à Tela de Início”.', "Choisissez « Sur l'écran d'accueil ».", '“홈 화면에 추가”를 선택하세요.', '选择“添加到主屏幕”。', 'Выберите «На экран “Домой”».'],
  'Toca “Añadir”. ¡Listo!': ['Tap “Add”. Done!', 'Toque em “Adicionar”. Pronto!', 'Touchez « Ajouter ». C’est fait !', '“추가”를 누르면 끝!', '点击“添加”，完成！', 'Нажмите «Добавить». Готово!'],
  'Ya estás usando Livingsai como app instalada.': ['You are already using Livingsai as an installed app.', 'Você já está usando o Livingsai como app instalado.', "Vous utilisez déjà Livingsai comme app installée.", '이미 설치된 앱으로 Livingsai를 사용 중입니다.', '你已经在使用已安装的 Livingsai 应用。', 'Вы уже используете Livingsai как установленное приложение.'],
  'Este navegador no permite instalar apps. Abre esta página en Chrome (Android) o Safari (iPhone).': ['This browser cannot install apps. Open this page in Chrome (Android) or Safari (iPhone).', 'Este navegador não instala apps. Abra esta página no Chrome (Android) ou Safari (iPhone).', "Ce navigateur ne peut pas installer d'apps. Ouvrez cette page dans Chrome (Android) ou Safari (iPhone).", '이 브라우저에서는 앱을 설치할 수 없습니다. Chrome(Android) 또는 Safari(iPhone)에서 여세요.', '此浏览器无法安装应用。请在 Chrome（安卓）或 Safari（iPhone）中打开此页面。', 'Этот браузер не умеет устанавливать приложения. Откройте страницу в Chrome (Android) или Safari (iPhone).'],
  'Copiar enlace': ['Copy link', 'Copiar link', 'Copier le lien', '링크 복사', '复制链接', 'Скопировать ссылку'],
  'Enlace copiado': ['Link copied', 'Link copiado', 'Lien copié', '링크 복사됨', '链接已复制', 'Ссылка скопирована'],
  'Lleva Livingsai en tu celular': ['Take Livingsai on your phone', 'Leve o Livingsai no seu celular', 'Emportez Livingsai sur votre téléphone', '휴대폰에 Livingsai를 담아가세요', '把 Livingsai 装进手机', 'Livingsai у вас в телефоне'],
  'Ábrela como app, incluso sin internet.': ['Open it as an app, even offline.', 'Abra como app, mesmo sem internet.', 'Ouvrez-la comme une app, même hors ligne.', '인터넷 없이도 앱처럼 여세요.', '像应用一样打开，离线也可以。', 'Открывайте как приложение, даже без интернета.'],
  '¡Livingsai quedó instalada en tu teléfono!': ['Livingsai is now installed on your phone!', 'O Livingsai foi instalado no seu celular!', 'Livingsai est installée sur votre téléphone !', 'Livingsai가 휴대폰에 설치되었습니다!', 'Livingsai 已安装到你的手机！', 'Livingsai установлено на ваш телефон!'],
  'Computador (Chrome / Edge)': ['Computer (Chrome / Edge)', 'Computador (Chrome / Edge)', 'Ordinateur (Chrome / Edge)', '컴퓨터 (Chrome / Edge)', '电脑（Chrome / Edge）', 'Компьютер (Chrome / Edge)'],
  'Entendido': ['Got it', 'Entendi', 'Compris', '확인', '知道了', 'Понятно'],

  // Asistente
  'Asistente Turístico': ['Travel assistant', 'Assistente turístico', 'Assistant touristique', '여행 도우미', '旅游助手', 'Туристический помощник'],
  'Tu guía de San Andrés · en línea': ['Your San Andrés guide · online', 'Seu guia de San Andrés · online', 'Votre guide de San Andrés · en ligne', '산안드레스 가이드 · 온라인', '你的圣安德烈斯向导 · 在线', 'Ваш гид по Сан-Андресу · онлайн'],
  'Pregúntale a tu guía...': ['Ask your guide...', 'Pergunte ao seu guia...', 'Posez votre question...', '가이드에게 물어보세요...', '向导游提问……', 'Спросите гида...'],
  'Enviar': ['Send', 'Enviar', 'Envoyer', '보내기', '发送', 'Отправить'],
  'El asistente responde en español. Confirma horarios y estado del mar con operadores locales.': ['The assistant replies in Spanish. Check schedules and sea conditions with local operators.', 'O assistente responde em espanhol. Confirme horários e condições do mar com operadores locais.', "L'assistant répond en espagnol. Vérifiez horaires et état de la mer auprès des opérateurs locaux.", '도우미는 스페인어로 답합니다. 시간과 바다 상황은 현지 업체에 확인하세요.', '助手使用西班牙语回答。请向当地运营商确认时间和海况。', 'Помощник отвечает по-испански. Уточняйте расписание и состояние моря у местных операторов.'],
  'Asistente IA': ['AI assistant', 'Assistente IA', 'Assistant IA', 'AI 도우미', 'AI 助手', 'ИИ-помощник'],

  // Toasts
  'Itinerario agregado a Mi Ruta': ['Itinerary added to My Route', 'Roteiro adicionado à Minha Rota', 'Itinéraire ajouté à Mon parcours', '일정이 내 경로에 추가되었습니다', '行程已加入我的路线', 'Маршрут добавлен'],
  'Tu ruta personalizada está lista': ['Your custom route is ready', 'Sua rota personalizada está pronta', 'Votre parcours personnalisé est prêt', '나만의 경로가 준비되었습니다', '你的自定义路线已就绪', 'Ваш маршрут готов'],
  'Ya está en tu ruta': ['Already on your route', 'Já está na sua rota', 'Déjà dans votre parcours', '이미 경로에 있습니다', '已在路线中', 'Уже в маршруте'],
  '{name} agregado a tu ruta': ['{name} added to your route', '{name} adicionado à sua rota', '{name} ajouté à votre parcours', '{name}이(가) 경로에 추가되었습니다', '已将 {name} 加入路线', '{name} добавлено в маршрут'],
  'Quitado de favoritos': ['Removed from favorites', 'Removido dos favoritos', 'Retiré des favoris', '즐겨찾기에서 삭제됨', '已取消收藏', 'Удалено из избранного'],
  'Guardado en favoritos': ['Saved to favorites', 'Salvo nos favoritos', 'Ajouté aux favoris', '즐겨찾기에 저장됨', '已收藏', 'Добавлено в избранное'],
  'Enlace copiado': ['Link copied', 'Link copiado', 'Lien copié', '링크가 복사되었습니다', '链接已复制', 'Ссылка скопирована'],
  '¡Parada cumplida: {a}! Bebe agua, busca sombra y reaplica protector solar. Tu siguiente destino es {b}.': ['Stop completed: {a}! Drink water, find some shade and reapply sunscreen. Your next destination is {b}.', 'Parada concluída: {a}! Beba água, procure sombra e reaplique o protetor solar. Seu próximo destino é {b}.', 'Étape terminée : {a} ! Buvez de l’eau, cherchez l’ombre et remettez de la crème solaire. Prochaine destination : {b}.', '{a} 완료! 물을 마시고 그늘에서 쉬며 자외선 차단제를 다시 바르세요. 다음 목적지는 {b}입니다.', '{a} 已完成！喝点水，找个阴凉处，补涂防晒霜。下一站是 {b}。', 'Остановка «{a}» пройдена! Попейте воды, отдохните в тени и обновите крем от солнца. Следующая точка — {b}.'],

  // Categorías de lugares
  'Playas': ['Beaches', 'Praias', 'Plages', '해변', '海滩', 'Пляжи'],
  'Snorkel y Buceo': ['Snorkeling & Diving', 'Snorkel e Mergulho', 'Snorkeling et plongée', '스노클링·다이빙', '浮潜与潜水', 'Снорклинг и дайвинг'],
  'Cultura y Tradición': ['Culture & Tradition', 'Cultura e Tradição', 'Culture et tradition', '문화와 전통', '文化与传统', 'Культура и традиции'],
  'Gastronomía': ['Gastronomy', 'Gastronomia', 'Gastronomie', '음식', '美食', 'Гастрономия'],
  'Compras': ['Shopping', 'Compras', 'Shopping', '쇼핑', '购物', 'Покупки'],
  'Tours': ['Tours', 'Passeios', 'Excursions', '투어', '游览', 'Экскурсии'],
  'Naturaleza': ['Nature', 'Natureza', 'Nature', '자연', '自然', 'Природа'],

  // Explorar / lugares
  'Explorar': ['Explore', 'Explorar', 'Explorer', '둘러보기', '探索', 'Обзор'],
  'Todo': ['All', 'Tudo', 'Tout', '전체', '全部', 'Все'],
  'Todos': ['All', 'Todos', 'Tous', '전체', '全部', 'Все'],
  'Lugares': ['Places', 'Lugares', 'Lieux', '장소', '地点', 'Места'],
  'Sin resultados': ['No results', 'Sem resultados', 'Aucun résultat', '결과 없음', '没有结果', 'Ничего не найдено'],
  'Prueba con otra palabra o categoría.': ['Try another word or category.', 'Tente outra palavra ou categoria.', 'Essayez un autre mot ou une autre catégorie.', '다른 단어나 카테고리를 시도해 보세요.', '换个关键词或类别试试。', 'Попробуйте другое слово или категорию.'],
  'Agregar a mi ruta': ['Add to my route', 'Adicionar à minha rota', 'Ajouter à mon parcours', '내 경로에 추가', '加入我的路线', 'Добавить в маршрут'],
  'A mi ruta': ['To my route', 'À minha rota', 'À mon parcours', '경로에 추가', '加入路线', 'В маршрут'],
  'Lugar': ['Place', 'Lugar', 'Lieu', '장소', '地点', 'Место'],
  'Lugar no encontrado': ['Place not found', 'Lugar não encontrado', 'Lieu introuvable', '장소를 찾을 수 없습니다', '未找到地点', 'Место не найдено'],
  'Puede que ya no esté disponible.': ['It may no longer be available.', 'Talvez não esteja mais disponível.', "Il n'est peut-être plus disponible.", '더 이상 이용할 수 없을 수 있습니다.', '可能已不再提供。', 'Возможно, оно больше недоступно.'],
  'Cómo llegar': ['Directions', 'Como chegar', 'Itinéraire', '길찾기', '导航', 'Как добраться'],
  'Compartir': ['Share', 'Compartilhar', 'Partager', '공유', '分享', 'Поделиться'],
  'Descripción': ['Description', 'Descrição', 'Description', '설명', '介绍', 'Описание'],
  'Aliados recomendados': ['Recommended partners', 'Parceiros recomendados', 'Partenaires recommandés', '추천 제휴 업체', '推荐合作商家', 'Рекомендуемые партнёры'],
  'Favorito': ['Favorite', 'Favorito', 'Favori', '즐겨찾기', '收藏', 'Избранное'],
  'Mis Favoritos': ['My Favorites', 'Meus Favoritos', 'Mes favoris', '즐겨찾기', '我的收藏', 'Избранное'],
  'Aún no tienes favoritos': ['No favorites yet', 'Você ainda não tem favoritos', "Pas encore de favoris", '아직 즐겨찾기가 없습니다', '还没有收藏', 'В избранном пока пусто'],
  'Toca el corazón en un lugar o negocio para guardarlo aquí.': ['Tap the heart on a place or business to save it here.', 'Toque no coração de um lugar ou negócio para salvá-lo aqui.', 'Touchez le cœur d’un lieu ou commerce pour l’enregistrer ici.', '장소나 업체의 하트를 눌러 저장하세요.', '点击地点或商家的爱心即可收藏到这里。', 'Нажмите на сердечко, чтобы сохранить место здесь.'],
  'Quitar de favoritos': ['Remove from favorites', 'Remover dos favoritos', 'Retirer des favoris', '즐겨찾기에서 삭제', '取消收藏', 'Удалить из избранного'],
  'Mis Reservas': ['My Bookings', 'Minhas Reservas', 'Mes réservations', '내 예약', '我的预订', 'Мои брони'],
  'Sin reservas todavía': ['No bookings yet', 'Nenhuma reserva ainda', 'Aucune réservation', '아직 예약이 없습니다', '还没有预订', 'Броней пока нет'],
  'Reserva tours, mesas y experiencias con nuestros aliados.': ['Book tours, tables and experiences with our partners.', 'Reserve passeios, mesas e experiências com nossos parceiros.', 'Réservez visites, tables et expériences auprès de nos partenaires.', '제휴 업체에서 투어, 식당, 체험을 예약하세요.', '向我们的合作商家预订游览、餐位和体验。', 'Бронируйте туры, столики и впечатления у партнёров.'],
  'Ver aliados': ['See partners', 'Ver parceiros', 'Voir les partenaires', '제휴 업체 보기', '查看合作商家', 'Партнёры'],
  '{n} persona(s)': ['{n} person(s)', '{n} pessoa(s)', '{n} personne(s)', '{n}명', '{n} 人', 'Человек: {n}'],

  // Itinerarios
  'Planes creados para ti': ['Plans made for you', 'Planos criados para você', 'Des plans pensés pour vous', '당신을 위한 일정', '为你定制的计划', 'Планы для вас'],
  'Filtrar': ['Filter', 'Filtrar', 'Filtrer', '필터', '筛选', 'Фильтр'],
  'Crear mi itinerario': ['Create my itinerary', 'Criar meu roteiro', 'Créer mon itinéraire', '나만의 일정 만들기', '创建我的行程', 'Создать свой маршрут'],
  'Itinerario': ['Itinerary', 'Roteiro', 'Itinéraire', '일정', '行程', 'Маршрут'],
  'Itinerario no encontrado': ['Itinerary not found', 'Roteiro não encontrado', 'Itinéraire introuvable', '일정을 찾을 수 없습니다', '未找到行程', 'Маршрут не найден'],
  'Puede que haya sido retirado.': ['It may have been removed.', 'Talvez tenha sido removido.', 'Il a peut-être été retiré.', '삭제되었을 수 있습니다.', '可能已被移除。', 'Возможно, он был удалён.'],
  'Ver itinerarios': ['See itineraries', 'Ver roteiros', 'Voir les itinéraires', '일정 보기', '查看行程', 'Смотреть маршруты'],
  'Paradas del recorrido': ['Tour stops', 'Paradas do passeio', 'Étapes du parcours', '방문 장소', '行程站点', 'Остановки маршрута'],
  'Personalizar paradas': ['Customize stops', 'Personalizar paradas', 'Personnaliser les étapes', '장소 수정하기', '自定义站点', 'Изменить остановки'],
  'Elegir este itinerario': ['Choose this itinerary', 'Escolher este roteiro', 'Choisir cet itinéraire', '이 일정 선택', '选择此行程', 'Выбрать этот маршрут'],
  'Nombre de tu ruta': ['Route name', 'Nome da sua rota', 'Nom du parcours', '경로 이름', '路线名称', 'Название маршрута'],
  'Mi ruta personalizada': ['My custom route', 'Minha rota personalizada', 'Mon parcours personnalisé', '나만의 경로', '我的自定义路线', 'Мой маршрут'],
  '(personalizado)': ['(custom)', '(personalizado)', '(personnalisé)', '(맞춤)', '（自定义）', '(мой)'],
  'Toca los lugares en el orden en que quieres visitarlos.': ['Tap the places in the order you want to visit them.', 'Toque nos lugares na ordem em que deseja visitá-los.', "Touchez les lieux dans l'ordre de visite souhaité.", '방문하고 싶은 순서대로 장소를 누르세요.', '按你想去的顺序点选地点。', 'Отмечайте места в порядке посещения.'],
  'Crear ruta ({n})': ['Create route ({n})', 'Criar rota ({n})', 'Créer le parcours ({n})', '경로 만들기 ({n})', '创建路线（{n}）', 'Создать маршрут ({n})'],
  'A tu ritmo': ['At your own pace', 'No seu ritmo', 'À votre rythme', '내 속도대로', '随心安排', 'В своём темпе'],

  // Negocios
  'Negocios Prioritarios': ['Featured Businesses', 'Negócios em Destaque', 'Commerces à la une', '추천 업체', '精选商家', 'Избранные заведения'],
  'Disfruta más con nuestros aliados': ['Enjoy more with our partners', 'Aproveite mais com nossos parceiros', 'Profitez davantage avec nos partenaires', '제휴 업체와 더 즐겁게', '与合作商家一起尽情享受', 'Больше удовольствия с нашими партнёрами'],
  'Pronto tendremos aliados': ['Partners coming soon', 'Em breve teremos parceiros', 'Bientôt des partenaires', '곧 제휴 업체가 추가됩니다', '合作商家即将上线', 'Партнёры скоро появятся'],
  'Aún no hay negocios publicados.': ['No businesses published yet.', 'Ainda não há negócios publicados.', 'Aucun commerce publié pour le moment.', '아직 등록된 업체가 없습니다.', '暂无已发布的商家。', 'Пока нет опубликованных заведений.'],
  'Negocio': ['Business', 'Negócio', 'Commerce', '업체', '商家', 'Заведение'],
  'Negocio no encontrado': ['Business not found', 'Negócio não encontrado', 'Commerce introuvable', '업체를 찾을 수 없습니다', '未找到商家', 'Заведение не найдено'],
  'Aliado': ['Partner', 'Parceiro', 'Partenaire', '제휴', '合作', 'Партнёр'],
  'Llamar': ['Call', 'Ligar', 'Appeler', '전화', '致电', 'Позвонить'],
  'Web': ['Website', 'Site', 'Site web', '웹사이트', '网站', 'Сайт'],
  '{n} reseñas': ['{n} reviews', '{n} avaliações', '{n} avis', '리뷰 {n}개', '{n} 条评价', 'Отзывов: {n}'],
  '{label}: dato no disponible todavía': ['{label}: not available yet', '{label}: ainda não disponível', '{label} : pas encore disponible', '{label}: 아직 정보가 없습니다', '{label}：暂无信息', '{label}: пока нет данных'],
  'Reservar': ['Book', 'Reservar', 'Réserver', '예약', '预订', 'Забронировать'],
  'Modo sin conexión a la base de datos: tu solicitud se guardará en este dispositivo.': ['No database connection: your request will be saved on this device.', 'Sem conexão com o banco de dados: sua solicitação será salva neste dispositivo.', 'Pas de connexion à la base de données : votre demande sera enregistrée sur cet appareil.', '데이터베이스에 연결되지 않아 요청이 이 기기에 저장됩니다.', '未连接数据库：你的请求将保存在本设备上。', 'Нет связи с базой: запрос сохранится на устройстве.'],
  '¡Solicitud registrada!': ['Request received!', 'Solicitação registrada!', 'Demande enregistrée !', '요청이 접수되었습니다!', '请求已提交！', 'Заявка принята!'],
  'Reservar en {name}': ['Book at {name}', 'Reservar em {name}', 'Réserver chez {name}', '{name} 예약', '预订 {name}', 'Бронь: {name}'],
  'El negocio recibirá tu solicitud y te contactará para confirmar.': ['The business will receive your request and contact you to confirm.', 'O negócio receberá sua solicitação e entrará em contato para confirmar.', 'Le commerce recevra votre demande et vous contactera pour confirmer.', '업체가 요청을 받고 확인 연락을 드립니다.', '商家收到请求后会联系你确认。', 'Заведение получит заявку и свяжется с вами.'],
  'No hay conexión con la base de datos. Contacta al negocio para confirmar tu reserva.': ['No database connection. Contact the business to confirm your booking.', 'Sem conexão com o banco de dados. Entre em contato com o negócio para confirmar.', 'Pas de connexion. Contactez le commerce pour confirmer.', '데이터베이스에 연결되지 않았습니다. 업체에 직접 확인하세요.', '未连接数据库，请直接联系商家确认。', 'Нет связи с базой. Свяжитесь с заведением для подтверждения.'],
  'Confirmar por WhatsApp': ['Confirm on WhatsApp', 'Confirmar pelo WhatsApp', 'Confirmer sur WhatsApp', 'WhatsApp으로 확인', '通过 WhatsApp 确认', 'Подтвердить в WhatsApp'],
  'Ver mis reservas': ['See my bookings', 'Ver minhas reservas', 'Voir mes réservations', '내 예약 보기', '查看我的预订', 'Мои брони'],
  'Nombre completo': ['Full name', 'Nome completo', 'Nom complet', '이름', '姓名', 'Имя и фамилия'],
  'Teléfono / WhatsApp': ['Phone / WhatsApp', 'Telefone / WhatsApp', 'Téléphone / WhatsApp', '전화 / WhatsApp', '电话 / WhatsApp', 'Телефон / WhatsApp'],
  'Fecha': ['Date', 'Data', 'Date', '날짜', '日期', 'Дата'],
  'Personas': ['People', 'Pessoas', 'Personnes', '인원', '人数', 'Гостей'],
  'Comentarios (opcional)': ['Comments (optional)', 'Comentários (opcional)', 'Commentaires (facultatif)', '요청 사항 (선택)', '备注（选填）', 'Комментарий (необязательно)'],
  'Enviando…': ['Sending…', 'Enviando…', 'Envoi…', '전송 중…', '发送中…', 'Отправка…'],
  'Enviar solicitud': ['Send request', 'Enviar solicitação', 'Envoyer la demande', '요청 보내기', '提交请求', 'Отправить заявку'],
  'Tus datos se comparten solo con el negocio para gestionar la reserva.': ['Your details are shared only with the business to manage the booking.', 'Seus dados são compartilhados apenas com o negócio para gerenciar a reserva.', 'Vos données sont partagées uniquement avec le commerce pour la réservation.', '정보는 예약 처리를 위해 해당 업체와만 공유됩니다.', '你的信息仅与商家共享，用于处理预订。', 'Данные передаются только заведению для брони.'],
  'Solicitud de reserva enviada': ['Booking request sent', 'Solicitação de reserva enviada', 'Demande de réservation envoyée', '예약 요청을 보냈습니다', '预订请求已发送', 'Заявка отправлена'],
  'Reserva guardada en tu dispositivo': ['Booking saved on your device', 'Reserva salva no seu dispositivo', 'Réservation enregistrée sur votre appareil', '예약이 기기에 저장되었습니다', '预订已保存在本设备', 'Бронь сохранена на устройстве'],

  // Mi viaje
  'Tu nombre': ['Your name', 'Seu nome', 'Votre nom', '이름', '你的名字', 'Ваше имя'],
  'Guardar nombre': ['Save name', 'Salvar nome', 'Enregistrer le nom', '이름 저장', '保存名字', 'Сохранить имя'],
  'Editar nombre': ['Edit name', 'Editar nome', 'Modifier le nom', '이름 수정', '修改名字', 'Изменить имя'],
  'Hola, {name}': ['Hi, {name}', 'Olá, {name}', 'Bonjour, {name}', '안녕하세요, {name}님', '你好，{name}', 'Привет, {name}'],
  'Tu aventura en San Andrés': ['Your San Andrés adventure', 'Sua aventura em San Andrés', 'Votre aventure à San Andrés', '나의 산안드레스 여행', '你的圣安德烈斯之旅', 'Ваше приключение на Сан-Андресе'],
  'Tu Ruta Actual': ['Your current route', 'Sua rota atual', 'Votre parcours actuel', '현재 경로', '当前路线', 'Текущий маршрут'],
  '{n} cumplidas': ['{n} completed', '{n} concluídas', '{n} terminées', '{n}곳 완료', '已完成 {n}', 'Пройдено: {n}'],
  'Ver mi ruta': ['See my route', 'Ver minha rota', 'Voir mon parcours', '내 경로 보기', '查看我的路线', 'Мой маршрут'],
  'Aún no tienes ruta': ['No route yet', 'Você ainda não tem rota', 'Pas encore de parcours', '아직 경로가 없습니다', '还没有路线', 'Маршрута пока нет'],
  'Elige un plan para empezar': ['Choose a plan to start', 'Escolha um plano para começar', 'Choisissez un plan pour commencer', '일정을 골라 시작하세요', '选择一个计划开始', 'Выберите план, чтобы начать'],
  'Elegir itinerario': ['Choose itinerary', 'Escolher roteiro', 'Choisir un itinéraire', '일정 선택', '选择行程', 'Выбрать маршрут'],
  'Descargando {n}%': ['Downloading {n}%', 'Baixando {n}%', 'Téléchargement {n} %', '다운로드 중 {n}%', '下载中 {n}%', 'Загрузка {n}%'],
  'Mapa Offline': ['Offline map', 'Mapa offline', 'Carte hors ligne', '오프라인 지도', '离线地图', 'Офлайн-карта'],
  'Guardado ✓': ['Saved ✓', 'Salvo ✓', 'Enregistré ✓', '저장됨 ✓', '已保存 ✓', 'Сохранено ✓'],
  'Instalar Livingsai en tu teléfono': ['Install Livingsai on your phone', 'Instale o Livingsai no seu celular', 'Installez Livingsai sur votre téléphone', '휴대폰에 Livingsai 설치', '在手机上安装 Livingsai', 'Установите Livingsai на телефон'],
  'Mapa y fotos guardados para usar sin conexión': ['Map and photos saved for offline use', 'Mapa e fotos salvos para uso offline', 'Carte et photos enregistrées pour un usage hors ligne', '오프라인용 지도와 사진이 저장되었습니다', '地图和照片已保存，可离线使用', 'Карта и фото сохранены для офлайна'],
  'No se pudo descargar el mapa': ['The map could not be downloaded', 'Não foi possível baixar o mapa', 'Impossible de télécharger la carte', '지도를 다운로드하지 못했습니다', '地图下载失败', 'Не удалось скачать карту'],

  // Mapa de ruta
  'Ver detalles': ['Details', 'Ver detalhes', 'Détails', '상세 보기', '查看详情', 'Подробнее'],
  'Mi ubicación': ['My location', 'Minha localização', 'Ma position', '내 위치', '我的位置', 'Моё местоположение'],
  'Aún no tienes una ruta': ["You don't have a route yet", 'Você ainda não tem uma rota', "Vous n'avez pas encore de parcours", '아직 경로가 없습니다', '你还没有路线', 'У вас пока нет маршрута'],
  'Elige un itinerario o crea el tuyo. Toca un pin para ver el lugar.': ['Choose an itinerary or create your own. Tap a pin to see the place.', 'Escolha um roteiro ou crie o seu. Toque em um pin para ver o lugar.', 'Choisissez un itinéraire ou créez le vôtre. Touchez une épingle pour voir le lieu.', '일정을 고르거나 직접 만드세요. 핀을 누르면 장소를 볼 수 있습니다.', '选择或创建行程，点击图钉查看地点。', 'Выберите маршрут или создайте свой. Нажмите на метку, чтобы открыть место.'],
  'Tu ruta está lista': ['Your route is ready', 'Sua rota está pronta', 'Votre parcours est prêt', '경로가 준비되었습니다', '路线已就绪', 'Маршрут готов'],
  '¡Ahora solo sigue el mapa y disfruta!': ['Now just follow the map and enjoy!', 'Agora é só seguir o mapa e aproveitar!', 'Suivez la carte et profitez !', '이제 지도를 따라 즐기세요!', '现在跟着地图尽情享受吧！', 'Следуйте карте и наслаждайтесь!'],
  'Iniciar Recorrido': ['Start tour', 'Iniciar passeio', 'Démarrer le parcours', '일정 시작', '开始行程', 'Начать маршрут'],
  'Parada {a} de {b}': ['Stop {a} of {b}', 'Parada {a} de {b}', 'Étape {a} sur {b}', '{b}곳 중 {a}번째', '第 {a} / {b} 站', 'Остановка {a} из {b}'],
  'SIGUIENTE PARADA': ['NEXT STOP', 'PRÓXIMA PARADA', 'PROCHAINE ÉTAPE', '다음 장소', '下一站', 'СЛЕДУЮЩАЯ ОСТАНОВКА'],
  'a {d}': ['{d} away', 'a {d}', 'à {d}', '{d} 거리', '距离 {d}', 'в {d}'],
  'Cumplido': ['Done', 'Concluído', 'Terminé', '완료', '已完成', 'Готово'],
  '¡Recorrido completado!': ['Tour completed!', 'Passeio concluído!', 'Parcours terminé !', '일정 완료!', '行程完成！', 'Маршрут пройден!'],
  'Conociste {n} lugares de San Andrés. Descansa e hidrátate. 🌴': ['You visited {n} places in San Andrés. Rest and stay hydrated. 🌴', 'Você conheceu {n} lugares de San Andrés. Descanse e hidrate-se. 🌴', 'Vous avez découvert {n} lieux de San Andrés. Reposez-vous et hydratez-vous. 🌴', '산안드레스의 {n}곳을 방문했어요. 쉬면서 수분을 보충하세요. 🌴', '你游览了圣安德烈斯 {n} 个地点。休息一下，记得补水。🌴', 'Вы посетили {n} мест Сан-Андреса. Отдохните и пейте воду. 🌴'],
  'Crear otra ruta': ['Create another route', 'Criar outra rota', 'Créer un autre parcours', '다른 경로 만들기', '创建新路线', 'Новый маршрут'],
  'Ocultar paradas': ['Hide stops', 'Ocultar paradas', 'Masquer les étapes', '장소 숨기기', '隐藏站点', 'Скрыть остановки'],
  'Ver todas las paradas': ['See all stops', 'Ver todas as paradas', 'Voir toutes les étapes', '모든 장소 보기', '查看所有站点', 'Все остановки'],
  'Abrir ruta completa en Google Maps': ['Open full route in Google Maps', 'Abrir rota completa no Google Maps', 'Ouvrir le parcours dans Google Maps', 'Google 지도에서 전체 경로 열기', '在 Google 地图中打开完整路线', 'Открыть маршрут в Google Картах'],
  'Borrar ruta': ['Delete route', 'Apagar rota', 'Supprimer le parcours', '경로 삭제', '删除路线', 'Удалить маршрут'],
  '¿Quieres borrar tu ruta actual?': ['Delete your current route?', 'Deseja apagar sua rota atual?', 'Supprimer votre parcours actuel ?', '현재 경로를 삭제할까요?', '要删除当前路线吗？', 'Удалить текущий маршрут?'],
  'Tu dispositivo no permite la ubicación': ["Your device doesn't support location", 'Seu dispositivo não permite localização', 'Votre appareil ne permet pas la localisation', '기기에서 위치를 사용할 수 없습니다', '你的设备不支持定位', 'Устройство не поддерживает геолокацию'],
  'No pudimos obtener tu ubicación. Revisa los permisos.': ["We couldn't get your location. Check permissions.", 'Não conseguimos obter sua localização. Verifique as permissões.', "Impossible d'obtenir votre position. Vérifiez les autorisations.", '위치를 가져오지 못했습니다. 권한을 확인하세요.', '无法获取你的位置，请检查权限。', 'Не удалось определить местоположение. Проверьте разрешения.'],

  // Descanso
  'Buscar restaurantes, bares, gasolineras...': ['Search restaurants, bars, gas stations...', 'Buscar restaurantes, bares, postos...', 'Rechercher restaurants, bars, stations...', '식당, 바, 주유소 검색...', '搜索餐厅、酒吧、加油站……', 'Поиск ресторанов, баров, заправок...'],
  '{n} lugares': ['{n} places', '{n} lugares', '{n} lieux', '{n}곳', '{n} 个地点', 'Мест: {n}'],
  'Cerca de mí': ['Near me', 'Perto de mim', 'Près de moi', '내 주변', '附近', 'Рядом со мной'],
  'Información importante': ['Important information', 'Informações importantes', 'Informations importantes', '중요 안내', '重要信息', 'Важная информация'],
  'Ver en Google Maps': ['View in Google Maps', 'Ver no Google Maps', 'Voir dans Google Maps', 'Google 지도에서 보기', '在 Google 地图中查看', 'Открыть в Google Картах'],
  'Ver en el mapa': ['Show on map', 'Ver no mapa', 'Voir sur la carte', '지도에서 보기', '在地图上查看', 'Показать на карте'],
  // Traductor Kriol
  'Traductor Kriol': ['Kriol Translator', 'Tradutor Kriol', 'Traducteur kriol', '크리올 번역기', '克里奥尔语翻译', 'Переводчик на креольский'],
  'Traductor turístico · Kriol raizal': ['Travel translator · Raizal Kriol', 'Tradutor turístico · Kriol raizal', 'Traducteur touristique · Kriol raizal', '여행 번역기 · 라이살 크리올', '旅游翻译 · 赖萨尔克里奥尔语', 'Туристический переводчик · креольский райсалов'],
  'Traductor': ['Translator', 'Tradutor', 'Traducteur', '번역기', '翻译器', 'Переводчик'],
  'Frases turísticas': ['Travel phrases', 'Frases turísticas', 'Phrases touristiques', '여행 문장', '旅游常用语', 'Туристические фразы'],
  'Traducir': ['Translate', 'Traduzir', 'Traduire', '번역', '翻译', 'Перевод'],
  'Diccionario': ['Dictionary', 'Dicionário', 'Dictionnaire', '사전', '词典', 'Словарь'],
  'Frases': ['Phrases', 'Frases', 'Phrases', '문장', '短语', 'Фразы'],
  'Sin conexión': ['Offline', 'Offline', 'Hors ligne', '오프라인', '离线', 'Офлайн'],
  'Escribe o di algo en {lang}': ['Type or say something in {lang}', 'Escreva ou diga algo em {lang}', 'Écrivez ou dites quelque chose en {lang}', '{lang}(으)로 입력하거나 말하세요', '用{lang}输入或说话', 'Напишите или скажите что-нибудь ({lang})'],
  'Escribe en kriol': ['Type in Kriol', 'Escreva em kriol', 'Écrivez en kriol', '크리올어로 입력하세요', '用克里奥尔语输入', 'Напишите на креольском'],
  'Hablar': ['Speak', 'Falar', 'Parler', '말하기', '说话', 'Говорить'],
  'Escuchando…': ['Listening…', 'Ouvindo…', 'Écoute…', '듣는 중…', '正在听…', 'Слушаю…'],
  'Tu navegador no permite dictar por voz. Prueba con Chrome o Safari.': ['Your browser does not support voice input. Try Chrome or Safari.', 'Seu navegador não permite ditado por voz. Experimente o Chrome ou o Safari.', 'Votre navigateur ne permet pas la dictée vocale. Essayez Chrome ou Safari.', '이 브라우저는 음성 입력을 지원하지 않습니다. Chrome 또는 Safari를 사용해 보세요.', '您的浏览器不支持语音输入。请尝试 Chrome 或 Safari。', 'Браузер не поддерживает голосовой ввод. Попробуйте Chrome или Safari.'],
  'Permite el uso del micrófono para hablar.': ['Allow microphone access to speak.', 'Permita o uso do microfone para falar.', 'Autorisez le micro pour parler.', '말하려면 마이크 사용을 허용하세요.', '请允许使用麦克风以便说话。', 'Разрешите доступ к микрофону, чтобы говорить.'],
  'No te escuché bien. Intenta de nuevo.': ['I didn\'t catch that. Try again.', 'Não entendi bem. Tente de novo.', 'Je n\'ai pas bien entendu. Réessayez.', '잘 듣지 못했어요. 다시 시도하세요.', '没听清楚，请再试一次。', 'Не расслышал. Попробуйте ещё раз.'],
  'El dictado por voz necesita Internet.': ['Voice input needs an internet connection.', 'O ditado por voz precisa de internet.', 'La dictée vocale nécessite Internet.', '음성 입력에는 인터넷이 필요합니다.', '语音输入需要联网。', 'Для голосового ввода нужен интернет.'],
  'Escuchar': ['Listen', 'Ouvir', 'Écouter', '듣기', '收听', 'Слушать'],
  'Guardar': ['Save', 'Salvar', 'Enregistrer', '저장', '收藏', 'Сохранить'],
  'Guardada': ['Saved', 'Salva', 'Enregistrée', '저장됨', '已收藏', 'Сохранено'],
  'Copiar': ['Copy', 'Copiar', 'Copier', '복사', '复制', 'Копировать'],
  'Copiado': ['Copied', 'Copiado', 'Copié', '복사됨', '已复制', 'Скопировано'],
  'Borrar': ['Clear', 'Apagar', 'Effacer', '지우기', '清除', 'Очистить'],
  'Cambiar dirección': ['Swap direction', 'Inverter direção', 'Inverser le sens', '방향 바꾸기', '切换方向', 'Поменять направление'],
  'Mostrar en grande': ['Show full screen', 'Mostrar em tela cheia', 'Afficher en grand', '크게 보기', '全屏显示', 'Показать крупно'],
  'Muéstrale esta pantalla a la persona': ['Show this screen to the person', 'Mostre esta tela para a pessoa', 'Montrez cet écran à la personne', '이 화면을 상대방에게 보여주세요', '把这个屏幕给对方看', 'Покажите этот экран собеседнику'],
  'Toca para cerrar': ['Tap to close', 'Toque para fechar', 'Touchez pour fermer', '눌러서 닫기', '点击关闭', 'Нажмите, чтобы закрыть'],
  'Traducción': ['Translation', 'Tradução', 'Traduction', '번역', '翻译', 'Перевод'],
  'Frase exacta': ['Exact phrase', 'Frase exata', 'Phrase exacte', '정확한 문장', '完全匹配', 'Точная фраза'],
  'Frase parecida': ['Similar phrase', 'Frase parecida', 'Phrase similaire', '비슷한 문장', '相似短语', 'Похожая фраза'],
  'Palabra por palabra': ['Word by word', 'Palavra por palavra', 'Mot à mot', '단어별 번역', '逐词翻译', 'Пословно'],
  'Entendimos: "{text}"': ['We understood: "{text}"', 'Entendemos: "{text}"', 'Nous avons compris : « {text} »', '이렇게 이해했어요: "{text}"', '我们理解为："{text}"', 'Мы поняли: «{text}»'],
  'Traducción palabra por palabra: puede no sonar natural. Las palabras en gris aún no están en el diccionario.': ['Word-by-word translation: it may not sound natural. Words in grey are not in the dictionary yet.', 'Tradução palavra por palavra: pode não soar natural. As palavras em cinza ainda não estão no dicionário.', 'Traduction mot à mot : elle peut sembler peu naturelle. Les mots en gris ne sont pas encore dans le dictionnaire.', '단어별 번역이라 자연스럽지 않을 수 있습니다. 회색 단어는 아직 사전에 없습니다.', '逐词翻译，可能不够自然。灰色的词还不在词典中。', 'Пословный перевод может звучать неестественно. Слов серым цветом пока нет в словаре.'],
  'Aún no tenemos esa frase. Prueba con palabras más simples o mira las frases turísticas.': ['We don\'t have that phrase yet. Try simpler words or browse the travel phrases.', 'Ainda não temos essa frase. Tente palavras mais simples ou veja as frases turísticas.', 'Nous n\'avons pas encore cette phrase. Essayez des mots plus simples ou consultez les phrases touristiques.', '아직 그 문장은 없어요. 더 쉬운 단어를 쓰거나 여행 문장을 확인하세요.', '暂时没有这句话。请换个简单的说法，或查看旅游常用语。', 'Такой фразы пока нет. Попробуйте слова попроще или посмотрите туристические фразы.'],
  'La anotamos de forma anónima para agregarla al diccionario.': ['We noted it anonymously to add it to the dictionary.', 'Anotamos de forma anônima para adicioná-la ao dicionário.', 'Nous l\'avons notée de façon anonyme pour l\'ajouter au dictionnaire.', '사전에 추가할 수 있도록 익명으로 기록했어요.', '我们已匿名记录，以便加入词典。', 'Мы анонимно записали её, чтобы добавить в словарь.'],
  'Quizás te sirva': ['This might help', 'Talvez ajude', 'Ceci peut vous aider', '이 표현이 도움이 될 수 있어요', '也许有用', 'Возможно, пригодится'],
  'También puedes decir': ['You can also say', 'Você também pode dizer', 'Vous pouvez aussi dire', '이렇게도 말할 수 있어요', '也可以说', 'Ещё можно сказать'],
  'Voz de hablante raizal': ['Raizal speaker\'s voice', 'Voz de falante raizal', 'Voix d\'un locuteur raizal', '라이살 원어민 음성', '赖萨尔母语者发音', 'Голос носителя языка'],
  'Voz sintética aproximada': ['Approximate synthetic voice', 'Voz sintética aproximada', 'Voix synthétique approximative', '대략적인 합성 음성', '近似合成语音', 'Приблизительный синтезированный голос'],
  'Este teléfono no tiene voz para leer en voz alta.': ['This phone has no voice for reading aloud.', 'Este celular não tem voz para leitura em voz alta.', 'Ce téléphone n\'a pas de voix de lecture.', '이 기기에는 읽어 주기 음성이 없습니다.', '此手机没有朗读语音。', 'На этом телефоне нет голоса для чтения вслух.'],
  'Pendiente de revisión por un hablante raizal': ['Pending review by a Raizal speaker', 'Aguardando revisão de um falante raizal', 'En attente de vérification par un locuteur raizal', '라이살 원어민 검토 대기 중', '待赖萨尔母语者审核', 'Ожидает проверки носителем языка'],
  'Revisada por un hablante raizal': ['Reviewed by a Raizal speaker', 'Revisada por um falante raizal', 'Vérifiée par un locuteur raizal', '라이살 원어민 검토 완료', '已由赖萨尔母语者审核', 'Проверено носителем языка'],
  'Buscar palabra o expresión': ['Search a word or expression', 'Buscar palavra ou expressão', 'Chercher un mot ou une expression', '단어나 표현 검색', '搜索单词或短语', 'Найти слово или выражение'],
  '{n} entradas': ['{n} entries', '{n} entradas', '{n} entrées', '{n}개 항목', '{n} 条', 'Записей: {n}'],
  'Palabra': ['Word', 'Palavra', 'Mot', '단어', '单词', 'Слово'],
  'Expresión': ['Expression', 'Expressão', 'Expression', '표현', '短语', 'Выражение'],
  'Todas': ['All', 'Todas', 'Toutes', '전체', '全部', 'Все'],
  'Nota': ['Note', 'Nota', 'Note', '메모', '备注', 'Примечание'],
  'Se pronuncia': ['Pronounced', 'Pronúncia', 'Se prononce', '발음', '发音', 'Произношение'],
  'Mis frases guardadas': ['My saved phrases', 'Minhas frases salvas', 'Mes phrases enregistrées', '저장한 문장', '我收藏的短语', 'Мои сохранённые фразы'],
  'Toca ☆ en cualquier frase para tenerla a mano.': ['Tap ☆ on any phrase to keep it handy.', 'Toque ☆ em qualquer frase para tê-la à mão.', 'Touchez ☆ sur une phrase pour la garder sous la main.', '문장의 ☆를 눌러 저장하세요.', '点击任意短语上的 ☆ 即可收藏。', 'Нажмите ☆ у любой фразы, чтобы сохранить её.'],
  'El diccionario y las frases ya están guardados en este teléfono y funcionan sin Internet.': ['The dictionary and phrases are already saved on this phone and work offline.', 'O dicionário e as frases já estão salvos neste celular e funcionam sem internet.', 'Le dictionnaire et les phrases sont déjà enregistrés sur ce téléphone et fonctionnent hors ligne.', '사전과 문장은 이미 이 기기에 저장되어 오프라인에서도 사용할 수 있습니다.', '词典和短语已保存在本机，离线也能使用。', 'Словарь и фразы уже сохранены на телефоне и работают без интернета.'],
  'Audios de hablantes raizales': ['Raizal speakers\' recordings', 'Áudios de falantes raizais', 'Enregistrements de locuteurs raizals', '라이살 원어민 녹음', '赖萨尔母语者录音', 'Записи носителей языка'],
  '{n} de {total} guardados': ['{n} of {total} saved', '{n} de {total} salvos', '{n} sur {total} enregistrés', '{total}개 중 {n}개 저장됨', '已保存 {n}/{total}', 'Сохранено {n} из {total}'],
  'Descargar audios': ['Download recordings', 'Baixar áudios', 'Télécharger les audios', '녹음 다운로드', '下载录音', 'Скачать записи'],
  'Descargando… {n} de {total}': ['Downloading… {n} of {total}', 'Baixando… {n} de {total}', 'Téléchargement… {n} sur {total}', '다운로드 중… {total}개 중 {n}개', '正在下载… {n}/{total}', 'Загрузка… {n} из {total}'],
  'Audios listos para usar sin Internet': ['Recordings ready to use offline', 'Áudios prontos para usar sem internet', 'Audios prêts hors ligne', '오프라인용 녹음 준비 완료', '录音已可离线使用', 'Записи готовы для офлайн-режима'],
  'Aún no hay audios grabados.': ['No recordings yet.', 'Ainda não há áudios gravados.', 'Pas encore d\'enregistrements.', '아직 녹음이 없습니다.', '暂无录音。', 'Записей пока нет.'],
  'Sin Internet, la voz sintética funciona si tu teléfono tiene una voz en inglés instalada.': ['Offline, the synthetic voice works if your phone has an English voice installed.', 'Sem internet, a voz sintética funciona se o celular tiver uma voz em inglês instalada.', 'Hors ligne, la voix synthétique fonctionne si une voix anglaise est installée sur votre téléphone.', '오프라인에서는 기기에 영어 음성이 설치되어 있으면 합성 음성이 작동합니다.', '离线时，如手机装有英语语音，合成语音仍可使用。', 'Без интернета синтезированный голос работает, если на телефоне установлен английский голос.'],
  'Estás sin conexión': ['You are offline', 'Você está offline', 'Vous êtes hors ligne', '오프라인 상태입니다', '您已离线', 'Вы офлайн'],
  'Estás conectado': ['You are online', 'Você está online', 'Vous êtes en ligne', '온라인 상태입니다', '您已联网', 'Вы онлайн'],
  'Emergencias: línea 123': ['Emergencies: dial 123', 'Emergências: ligue 123', 'Urgences : composez le 123', '긴급 전화: 123', '紧急电话：123', 'Экстренная линия: 123'],
  'Llamar al 123': ['Call 123', 'Ligar para 123', 'Appeler le 123', '123에 전화', '拨打 123', 'Позвонить 123'],
  'Habla con respeto: el kriol es la lengua del pueblo raizal. Los isleños aprecian mucho que lo intentes.': ['Speak with respect: Kriol is the language of the Raizal people. Islanders really appreciate the effort.', 'Fale com respeito: o kriol é a língua do povo raizal. Os ilhéus valorizam muito o esforço.', 'Parlez avec respect : le kriol est la langue du peuple raizal. Les insulaires apprécient beaucoup vos efforts.', '존중하며 말하세요. 크리올어는 라이살 사람들의 언어이며, 섬 주민들은 노력을 정말 고마워합니다.', '请怀着尊重使用：克里奥尔语是赖萨尔人的语言，岛民很欣赏你的尝试。', 'Говорите с уважением: креольский — язык народа райсалов. Островитяне ценят ваши старания.'],

  // Itinerario por días
  'Planea tu viaje por días': ['Plan your trip day by day', 'Planeje sua viagem por dias', 'Planifiez votre voyage jour par jour', '날짜별 여행 계획', '按天规划行程', 'Спланируйте поездку по дням'],
  'Dinos cuántos días vienes y te sugerimos qué hacer cada día': ["Tell us how many days you're staying and we'll suggest what to do each day", 'Diga quantos dias vai ficar e sugerimos o que fazer em cada dia', 'Dites-nous combien de jours vous restez et nous vous suggérons quoi faire chaque jour', '머무는 일수를 알려 주시면 매일 할 일을 추천해 드려요', '告诉我们您停留几天，我们为您推荐每天的安排', 'Скажите, на сколько дней вы приезжаете, и мы подскажем, чем заняться каждый день'],
  '¿Cuántos días estarás en San Andrés?': ['How many days will you be in San Andrés?', 'Quantos dias você ficará em San Andrés?', 'Combien de jours serez-vous à San Andrés ?', '산안드레스에 며칠 머무르시나요?', '您将在圣安德烈斯停留几天？', 'Сколько дней вы пробудете на Сан-Андресе?'],
  '¿Cuántas personas viajan?': ['How many people are traveling?', 'Quantas pessoas vão viajar?', 'Combien de personnes voyagent ?', '몇 명이 여행하나요?', '有几人同行？', 'Сколько человек едет?'],
  'Fecha de llegada (opcional)': ['Arrival date (optional)', 'Data de chegada (opcional)', "Date d'arrivée (facultatif)", '도착 날짜(선택)', '抵达日期（可选）', 'Дата приезда (необязательно)'],
  'Ritmo del viaje': ['Travel pace', 'Ritmo da viagem', 'Rythme du voyage', '여행 속도', '行程节奏', 'Темп поездки'],
  'Suave': ['Relaxed', 'Tranquilo', 'Tranquille', '여유롭게', '轻松', 'Спокойный'],
  'Normal': ['Normal', 'Normal', 'Normal', '보통', '适中', 'Обычный'],
  'Intenso': ['Busy', 'Intenso', 'Intense', '알차게', '紧凑', 'Насыщенный'],
  'Presupuesto para comer': ['Food budget', 'Orçamento para comer', 'Budget repas', '식비 예산', '餐饮预算', 'Бюджет на еду'],
  'Económico': ['Low', 'Econômico', 'Économique', '저렴하게', '经济', 'Эконом'],
  'Medio': ['Medium', 'Médio', 'Moyen', '중간', '中等', 'Средний'],
  'Alto': ['High', 'Alto', 'Élevé', '넉넉하게', '较高', 'Высокий'],
  '¿Qué te interesa?': ['What are you interested in?', 'O que te interessa?', "Qu'est-ce qui vous intéresse ?", '무엇에 관심이 있나요?', '您对什么感兴趣？', 'Что вам интересно?'],
  'Lugares que no te quieres perder (opcional)': ["Places you don't want to miss (optional)", 'Lugares que você não quer perder (opcional)', 'Lieux à ne pas manquer (facultatif)', '꼭 가고 싶은 곳(선택)', '不想错过的地方（可选）', 'Места, которые нельзя пропустить (необязательно)'],
  '{n} elegidos': ['{n} selected', '{n} escolhidos', '{n} choisis', '{n}곳 선택됨', '已选 {n} 个', 'Выбрано: {n}'],
  'Elige al menos una categoría o un lugar.': ['Choose at least one category or place.', 'Escolha pelo menos uma categoria ou um lugar.', 'Choisissez au moins une catégorie ou un lieu.', '카테고리나 장소를 하나 이상 선택하세요.', '请至少选择一个类别或地点。', 'Выберите хотя бы одну категорию или место.'],
  'Mi viaje a San Andrés': ['My trip to San Andrés', 'Minha viagem a San Andrés', 'Mon voyage à San Andrés', '나의 산안드레스 여행', '我的圣安德烈斯之旅', 'Моя поездка на Сан-Андрес'],
  'Tu itinerario está listo y guardado en este teléfono': ['Your itinerary is ready and saved on this device', 'Seu roteiro está pronto e salvo neste aparelho', 'Votre itinéraire est prêt et enregistré sur cet appareil', '일정이 완성되어 이 기기에 저장되었습니다', '行程已生成并保存在此设备上', 'Маршрут готов и сохранён на этом устройстве'],
  'Día {n}': ['Day {n}', 'Dia {n}', 'Jour {n}', '{n}일차', '第 {n} 天', 'День {n}'],
  '{n} día(s)': ['{n} day(s)', '{n} dia(s)', '{n} jour(s)', '{n}일', '{n} 天', 'Дней: {n}'],
  'Gasto aproximado': ['Estimated spending', 'Gasto aproximado', 'Dépenses estimées', '예상 비용', '预计花费', 'Примерные расходы'],
  'por persona': ['per person', 'por pessoa', 'par personne', '1인당', '每人', 'с человека'],
  'por grupo': ['per group', 'por grupo', 'par groupe', '그룹당', '每组', 'с группы'],
  'por día': ['per day', 'por dia', 'par jour', '하루', '每天', 'в день'],
  'todo el viaje': ['whole trip', 'viagem inteira', 'tout le voyage', '전체 여행', '整个行程', 'за всю поездку'],
  'Gastos generales': ['General expenses', 'Gastos gerais', 'Frais généraux', '공통 비용', '其他费用', 'Общие расходы'],
  'Alquiler de buggy o moto': ['Buggy or scooter rental', 'Aluguel de buggy ou moto', 'Location de buggy ou scooter', '버기 또는 스쿠터 대여', '租沙滩车或摩托车', 'Аренда багги или скутера'],
  'Gasolina': ['Gasoline', 'Gasolina', 'Essence', '휘발유', '汽油', 'Бензин'],
  'Paseo en lancha a los cayos': ['Boat trip to the cays', 'Passeio de lancha às ilhotas', 'Excursion en bateau aux îlots', '작은 섬 보트 투어', '乘船游览小岛', 'Поездка на лодке к островкам'],
  '{n} lugar(es) sin precio confirmado': ['{n} place(s) without a confirmed price', '{n} lugar(es) sem preço confirmado', '{n} lieu(x) sans prix confirmé', '가격 미확인 장소 {n}곳', '{n} 个地点价格待确认', 'Мест без подтверждённой цены: {n}'],
  'Precios de referencia en pesos colombianos. Confirma con cada lugar.': ['Reference prices in Colombian pesos. Please confirm with each place.', 'Preços de referência em pesos colombianos. Confirme com cada lugar.', 'Prix indicatifs en pesos colombiens. Confirmez auprès de chaque lieu.', '콜롬비아 페소 기준 참고 가격입니다. 각 장소에 확인하세요.', '参考价格以哥伦比亚比索计，请向各商家确认。', 'Ориентировочные цены в колумбийских песо. Уточняйте в каждом месте.'],
  'Precio por confirmar': ['Price to be confirmed', 'Preço a confirmar', 'Prix à confirmer', '가격 확인 필요', '价格待确认', 'Цена уточняется'],
  'Gratis': ['Free', 'Grátis', 'Gratuit', '무료', '免费', 'Бесплатно'],
  'Horario aproximado': ['Approximate schedule', 'Horário aproximado', 'Horaire approximatif', '대략적인 시간표', '大致时间', 'Примерное расписание'],
  'Desayuno': ['Breakfast', 'Café da manhã', 'Petit-déjeuner', '아침 식사', '早餐', 'Завтрак'],
  'Almuerzo': ['Lunch', 'Almoço', 'Déjeuner', '점심 식사', '午餐', 'Обед'],
  'Cena': ['Dinner', 'Jantar', 'Dîner', '저녁 식사', '晚餐', 'Ужин'],
  'Agregar lugar': ['Add place', 'Adicionar lugar', 'Ajouter un lieu', '장소 추가', '添加地点', 'Добавить место'],
  'Quitar': ['Remove', 'Remover', 'Retirer', '삭제', '移除', 'Убрать'],
  'Subir': ['Move up', 'Subir', 'Monter', '위로', '上移', 'Выше'],
  'Bajar': ['Move down', 'Descer', 'Descendre', '아래로', '下移', 'Ниже'],
  'Más': ['More', 'Mais', 'Plus', '늘리기', '增加', 'Больше'],
  'Menos': ['Less', 'Menos', 'Moins', '줄이기', '减少', 'Меньше'],
  'Cambiar de día': ['Change day', 'Mudar de dia', 'Changer de jour', '날짜 변경', '更换日期', 'Перенести на другой день'],
  'Aún no hay lugares este día': ['No places on this day yet', 'Ainda não há lugares neste dia', 'Aucun lieu ce jour-là pour le moment', '이 날에는 아직 장소가 없습니다', '这一天还没有地点', 'На этот день пока нет мест'],
  'Este día está muy lleno. Pasa algunos lugares a otro día.': ['This day is too full. Move some places to another day.', 'Este dia está muito cheio. Passe alguns lugares para outro dia.', 'Cette journée est trop chargée. Déplacez quelques lieux à un autre jour.', '이 날 일정이 너무 많습니다. 일부 장소를 다른 날로 옮기세요.', '这一天安排过满，请将部分地点移到其他日期。', 'Этот день перегружен. Перенесите часть мест на другой день.'],
  'Abrir la ruta del día en Google Maps': ["Open the day's route in Google Maps", 'Abrir a rota do dia no Google Maps', "Ouvrir l'itinéraire du jour dans Google Maps", 'Google 지도에서 하루 경로 열기', '在 Google 地图中打开当天路线', 'Открыть маршрут дня в Google Maps'],
  'Sugerir otro itinerario': ['Suggest another itinerary', 'Sugerir outro roteiro', 'Suggérer un autre itinéraire', '다른 일정 추천받기', '推荐其他行程', 'Предложить другой маршрут'],
  '¿Cambiar todo el itinerario por una nueva sugerencia? Se pierden tus cambios.': ['Replace the whole itinerary with a new suggestion? Your changes will be lost.', 'Trocar todo o roteiro por uma nova sugestão? Suas alterações serão perdidas.', "Remplacer tout l'itinéraire par une nouvelle suggestion ? Vos modifications seront perdues.", '전체 일정을 새 추천으로 바꿀까요? 변경한 내용은 사라집니다.', '要用新的推荐替换整个行程吗？您的修改将丢失。', 'Заменить весь маршрут новым вариантом? Ваши изменения будут потеряны.'],
  'Cambiar días y gustos': ['Change days and interests', 'Mudar dias e gostos', 'Modifier les jours et les préférences', '일수와 취향 변경', '更改天数和偏好', 'Изменить дни и интересы'],
  'Eliminar itinerario': ['Delete itinerary', 'Excluir roteiro', "Supprimer l'itinéraire", '일정 삭제', '删除行程', 'Удалить маршрут'],
  '¿Quieres eliminar este itinerario?': ['Do you want to delete this itinerary?', 'Quer excluir este roteiro?', 'Voulez-vous supprimer cet itinéraire ?', '이 일정을 삭제할까요?', '要删除此行程吗？', 'Удалить этот маршрут?'],
  'Mis itinerarios por días': ['My day-by-day itineraries', 'Meus roteiros por dias', 'Mes itinéraires jour par jour', '나의 날짜별 일정', '我的每日行程', 'Мои маршруты по дням'],
  'Deja tus datos y te ayudamos con tu viaje': ["Leave your details and we'll help with your trip", 'Deixe seus dados e ajudamos com sua viagem', 'Laissez vos coordonnées et nous vous aiderons pour votre voyage', '연락처를 남기시면 여행을 도와드려요', '留下联系方式，我们帮您安排旅行', 'Оставьте контакты, и мы поможем с поездкой'],
  'Mis datos de contacto': ['My contact details', 'Meus dados de contato', 'Mes coordonnées', '내 연락처', '我的联系方式', 'Мои контакты'],
  'Correo': ['Email', 'E-mail', 'E-mail', '이메일', '电子邮箱', 'Эл. почта'],
  'País': ['Country', 'País', 'Pays', '국가', '国家', 'Страна'],
  'Acepto que Livingsai guarde estos datos para contactarme sobre mi viaje. Puedo borrarlos cuando quiera.': ['I agree that Livingsai may store these details to contact me about my trip. I can delete them at any time.', 'Aceito que a Livingsai guarde estes dados para falar comigo sobre minha viagem. Posso apagá-los quando quiser.', "J'accepte que Livingsai conserve ces données pour me contacter au sujet de mon voyage. Je peux les supprimer à tout moment.", '여행 관련 연락을 위해 Livingsai가 이 정보를 저장하는 데 동의합니다. 언제든지 삭제할 수 있습니다.', '我同意 Livingsai 保存这些信息，以便就我的旅行与我联系。我可以随时删除。', 'Я согласен, чтобы Livingsai хранил эти данные для связи со мной по поводу поездки. Я могу удалить их в любое время.'],
  'Enviar mis datos': ['Send my details', 'Enviar meus dados', 'Envoyer mes coordonnées', '내 정보 보내기', '提交我的信息', 'Отправить контакты'],
  'Escribe tu correo o tu WhatsApp': ['Enter your email or WhatsApp', 'Escreva seu e-mail ou WhatsApp', 'Saisissez votre e-mail ou WhatsApp', '이메일이나 WhatsApp을 입력하세요', '请填写邮箱或 WhatsApp', 'Укажите эл. почту или WhatsApp'],
  'Recibimos tus datos. ¡Gracias!': ['We received your details. Thank you!', 'Recebemos seus dados. Obrigado!', 'Nous avons bien reçu vos coordonnées. Merci !', '정보를 받았습니다. 감사합니다!', '我们已收到您的信息，谢谢！', 'Мы получили ваши данные. Спасибо!'],
  'No pudimos enviar tus datos. Intenta más tarde; tu itinerario sigue guardado en este teléfono.': ["We couldn't send your details. Try again later; your itinerary is still saved on this device.", 'Não conseguimos enviar seus dados. Tente mais tarde; seu roteiro continua salvo neste aparelho.', "Nous n'avons pas pu envoyer vos données. Réessayez plus tard ; votre itinéraire reste enregistré sur cet appareil.", '정보를 보내지 못했습니다. 나중에 다시 시도하세요. 일정은 이 기기에 그대로 저장되어 있습니다.', '信息发送失败，请稍后再试；您的行程仍保存在此设备上。', 'Не удалось отправить данные. Попробуйте позже; маршрут сохранён на этом устройстве.'],
  'Borrar mis datos': ['Delete my details', 'Apagar meus dados', 'Supprimer mes données', '내 정보 삭제', '删除我的信息', 'Удалить мои данные'],
  'Tus datos fueron borrados': ['Your details were deleted', 'Seus dados foram apagados', 'Vos données ont été supprimées', '정보가 삭제되었습니다', '您的信息已删除', 'Ваши данные удалены'],
  'No pudimos borrar tus datos. Intenta más tarde.': ["We couldn't delete your details. Try again later.", 'Não conseguimos apagar seus dados. Tente mais tarde.', "Nous n'avons pas pu supprimer vos données. Réessayez plus tard.", '정보를 삭제하지 못했습니다. 나중에 다시 시도하세요.', '无法删除您的信息，请稍后再试。', 'Не удалось удалить данные. Попробуйте позже.'],
  // Marketing: avisos, ofertas y banners
  'Saltar': ['Skip', 'Pular', 'Passer', '건너뛰기', '跳过', 'Пропустить'],
  'Avisos de ofertas y lugares cercanos': ['Deals and nearby places alerts', 'Avisos de ofertas e lugares próximos', 'Alertes offres et lieux à proximité', '혜택 및 주변 장소 알림', '优惠和附近地点提醒', 'Уведомления об акциях и местах рядом'],
  'Activados en este teléfono': ['On for this phone', 'Ativados neste celular', 'Activées sur ce téléphone', '이 휴대폰에서 켜짐', '已在此手机上开启', 'Включены на этом телефоне'],
  'Desactivados': ['Off', 'Desativados', 'Désactivées', '꺼짐', '已关闭', 'Выключены'],
  'No te pierdas las ofertas de la isla': ["Don't miss the island's deals", 'Não perca as ofertas da ilha', "Ne manquez pas les offres de l'île", '섬의 혜택을 놓치지 마세요', '别错过岛上的优惠', 'Не пропустите акции острова'],
  'Activa los avisos y te contamos de promociones y negocios aliados cerca de ti.': ["Turn on alerts and we'll tell you about deals and partner businesses near you.", 'Ative os avisos e contaremos sobre promoções e parceiros perto de você.', 'Activez les alertes pour connaître les promotions et partenaires près de vous.', '알림을 켜면 주변 혜택과 제휴 업체를 알려 드려요.', '开启提醒，我们会告诉你附近的优惠和合作商家。', 'Включите уведомления — расскажем об акциях и партнёрах рядом с вами.'],
  'Activar avisos': ['Turn on alerts', 'Ativar avisos', 'Activer les alertes', '알림 켜기', '开启提醒', 'Включить'],
  'Tours y ofertas de aliados': ['Tours and deals from our partners', 'Passeios e ofertas dos parceiros', 'Excursions et offres des partenaires', '제휴 업체 투어 및 혜택', '合作商家的游览与优惠', 'Туры и акции партнёров'],
  'Tours y ofertas de {name}': ['Tours and deals from {name}', 'Passeios e ofertas de {name}', 'Excursions et offres de {name}', '{name}의 투어 및 혜택', '{name} 的游览与优惠', 'Туры и акции: {name}'],
  'Tour': ['Tour', 'Passeio', 'Excursion', '투어', '游览', 'Тур'],
  'Oferta': ['Deal', 'Oferta', 'Offre', '혜택', '优惠', 'Акция'],
  'Esta oferta ya no está disponible': ['This deal is no longer available', 'Esta oferta não está mais disponível', "Cette offre n'est plus disponible", '이 혜택은 더 이상 제공되지 않습니다', '此优惠已结束', 'Эта акция больше недоступна'],
  'Mira las demás promociones de nuestros aliados.': ['Check out other deals from our partners.', 'Veja as outras promoções dos nossos parceiros.', 'Découvrez les autres offres de nos partenaires.', '다른 제휴 업체 혜택을 확인해 보세요.', '看看合作商家的其他优惠。', 'Посмотрите другие акции наших партнёров.'],
  'Hola, vi "{name}" en Livingsai y quiero más información.': ['Hi, I saw "{name}" on Livingsai and would like more information.', 'Olá, vi "{name}" no Livingsai e quero mais informações.', "Bonjour, j'ai vu « {name} » sur Livingsai et je voudrais plus d'informations.", '안녕하세요, Livingsai에서 "{name}"을(를) 보고 문의드립니다.', '你好，我在 Livingsai 上看到“{name}”，想了解更多信息。', 'Здравствуйте, я увидел(а) «{name}» в Livingsai и хочу узнать подробнее.'],
  'Lo ofrece': ['Offered by', 'Oferecido por', 'Proposé par', '제공 업체', '提供商家', 'Предлагает'],
  'Más información': ['More information', 'Mais informações', "Plus d'informations", '자세히 보기', '更多信息', 'Подробнее'],
  'Reservar por WhatsApp': ['Book on WhatsApp', 'Reservar pelo WhatsApp', 'Réserver sur WhatsApp', 'WhatsApp으로 예약', '通过 WhatsApp 预订', 'Забронировать в WhatsApp'],
  'Permite las notificaciones en tu navegador para recibir avisos': ['Allow notifications in your browser to get alerts', 'Permita as notificações no navegador para receber avisos', 'Autorisez les notifications dans votre navigateur pour recevoir les alertes', '알림을 받으려면 브라우저에서 알림을 허용하세요', '请在浏览器中允许通知以接收提醒', 'Разрешите уведомления в браузере, чтобы получать их'],
  'En iPhone, instala primero la app (Compartir → Añadir a inicio)': ['On iPhone, install the app first (Share → Add to Home Screen)', 'No iPhone, instale o app primeiro (Compartilhar → Adicionar à Tela de Início)', "Sur iPhone, installez d'abord l'app (Partager → Sur l'écran d'accueil)", 'iPhone에서는 먼저 앱을 설치하세요 (공유 → 홈 화면에 추가)', '在 iPhone 上请先安装应用（分享 → 添加到主屏幕）', 'На iPhone сначала установите приложение (Поделиться → На экран «Домой»)'],
  'Tu navegador no permite notificaciones': ["Your browser doesn't support notifications", 'Seu navegador não permite notificações', 'Votre navigateur ne prend pas en charge les notifications', '이 브라우저는 알림을 지원하지 않습니다', '你的浏览器不支持通知', 'Ваш браузер не поддерживает уведомления'],
  '¡Listo! Te avisaremos de ofertas y aliados cercanos': ["Done! We'll let you know about deals and nearby partners", 'Pronto! Avisaremos sobre ofertas e parceiros próximos', "C'est fait ! Nous vous préviendrons des offres et partenaires à proximité", '완료! 혜택과 주변 제휴 업체를 알려 드릴게요', '好了！我们会提醒你优惠和附近的合作商家', 'Готово! Мы сообщим об акциях и партнёрах рядом'],
  'Avisos desactivados': ['Alerts turned off', 'Avisos desativados', 'Alertes désactivées', '알림이 꺼졌습니다', '提醒已关闭', 'Уведомления выключены'],
  'Lista': ['List', 'Lista', 'Liste', '목록', '列表', 'Список'],
  'Capa': ['Layer', 'Camada', 'Calque', '레이어', '图层', 'Слой'],
  'Toca un punto para ver el negocio.': ['Tap a pin to see the business.', 'Toque em um ponto para ver o negócio.', 'Touchez un point pour voir le commerce.', '핀을 눌러 업체를 확인하세요.', '点击地图上的点查看商家。', 'Нажмите на точку, чтобы увидеть заведение.'],
  'Ubicación': ['Location', 'Localização', 'Emplacement', '위치', '位置', 'Расположение'],
  // Contacto del desarrollador
  'Publicidad y negocios': ['Advertising and business', 'Publicidade e negócios', 'Publicité et partenariats', '광고 및 비즈니스 문의', '广告与商务合作', 'Реклама и сотрудничество'],
  'Contacta al desarrollador de Livingsai': ['Contact the developer of Livingsai', 'Fale com o desenvolvedor do Livingsai', 'Contactez le développeur de Livingsai', 'Livingsai 개발자에게 문의하세요', '联系 Livingsai 开发者', 'Свяжитесь с разработчиком Livingsai'],
  'Hola, vi Livingsai y quiero información sobre publicidad y negocios.': ['Hi, I saw Livingsai and would like information about advertising and business.', 'Olá, vi o Livingsai e quero informações sobre publicidade e negócios.', "Bonjour, j'ai vu Livingsai et je souhaite des informations sur la publicité et les partenariats.", '안녕하세요, Livingsai를 보고 광고 및 비즈니스에 대해 문의드립니다.', '您好，我看到了 Livingsai，想了解广告与商务合作信息。', 'Здравствуйте! Я увидел(а) Livingsai и хочу узнать о рекламе и сотрудничестве.'],
  // Itinerarios del admin en la portada
  'Elige tu itinerario': ['Choose your itinerary', 'Escolha seu roteiro', 'Choisissez votre itinéraire', '일정을 선택하세요', '选择你的行程', 'Выберите маршрут'],
  'Planes listos para vivir la isla. Toca el que más te guste.': ['Ready-made plans to enjoy the island. Tap the one you like best.', 'Planos prontos para viver a ilha. Toque no que mais gostar.', "Des plans prêts pour vivre l'île. Touchez celui qui vous plaît le plus.", '섬을 즐길 준비된 일정입니다. 마음에 드는 것을 누르세요.', '为你准备好的畅游海岛方案，点选你最喜欢的。', 'Готовые планы для отдыха на острове. Выберите понравившийся.'],
  'Borrador: los turistas aún no ven este itinerario.': ['Draft: travelers cannot see this itinerary yet.', 'Rascunho: os turistas ainda não veem este roteiro.', 'Brouillon : les voyageurs ne voient pas encore cet itinéraire.', '임시 저장: 여행자에게 아직 보이지 않는 일정입니다.', '草稿：游客还看不到此行程。', 'Черновик: туристы пока не видят этот маршрут.'],
};

export function detectLang() {
  try {
    const saved = JSON.parse(localStorage.getItem('sax-lang') || 'null');
    if (saved && LANGS.some((l) => l.code === saved)) return saved;
  } catch { /* sin almacenamiento */ }
  const nav = (navigator.language || 'es').slice(0, 2).toLowerCase();
  return LANGS.some((l) => l.code === nav) ? nav : 'es';
}

const fill = (text, vars) => (vars ? String(text).replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? '')) : text);

// Texto por defecto (sin cambios del admin) de una clave en un idioma.
export function defaultText(lang, key) {
  const index = ORDER.indexOf(lang);
  const row = DICT[key];
  return index >= 0 && row ? row[index] || key : key;
}

// Claves que el admin puede editar en Panel Admin → Textos: las del diccionario
// y cualquier otra que la app haya mostrado en esta sesión.
export const DICT_KEYS = Object.keys(DICT);
export const USED_KEYS = new Set();

// t('texto en español', { variables }) → texto en el idioma activo.
// `overrides` = app_settings.site_texts: { es: { clave: 'texto' }, en: { … } }
// con los textos que el admin cambió; tienen prioridad sobre el diccionario.
export function makeT(lang, overrides) {
  const own = (overrides && typeof overrides === 'object' && overrides[lang]) || {};
  return (key, vars) => {
    USED_KEYS.add(key);
    const custom = own[key];
    const text = typeof custom === 'string' && custom.trim() ? custom : defaultText(lang, key);
    return fill(text, vars);
  };
}

// Campo traducible de un registro editado por el admin: usa i18n[lang][field],
// luego el inglés (para idiomas sin traducción) y por último el español.
export function makeTr(lang) {
  return (item, field) => {
    if (!item) return '';
    const base = item[field];
    if (lang === 'es') return base ?? '';
    const own = item.i18n?.[lang]?.[field];
    if (own) return own;
    return item.i18n?.en?.[field] || base || '';
  };
}

export function localeOf(lang) {
  return LANGS.find((l) => l.code === lang)?.locale || 'es-CO';
}
