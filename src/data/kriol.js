// Contenido inicial del Traductor Turístico Kriol Raizal.
//
// Fuentes consultadas (2026-12): APiCS Online, capítulo "San Andres Creole English" de Angela
// Bartens (ortografía del Comité de Ortografía 1999/2001: wa paat, we, hou, waahn, trii, ihn...),
// Wikipedia "San Andrés–Providencia Creole" y la Cátedra raizal (catedra-raizal.org).
// El diccionario de kriol de BELICE NO se usa: es otra lengua y tiene derechos de autor.
//
// IMPORTANTE: los textos en kriol son un punto de partida y están marcados
// como "pendiente de revisión" (verified: false). Deben revisarlos hablantes
// raizales desde el Panel Admin, que también permite grabar su voz.
// La escritura sigue el estilo del alfabeto kriol sanandresano (vocales largas
// dobles: "maanin", "biich"), pero varía entre personas y comunidades.
//
// Cada fila: [categoría, tipo, kriol, español, inglés, francés, portugués, alemán, italiano, nota?]
// Separa variantes con " / ". Usa "..." donde va un nombre o lugar.

export const KRIOL_LANG_CODES = ['es', 'en', 'fr', 'pt', 'de', 'it'];

export const KRIOL_CATEGORIES = [
  { id: 'saludos', emoji: '👋', name: 'Saludos y básicos', i18n: { en: { name: 'Greetings & basics' }, pt: { name: 'Saudações e básico' }, fr: { name: 'Salutations' }, ko: { name: '인사와 기본 표현' }, zh: { name: '问候与基本用语' }, ru: { name: 'Приветствия' } } },
  { id: 'aeropuerto', emoji: '✈️', name: 'Aeropuerto', i18n: { en: { name: 'Airport' }, pt: { name: 'Aeroporto' }, fr: { name: 'Aéroport' }, ko: { name: '공항' }, zh: { name: '机场' }, ru: { name: 'Аэропорт' } } },
  { id: 'hotel', emoji: '🏨', name: 'Hotel', i18n: { en: { name: 'Hotel' }, pt: { name: 'Hotel' }, fr: { name: 'Hôtel' }, ko: { name: '호텔' }, zh: { name: '酒店' }, ru: { name: 'Отель' } } },
  { id: 'restaurante', emoji: '🍽️', name: 'Restaurante', i18n: { en: { name: 'Restaurant' }, pt: { name: 'Restaurante' }, fr: { name: 'Restaurant' }, ko: { name: '식당' }, zh: { name: '餐厅' }, ru: { name: 'Ресторан' } } },
  { id: 'playa', emoji: '🏖️', name: 'Playa', i18n: { en: { name: 'Beach' }, pt: { name: 'Praia' }, fr: { name: 'Plage' }, ko: { name: '해변' }, zh: { name: '海滩' }, ru: { name: 'Пляж' } } },
  { id: 'transporte', emoji: '🛺', name: 'Transporte', i18n: { en: { name: 'Transport' }, pt: { name: 'Transporte' }, fr: { name: 'Transport' }, ko: { name: '교통' }, zh: { name: '交通' }, ru: { name: 'Транспорт' } } },
  { id: 'compras', emoji: '🛍️', name: 'Compras', i18n: { en: { name: 'Shopping' }, pt: { name: 'Compras' }, fr: { name: 'Shopping' }, ko: { name: '쇼핑' }, zh: { name: '购物' }, ru: { name: 'Покупки' } } },
  { id: 'emergencias', emoji: '🚑', name: 'Emergencias', i18n: { en: { name: 'Emergencies' }, pt: { name: 'Emergências' }, fr: { name: 'Urgences' }, ko: { name: '긴급 상황' }, zh: { name: '紧急情况' }, ru: { name: 'Экстренные случаи' } } },
  { id: 'vocabulario', emoji: '📖', name: 'Vocabulario', i18n: { en: { name: 'Vocabulary' }, pt: { name: 'Vocabulário' }, fr: { name: 'Vocabulaire' }, ko: { name: '어휘' }, zh: { name: '词汇' }, ru: { name: 'Словарь' } } },
].map((c, i) => ({ ...c, sortOrder: i + 1, active: true }));

