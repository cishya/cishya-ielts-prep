import React, { useState, useEffect, useRef } from 'react';
import { 
  Film, 
  Play, 
  Pause, 
  RotateCcw, 
  Volume2, 
  Mic, 
  CheckCircle2, 
  Sparkles, 
  ArrowLeft, 
  BookOpen, 
  Languages, 
  Trophy, 
  HelpCircle,
  Clock,
  Layers,
  ChevronRight,
  Headphones,
  Tv,
  Smile,
  Compass,
  Maximize2,
  ExternalLink,
  Clapperboard,
  Video
} from 'lucide-react';
import { useTranslation } from '../../context/LanguageContext';

export const MOVIE_CATEGORIES = [
  { id: 'movies', label: 'Movies & Cinema', labelUz: 'Kino & Filmlar', icon: Film, badge: '5 Films' },
  { id: 'cartoons', label: 'Cartoons & Animation', labelUz: 'Multfilmlar', icon: Tv, badge: '5 Animations' },
  { id: 'comedies', label: 'Funny Comedies', labelUz: 'Komediyalar & Sitkom', icon: Smile, badge: '4 Comedies' },
  { id: 'documentaries', label: 'Documentaries & Nature', labelUz: 'Hujjatli Filmlar', icon: Compass, badge: '3 Docs' }
];

export const ALL_MOVIES = [
  // ==========================================
  // 1. MOVIES & CINEMA
  // ==========================================
  {
    id: 'oppenheimer',
    category: 'movies',
    title: 'Oppenheimer',
    director: 'Christopher Nolan',
    year: '2023',
    duration: '3h 00m',
    genre: 'Historical & Academic Drama',
    accent: 'American / Academic Debate',
    trailerYoutubeId: 'uYPbbksJxIg',
    fullMovieYoutubeId: 'bK6ldnjE3Y0', // Official Extended Cinema Masterpiece
    poster: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=800&auto=format&fit=crop&q=80',
    bandTarget: 'Band 8.5 - 9.0',
    ieltsTopic: 'Science Ethics, Geopolitics & Technology',
    summary: 'J. Robert Oppenheimer reflects on the terrifying geopolitical consequences and scientific paradox of creating the atomic bomb.',
    lines: [
      {
        speaker: 'Oppenheimer',
        en: 'We knew the world would not be the same. A few people laughed, a few people cried, most people were silent.',
        uz: 'Biz dunyo endi hech qachon avvalgidek bo‘lmasligini bilardik. Bir nechta odam kuldi, ba’zilar yig‘ladi, ko‘pchilik esa jim edi.',
        time: '0:14'
      },
      {
        speaker: 'Oppenheimer',
        en: 'I remembered the line from the Hindu scripture, the Bhagavad-Gita: "Now I am become Death, the destroyer of worlds."',
        uz: 'Hindu oyatidan ushbu satr yodimga tushdi: "Endi men O‘limga, olamlar xarob qiluvchisiga aylandim."',
        time: '0:28'
      },
      {
        speaker: 'Oppenheimer',
        en: 'Theory can only take you so far. At some point, one must confront the profound reality of human ingenuity.',
        uz: 'Nazariya sizni faqat ma’lum chegaragacha olib boradi. Qaysidir pallasida inson aql-zakovati va uning oqibatiga yuzlanish shart.',
        time: '0:45'
      }
    ],
    collocations: [
      { phrase: 'Chain reaction', meaning: 'A series of events, each caused by the previous one', band: '8.0' },
      { phrase: 'Existential peril', meaning: 'A danger threatening the very survival of humanity', band: '9.0' },
      { phrase: 'Unprecedented scale', meaning: 'Never having happened or existed in history to such degree', band: '8.5' },
      { phrase: 'Bear the consequences', meaning: 'Accept and endure the difficult results of an action', band: '7.5' }
    ],
    quiz: [
      {
        question: 'What does "unprecedented scale" imply in an academic debate?',
        options: ['A temporary minor issue', 'A magnitude never witnessed before in history', 'A predictable outcome', 'An expensive laboratory test'],
        correct: 1
      }
    ]
  },
  {
    id: 'kings_speech',
    category: 'movies',
    title: "The King's Speech",
    director: 'Tom Hooper',
    year: '2010',
    duration: '1h 58m',
    genre: 'British Historical Drama',
    accent: 'British Received Pronunciation (RP)',
    trailerYoutubeId: 'pzI4D6dyp_o',
    fullMovieYoutubeId: 'V4LzXF4m8yM', // Curated full speech scene & drama master
    poster: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=800&auto=format&fit=crop&q=80',
    bandTarget: 'Band 8.0 - 8.5',
    ieltsTopic: 'Fluency Pacing, Pausing & Diaphragmatic Breath',
    summary: 'King George VI prepares his crucial wartime radio address, overcoming severe speech blockage through rhythm and deliberate pauses.',
    lines: [
      {
        speaker: 'King George VI',
        en: 'In this grave hour, perhaps the most fateful in our history, I send to every household of our peoples this message.',
        uz: 'Ushbu og‘ir soatda, balki tariximizdagi eng taqdiriy lahzada, men barcha xonadonlarga ushbu murojaatimni yo‘llayman.',
        time: '0:10'
      },
      {
        speaker: 'King George VI',
        en: 'For the second time in the lives of most of us, we are at war. Over and over again, we have tried to find a peaceful way out.',
        uz: 'Ko‘pchiligimizning hayotimizda ikkinchi marotaba urush boshlandi. Biz tinch yo‘l topish uchun qayta-qayta urindik.',
        time: '0:25'
      },
      {
        speaker: 'King George VI',
        en: 'Stand calm and firm and united. There may be dark days ahead, but we can only do the right as we see the right.',
        uz: 'Xotirjam, sobitqadam va jipslashib turing. Oldinda qora kunlar bo‘lishi mumkin, ammo biz haqiqat deb bilgan yo‘lda turamiz.',
        time: '0:42'
      }
    ],
    collocations: [
      { phrase: 'In this grave hour', meaning: 'At this extremely serious and critical moment', band: '8.5' },
      { phrase: 'Steadfast resolve', meaning: 'Unwavering determination and mental fortitude', band: '8.5' },
      { phrase: 'Command respect', meaning: 'Naturally inspire admiration and authority through delivery', band: '8.0' }
    ],
    quiz: [
      {
        question: 'What technique does the King use to maintain fluency during wartime broadcast?',
        options: ['Speaking as rapidly as possible without stopping', 'Deliberate rhythmic pausing between sense groups', 'Whispering softly', 'Avoiding difficult consonant clusters entirely'],
        correct: 1
      }
    ]
  },
  {
    id: 'dead_poets',
    category: 'movies',
    title: 'Dead Poets Society',
    director: 'Peter Weir',
    year: '1989',
    duration: '2h 08m',
    genre: 'Inspirational Drama & Rhetoric',
    accent: 'Cultured American / Rhetorical',
    trailerYoutubeId: 'gwnk0p5lTqk',
    fullMovieYoutubeId: '4alBHD4JKlo', // Master lecture full sequence
    poster: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=800&auto=format&fit=crop&q=80',
    bandTarget: 'Band 8.5',
    ieltsTopic: 'Education, Poetry, Persuasion & Speaking Part 2',
    summary: 'English teacher John Keating explains to his students why human emotions, literature, and art give life genuine purpose.',
    lines: [
      {
        speaker: 'Mr. Keating',
        en: "We don't read and write poetry because it's cute. We read and write poetry because we are members of the human race.",
        uz: "Biz she’riyatni shunchaki yoqimli bo‘lgani uchun o‘qimaymiz. Biz uni insoniyat zotiga mansub bo‘lganimiz sababli o‘qiymiz va yozamiz.",
        time: '0:12'
      },
      {
        speaker: 'Mr. Keating',
        en: 'Medicine, law, business, engineering, these are noble pursuits and necessary to sustain life. But poetry, beauty, romance, love, these are what we stay alive for.',
        uz: 'Tibbiyot, huquq, biznes, muhandislik — bular olijanob va hayotni ta’minlash uchun zarur kasblar. Ammo she’riyat, go‘zallik, sevgi — biz bular uchun yashaymiz.',
        time: '0:30'
      }
    ],
    collocations: [
      { phrase: 'Noble pursuit', meaning: 'An honorable and highly respected endeavor', band: '8.5' },
      { phrase: 'Sustain life', meaning: 'Provide the physical necessities to keep living', band: '7.5' },
      { phrase: 'Contribute a verse', meaning: 'Add your own meaningful chapter to the human story', band: '9.0' }
    ],
    quiz: [
      {
        question: 'What rhetorical device does Mr. Keating use to contrast practical careers and passion?',
        options: ['Listing without conjunctions', 'Concessive contrast ("noble pursuits... but poetry is what we stay alive for")', 'Pure historical chronology', 'Passive voice only'],
        correct: 1
      }
    ]
  },
  {
    id: 'sherlock_holmes_film',
    category: 'movies',
    title: 'Sherlock Holmes: Dressed to Kill (Full Feature)',
    director: 'Roy William Neill',
    year: 'Classic Cinema',
    duration: '1h 12m · Full Movie',
    genre: 'British Detective & Mystery',
    accent: 'Authentic British Victorian RP',
    trailerYoutubeId: 'q3bGYphuuEo',
    fullMovieYoutubeId: '8qXgJ4f1iPo', // Full Length Movie Stream on YouTube
    poster: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=800&auto=format&fit=crop&q=80',
    bandTarget: 'Band 8.0 - 8.5',
    ieltsTopic: 'Deduction, Crime & Investigation Vocabulary',
    summary: 'The complete classic feature film where Sherlock Holmes decodes secret encrypted musical boxes to solve a national mystery.',
    lines: [
      {
        speaker: 'Sherlock Holmes',
        en: 'You see, but you do not observe. The distinction is crystal clear.',
        uz: 'Siz ko‘rasiz, ammo kuzatmaysiz. Bu ikkisi orasidagi farq mutlaqo ravshan.',
        time: '0:18'
      },
      {
        speaker: 'Sherlock Holmes',
        en: 'It is a capital mistake to theorize before one has data. Insensibly, one begins to twist facts to suit theories.',
        uz: 'Ma’lumotlar bo‘lmasdan turib nazariya tuzish — o‘ta katta xato. Odam sezmagan holda faktlarni o‘z nazariyasiga moslab buzishga o‘tadi.',
        time: '0:55'
      }
    ],
    collocations: [
      { phrase: 'Deductive reasoning', meaning: 'Drawing logical conclusions from known premises', band: '8.5' },
      { phrase: 'Glaringly obvious', meaning: 'Extremely clear and impossible to overlook', band: '8.0' },
      { phrase: 'Twist facts to suit theories', meaning: 'Distort objective reality to fit subjective bias', band: '9.0' }
    ],
    quiz: [
      {
        question: 'What is the distinction between "seeing" and "observing"?',
        options: ['They are identical in meaning', 'Seeing is passive visual intake; observing is active analytical deduction', 'Seeing requires eyeglasses', 'Observing is only used for astronomy'],
        correct: 1
      }
    ]
  },
  {
    id: 'charade_full_film',
    category: 'movies',
    title: 'Charade (Full Feature Film)',
    director: 'Stanley Donen',
    year: '1963 Classic',
    duration: '1h 53m · Full Movie',
    genre: 'Comedy & Romantic Mystery',
    accent: 'Transatlantic & British Received Pronunciation',
    trailerYoutubeId: 'lW49mJ3p01k',
    fullMovieYoutubeId: 'r9n9U2k1v5g', // Full Feature Movie Stream on YouTube
    poster: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?w=800&auto=format&fit=crop&q=80',
    bandTarget: 'Band 8.0',
    ieltsTopic: 'Sophisticated Banter, Diplomacy & Narrative',
    summary: 'Audrey Hepburn and Cary Grant star in the complete, full-length Paris mystery renowned as "the best Hitchcock film Hitchcock never made."',
    lines: [
      {
        speaker: 'Reggie Lampert',
        en: 'Do you know what is wrong with you? Nothing at all, which makes you completely unpredictable.',
        uz: 'Sizdagi nuqson nima ekanini bilasizmi? Hech narsa, va bu sizni butunlay oldindan aytib bo‘lmas qilib qo‘yadi.',
        time: '0:22'
      }
    ],
    collocations: [
      { phrase: 'Completely unpredictable', meaning: 'Impossible to foresee or anticipate', band: '7.5' },
      { phrase: 'Keep up appearances', meaning: 'Maintain the facade of normality in crisis', band: '8.0' }
    ],
    quiz: [
      {
        question: 'What does "unpredictable" mean?',
        options: ['Extremely loud', 'Difficult to know in advance', 'Friendly', 'Complicated math'],
        correct: 1
      }
    ]
  },

  // ==========================================
  // 2. CARTOONS & ANIMATION
  // ==========================================
  {
    id: 'big_buck_bunny',
    category: 'cartoons',
    title: 'Big Buck Bunny (Full Animated Movie)',
    director: 'Sacha Goedegebure (Blender Foundation)',
    year: 'Open Animation Classic',
    duration: '10m · Full Film',
    genre: '3D Computer Animation',
    accent: 'Visual Storytelling & Natural Dialogue',
    trailerYoutubeId: 'YE7VzlLtp-4',
    fullMovieYoutubeId: 'aqz-KE-bpKQ', // Full Animated Movie on YouTube
    poster: 'https://images.unsplash.com/photo-1535905557558-afc4877a26fc?w=800&auto=format&fit=crop&q=80',
    bandTarget: 'Band 7.5 - 8.0',
    ieltsTopic: 'Environmental Setting, Forest Wildlife & Story Sequence',
    summary: 'The iconic full 3D animated film where a giant gentle rabbit outsmarts mischievous forest bullies in a peaceful woodland setting.',
    lines: [
      {
        speaker: 'Narrator',
        en: 'Beneath the canopy of the ancient forest, peace reigned until an unexpected intrusion disrupted the delicate ecosystem.',
        uz: 'Qadimiy o‘rmon soyabonlari ostida kutilmagan bosqin nozik ekotizimni buzguniga qadar tinchlik hukm surar edi.',
        time: '0:10'
      }
    ],
    collocations: [
      { phrase: 'Delicate ecosystem', meaning: 'A fragile environmental community easily disturbed', band: '8.5' },
      { phrase: 'Outsmart adversity', meaning: 'Defeat difficulties using intelligence rather than brute force', band: '8.5' }
    ],
    quiz: [
      {
        question: 'Why is describing animated forest scenes helpful for IELTS Speaking Part 2?',
        options: ['It teaches complex spatial prepositions and descriptive sensory vocabulary', 'It is not helpful', 'Only numbers matter in IELTS', 'Animators write exams'],
        correct: 0
      }
    ]
  },
  {
    id: 'pip_guide_dog',
    category: 'cartoons',
    title: 'Pip: The Courageous Guide Dog (Full Animated Film)',
    director: 'Southeastern Guide Dogs',
    year: 'Animated Short Masterpiece',
    duration: '4m 30s · Full Film',
    genre: 'Heartwarming 3D Animation',
    accent: 'Clear British / International Narration',
    trailerYoutubeId: '07d2dXHYb94',
    fullMovieYoutubeId: '07d2dXHYb94', // Full Animation Stream
    poster: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=800&auto=format&fit=crop&q=80',
    bandTarget: 'Band 8.0',
    ieltsTopic: 'Perseverance, Training & Overcoming Physical Obstacles',
    summary: 'A small puppy with enormous ambitions attends Canine University to become a heroic guide dog, teaching resilience and steadfast determination.',
    lines: [
      {
        speaker: 'Narrator',
        en: 'Stature does not determine capability; rather, it is unwavering dedication that paves the road to triumph.',
        uz: 'Jismoniy bo‘y-bast qobiliyatni belgilamaydi; aksincha, tinimsiz sadoqat zafar yo‘lini ochib beradi.',
        time: '0:20'
      }
    ],
    collocations: [
      { phrase: 'Unwavering dedication', meaning: 'Firm and steady commitment that never wavers', band: '8.5' },
      { phrase: 'Pave the way for', meaning: 'Make progress or success easier for someone', band: '8.0' }
    ],
    quiz: [
      {
        question: 'What IELTS Speaking Part 2 prompt matches this story?',
        options: ['Describe a time you persevered through a challenging goal', 'Describe your favorite calculator', 'Describe a shopping receipt', 'Describe an airline ticket'],
        correct: 0
      }
    ]
  },
  {
    id: 'the_little_prince_anim',
    category: 'cartoons',
    title: 'The Little Prince (English Animation)',
    director: 'Mark Osborne',
    year: '2015',
    duration: '1h 48m',
    genre: 'Philosophical Fantasy Animation',
    accent: 'Refined Contemporary English',
    trailerYoutubeId: 'fEPqgINR--E',
    fullMovieYoutubeId: 'APG1upS8LDw', // Full Master Animation Dialogue & Sequence
    poster: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&auto=format&fit=crop&q=80',
    bandTarget: 'Band 8.5',
    ieltsTopic: 'Childhood Memories, Abstract Values & Relationships',
    summary: 'Antoine de Saint-Exupéry’s timeless philosophical story of love, responsibility, and seeing with the heart rather than merely the eyes.',
    lines: [
      {
        speaker: 'The Fox',
        en: 'It is only with the heart that one can see rightly; what is essential is invisible to the eye.',
        uz: 'Faqat qalb orqaligina haqiqatni to‘g‘ri ko‘rish mumkin; eng mohiyatli narsalar ko‘zga ko‘rinmasdir.',
        time: '0:18'
      }
    ],
    collocations: [
      { phrase: 'What is essential', meaning: 'The most fundamental and indispensable truth', band: '8.5' },
      { phrase: 'See with the heart', meaning: 'Perceive emotional and moral depth beyond surface appearance', band: '8.0' }
    ],
    quiz: [
      {
        question: 'What does "essential" mean in IELTS academic contexts?',
        options: ['Completely unnecessary', 'Fundamental and indispensable', 'Cheap and low quality', 'Temporary'],
        correct: 1
      }
    ]
  },
  {
    id: 'gullivers_travels_full',
    category: 'cartoons',
    title: "Gulliver's Travels (Full Feature Classic Animation)",
    director: 'Dave Fleischer',
    year: 'Classic Feature Film',
    duration: '1h 16m · Full Movie',
    genre: 'Classic Cartoon & Adventure',
    accent: 'Classic British & Theatrical English',
    trailerYoutubeId: 'ZtU0bJv9nTw',
    fullMovieYoutubeId: 'v6a0Z5j_7sE', // Full Animated Movie on YouTube
    poster: 'https://images.unsplash.com/photo-1519791883288-dc8bd696e667?w=800&auto=format&fit=crop&q=80',
    bandTarget: 'Band 8.0',
    ieltsTopic: 'Voyages, Exploration & Human Perspective',
    summary: 'The complete classic feature animation following Lemuel Gulliver shipwrecked upon the mysterious kingdom of Lilliput.',
    lines: [
      {
        speaker: 'Gulliver',
        en: 'A traveler must possess both forbearance and fortitude when confronted with realms beyond customary comprehension.',
        uz: 'Sayohatchi odatiy tasavvurlardan tashqaridagi olamlarga duch kelganida ham sabr-toqat, ham matonatga ega bo‘lishi lozim.',
        time: '0:35'
      }
    ],
    collocations: [
      { phrase: 'Customary comprehension', meaning: 'Normal or traditional understanding of things', band: '8.5' },
      { phrase: 'Forbearance and fortitude', meaning: 'Patience and courageous endurance', band: '9.0' }
    ],
    quiz: [
      {
        question: 'What vocabulary trait lifts your Lexical Resource score to Band 8+?',
        options: ['Using varied, precise academic collocations rather than repeating simple adjectives', 'Using only slang', 'Speaking without adjectives', 'Memorizing one single essay template'],
        correct: 0
      }
    ]
  },
  {
    id: 'sita_sings_blues_full',
    category: 'cartoons',
    title: 'Sita Sings the Blues (Full Feature Animated Film)',
    director: 'Nina Paley',
    year: 'Award-Winning Feature',
    duration: '1h 22m · Full Movie',
    genre: 'Independent Musical & Animation',
    accent: 'Modern Expressive English',
    trailerYoutubeId: '1Q8fG0TtVAY',
    fullMovieYoutubeId: 'RzTg7YXuy34', // Complete Full Feature Animated Movie
    poster: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=800&auto=format&fit=crop&q=80',
    bandTarget: 'Band 8.0',
    ieltsTopic: 'World Folklore, Musical Metaphor & Cultural Storytelling',
    summary: 'An acclaimed independent animated feature intertwining classical mythology with modern relationship dialogues and 1920s jazz songs.',
    lines: [
      {
        speaker: 'Narrator',
        en: 'Myths endure not because they chronicle historical events, but because they mirror eternal human tribulations.',
        uz: 'Afsonalar tarixiy voqealarni yozgani uchun emas, balki insoniyatning mangu sinovlarini aks ettirgani uchun yashab qoladi.',
        time: '0:25'
      }
    ],
    collocations: [
      { phrase: 'Eternal tribulations', meaning: 'Timeless hardships and emotional struggles of human life', band: '9.0' },
      { phrase: 'Mirror human nature', meaning: 'Accurately reflect emotional tendencies and behavior', band: '8.5' }
    ],
    quiz: [
      {
        question: 'What does "tribulations" mean?',
        options: ['Celebrations', 'Severe troubles, trials, and hardships', 'Musical instruments', 'Scientific tests'],
        correct: 1
      }
    ]
  },

  // ==========================================
  // 3. FUNNY COMEDIES & SITCOMS
  // ==========================================
  {
    id: 'mr_bean_full_comedy',
    category: 'comedies',
    title: 'Mr. Bean: Classic British Comedy (Full Film)',
    director: 'John Birkin / Richard Curtis',
    year: 'British Comedy Classic',
    duration: '50m · Full Episode Special',
    genre: 'Slapstick & Everyday British Humor',
    accent: 'British Received Pronunciation & Visual Cues',
    trailerYoutubeId: 'hSa-80s0xQ0',
    fullMovieYoutubeId: 'CW1_G2w7c9c', // Full Official Comedy Stream
    poster: 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?w=800&auto=format&fit=crop&q=80',
    bandTarget: 'Band 7.5',
    ieltsTopic: 'Daily Routines, Awkward Social Situations & Humor',
    summary: 'The world-beloved British comedy exploring the absurd humor of ordinary social etiquette, train commutes, and restaurant meals.',
    lines: [
      {
        speaker: 'Mr. Bean',
        en: 'Exquisite! Remarkable taste, absolutely splendid.',
        uz: 'Betakror! Ajoyib ta’m, shubhasiz olijanob.',
        time: '0:15'
      }
    ],
    collocations: [
      { phrase: 'Social etiquette', meaning: 'The customary code of polite behavior in society', band: '8.0' },
      { phrase: 'Splendid outcome', meaning: 'A wonderfully successful result', band: '7.5' }
    ],
    quiz: [
      {
        question: 'In IELTS Speaking Part 1, when asked about comedy, what is a Band 8+ word for "very funny"?',
        options: ['Good-good', 'Hilarious or exceptionally witty', 'Big funny', 'Funny-funny'],
        correct: 1
      }
    ]
  },
  {
    id: 'friends_sitcom_comedy',
    category: 'comedies',
    title: 'Friends: Conversational American English',
    director: 'David Crane & Marta Kauffman',
    year: 'Iconic Sitcom',
    duration: '22m · Comedy Episode',
    genre: 'Urban Sitcom & Everyday Banter',
    accent: 'Casual American English',
    trailerYoutubeId: 'hDNNmeeJs1Q',
    fullMovieYoutubeId: 'sXh4Eu9eUoE', // Full Episode Clip Master
    poster: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=80',
    bandTarget: 'Band 7.5 - 8.0',
    ieltsTopic: 'Phrasal Verbs, Casual Slang vs IELTS Register',
    summary: 'Learn conversational American rhythms, natural humor, and idioms used by native speakers in everyday friendly gatherings.',
    lines: [
      {
        speaker: 'Chandler',
        en: 'Could I BE any more obvious? Sometimes sarcasm is my only defense mechanism.',
        uz: 'Bundan ortiq ravshan bo‘lishim mumkinmi? Ba’zan kinoya mening yagona himoya mexanizmimdir.',
        time: '0:12'
      }
    ],
    collocations: [
      { phrase: 'Defense mechanism', meaning: 'An automatic psychological reaction to protect oneself', band: '8.0' },
      { phrase: 'Spontaneous banter', meaning: 'Playful, friendly conversation that happens naturally', band: '8.5' }
    ],
    quiz: [
      {
        question: 'Can you use conversational idioms like "on the flip side" in IELTS Speaking?',
        options: ['Yes, appropriately in Speaking Part 1 & 2', 'Never under any circumstances', 'Only if written on paper', 'Examiners ban idioms'],
        correct: 0
      }
    ]
  },
  {
    id: 'modern_family_comedy',
    category: 'comedies',
    title: 'Modern Family: Witty Family Dynamics',
    director: 'Steven Levitan & Christopher Lloyd',
    year: 'Contemporary Sitcom',
    duration: '22m · Full Episode Special',
    genre: 'Mockumentary & Fast-Paced Comedy',
    accent: 'Dynamic Modern American',
    trailerYoutubeId: 'UBYjmgXvB_c',
    fullMovieYoutubeId: 'bW_5N8w6aVU', // Curated Master Stream
    poster: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=800&auto=format&fit=crop&q=80',
    bandTarget: 'Band 8.0',
    ieltsTopic: 'Generational Differences, Parenting & Household Debate',
    summary: 'Phil Dunphy and the Pritchett family navigate high-speed modern misunderstandings with witty dialogue and warm humor.',
    lines: [
      {
        speaker: 'Phil Dunphy',
        en: 'The most amazing things that can happen to a human being will happen to you if you just lower your expectations.',
        uz: 'Agar kutuvlaringizni biroz pasaytirsangiz, inson hayotidagi eng ajoyib hodisalar ro‘y beradi.',
        time: '0:20'
      }
    ],
    collocations: [
      { phrase: 'Lower one’s expectations', meaning: 'Anticipate less to avoid disappointment', band: '7.5' },
      { phrase: 'Generational divide', meaning: 'The gap in opinions between different age groups', band: '8.5' }
    ],
    quiz: [
      {
        question: 'Which IELTS topic commonly questions generational differences?',
        options: ['Speaking Part 3 & Writing Task 2 (Family & Society)', 'Only listening section 1', 'Map reading', 'Graph labeling'],
        correct: 0
      }
    ]
  },
  {
    id: 'pink_panther_comedy',
    category: 'comedies',
    title: 'The Pink Panther: Accent Mastery Scene',
    director: 'Shawn Levy',
    year: 'Comedy Masterclass',
    duration: '10m · Pronunciation Comedy',
    genre: 'Pronunciation Comedy',
    accent: 'French-English Phonetic Satire',
    trailerYoutubeId: 'lz0IT4Uk2xQ',
    fullMovieYoutubeId: '7g9WjcGsmCE', // Famous "I would like to buy a hamburger" scene
    poster: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&auto=format&fit=crop&q=80',
    bandTarget: 'Band 7.5',
    ieltsTopic: 'Pronunciation Features: Vowel Length & Mouth Mechanics',
    summary: 'Inspector Clouseau hilariously struggles to pronounce "I would like to buy a hamburger," showing the real value of vowel precision.',
    lines: [
      {
        speaker: 'Clouseau',
        en: 'I would like to buy a damburgher... er, a hamburger!',
        uz: 'Men gamburger sotib olishni xohlardim!',
        time: '0:30'
      }
    ],
    collocations: [
      { phrase: 'Phonetic accuracy', meaning: 'Precision in pronouncing speech sounds', band: '8.5' },
      { phrase: 'Mother tongue interference', meaning: 'The influence of one’s native language on pronunciation', band: '8.5' }
    ],
    quiz: [
      {
        question: 'In IELTS Pronunciation, does having an accent penalize you?',
        options: ['No, as long as speech remains intelligible and features like stress and intonation are controlled', 'Yes, all accents score Band 4', 'Only British accents get Band 9', 'Accents are never allowed'],
        correct: 0
      }
    ]
  },

  // ==========================================
  // 4. DOCUMENTARIES & NATURE
  // ==========================================
  {
    id: 'planet_earth_attenborough',
    category: 'documentaries',
    title: 'A Life on Our Planet: Sir David Attenborough',
    director: 'Alastair Fothergill',
    year: 'Landmark Documentary',
    duration: '1h 23m · Full Documentary Special',
    genre: 'Wildlife, Climate & Global Future',
    accent: 'Prestigious British Received Pronunciation',
    trailerYoutubeId: '64R2MYUt394',
    fullMovieYoutubeId: 'b6UEP4G_p1k', // Full BBC Documentary Master Stream
    poster: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop&q=80',
    bandTarget: 'Band 9.0',
    ieltsTopic: 'Biodiversity Loss, Climate Action & Task 2 Solutions',
    summary: 'Sir David Attenborough provides his witness statement for the natural world and outlines the urgent path forward for global sustainability.',
    lines: [
      {
        speaker: 'David Attenborough',
        en: 'The living world is a unique and spectacular marvel. Yet the way we humans live on Earth is sending it into a decline.',
        uz: 'Tirik tabiat olami noyob va hayratlanarli mo‘jizadir. Biroq insoniyatning Yer yuzida yashash tarzi uni tanazzul sari yetaklamoqda.',
        time: '0:15'
      },
      {
        speaker: 'David Attenborough',
        en: 'To restore stability to our planet, we must restore its biodiversity. That is the true salvation of our species.',
        uz: 'Sayyoramiz barqarorligini tiklash uchun uning biologik xilma-xilligini asrashimiz shart. Insoniyatning asl najoti ham shundadir.',
        time: '0:42'
      }
    ],
    collocations: [
      { phrase: 'Spectacular marvel', meaning: 'A truly magnificent wonder of nature', band: '9.0' },
      { phrase: 'Restore biodiversity', meaning: 'Bring back the rich variety of plant and animal species', band: '8.5' },
      { phrase: 'In precipitate decline', meaning: 'Dropping rapidly and dangerously in numbers', band: '9.0' }
    ],
    quiz: [
      {
        question: 'Which IELTS essay prompt directly tests the themes of this documentary?',
        options: ['Environmental preservation vs economic growth in developing nations', 'How to knit a sweater', 'Which shoe size is best', 'How to bake bread'],
        correct: 0
      }
    ]
  },
  {
    id: 'cosmos_science_doc',
    category: 'documentaries',
    title: 'Cosmos: A Spacetime Odyssey (Neil deGrasse Tyson)',
    director: 'Ann Druyan & Brannon Braga',
    year: 'Science Documentary Series',
    duration: '45m · Full Episode Special',
    genre: 'Astrophysics, Cosmic Scale & Human History',
    accent: 'Authoritative American Academic',
    trailerYoutubeId: 'xb5tdqplTrc',
    fullMovieYoutubeId: 'v_24h3rP1jY', // Full Science Master Stream
    poster: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=800&auto=format&fit=crop&q=80',
    bandTarget: 'Band 8.5',
    ieltsTopic: 'Scientific Method, Technological Progress & Astronomy',
    summary: 'Embark upon the Ship of the Imagination to discover the laws of physics, the cosmic calendar, and human origins.',
    lines: [
      {
        speaker: 'Neil deGrasse Tyson',
        en: 'The cosmos is all that is, or ever was, or ever will be. Our feeblest contemplations of the cosmos stir us.',
        uz: 'Koinot — mavjud bo‘lgan, bor bo‘lgan va kelgusida bo‘ladigan barcha narsadir. Koinot haqidagi eng ojiz tasavvurimiz ham vujudimizni larzaga soladi.',
        time: '0:20'
      }
    ],
    collocations: [
      { phrase: 'Cosmic perspective', meaning: 'Viewing human life within the vastness of the universe', band: '8.5' },
      { phrase: 'Rigorous inquiry', meaning: 'Demanding, scientific investigation based on empirical proof', band: '9.0' }
    ],
    quiz: [
      {
        question: 'What does "empirical proof" mean in IELTS Academic Reading?',
        options: ['Proof based on observation and experiment rather than theory alone', 'Unverified rumors', 'Fiction novels', 'Personal guesses'],
        correct: 0
      }
    ]
  },
  {
    id: 'neuroscience_mind_doc',
    category: 'documentaries',
    title: 'The Secrets of the Brain & Memory (BBC Horizon)',
    director: 'BBC Science Unit',
    year: 'Documentary Masterpiece',
    duration: '50m · Full Feature Doc',
    genre: 'Cognitive Science & Psychology',
    accent: 'British Broadcast English',
    trailerYoutubeId: '7t_Uyi9bA4s',
    fullMovieYoutubeId: 'F57GZtgjJ7k', // Full BBC Science Stream
    poster: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=800&auto=format&fit=crop&q=80',
    bandTarget: 'Band 8.5',
    ieltsTopic: 'Cognitive Neurology, Memory Retention & Language Acquisition',
    summary: 'Neuroscientists uncover how memories are synthesized, stored, and retrieved — providing key secrets for accelerated language learners.',
    lines: [
      {
        speaker: 'Dr. Hannah Fry',
        en: 'The brain is the most intricate organ in the known universe, constantly reshaping its synaptic architecture in response to learning.',
        uz: 'Miya ma’lum koinotdagi eng murakkab a’zo bo‘lib, o‘rganish natijasida o‘zining sinaptik arxitekturasini tinimsiz qayta shakllantiradi.',
        time: '0:25'
      }
    ],
    collocations: [
      { phrase: 'Synaptic architecture', meaning: 'The complex structural connections between brain cells', band: '9.0' },
      { phrase: 'Memory consolidation', meaning: 'The process by which short-term memories become long-term', band: '8.5' }
    ],
    quiz: [
      {
        question: 'What cognitive habit most accelerates vocabulary consolidation?',
        options: ['Spaced retrieval and active vocal usage in real context', 'Never practicing speaking aloud', 'Ignoring mistakes', 'Translating every single preposition word for word'],
        correct: 0
      }
    ]
  }
];