const ROWS = [
  // Saludos y básicos
  ['saludos', 'phrase', 'Helo', 'Hola', 'Hello / Hi', 'Bonjour / Salut', 'Olá / Oi', 'Hallo', 'Ciao / Salve'],
  ['saludos', 'phrase', 'Gud maanin', 'Buenos días', 'Good morning', 'Bonjour', 'Bom dia', 'Guten Morgen', 'Buongiorno'],
  ['saludos', 'phrase', 'Gud aftanuun', 'Buenas tardes', 'Good afternoon', 'Bon après-midi', 'Boa tarde', 'Guten Tag', 'Buon pomeriggio'],
  ['saludos', 'phrase', 'Gud iivnin', 'Buenas noches (al llegar)', 'Good evening', 'Bonsoir', 'Boa noite', 'Guten Abend', 'Buonasera'],
  ['saludos', 'phrase', 'Gud nait', 'Buenas noches (al despedirse)', 'Good night', 'Bonne nuit', 'Boa noite', 'Gute Nacht', 'Buonanotte'],
  ['saludos', 'phrase', 'Hou yu du?', '¿Cómo estás? / ¿Cómo está?', 'How are you?', 'Comment ça va ? / Comment allez-vous ?', 'Como vai? / Como você está?', 'Wie geht es dir? / Wie geht es Ihnen?', 'Come stai? / Come sta?'],
  ['saludos', 'phrase', 'Mi gud, tengk yu', 'Estoy bien, gracias', 'I\'m fine, thank you', 'Je vais bien, merci', 'Estou bem, obrigado', 'Mir geht es gut, danke', 'Sto bene, grazie'],
  ['saludos', 'phrase', 'We yu niem?', '¿Cómo te llamas? / ¿Cómo se llama?', 'What\'s your name?', 'Comment tu t\'appelles ? / Comment vous appelez-vous ?', 'Como você se chama? / Qual é o seu nome?', 'Wie heißt du? / Wie heißen Sie?', 'Come ti chiami? / Come si chiama?'],
  ['saludos', 'phrase', 'Mi niem...', 'Me llamo... / Mi nombre es...', 'My name is...', 'Je m\'appelle...', 'Meu nome é... / Eu me chamo...', 'Ich heiße...', 'Mi chiamo...'],
  ['saludos', 'phrase', 'Nais fi miit yu', 'Mucho gusto / Encantado de conocerte', 'Nice to meet you', 'Enchanté', 'Muito prazer / Prazer em conhecer você', 'Freut mich', 'Piacere'],
  ['saludos', 'phrase', 'Mi kom fram...', 'Soy de... / Vengo de...', 'I come from... / I\'m from...', 'Je viens de...', 'Eu sou de... / Venho de...', 'Ich komme aus...', 'Vengo da... / Sono di...'],
  ['saludos', 'phrase', 'Mi waahn...', 'Quiero... / Me gustaría...', 'I want... / I would like...', 'Je veux... / Je voudrais...', 'Eu quero... / Eu gostaria de...', 'Ich möchte... / Ich will...', 'Voglio... / Vorrei...'],
  ['saludos', 'phrase', 'Tengk yu', 'Gracias', 'Thank you / Thanks', 'Merci', 'Obrigado / Obrigada', 'Danke', 'Grazie'],
  ['saludos', 'phrase', 'Tengk yu veri moch', 'Muchas gracias', 'Thank you very much', 'Merci beaucoup', 'Muito obrigado / Muito obrigada', 'Vielen Dank', 'Grazie mille'],
  ['saludos', 'phrase', 'Pliiz', 'Por favor', 'Please', 'S\'il vous plaît / S\'il te plaît', 'Por favor', 'Bitte', 'Per favore'],
  ['saludos', 'phrase', 'Eskyuuz mi', 'Disculpe / Perdón / Permiso', 'Excuse me / Sorry', 'Excusez-moi / Pardon', 'Com licença / Desculpe', 'Entschuldigung', 'Mi scusi / Scusa'],
  ['saludos', 'phrase', 'Gud bai', 'Adiós', 'Goodbye / Bye', 'Au revoir', 'Tchau / Adeus', 'Auf Wiedersehen / Tschüss', 'Arrivederci'],
  ['saludos', 'phrase', 'Si yu leta', 'Hasta luego / Nos vemos', 'See you later', 'À plus tard / À bientôt', 'Até logo / Até mais', 'Bis später', 'A dopo / Ci vediamo'],
  ['saludos', 'phrase', 'Mi no andastan', 'No entiendo', 'I don\'t understand', 'Je ne comprends pas', 'Não entendo', 'Ich verstehe nicht', 'Non capisco'],
  ['saludos', 'phrase', 'Yu taak Ingglish?', '¿Hablas inglés? / ¿Habla inglés?', 'Do you speak English?', 'Parlez-vous anglais ?', 'Você fala inglês?', 'Sprechen Sie Englisch?', 'Parla inglese?'],
  ['saludos', 'phrase', 'Yu taak Spanish?', '¿Hablas español? / ¿Habla español?', 'Do you speak Spanish?', 'Parlez-vous espagnol ?', 'Você fala espanhol?', 'Sprechen Sie Spanisch?', 'Parla spagnolo?'],
  ['saludos', 'phrase', 'Taak sloa, pliiz', 'Habla despacio, por favor', 'Speak slowly, please', 'Parlez lentement, s\'il vous plaît', 'Fale devagar, por favor', 'Sprechen Sie bitte langsam', 'Parli lentamente, per favore'],
  ['saludos', 'phrase', 'Hou yu se ... iina Kriol?', '¿Cómo se dice ... en kriol?', 'How do you say ... in Kriol?', 'Comment dit-on ... en kriol ?', 'Como se diz ... em kriol?', 'Wie sagt man ... auf Kriol?', 'Come si dice ... in kriol?'],

  ['saludos', 'phrase', 'Mi no nuo', 'No sé', 'I don\'t know', 'Je ne sais pas', 'Não sei', 'Ich weiß nicht', 'Non lo so'],
  ['saludos', 'phrase', 'Kom ya', 'Ven acá / Ven aquí', 'Come here', 'Viens ici', 'Venha cá', 'Komm her', 'Vieni qui'],
  ['saludos', 'phrase', 'Les go', 'Vamos', 'Let\'s go', 'Allons-y', 'Vamos', 'Lass uns gehen / Los geht\'s', 'Andiamo'],

  // Aeropuerto
  ['aeropuerto', 'phrase', 'Mi waahn go a di eyapuot', 'Quiero ir al aeropuerto', 'I want to go to the airport', 'Je veux aller à l\'aéroport', 'Quero ir ao aeroporto', 'Ich möchte zum Flughafen', 'Voglio andare all\'aeroporto'],
  ['aeropuerto', 'phrase', 'Wa paat mi bagij de?', '¿Dónde está mi equipaje?', 'Where is my luggage?', 'Où sont mes bagages ?', 'Onde está minha bagagem?', 'Wo ist mein Gepäck?', 'Dov\'è il mio bagaglio?'],
  ['aeropuerto', 'phrase', 'Mi flait liiv at...', 'Mi vuelo sale a las...', 'My flight leaves at...', 'Mon vol part à...', 'Meu voo sai às...', 'Mein Flug geht um...', 'Il mio volo parte alle...'],
  ['aeropuerto', 'phrase', 'Wa paat mi kyan get wan taksi?', '¿Dónde puedo tomar un taxi?', 'Where can I get a taxi?', 'Où puis-je prendre un taxi ?', 'Onde posso pegar um táxi?', 'Wo bekomme ich ein Taxi?', 'Dove posso prendere un taxi?'],
  ['aeropuerto', 'phrase', 'Mi de pan vakieshan', 'Estoy de vacaciones', 'I\'m on vacation', 'Je suis en vacances', 'Estou de férias', 'Ich bin im Urlaub', 'Sono in vacanza'],

  // Hotel
  ['hotel', 'phrase', 'Mi ha wan rizovieshan', 'Tengo una reserva', 'I have a reservation', 'J\'ai une réservation', 'Tenho uma reserva', 'Ich habe eine Reservierung', 'Ho una prenotazione'],
  ['hotel', 'phrase', 'Yu ha wan ruum fi tunait?', '¿Tienen una habitación para esta noche?', 'Do you have a room for tonight?', 'Avez-vous une chambre pour ce soir ?', 'Vocês têm um quarto para esta noite?', 'Haben Sie ein Zimmer für heute Nacht?', 'Avete una camera per stanotte?'],
  ['hotel', 'phrase', 'We taim brekfas?', '¿A qué hora es el desayuno?', 'What time is breakfast?', 'À quelle heure est le petit-déjeuner ?', 'A que horas é o café da manhã?', 'Wann gibt es Frühstück?', 'A che ora è la colazione?'],
  ['hotel', 'phrase', 'Di eya kandishan no wok', 'El aire acondicionado no funciona', 'The air conditioning doesn\'t work', 'La climatisation ne marche pas', 'O ar-condicionado não funciona', 'Die Klimaanlage funktioniert nicht', 'L\'aria condizionata non funziona'],
  ['hotel', 'phrase', 'Mi kyaan fain mi kii', 'No encuentro mi llave', 'I can\'t find my key', 'Je ne trouve pas ma clé', 'Não encontro minha chave', 'Ich finde meinen Schlüssel nicht', 'Non trovo la mia chiave'],

  // Restaurante
  ['restaurante', 'phrase', 'Mi hongri', 'Tengo hambre', 'I\'m hungry', 'J\'ai faim', 'Estou com fome', 'Ich habe Hunger', 'Ho fame'],
  ['restaurante', 'phrase', 'Mi waahn si di menyu, pliiz', 'Quiero ver el menú, por favor / La carta, por favor', 'I\'d like to see the menu, please', 'Je voudrais voir le menu, s\'il vous plaît', 'Quero ver o cardápio, por favor', 'Die Speisekarte, bitte', 'Vorrei vedere il menù, per favore'],
  ['restaurante', 'phrase', 'We yu rekomen?', '¿Qué me recomienda? / ¿Qué recomiendas?', 'What do you recommend?', 'Que me recommandez-vous ?', 'O que você recomenda?', 'Was empfehlen Sie?', 'Cosa mi consiglia?'],
  ['restaurante', 'phrase', 'Mi waahn rondon', 'Quiero rondón', 'I\'d like rondón / I want rundown', 'Je voudrais du rondón', 'Quero rondón', 'Ich möchte Rondón', 'Vorrei il rondón', 'Plato típico raizal: pescado, caracol, plátano y yuca cocinados en leche de coco.'],
  ['restaurante', 'phrase', 'Wan wata, pliiz', 'Un agua, por favor', 'A water, please', 'Une eau, s\'il vous plaît', 'Uma água, por favor', 'Ein Wasser, bitte', 'Un\'acqua, per favore'],
  ['restaurante', 'phrase', 'Di fuud swiit!', '¡La comida está deliciosa! / ¡Está muy rico!', 'The food is delicious!', 'C\'est délicieux !', 'A comida está deliciosa!', 'Das Essen ist köstlich!', 'Il cibo è delizioso!'],
  ['restaurante', 'phrase', 'Di bil, pliiz', 'La cuenta, por favor', 'The bill, please / The check, please', 'L\'addition, s\'il vous plaît', 'A conta, por favor', 'Die Rechnung, bitte', 'Il conto, per favore'],
  ['restaurante', 'phrase', 'Mi no iit miit', 'No como carne / Soy vegetariano', 'I don\'t eat meat / I\'m vegetarian', 'Je ne mange pas de viande', 'Não como carne / Sou vegetariano', 'Ich esse kein Fleisch', 'Non mangio carne'],
  ['restaurante', 'phrase', 'Mi alorjik tu...', 'Soy alérgico a... / Soy alérgica a...', 'I\'m allergic to...', 'Je suis allergique à...', 'Sou alérgico a...', 'Ich bin allergisch gegen...', 'Sono allergico a...'],

  // Playa
  ['playa', 'phrase', 'Wa paat di biich de?', '¿Dónde está la playa?', 'Where is the beach?', 'Où est la plage ?', 'Onde fica a praia?', 'Wo ist der Strand?', 'Dov\'è la spiaggia?'],
  ['playa', 'phrase', 'Di sii saif fi swim?', '¿Es seguro nadar aquí? / ¿El mar es seguro para nadar?', 'Is it safe to swim here?', 'Peut-on nager ici sans danger ?', 'É seguro nadar aqui?', 'Kann man hier sicher schwimmen?', 'È sicuro nuotare qui?'],
  ['playa', 'phrase', 'Hou moch fi rent wan chier?', '¿Cuánto cuesta alquilar una silla?', 'How much to rent a chair?', 'Combien coûte la location d\'une chaise ?', 'Quanto custa alugar uma cadeira?', 'Was kostet ein Liegestuhl?', 'Quanto costa noleggiare una sedia?'],
  ['playa', 'phrase', 'Wen di bot liiv?', '¿A qué hora sale la lancha?', 'When does the boat leave?', 'Quand part le bateau ?', 'Quando sai o barco?', 'Wann fährt das Boot ab?', 'Quando parte la barca?'],
  ['playa', 'phrase', 'Wat a byuutiful sii!', '¡Qué mar tan hermoso!', 'What a beautiful sea!', 'Quelle belle mer !', 'Que mar lindo!', 'Was für ein schönes Meer!', 'Che mare bellissimo!'],

  // Transporte
  ['transporte', 'phrase', 'Ker mi tu..., pliiz', 'Lléveme a..., por favor', 'Take me to..., please', 'Emmenez-moi à..., s\'il vous plaît', 'Leve-me até..., por favor', 'Bringen Sie mich bitte zu...', 'Mi porti a..., per favore'],
  ['transporte', 'phrase', 'Hou moch fi go a sentro?', '¿Cuánto cuesta ir al centro?', 'How much to go downtown?', 'Combien pour aller au centre ?', 'Quanto custa ir ao centro?', 'Was kostet es ins Zentrum?', 'Quanto costa andare in centro?'],
  ['transporte', 'phrase', 'Wa paat di bos stap?', '¿Dónde para el bus? / ¿Dónde está la parada del bus?', 'Where is the bus stop?', 'Où est l\'arrêt de bus ?', 'Onde fica o ponto de ônibus?', 'Wo ist die Bushaltestelle?', 'Dov\'è la fermata dell\'autobus?'],
  ['transporte', 'phrase', 'Stap ya, pliiz', 'Pare aquí, por favor', 'Stop here, please', 'Arrêtez-vous ici, s\'il vous plaît', 'Pare aqui, por favor', 'Halten Sie hier, bitte', 'Si fermi qui, per favore'],
  ['transporte', 'phrase', 'Mi laas', 'Estoy perdido / Estoy perdida', 'I\'m lost', 'Je suis perdu', 'Estou perdido', 'Ich habe mich verlaufen', 'Mi sono perso'],
  ['transporte', 'phrase', 'Hou faar ih de?', '¿Qué tan lejos queda? / ¿Está lejos?', 'How far is it?', 'C\'est loin ?', 'Fica longe?', 'Wie weit ist es?', 'Quanto è lontano?'],

  // Compras
  ['compras', 'phrase', 'Hou moch?', '¿Cuánto cuesta? / ¿Cuánto vale?', 'How much is it?', 'Combien ça coûte ?', 'Quanto custa?', 'Wie viel kostet das?', 'Quanto costa?'],
  ['compras', 'phrase', 'Dat tuu dier', 'Es muy caro', 'That\'s too expensive', 'C\'est trop cher', 'Isso é muito caro', 'Das ist zu teuer', 'È troppo caro'],
  ['compras', 'phrase', 'Yu tek kyaad?', '¿Aceptan tarjeta?', 'Do you take cards?', 'Acceptez-vous la carte ?', 'Vocês aceitam cartão?', 'Nehmen Sie Karte?', 'Accettate la carta?'],
  ['compras', 'phrase', 'Mi wuda laik dis wan', 'Me gustaría este / Quiero este', 'I\'d like this one', 'Je voudrais celui-ci', 'Eu gostaria deste', 'Ich hätte gern dieses', 'Vorrei questo'],
  ['compras', 'phrase', 'Mi jos di luk', 'Solo estoy mirando', 'I\'m just looking', 'Je regarde seulement', 'Só estou olhando', 'Ich schaue nur', 'Sto solo guardando'],

  // Emergencias
  ['emergencias', 'phrase', 'Help mi, pliiz!', '¡Ayúdeme, por favor! / ¡Ayuda!', 'Help me, please! / Help!', 'Aidez-moi, s\'il vous plaît ! / Au secours !', 'Me ajude, por favor! / Socorro!', 'Helfen Sie mir, bitte! / Hilfe!', 'Mi aiuti, per favore! / Aiuto!'],
  ['emergencias', 'phrase', 'Kaal wan dakta!', '¡Llame a un médico!', 'Call a doctor!', 'Appelez un médecin !', 'Chame um médico!', 'Rufen Sie einen Arzt!', 'Chiami un medico!'],
  ['emergencias', 'phrase', 'Wa paat di haaspital de?', '¿Dónde está el hospital?', 'Where is the hospital?', 'Où est l\'hôpital ?', 'Onde fica o hospital?', 'Wo ist das Krankenhaus?', 'Dov\'è l\'ospedale?'],
  ['emergencias', 'phrase', 'Kaal di polis!', '¡Llame a la policía!', 'Call the police!', 'Appelez la police !', 'Chame a polícia!', 'Rufen Sie die Polizei!', 'Chiami la polizia!'],
  ['emergencias', 'phrase', 'Mi sik', 'Me siento enfermo / Estoy enfermo', 'I feel sick / I\'m sick', 'Je suis malade', 'Estou doente / Estou passando mal', 'Mir geht es schlecht / Ich bin krank', 'Mi sento male'],
  ['emergencias', 'phrase', 'Ih hort mi ya', 'Me duele aquí', 'It hurts here', 'J\'ai mal ici', 'Dói aqui', 'Es tut hier weh', 'Mi fa male qui'],
  ['emergencias', 'phrase', 'Mi laas mi paaspuot', 'Perdí mi pasaporte', 'I lost my passport', 'J\'ai perdu mon passeport', 'Perdi meu passaporte', 'Ich habe meinen Pass verloren', 'Ho perso il passaporto'],

  // Vocabulario
  ['vocabulario', 'word', 'Yes', 'sí', 'yes', 'oui', 'sim', 'ja', 'sì'],
  ['vocabulario', 'word', 'No', 'no', 'no', 'non', 'não', 'nein', 'no'],
  ['vocabulario', 'word', 'mi', 'yo / mí / mi', 'I / me / my', 'je / moi / mon', 'eu / me / meu', 'ich / mich / mein', 'io / me / mio'],
  ['vocabulario', 'word', 'yu', 'tú / usted / te', 'you', 'tu / vous', 'você / tu', 'du / Sie', 'tu / lei'],
  ['vocabulario', 'word', 'ihn', 'él / ella', 'he / she', 'il / elle', 'ele / ela', 'er / sie', 'lui / lei'],
  ['vocabulario', 'word', 'ih', 'eso / ello (cosas)', 'it', 'ça / il (chose)', 'isso', 'es', 'esso / ciò'],
  ['vocabulario', 'word', 'wi', 'nosotros / nosotras', 'we / us', 'nous', 'nós', 'wir', 'noi'],
  ['vocabulario', 'word', 'unu', 'ustedes', 'you (plural) / you all', 'vous', 'vocês', 'ihr', 'voi'],
  ['vocabulario', 'word', 'dehn', 'ellos / ellas', 'they / them', 'ils / elles', 'eles / elas', 'sie', 'loro'],
  ['vocabulario', 'word', 'wan', 'uno / un / una', 'one / a', 'un / une', 'um / uma', 'eins / ein', 'uno / un'],
  ['vocabulario', 'word', 'tuu', 'dos', 'two', 'deux', 'dois', 'zwei', 'due'],
  ['vocabulario', 'word', 'trii', 'tres', 'three', 'trois', 'três', 'drei', 'tre'],
  ['vocabulario', 'word', 'wata', 'agua', 'water', 'eau', 'água', 'Wasser', 'acqua'],
  ['vocabulario', 'word', 'fuud', 'comida', 'food', 'nourriture', 'comida', 'Essen', 'cibo'],
  ['vocabulario', 'word', 'fish', 'pescado / pez', 'fish', 'poisson', 'peixe', 'Fisch', 'pesce'],
  ['vocabulario', 'word', 'rondon', 'rondón', 'rondón / rundown', 'rondón', 'rondón', 'Rondón', 'rondón', 'Sopa espesa de pescado y caracol con leche de coco, el plato más típico de la isla.'],
  ['vocabulario', 'word', 'iit', 'comer', 'eat / to eat', 'manger', 'comer', 'essen', 'mangiare'],
  ['vocabulario', 'word', 'dringk', 'beber / tomar', 'drink / to drink', 'boire', 'beber', 'trinken', 'bere'],
  ['vocabulario', 'word', 'biich', 'playa', 'beach', 'plage', 'praia', 'Strand', 'spiaggia'],
  ['vocabulario', 'word', 'sii', 'mar', 'sea', 'mer', 'mar', 'Meer', 'mare'],
  ['vocabulario', 'word', 'bot', 'lancha / bote / barco', 'boat', 'bateau', 'barco', 'Boot', 'barca'],
  ['vocabulario', 'word', 'ailan', 'isla', 'island', 'île', 'ilha', 'Insel', 'isola'],
  ['vocabulario', 'word', 'son', 'sol', 'sun', 'soleil', 'sol', 'Sonne', 'sole'],
  ['vocabulario', 'word', 'rien', 'lluvia', 'rain', 'pluie', 'chuva', 'Regen', 'pioggia'],
  ['vocabulario', 'word', 'moni', 'dinero / plata', 'money', 'argent', 'dinheiro', 'Geld', 'soldi'],
  ['vocabulario', 'word', 'fren', 'amigo / amiga', 'friend', 'ami / amie', 'amigo / amiga', 'Freund / Freundin', 'amico / amica'],
  ['vocabulario', 'word', 'hous', 'casa', 'house / home', 'maison', 'casa', 'Haus', 'casa'],
  ['vocabulario', 'word', 'ruum', 'habitación / cuarto', 'room', 'chambre', 'quarto', 'Zimmer', 'camera'],
  ['vocabulario', 'word', 'piknini', 'niño / niña', 'child / kid', 'enfant', 'criança', 'Kind', 'bambino / bambina'],
  ['vocabulario', 'word', 'uman', 'mujer', 'woman', 'femme', 'mulher', 'Frau', 'donna'],
  ['vocabulario', 'word', 'man', 'hombre', 'man', 'homme', 'homem', 'Mann', 'uomo'],
  ['vocabulario', 'word', 'gud', 'bueno / bien', 'good / well', 'bon / bien', 'bom / bem', 'gut', 'buono / bene'],
  ['vocabulario', 'word', 'bad', 'malo / mal', 'bad', 'mauvais', 'ruim / mau', 'schlecht', 'cattivo / male'],
  ['vocabulario', 'word', 'hat', 'caliente / calor', 'hot', 'chaud', 'quente', 'heiß', 'caldo'],
  ['vocabulario', 'word', 'kuol', 'frío', 'cold', 'froid', 'frio', 'kalt', 'freddo'],
  ['vocabulario', 'word', 'big', 'grande', 'big', 'grand', 'grande', 'groß', 'grande'],
  ['vocabulario', 'word', 'likl', 'pequeño / poquito', 'little / small', 'petit', 'pequeno', 'klein', 'piccolo'],
  ['vocabulario', 'word', 'tudei', 'hoy', 'today', 'aujourd\'hui', 'hoje', 'heute', 'oggi'],
  ['vocabulario', 'word', 'tumaro', 'mañana', 'tomorrow', 'demain', 'amanhã', 'morgen', 'domani'],
  ['vocabulario', 'word', 'yestudei', 'ayer', 'yesterday', 'hier', 'ontem', 'gestern', 'ieri'],
  ['vocabulario', 'word', 'nou', 'ahora', 'now', 'maintenant', 'agora', 'jetzt', 'adesso / ora'],
  ['vocabulario', 'word', 'ya', 'aquí / acá', 'here', 'ici', 'aqui', 'hier', 'qui'],
  ['vocabulario', 'word', 'de', 'allá / allí', 'there', 'là / là-bas', 'lá / ali', 'dort', 'là / lì'],
  ['vocabulario', 'word', 'taak', 'hablar', 'talk / speak', 'parler', 'falar', 'sprechen', 'parlare'],
  ['vocabulario', 'word', 'go', 'ir', 'go / to go', 'aller', 'ir', 'gehen', 'andare'],
  ['vocabulario', 'word', 'kom', 'venir', 'come / to come', 'venir', 'vir', 'kommen', 'venire'],
  ['vocabulario', 'word', 'waahn', 'querer', 'want / to want', 'vouloir', 'querer', 'wollen', 'volere'],
  ['vocabulario', 'word', 'lov', 'amor / amar', 'love', 'amour / aimer', 'amor / amar', 'Liebe / lieben', 'amore / amare'],
  ['vocabulario', 'word', 'dakta', 'médico / doctor', 'doctor', 'médecin', 'médico', 'Arzt', 'medico'],
  ['vocabulario', 'word', 'haaspital', 'hospital', 'hospital', 'hôpital', 'hospital', 'Krankenhaus', 'ospedale'],
  ['vocabulario', 'word', 'polis', 'policía', 'police', 'police', 'polícia', 'Polizei', 'polizia'],
  ['vocabulario', 'word', 'taksi', 'taxi', 'taxi', 'taxi', 'táxi', 'Taxi', 'taxi'],

  // Palabras documentadas en APiCS (Bartens), Wikipedia y la Cátedra raizal.
  ['vocabulario', 'word', 'huu', 'quién', 'who', 'qui', 'quem', 'wer', 'chi'],
  ['vocabulario', 'word', 'we', 'qué', 'what', 'quoi / que', 'o quê / que', 'was', 'che cosa'],
  ['vocabulario', 'word', 'wa paat', 'dónde', 'where', 'où', 'onde', 'wo', 'dove'],
  ['vocabulario', 'word', 'hou', 'cómo', 'how', 'comment', 'como', 'wie', 'come'],
  ['vocabulario', 'word', 'wai', 'por qué', 'why', 'pourquoi', 'por quê', 'warum', 'perché'],
  ['vocabulario', 'word', 'wen', 'cuándo', 'when', 'quand', 'quando', 'wann', 'quando'],
  ['vocabulario', 'word', 'moch', 'mucho (cantidad)', 'much', 'beaucoup', 'muito', 'viel', 'molto'],
  ['vocabulario', 'word', 'plenti', 'mucho / bastante', 'plenty / a lot', 'beaucoup', 'bastante', 'viel / reichlich', 'tanto / parecchio'],
  ['vocabulario', 'word', 'nof', 'suficiente', 'enough', 'assez', 'suficiente', 'genug', 'abbastanza'],
  ['vocabulario', 'word', 'gwain', 'va a / voy a', 'going to', 'aller (futur proche)', 'vai / vou', 'werden (bald)', 'stare per'],
  ['vocabulario', 'word', 'don', 'ya / terminado', 'already / finished / done', 'déjà / fini', 'já / terminado', 'schon / fertig', 'già / finito'],
  ['vocabulario', 'word', 'neva', 'nunca', 'never', 'jamais', 'nunca', 'nie', 'mai'],
  ['vocabulario', 'word', 'kyan', 'poder', 'can', 'pouvoir', 'poder', 'können', 'potere'],
  ['vocabulario', 'word', 'kyaan', 'no poder / no puedo', 'cannot / can\'t', 'ne pas pouvoir', 'não poder', 'nicht können', 'non potere'],
  ['vocabulario', 'word', 'nuo', 'saber / conocer', 'know', 'savoir / connaître', 'saber / conhecer', 'wissen / kennen', 'sapere / conoscere'],
  ['vocabulario', 'word', 'gat', 'tener', 'have / got', 'avoir', 'ter', 'haben', 'avere'],
  ['vocabulario', 'word', 'nyam', 'comer', 'eat', 'manger', 'comer', 'essen', 'mangiare'],
  ['vocabulario', 'word', 'kuk', 'cocinar', 'cook', 'cuisiner', 'cozinhar', 'kochen', 'cucinare'],
  ['vocabulario', 'word', 'luk', 'mirar / buscar', 'look / look for', 'regarder / chercher', 'olhar / procurar', 'schauen / suchen', 'guardare / cercare'],
  ['vocabulario', 'word', 'tel', 'decir / contar', 'tell', 'dire / raconter', 'dizer / contar', 'sagen / erzählen', 'dire / raccontare'],
  ['vocabulario', 'word', 'ker', 'llevar', 'carry / take (someone)', 'porter / emmener', 'levar', 'bringen / tragen', 'portare'],
  ['vocabulario', 'word', 'piipl', 'gente / personas', 'people', 'gens', 'pessoas / gente', 'Leute', 'gente'],
  ['vocabulario', 'word', 'langwij', 'idioma / lengua', 'language', 'langue', 'idioma / língua', 'Sprache', 'lingua'],
  ['vocabulario', 'word', 'chorch', 'iglesia', 'church', 'église', 'igreja', 'Kirche', 'chiesa'],
  ['vocabulario', 'word', 'suup', 'sopa', 'soup', 'soupe', 'sopa', 'Suppe', 'zuppa'],
  ['vocabulario', 'word', 'chiiz', 'queso', 'cheese', 'fromage', 'queijo', 'Käse', 'formaggio'],
  ['vocabulario', 'word', 'kangks', 'caracol de mar', 'conch', 'lambi / conque', 'caramujo / concha', 'Fechterschnecke', 'strombo'],
  ['vocabulario', 'word', 'daag', 'perro', 'dog', 'chien', 'cachorro / cão', 'Hund', 'cane'],
  ['vocabulario', 'word', 'bwai', 'muchacho / niño', 'boy', 'garçon', 'menino / rapaz', 'Junge', 'ragazzo'],
  ['vocabulario', 'word', 'gyal', 'muchacha / chica', 'girl', 'fille', 'menina / moça', 'Mädchen', 'ragazza'],
  ['vocabulario', 'word', 'haat', 'corazón', 'heart', 'cœur', 'coração', 'Herz', 'cuore'],
  ['vocabulario', 'word', 'chrii', 'árbol', 'tree', 'arbre', 'árvore', 'Baum', 'albero'],
  ['vocabulario', 'word', 'iina', 'en / dentro de', 'in / inside', 'dans', 'em / dentro de', 'in', 'in / dentro'],
  ['vocabulario', 'word', 'faahn', 'desde / de', 'from', 'de / depuis', 'de / desde', 'von / aus', 'da'],
  ['vocabulario', 'word', 'wid', 'con', 'with', 'avec', 'com', 'mit', 'con'],
  ['vocabulario', 'word', 'bot', 'pero', 'but', 'mais', 'mas', 'aber', 'ma'],
  ['vocabulario', 'word', 'bikaaz', 'porque', 'because', 'parce que', 'porque', 'weil', 'perché (causa)'],
  ['vocabulario', 'word', 'dis', 'este / esto', 'this', 'ce / cette', 'este / isto', 'dieser / diese', 'questo / questa'],
  ['vocabulario', 'word', 'dat', 'ese / esa / eso', 'that', 'ce / cela', 'esse / essa', 'das / jener', 'quello / quella'],
  ['vocabulario', 'word', 'di', 'el / la / los / las', 'the', 'le / la / les', 'o / a / os / as', 'der / die / das', 'il / la'],
];

export const kriolSlug = (text) => String(text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'entrada';

const seen = {};
export const KRIOL_ENTRIES = ROWS.map(([categoryId, kind, kriol, es, en, fr, pt, de, it, notes], index) => ({
  // Palabras iguales con otro significado ("bot" = bote / pero) reciben un sufijo.
  id: (() => { const base = `k-${kriolSlug(kriol)}`; seen[base] = (seen[base] || 0) + 1; return seen[base] > 1 ? `${base}-${seen[base]}` : base; })(),
  kriol, pron: '', kind, categoryId,
  tr: { es, en, fr, pt, de, it },
  notes: notes || '', audio: '', verified: false, sortOrder: index + 1, active: true,
}));