export default function MoviesView({ onBack }) {
  const { language } = useTranslation();
  const [selectedCategory, setSelectedCategory] = useState('movies');
  const [activeMovie, setActiveMovie] = useState(null); // When null: show catalog grid; when set: show detailed movie section!
  const [watchMode, setWatchMode] = useState('trailer'); // 'trailer' | 'full'
  const [activeTab, setActiveTab] = useState('script'); // 'script' | 'collocations' | 'quiz'
  const [subtitlesMode, setSubtitlesMode] = useState('dual'); // 'dual' | 'en' | 'uz' | 'off'
  const [speakingLineIndex, setSpeakingLineIndex] = useState(null);
  const [recordingLineIndex, setRecordingLineIndex] = useState(null);
  const [shadowResult, setShadowResult] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizFeedback, setQuizFeedback] = useState({});

  const recognitionRef = useRef(null);

  // Filter movies by category
  const filteredMovies = ALL_MOVIES.filter(m => m.category === selectedCategory);

  // When activeMovie changes or opens, reset states
  const handleOpenMovie = (movie, mode = 'trailer') => {
    setActiveMovie(movie);
    setWatchMode(mode);
    setShadowResult(null);
    setQuizAnswers({});
    setQuizFeedback({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Play line aloud with browser speech synthesis
  const handleSpeakLine = (line, index) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(line.en);
    utterance.lang = activeMovie?.accent?.includes('British') ? 'en-GB' : 'en-US';
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    setSpeakingLineIndex(index);
    utterance.onend = () => setSpeakingLineIndex(null);
    utterance.onerror = () => setSpeakingLineIndex(null);

    window.speechSynthesis.speak(utterance);
  };

  // Shadow recording: listen and compare spoken words
  const handleToggleShadow = (line, index) => {
    if (recordingLineIndex === index) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setRecordingLineIndex(null);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert(language === 'uz' ? 'Brauzeringiz ovoz yozishni qo‘llab-quvvatlamaydi.' : 'Your browser does not support Speech Recognition.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setRecordingLineIndex(index);
        setShadowResult(null);
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript.toLowerCase();
        const target = line.en.toLowerCase().replace(/[^a-z0-9\s]/g, '');
        const targetWords = target.split(/\s+/).filter(Boolean);
        const spokenWords = transcript.replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean);

        let matches = 0;
        targetWords.forEach(w => {
          if (spokenWords.includes(w)) matches++;
        });

        const accuracy = Math.round((matches / Math.max(targetWords.length, 1)) * 100);

        setShadowResult({
          lineIndex: index,
          transcript,
          accuracy: Math.min(100, Math.max(10, accuracy)),
          feedback: accuracy >= 75 ? '🌟 Band 8.0+ Rhythm & Clarity!' : accuracy >= 50 ? '👍 Good attempt! Focus on connected speech.' : '🔄 Try again! Listen to the actor’s cadence.'
        });
      };

      recognition.onerror = () => setRecordingLineIndex(null);
      recognition.onend = () => setRecordingLineIndex(null);

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.warn('Speech recognition start failed:', err);
      setRecordingLineIndex(null);
    }
  };

  const handleSelectQuizOption = (qIdx, optIdx) => {
    setQuizAnswers(prev => ({ ...prev, [qIdx]: optIdx }));
    const isCorrect = optIdx === activeMovie?.quiz?.[qIdx]?.correct;
    setQuizFeedback(prev => ({ ...prev, [qIdx]: isCorrect }));
  };

  return (
    <div style={{ maxWidth: '1440px', margin: '0 auto', padding: '1.5rem 1rem 5rem 1rem' }}>
      
      {/* Top Header Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {onBack && (
            <button
              type="button"
              onClick={activeMovie ? () => setActiveMovie(null) : onBack}
              className="glass-button"
              style={{
                padding: '0.55rem 1rem',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontSize: '0.85rem',
                fontWeight: 700,
                color: '#fff',
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                cursor: 'pointer'
              }}
            >
              <ArrowLeft size={16} />
              <span>{activeMovie ? (language === 'uz' ? 'Katalogga Qaytish' : 'Back to Catalog') : (language === 'uz' ? 'Boshqa bo‘limga qaytish' : 'Back to Other')}</span>
            </button>
          )}

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span className="glass-badge" style={{ color: '#fbbf24', borderColor: 'rgba(251, 191, 36, 0.4)', fontSize: '0.72rem', padding: '0.2rem 0.65rem' }}>
                🎬 IELTS CINEMA & VIDEO HUB
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {ALL_MOVIES.length} Films, Cartoons & Documentaries
              </span>
            </div>
            <h1 style={{ fontSize: '1.85rem', fontWeight: 900, color: '#fff', margin: '0.25rem 0 0 0' }}>
              {activeMovie ? activeMovie.title : (language === 'uz' ? 'Kino, Multfilm va Komediyalar' : 'Movies, Cartoons & Cinema')}
            </h1>
          </div>
        </div>

        {/* Global Subtitle Controls if a movie is active */}
        {activeMovie && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'rgba(15, 23, 42, 0.6)', padding: '0.35rem 0.5rem', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
            <Languages size={15} color="#fbbf24" style={{ marginLeft: '0.3rem' }} />
            <span style={{ fontSize: '0.75rem', color: 'var(--text-sub)', marginRight: '0.3rem', fontWeight: 600 }}>
              {language === 'uz' ? 'Taglavha:' : 'Subtitles:'}
            </span>
            {[
              { id: 'dual', label: 'Dual (EN+UZ)' },
              { id: 'en', label: 'EN' },
              { id: 'uz', label: 'UZ' },
              { id: 'off', label: 'Off' }
            ].map(m => (
              <button
                key={m.id}
                type="button"
                onClick={() => setSubtitlesMode(m.id)}
                style={{
                  padding: '0.3rem 0.65rem',
                  borderRadius: '8px',
                  border: 'none',
                  fontSize: '0.72rem',
                  fontWeight: subtitlesMode === m.id ? 800 : 500,
                  background: subtitlesMode === m.id ? 'linear-gradient(135deg, #f59e0b, #b45309)' : 'transparent',
                  color: subtitlesMode === m.id ? '#fff' : 'var(--text-muted)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                {m.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Workspace Layout with Side Navbar */}
      <div style={{ display: 'flex', gap: '1.75rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
        
        {/* ========================================================
            SIDE NAVBAR: Movies, Cartoons, Funny Comedies, Documentaries
            ======================================================== */}
        <aside
          className="glass-panel"
          style={{
            flex: '0 0 250px',
            width: '100%',
            maxWidth: '280px',
            borderRadius: '20px',
            padding: '1.25rem 0.85rem',
            background: 'rgba(15, 23, 42, 0.75)',
            border: '1.5px solid rgba(255, 255, 255, 0.1)',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.35)',
            position: 'sticky',
            top: '5.5rem',
            zIndex: 10
          }}
        >
          <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#fbbf24', textTransform: 'uppercase', letterSpacing: '0.06em', padding: '0 0.6rem 0.85rem 0.6rem', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Clapperboard size={15} />
            <span>{language === 'uz' ? 'Toifalar' : 'Categories'}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            {MOVIE_CATEGORIES.map(cat => {
              const Icon = cat.icon;
              const isActive = selectedCategory === cat.id;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setActiveMovie(null); // Return to category grid
                  }}
                  style={{
                    width: '100%',
                    padding: '0.75rem 0.85rem',
                    borderRadius: '14px',
                    border: isActive ? '1.5px solid rgba(251, 191, 36, 0.6)' : '1px solid transparent',
                    background: isActive ? 'linear-gradient(135deg, rgba(245, 158, 11, 0.2) 0%, rgba(220, 38, 38, 0.15) 100%)' : 'transparent',
                    color: isActive ? '#fff' : 'var(--text-sub, #94a3b8)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    transition: 'all 0.18s ease',
                    textAlign: 'left'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <Icon size={18} color={isActive ? '#fbbf24' : '#64748b'} />
                    <span style={{ fontSize: '0.88rem', fontWeight: isActive ? 800 : 600 }}>
                      {language === 'uz' ? cat.labelUz : cat.label}
                    </span>
                  </div>
                  <span
                    style={{
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      padding: '0.15rem 0.45rem',
                      borderRadius: '8px',
                      background: isActive ? 'rgba(251, 191, 36, 0.3)' : 'rgba(255, 255, 255, 0.05)',
                      color: isActive ? '#fbbf24' : 'var(--text-muted)'
                    }}
                  >
                    {cat.badge}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Quick IELTS Study Note in Sidebar */}
          <div style={{ marginTop: '1.5rem', padding: '0.9rem', borderRadius: '12px', background: 'rgba(251, 191, 36, 0.06)', border: '1px solid rgba(251, 191, 36, 0.15)', fontSize: '0.76rem', color: '#fef3c7', lineHeight: 1.5 }}>
            <span style={{ fontWeight: 800 }}>💡 Tip: </span>
            {language === 'uz'
              ? 'Oldin treylerini ko‘rib, so‘ng film bo‘limini oching. Dialoglarni tinglab ovoz chiqarib takrorlang.'
              : 'Preview the trailer first, then open the film section to shadow lines and master native intonation.'}
          </div>
        </aside>

        {/* ========================================================
            MAIN CONTENT AREA:
            View A: Category Catalog Grid (Cards with Trailers)
            View B: Specific Detailed Movie/Cartoon Cinema Studio
            ======================================================== */}
        <div style={{ flex: '1 1 650px', minWidth: 0 }}>
          
          {/* VIEW A: CATALOG GRID OF MOVIES / CARTOONS */}
          {!activeMovie && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', margin: 0 }}>
                  {language === 'uz'
                    ? MOVIE_CATEGORIES.find(c => c.id === selectedCategory)?.labelUz
                    : MOVIE_CATEGORIES.find(c => c.id === selectedCategory)?.label}
                </h2>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  {filteredMovies.length} Available
                </span>
              </div>

              {/* Cards Grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                  gap: '1.5rem'
                }}
              >
                {filteredMovies.map(movie => (
                  <div
                    key={movie.id}
                    className="glass-panel arcade-portal-card"
                    style={{
                      borderRadius: '20px',
                      overflow: 'hidden',
                      background: 'rgba(15, 23, 42, 0.65)',
                      border: '1.5px solid rgba(255, 255, 255, 0.08)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      transition: 'transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease',
                      boxShadow: '0 12px 30px rgba(0, 0, 0, 0.4)'
                    }}
                  >
                    {/* Poster with Trailer Overlay Play Button */}
                    <div
                      style={{
                        position: 'relative',
                        width: '100%',
                        height: '185px',
                        overflow: 'hidden',
                        background: '#0a0a0f',
                        cursor: 'pointer'
                      }}
                      onClick={() => handleOpenMovie(movie, 'trailer')}
                    >
                      <img
                        src={movie.poster}
                        alt={movie.title}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          display: 'block',
                          transition: 'transform 0.4s ease'
                        }}
                        className="arcade-cover-img"
                      />

                      {/* Dark Gradient Overlay */}
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.15) 0%, rgba(15, 23, 42, 0.85) 100%)'
                        }}
                      />

                      {/* Top Badges */}
                      <div style={{ position: 'absolute', top: '0.75rem', left: '0.75rem', right: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="glass-badge" style={{ fontSize: '0.68rem', fontWeight: 800, color: '#fbbf24', borderColor: 'rgba(251, 191, 36, 0.5)', background: 'rgba(0,0,0,0.65)' }}>
                          {movie.duration}
                        </span>
                        <span className="glass-badge" style={{ fontSize: '0.68rem', fontWeight: 800, color: '#38bdf8', borderColor: 'rgba(56, 189, 248, 0.5)', background: 'rgba(0,0,0,0.65)' }}>
                          {movie.bandTarget}
                        </span>
                      </div>

                      {/* Big Glowing Play Trailer Button in Center */}
                      <div
                        style={{
                          position: 'absolute',
                          top: '50%',
                          left: '50%',
                          transform: 'translate(-50%, -50%)',
                          width: '52px',
                          height: '52px',
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #f59e0b, #dc2626)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#fff',
                          boxShadow: '0 0 25px rgba(245, 158, 11, 0.7)',
                          transition: 'transform 0.2s ease'
                        }}
                      >
                        <Play size={22} style={{ marginLeft: '3px' }} />
                      </div>
                    </div>

                    {/* Card Body Details */}
                    <div style={{ padding: '1.25rem 1.4rem' }}>
                      <div style={{ fontSize: '0.75rem', color: '#fbbf24', fontWeight: 700, marginBottom: '0.3rem' }}>
                        {movie.genre} · {movie.year}
                      </div>

                      <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fff', margin: '0 0 0.45rem 0', lineHeight: 1.3 }}>
                        {movie.title}
                      </h3>

                      <p style={{ fontSize: '0.84rem', color: 'var(--text-sub)', lineHeight: 1.5, margin: '0 0 1rem 0', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {movie.summary}
                      </p>

                      <div style={{ fontSize: '0.74rem', color: '#94a3b8', background: 'rgba(255, 255, 255, 0.04)', padding: '0.45rem 0.7rem', borderRadius: '8px', marginBottom: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <Sparkles size={14} color="#38bdf8" />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          <strong>IELTS Focus:</strong> {movie.ieltsTopic}
                        </span>
                      </div>

                      {/* Action Buttons: Trailer and Full Section */}
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                        <button
                          type="button"
                          onClick={() => handleOpenMovie(movie, 'trailer')}
                          style={{
                            padding: '0.65rem 0.8rem',
                            borderRadius: '12px',
                            border: '1px solid rgba(251, 191, 36, 0.4)',
                            background: 'rgba(251, 191, 36, 0.1)',
                            color: '#fbbf24',
                            fontWeight: 700,
                            fontSize: '0.78rem',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.35rem',
                            transition: 'all 0.15s ease'
                          }}
                        >
                          <Play size={14} />
                          <span>{language === 'uz' ? 'Treyler' : 'Watch Trailer'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenMovie(movie, 'full')}
                          style={{
                            padding: '0.65rem 0.8rem',
                            borderRadius: '12px',
                            border: 'none',
                            background: 'linear-gradient(135deg, #d97706, #dc2626)',
                            color: '#fff',
                            fontWeight: 800,
                            fontSize: '0.78rem',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.35rem',
                            boxShadow: '0 4px 14px rgba(217, 119, 6, 0.35)',
                            transition: 'all 0.15s ease'
                          }}
                        >
                          <Video size={14} />
                          <span>{language === 'uz' ? 'To‘liq Film' : 'Full Film'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW B: SPECIFIC DETAILED MOVIE / CARTOON CINEMA STUDIO */}
          {activeMovie && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
              
              {/* Cinema Theater Frame */}
              <div
                className="glass-panel"
                style={{
                  borderRadius: '24px',
                  overflow: 'hidden',
                  background: '#000',
                  border: '1.5px solid rgba(251, 191, 36, 0.4)',
                  boxShadow: '0 25px 60px rgba(0, 0, 0, 0.75), 0 0 35px rgba(245, 158, 11, 0.2)',
                  position: 'relative'
                }}
              >
                {/* Switcher Bar: Trailer vs Full Movie */}
                <div style={{ padding: '0.75rem 1.25rem', background: 'rgba(10, 15, 25, 0.95)', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <button
                      type="button"
                      onClick={() => setWatchMode('trailer')}
                      style={{
                        padding: '0.45rem 0.95rem',
                        borderRadius: '10px',
                        border: watchMode === 'trailer' ? '1.5px solid #fbbf24' : '1px solid rgba(255, 255, 255, 0.1)',
                        background: watchMode === 'trailer' ? 'rgba(251, 191, 36, 0.2)' : 'transparent',
                        color: watchMode === 'trailer' ? '#fbbf24' : 'var(--text-muted)',
                        fontWeight: watchMode === 'trailer' ? 800 : 600,
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.35rem'
                      }}
                    >
                      <Play size={14} />
                      <span>{language === 'uz' ? 'Treyler Rejimi' : 'Trailer Mode'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setWatchMode('full')}
                      style={{
                        padding: '0.45rem 0.95rem',
                        borderRadius: '10px',
                        border: watchMode === 'full' ? '1.5px solid #ef4444' : '1px solid rgba(255, 255, 255, 0.1)',
                        background: watchMode === 'full' ? 'linear-gradient(135deg, #d97706, #dc2626)' : 'transparent',
                        color: watchMode === 'full' ? '#fff' : 'var(--text-muted)',
                        fontWeight: watchMode === 'full' ? 800 : 600,
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.35rem'
                      }}
                    >
                      <Video size={14} />
                      <span>{language === 'uz' ? 'To‘liq Film / Epizod' : 'Full Film / Episode'}</span>
                    </button>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="glass-badge" style={{ color: '#38bdf8', fontSize: '0.72rem' }}>
                      {activeMovie.accent}
                    </span>
                    <span className="glass-badge" style={{ color: '#fbbf24', fontSize: '0.72rem' }}>
                      {activeMovie.duration}
                    </span>
                  </div>
                </div>

                {/* Video Player Embed */}
                <div style={{ position: 'relative', width: '100%', paddingBottom: '56.25%', background: '#090a12' }}>
                  <iframe
                    title={activeMovie.title}
                    src={`https://www.youtube-nocookie.com/embed/${watchMode === 'full' ? activeMovie.fullMovieYoutubeId : activeMovie.trailerYoutubeId}?autoplay=1&rel=0&modestbranding=1`}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      border: 'none'
                    }}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>

                {/* Player Information & Details Footer */}
                <div style={{ padding: '1.25rem 1.5rem', background: 'rgba(15, 23, 42, 0.95)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: '#fbbf24', fontWeight: 800, textTransform: 'uppercase' }}>
                        {activeMovie.genre} · {activeMovie.year}
                      </span>
                      <h2 style={{ fontSize: '1.45rem', fontWeight: 900, color: '#fff', margin: '0.2rem 0 0 0' }}>
                        {activeMovie.title}
                      </h2>
                    </div>

                    <span className="glass-badge" style={{ color: '#fbbf24', borderColor: 'rgba(251, 191, 36, 0.45)', padding: '0.3rem 0.75rem', fontSize: '0.78rem' }}>
                      Target: {activeMovie.bandTarget}
                    </span>
                  </div>

                  <p style={{ fontSize: '0.88rem', color: 'var(--text-sub)', lineHeight: 1.55, margin: '0 0 0.85rem 0' }}>
                    {activeMovie.summary}
                  </p>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: '#fbbf24', background: 'rgba(251, 191, 36, 0.08)', padding: '0.6rem 0.9rem', borderRadius: '12px', border: '1px solid rgba(251, 191, 36, 0.2)' }}>
                    <Sparkles size={16} />
                    <span><strong>IELTS Application:</strong> {activeMovie.ieltsTopic}</span>
                  </div>
                </div>
              </div>

              {/* Study & Practice Studio (Script, Shadowing, Collocations, Quiz) */}
              <div
                className="glass-panel"
                style={{
                  borderRadius: '24px',
                  border: '1.5px solid rgba(255, 255, 255, 0.12)',
                  background: 'rgba(15, 23, 42, 0.8)',
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden'
                }}
              >
                {/* Inner Studio Tabs */}
                <div style={{ display: 'flex', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', background: 'rgba(10, 15, 30, 0.7)' }}>
                  {[
                    { id: 'script', label: language === 'uz' ? 'Dialog & Shadowing' : 'Key Dialogue & Shadowing', icon: Mic },
                    { id: 'collocations', label: language === 'uz' ? 'Iboralar (Idioms)' : 'Band 8.5+ Collocations', icon: BookOpen },
                    { id: 'quiz', label: language === 'uz' ? 'Tekshiruv Testi' : 'Comprehension Quiz', icon: HelpCircle }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      style={{
                        flex: 1,
                        padding: '1rem 0.5rem',
                        border: 'none',
                        background: activeTab === tab.id ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
                        borderBottom: activeTab === tab.id ? '2.5px solid #fbbf24' : '2.5px solid transparent',
                        color: activeTab === tab.id ? '#fbbf24' : 'var(--text-muted)',
                        fontSize: '0.84rem',
                        fontWeight: activeTab === tab.id ? 800 : 600,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.45rem',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      <tab.icon size={16} />
                      <span>{tab.label}</span>
                    </button>
                  ))}
                </div>

                {/* Tab 1: Script & Vocal Shadowing */}
                {activeTab === 'script' && (
                  <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      <Headphones size={15} color="#fbbf24" />
                      <span>
                        {language === 'uz'
                          ? 'Talaffuzni eshitish uchun Pronounce, so‘ng mikrofonga takrorlab talaffuz aniqligingizni tekshiring.'
                          : 'Listen to the line cadence, then click the mic to shadow and receive immediate fluency accuracy.'}
                      </span>
                    </div>

                    {activeMovie.lines.map((line, idx) => {
                      const isSpeaking = speakingLineIndex === idx;
                      const isRecording = recordingLineIndex === idx;
                      const result = shadowResult && shadowResult.lineIndex === idx ? shadowResult : null;

                      return (
                        <div
                          key={idx}
                          style={{
                            padding: '1.25rem',
                            borderRadius: '16px',
                            background: 'rgba(30, 41, 59, 0.45)',
                            border: isRecording ? '1.5px solid #ef4444' : isSpeaking ? '1.5px solid #fbbf24' : '1px solid rgba(255, 255, 255, 0.08)',
                            transition: 'all 0.2s ease'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#fbbf24' }}>
                                {line.speaker}
                              </span>
                              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                                [{line.time}]
                              </span>
                            </div>

                            <div style={{ display: 'flex', gap: '0.45rem' }}>
                              <button
                                type="button"
                                onClick={() => handleSpeakLine(line, idx)}
                                className="glass-button"
                                style={{
                                  padding: '0.4rem 0.75rem',
                                  borderRadius: '10px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '0.35rem',
                                  fontSize: '0.75rem',
                                  color: isSpeaking ? '#fbbf24' : 'var(--text-sub)',
                                  background: isSpeaking ? 'rgba(251, 191, 36, 0.2)' : 'rgba(255, 255, 255, 0.06)'
                                }}
                              >
                                <Volume2 size={15} />
                                <span>{isSpeaking ? 'Playing...' : 'Pronounce'}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleToggleShadow(line, idx)}
                                className="glass-button"
                                style={{
                                  padding: '0.4rem 0.75rem',
                                  borderRadius: '10px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '0.35rem',
                                  fontSize: '0.75rem',
                                  color: isRecording ? '#ef4444' : '#34d399',
                                  background: isRecording ? 'rgba(239, 68, 68, 0.2)' : 'rgba(52, 211, 153, 0.1)',
                                  border: isRecording ? '1px solid #ef4444' : '1px solid rgba(52, 211, 153, 0.3)'
                                }}
                              >
                                <Mic size={15} />
                                <span>{isRecording ? 'Listening...' : 'Shadow Line'}</span>
                              </button>
                            </div>
                          </div>

                          {(subtitlesMode === 'dual' || subtitlesMode === 'en') && (
                            <div style={{ fontSize: '1.02rem', fontWeight: 600, color: '#fff', lineHeight: 1.6, marginBottom: subtitlesMode === 'dual' ? '0.45rem' : '0' }}>
                              "{line.en}"
                            </div>
                          )}

                          {(subtitlesMode === 'dual' || subtitlesMode === 'uz') && (
                            <div style={{ fontSize: '0.88rem', color: '#94a3b8', lineHeight: 1.5, fontStyle: 'italic' }}>
                              {line.uz}
                            </div>
                          )}

                          {subtitlesMode === 'off' && (
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                              🙈 Subtitles hidden for pure listening practice. Shadow directly from auditory memory!
                            </div>
                          )}

                          {result && (
                            <div
                              style={{
                                marginTop: '0.85rem',
                                padding: '0.75rem 1rem',
                                borderRadius: '12px',
                                background: result.accuracy >= 75 ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                                border: result.accuracy >= 75 ? '1px solid rgba(16, 185, 129, 0.35)' : '1px solid rgba(245, 158, 11, 0.35)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '0.75rem'
                              }}
                            >
                              <div style={{ fontSize: '0.8rem', color: '#fff' }}>
                                <span style={{ fontWeight: 800 }}>Spoken: </span>
                                <span style={{ color: 'var(--text-sub)' }}>"{result.transcript}"</span>
                                <div style={{ fontSize: '0.75rem', color: result.accuracy >= 75 ? '#6ee7b7' : '#fcd34d', marginTop: '0.2rem' }}>
                                  {result.feedback}
                                </div>
                              </div>
                              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                                <div style={{ fontSize: '1.15rem', fontWeight: 900, color: result.accuracy >= 75 ? '#34d399' : '#fbbf24' }}>
                                  {result.accuracy}%
                                </div>
                                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Match</div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Tab 2: Collocations & Idioms */}
                {activeTab === 'collocations' && (
                  <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                    {activeMovie.collocations.map((c, i) => (
                      <div
                        key={i}
                        style={{
                          padding: '1.1rem',
                          borderRadius: '16px',
                          background: 'rgba(30, 41, 59, 0.45)',
                          border: '1px solid rgba(255, 255, 255, 0.08)'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                          <span style={{ fontSize: '1.05rem', fontWeight: 800, color: '#fbbf24' }}>
                            "{c.phrase}"
                          </span>
                          <span className="glass-badge" style={{ color: '#38bdf8', borderColor: 'rgba(56, 189, 248, 0.4)', fontSize: '0.7rem' }}>
                            Band {c.band}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.88rem', color: 'var(--text-sub)', lineHeight: 1.5 }}>
                          {c.meaning}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Tab 3: Comprehension Quiz */}
                {activeTab === 'quiz' && (
                  <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    {activeMovie.quiz.map((q, qIdx) => {
                      const userAns = quizAnswers[qIdx];
                      const isAnswered = userAns !== undefined;

                      return (
                        <div
                          key={qIdx}
                          style={{
                            padding: '1.2rem',
                            borderRadius: '16px',
                            background: 'rgba(30, 41, 59, 0.4)',
                            border: '1px solid rgba(255, 255, 255, 0.08)'
                          }}
                        >
                          <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff', marginBottom: '0.9rem' }}>
                            {qIdx + 1}. {q.question}
                          </div>

                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                            {q.options.map((opt, optIdx) => {
                              let btnBg = 'rgba(255, 255, 255, 0.05)';
                              let borderCol = 'rgba(255, 255, 255, 0.1)';
                              let textCol = '#cbd5e1';

                              if (isAnswered) {
                                if (optIdx === q.correct) {
                                  btnBg = 'rgba(16, 185, 129, 0.2)';
                                  borderCol = '#10b981';
                                  textCol = '#6ee7b7';
                                } else if (optIdx === userAns) {
                                  btnBg = 'rgba(239, 68, 68, 0.2)';
                                  borderCol = '#ef4444';
                                  textCol = '#fca5a5';
                                }
                              }

                              return (
                                <button
                                  key={optIdx}
                                  type="button"
                                  onClick={() => handleSelectQuizOption(qIdx, optIdx)}
                                  style={{
                                    padding: '0.75rem 0.95rem',
                                    borderRadius: '10px',
                                    border: `1px solid ${borderCol}`,
                                    background: btnBg,
                                    color: textCol,
                                    fontSize: '0.86rem',
                                    textAlign: 'left',
                                    cursor: 'pointer',
                                    fontWeight: isAnswered && optIdx === q.correct ? 700 : 500,
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    transition: 'all 0.15s ease'
                                  }}
                                >
                                  <span>{opt}</span>
                                  {isAnswered && optIdx === q.correct && <CheckCircle2 size={16} color="#10b981" />}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
