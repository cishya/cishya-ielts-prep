import React, { useState, useEffect, useRef } from 'react';
import { 
  Headphones, 
  Play, 
  Pause, 
  RotateCcw, 
  Volume2, 
  Mic, 
  CheckCircle2, 
  Sparkles, 
  ArrowLeft, 
  BookOpen, 
  Radio, 
  Trophy, 
  FastForward,
  Clock,
  Sliders,
  ListMusic,
  Lightbulb,
  Award,
  BookMarked,
  Video
} from 'lucide-react';
import { useTranslation } from '../../context/LanguageContext';

export const PODCAST_CATEGORIES = [
  { id: 'ted_talks', label: 'TED Talks', labelUz: 'TED Talks', icon: Lightbulb, badge: '4 Talks' },
  { id: 'six_minute', label: 'BBC 6 Minute English', labelUz: 'BBC 6 Minute English', icon: Radio, badge: '4 Episodes' },
  { id: 'ielts_masterclass', label: 'IELTS Band 9 Masterclasses', labelUz: 'Band 9 Suhbatlar', icon: Award, badge: '3 Sessions' },
  { id: 'audio_stories', label: 'Audio Stories & Classics', labelUz: 'Audio Hikoyalar', icon: BookMarked, badge: '2 Stories' }
];

export const ALL_PODCASTS = [
  // ==========================================
  // 1. TED TALKS
  // ==========================================
  {
    id: 'ken_robinson_creativity',
    category: 'ted_talks',
    title: 'Do Schools Kill Creativity?',
    speaker: 'Sir Ken Robinson',
    series: 'TED Talks · Education & Human Potential',
    duration: '19m 24s',
    totalSeconds: 1164,
    badgeColor: '#ef4444',
    youtubeId: 'iG9CE55wbtY',
    poster: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&auto=format&fit=crop&q=80',
    bandTarget: 'Band 8.5 - 9.0',
    description: 'The most watched TED talk of all time. Sir Ken Robinson makes an entertaining and profoundly moving case for creating an education system that nurtures creativity rather than undermining it.',
    collocations: [
      { word: 'Extraordinary capacity', meaning: 'Exceptional, immense natural talent or ability', band: '9.0' },
      { word: 'Stigmatize mistakes', meaning: 'Treat errors as shameful rather than necessary for learning', band: '8.5' },
      { word: 'Radically rethink', meaning: 'Fundamentally reconsider an approach from first principles', band: '8.5' },
      { word: 'Fructify talent', meaning: 'Make natural gifts bear fruit and flourish', band: '9.0' }
    ],
    segments: [
      {
        speaker: 'Sir Ken Robinson',
        time: '0:00',
        seconds: 0,
        en: 'My contention is that creativity now is as important in education as literacy, and we should treat it with the same status.',
        uz: 'Mening da’vom shundaki, bugungi ta’limda ijodkorlik ham savodxonlik kabi muhim va biz unga teng mavqe berishimiz kerak.'
      },
      {
        speaker: 'Sir Ken Robinson',
        time: '0:25',
        seconds: 25,
        en: 'If you are not prepared to be wrong, you will never come up with anything original.',
        uz: 'Agar xato qilishga tayyor bo‘lmasangiz, hech qachon yangi va o‘ziga xos narsa yarata olmaysiz.'
      },
      {
        speaker: 'Sir Ken Robinson',
        time: '0:50',
        seconds: 50,
        en: 'We are educating people out of their creative capacities. Our system was designed to meet the imperatives of nineteenth-century industrialism.',
        uz: 'Biz odamlarni ularning ijodiy qobiliyatlaridan begonalashtirib tarbiyalamoqdamiz. Bizning tizim XIX asr sanoat talablariga moslab yaratilgan edi.'
      }
    ]
  },
  {
    id: 'julian_treasure_speak',
    category: 'ted_talks',
    title: 'How to Speak so that People Want to Listen',
    speaker: 'Julian Treasure',
    series: 'TED Talks · Voice & Communication',
    duration: '9m 58s',
    totalSeconds: 598,
    badgeColor: '#f59e0b',
    youtubeId: 'eIho2S0ZahI',
    poster: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800&auto=format&fit=crop&q=80',
    bandTarget: 'Band 9.0 (Speaking Delivery)',
    description: 'Sound expert Julian Treasure demonstrates the powerful vocal toolbox (register, timbre, prosody, pace, pitch, volume) and the 7 deadly sins of speaking.',
    collocations: [
      { word: 'Vocal timbre', meaning: 'The unique tonal quality of a voice', band: '8.5' },
      { word: 'Monotonous prosody', meaning: 'Flat, unvaried speech melody with no expressive pitch', band: '9.0' },
      { word: 'Strategic silence', meaning: 'Deliberate pausing to command attention and emphasize meaning', band: '8.5' }
    ],
    segments: [
      {
        speaker: 'Julian Treasure',
        time: '0:00',
        seconds: 0,
        en: 'The human voice is the instrument we all play. It is the most powerful sound in the world, and yet many people struggle to be heard.',
        uz: 'Inson ovozi — barchamiz chaladigan musiqiy asbobdir. Bu dunyodagi eng qudratli sado, ammo ko‘pchilik eshitilishga qiynaladi.'
      },
      {
        speaker: 'Julian Treasure',
        time: '0:30',
        seconds: 30,
        en: 'Prosody is the meta-language we use to impart meaning. Without prosody, speech becomes monotonous and fails to resonate.',
        uz: 'Prosodiya — ma’noni ifodalash uchun qo‘llanadigan meta-tildir. Prosodiyasiz nutq bir xil (monoton) bo‘lib qoladi va ta’sir qilmaydi.'
      }
    ]
  },
  {
    id: 'amy_cuddy_body_language',
    category: 'ted_talks',
    title: 'Your Body Language May Shape Who You Are',
    speaker: 'Amy Cuddy',
    series: 'TED Talks · Psychology & Confidence',
    duration: '21m 02s',
    totalSeconds: 1262,
    badgeColor: '#38bdf8',
    youtubeId: 'Ks-_Mh1QhMc',
    poster: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&auto=format&fit=crop&q=80',
    bandTarget: 'Band 8.5',
    description: 'Social psychologist Amy Cuddy shows how "power posing" — standing in posture of confidence, even when we don’t feel confident — alters testosterone and cortisol levels.',
    collocations: [
      { word: 'Nonverbal communication', meaning: 'Sending and receiving wordless cues and signals', band: '8.0' },
      { word: 'Imposter syndrome', meaning: 'The psychological pattern of doubting your accomplishments', band: '8.5' },
      { word: 'Physiological change', meaning: 'Changes occurring in physical bodily functions and hormones', band: '8.5' }
    ],
    segments: [
      {
        speaker: 'Amy Cuddy',
        time: '0:00',
        seconds: 0,
        en: 'Body language affects how others see us, but it may also change how we see ourselves.',
        uz: 'Tana tili boshqalar bizni qanday ko‘rishiga ta’sir qiladi, ammo u o‘zimizga bo‘lgan munosabatimizni ham o‘zgartirishi mumkin.'
      },
      {
        speaker: 'Amy Cuddy',
        time: '0:30',
        seconds: 30,
        en: 'Our bodies change our minds, and our minds can change our behavior, and our behavior can change our outcomes.',
        uz: 'Bizning tanamiz ongimizni, ongimiz esa xulq-atvorimizni o‘zgartiradi, xulq-atvorimiz esa natijalarimizni hal qiladi.'
      }
    ]
  },
  {
    id: 'tim_urban_procrastination',
    category: 'ted_talks',
    title: 'Inside the Mind of a Master Procrastinator',
    speaker: 'Tim Urban',
    series: 'TED Talks · Psychology & Humor',
    duration: '14m 03s',
    totalSeconds: 843,
    badgeColor: '#a855f7',
    youtubeId: 'arj7oStGLkU',
    poster: 'https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=800&auto=format&fit=crop&q=80',
    bandTarget: 'Band 8.0 - 8.5',
    description: 'Tim Urban takes us on a hilarious journey through YouTube binges, Wikipedia rabbit holes and bouts of staring out the window, demonstrating why we postpone vital tasks.',
    collocations: [
      { word: 'Rational decision-maker', meaning: 'Someone who chooses logically based on long-term benefit', band: '8.5' },
      { word: 'Instant gratification', meaning: 'The desire to experience pleasure without delay or deferral', band: '8.5' },
      { word: 'Chronic procrastination', meaning: 'Habitual and persistent delay of important duties', band: '8.0' }
    ],
    segments: [
      {
        speaker: 'Tim Urban',
        time: '0:00',
        seconds: 0,
        en: 'Both brains have a Rational Decision-Maker, but the procrastinator’s brain also has an Instant Gratification Monkey.',
        uz: 'Ikkala miyada ham Oqilona Qaror Qabul Qiluvchi bor, ammo kechiktiruvchi odamning miyasida bir lahzalik lazzat maymuni ham mavjud.'
      }
    ]
  },

  // ==========================================
  // 2. BBC 6 MINUTE ENGLISH
  // ==========================================
  {
    id: 'bbc_monotasking',
    category: 'six_minute',
    title: 'BBC 6 Minute English: The Power of Monotasking',
    speaker: 'Neil & Sam (BBC Learning English)',
    series: 'BBC 6 Minute English · Episode 23',
    duration: '6m 12s',
    totalSeconds: 372,
    badgeColor: '#10b981',
    youtubeId: 'uD4s1eFw96s',
    poster: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800&auto=format&fit=crop&q=80',
    bandTarget: 'Band 7.5 - 8.0',
    description: 'In our digital era, multitasking is praised, but neuroscience reveals doing one thing at a time enhances memory, focus, and reduces stress levels.',
    collocations: [
      { word: 'Cognitive strain', meaning: 'Excessive mental effort and exhaustion', band: '8.5' },
      { word: 'Divide one’s attention', meaning: 'Split focus between two or more competing stimuli', band: '8.0' },
      { word: 'Take in one’s stride', meaning: 'Deal with difficulties calmly and naturally without worry', band: '8.0' }
    ],
    segments: [
      {
        speaker: 'Neil (BBC)',
        time: '0:00',
        seconds: 0,
        en: 'Hello and welcome to 6 Minute English. I’m Neil, and joining me today is Sam.',
        uz: 'Assalomu alaykum va 6 Minute English podkastiga xush kelibsiz. Men Neilman va bugun men bilan Sam birga.'
      },
      {
        speaker: 'Sam (BBC)',
        time: '0:15',
        seconds: 15,
        en: 'Hello Neil! Today we are discussing monotasking — focusing completely on a single task rather than juggling several things at once.',
        uz: 'Salom Neil! Bugun biz monotasking haqida, ya’ni birdaniga bir nechta ishga chalg‘imasdan, faqat bitta vazifaga to‘liq diqqat qaratish haqida so‘z yuritamiz.'
      },
      {
        speaker: 'Neil (BBC)',
        time: '0:40',
        seconds: 40,
        en: 'Research indicates that when we believe we are multitasking, our brain is actually switching rapidly between tasks, which increases error rates.',
        uz: 'Tadqiqotlar shuni ko‘rsatadiki, biz o‘zimizni bir vaqtda ko‘p ish qilyapmiz deb o‘ylaganimizda, miyamiz aslida vazifalar o‘rtasida tez-tez almashadi va bu xatolar sonini oshiradi.'
      }
    ]
  },
  {
    id: 'bbc_ai_emotion',
    category: 'six_minute',
    title: 'BBC 6 Minute English: Can Artificial Intelligence Feel Emotion?',
    speaker: 'Rob & Georgina (BBC Learning English)',
    series: 'BBC 6 Minute English · Technology',
    duration: '6m 08s',
    totalSeconds: 368,
    badgeColor: '#06b6d4',
    youtubeId: 'j_99x3G7H4w',
    poster: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
    bandTarget: 'Band 8.0 - 8.5',
    description: 'Can algorithms truly simulate genuine empathy, or are they simply mimicking human lexical patterns? Perfect for IELTS Task 2 AI essays.',
    collocations: [
      { word: 'Simulate empathy', meaning: 'Replicate the appearance of emotional understanding artificially', band: '8.5' },
      { word: 'Sentient being', meaning: 'An entity capable of feeling, perceiving, and experiencing consciousness', band: '9.0' },
      { word: 'Algorithmic calculation', meaning: 'Mathematical computation without subjective awareness', band: '8.5' }
    ],
    segments: [
      {
        speaker: 'Rob (BBC)',
        time: '0:00',
        seconds: 0,
        en: 'Can a computer ever feel heartbreak, sympathy, or profound joy? That’s our big philosophical question today.',
        uz: 'Kompyuter qachonlardir yurak og‘rig‘ini, hamdardlikni yoki cheksiz quvonchni his qila oladimi? Bugungi falsafiy savolimiz aynan shundan iborat.'
      }
    ]
  },
  {
    id: 'bbc_sleep_science',
    category: 'six_minute',
    title: 'BBC 6 Minute English: The Science of Good Sleep',
    speaker: 'Neil & Beth (BBC Learning English)',
    series: 'BBC 6 Minute English · Health & Science',
    duration: '6m 15s',
    totalSeconds: 375,
    badgeColor: '#34d399',
    youtubeId: 'xO0q72K8c9M',
    poster: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=800&auto=format&fit=crop&q=80',
    bandTarget: 'Band 7.5 - 8.0',
    description: 'How circadian rhythms regulate hormones, why blue light from screens suppresses melatonin, and how optimal rest doubles linguistic retention.',
    collocations: [
      { word: 'Circadian rhythm', meaning: 'The natural biological cycle of sleeping and waking over 24 hours', band: '8.5' },
      { word: 'Sleep deprivation', meaning: 'The condition of suffering from insufficient sleep', band: '8.0' },
      { word: 'Cognitive restoration', meaning: 'The renewal of mental sharpness and memory after rest', band: '8.5' }
    ],
    segments: [
      {
        speaker: 'Neil (BBC)',
        time: '0:00',
        seconds: 0,
        en: 'We spend roughly one-third of our entire lives asleep, yet modern society frequently treats sleep as a dispensable luxury.',
        uz: 'Biz butun umrimizning deyarli uchdan bir qismini uyquda o‘tkazamiz, shunga qaramay zamonaviy jamiyat ko‘pincha uyquga ixtiyoriy narsa deb qaraydi.'
      }
    ]
  },
  {
    id: 'bbc_superheroes',
    category: 'six_minute',
    title: 'BBC 6 Minute English: Why Do We Love Superheroes?',
    speaker: 'Sam & Rob (BBC Learning English)',
    series: 'BBC 6 Minute English · Culture & Entertainment',
    duration: '6m 05s',
    totalSeconds: 365,
    badgeColor: '#ec4899',
    youtubeId: 'k7tBvWnF9vQ',
    poster: 'https://images.unsplash.com/photo-1569003339405-ea396a5a8a90?w=800&auto=format&fit=crop&q=80',
    bandTarget: 'Band 7.5',
    description: 'From ancient Greek epics to modern Hollywood blockbusters, why does the archetype of the heroic protector persist throughout cultures?',
    collocations: [
      { word: 'Universal archetype', meaning: 'A recurring symbol or motif recognized across all cultures', band: '8.5' },
      { word: 'Moral dilemma', meaning: 'A complex situation in which difficult ethical choices must be made', band: '8.0' }
    ],
    segments: [
      {
        speaker: 'Sam (BBC)',
        time: '0:00',
        seconds: 0,
        en: 'Whether it is Batman or ancient mythological demigods, humanity has always sought protectors with extraordinary virtues.',
        uz: 'Betmen bo‘ladimi yoki qadimiy afsonaviy qahramonlar, insoniyat doimo favqulodda fazilatlarga ega himoyachilarni izlagan.'
      }
    ]
  },

  // ==========================================
  // 3. IELTS BAND 9 MASTERCLASSES
  // ==========================================
  {
    id: 'ielts_band9_mock_interview',
    category: 'ielts_masterclass',
    title: 'Full Band 9 Speaking Test: Examiner Breakdown',
    speaker: 'Former Senior IELTS Examiner & Band 9 Candidate',
    series: 'IELTS Official Strategy Series',
    duration: '14m 50s',
    totalSeconds: 890,
    badgeColor: '#fbbf24',
    youtubeId: 'sRfe_PZ9Z78',
    poster: 'https://images.unsplash.com/photo-1577495508048-b635879837f1?w=800&auto=format&fit=crop&q=80',
    bandTarget: 'Band 9.0 Verified',
    description: 'Observe an authentic Band 9 Speaking interview across Parts 1, 2 and 3. Discover the exact nuances in Fluency, Lexical Resource, GRA, and Pronunciation that examiners look for.',
    collocations: [
      { word: 'Effortless coherence', meaning: 'Ideas connecting seamlessly without disjointed repetition', band: '9.0' },
      { word: 'Idiomatic flexibility', meaning: 'Using metaphors and colloquialisms with natural ease', band: '9.0' },
      { word: 'Nuanced qualification', meaning: 'Adding thoughtful conditions to an opinion ("Granted that...")', band: '8.5' }
    ],
    segments: [
      {
        speaker: 'Examiner',
        time: '0:00',
        seconds: 0,
        en: 'Good afternoon. My name is David Ross. Could you tell me your full name, please?',
        uz: 'Xayrli kun. Mening ismim David Ross. Iltimos, to‘liq ismingizni ayta olasizmi?'
      },
      {
        speaker: 'Candidate (Band 9)',
        time: '0:12',
        seconds: 12,
        en: 'Good afternoon. My name is Sophie Lin, and you can simply refer to me as Sophie.',
        uz: 'Xayrli kun. Ismim Sophie Lin va menga shunchaki Sophie deb murojaat qilishingiz mumkin.'
      },
      {
        speaker: 'Examiner Breakdown',
        time: '0:35',
        seconds: 35,
        en: 'Notice the candidate’s immediate poise. There is no nervous throat-clearing, and sentence stress falls naturally on key syllables.',
        uz: 'Nomzodning xotirjamligiga e’tibor bering. Hech qanday asabiy xirillash yo‘q va gap urg‘usi kalit so‘zlarga tabiiy tushmoqda.'
      }
    ]
  },
  {
    id: 'ielts_band85_vs_6',
    category: 'ielts_masterclass',
    title: 'Band 8.5 vs Band 6.0: The Exact Differences',
    speaker: 'Dr. Sarah Bennett',
    series: 'Examiner Rubric Deep-Dive',
    duration: '11m 40s',
    totalSeconds: 700,
    badgeColor: '#f97316',
    youtubeId: 'V4LzXF4m8yM',
    poster: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80',
    bandTarget: 'Band 8.5 Masterclass',
    description: 'Hear two candidates answer the identical Part 3 question on urban planning. Witness side-by-side why memorized idioms cap at 6.0 while contextual collocations score 8.5+.',
    collocations: [
      { word: 'Mechanical connectives', meaning: 'Overusing "Firstly, Secondly, Furthermore" in speech', band: '6.0 warning' },
      { word: 'Organic transition', meaning: 'Flowing smoothly from one concept to another using content links', band: '8.5' }
    ],
    segments: [
      {
        speaker: 'Dr. Bennett',
        time: '0:00',
        seconds: 0,
        en: 'Band 6 candidates memorize idioms like "raining cats and dogs," which sounds completely artificial in an academic interview.',
        uz: 'Band 6 nomzodlari sun’iy eshitiladigan eski iboralarni yodlashadi, bu esa akademik suhbatda g‘ayritabiiy yangraydi.'
      }
    ]
  },
  {
    id: 'ielts_idiomatic_fluency',
    category: 'ielts_masterclass',
    title: 'Idiomatic Language in IELTS Speaking: How to Sound Natural',
    speaker: 'Cambridge Teacher Michael',
    series: 'Lexical Resource Accelerator',
    duration: '10m 15s',
    totalSeconds: 615,
    badgeColor: '#6366f1',
    youtubeId: 'q3bGYphuuEo',
    poster: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80',
    bandTarget: 'Band 8.0 - 9.0',
    description: 'How to use verb-noun collocations (e.g. "strike a balance", "pose a grave threat") rather than obscure proverbs to secure high Lexical Resource.',
    collocations: [
      { word: 'Strike a balance', meaning: 'Find a satisfactory compromise between two extremes', band: '8.0' },
      { word: 'Pose a threat', meaning: 'Present a distinct danger to something', band: '8.0' }
    ],
    segments: [
      {
        speaker: 'Michael',
        time: '0:00',
        seconds: 0,
        en: 'Collocations are word partnerships that native speakers naturally combine without second thought.',
        uz: 'Kollokatsiyalar — bu ona tilida so‘zlashuvchilar o‘ylab o‘tirmasdan bir-biriga tabiiy bog‘laydigan so‘z juftliklaridir.'
      }
    ]
  },

  // ==========================================
  // 4. AUDIO STORIES & CLASSICS
  // ==========================================
  {
    id: 'sherlock_speckled_band',
    category: 'audio_stories',
    title: 'The Adventure of the Speckled Band (BBC Audio Drama)',
    speaker: 'BBC Radio Drama Cast',
    series: 'Classic British Mystery',
    duration: '28m 30s',
    totalSeconds: 1710,
    badgeColor: '#8b5cf6',
    youtubeId: '8qXgJ4f1iPo',
    poster: 'https://images.unsplash.com/photo-1476275466078-4007374efbbe?w=800&auto=format&fit=crop&q=80',
    bandTarget: 'Band 8.0 - 8.5',
    description: 'Sir Arthur Conan Doyle’s thrilling detective tale produced as an immersive BBC radio drama with authentic British Victorian voice acting and atmospheric sound effects.',
    collocations: [
      { word: 'Inscrutable mystery', meaning: 'An enigma impossible to understand or interpret', band: '9.0' },
      { word: 'Foreboding atmosphere', meaning: 'A feeling that something dreadful is about to happen', band: '8.5' }
    ],
    segments: [
      {
        speaker: 'Dr. Watson',
        time: '0:00',
        seconds: 0,
        en: 'It was early in April in the year 83 that I woke one morning to see Sherlock Holmes standing, fully dressed, beside my bed.',
        uz: '1883-yilning aprel oyi boshi edi; bir kuni ertalab uyg‘onganimda Sherlok Xolmsning to‘liq kiyingan holda to‘shagim yonida turganini ko‘rdim.'
      }
    ]
  },
  {
    id: 'great_gatsby_audio',
    category: 'audio_stories',
    title: 'The Great Gatsby: Narrative Cadence & Style',
    speaker: 'Jake Gyllenhaal (Narrator)',
    series: 'American Literature Audiobooks',
    duration: '22m 10s',
    totalSeconds: 1330,
    badgeColor: '#ec4899',
    youtubeId: 'r9n9U2k1v5g',
    poster: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=80',
    bandTarget: 'Band 8.5',
    description: 'F. Scott Fitzgerald’s celebrated masterpiece on the Jazz Age, wealth, ambition, and the green light at the end of the dock, performed with exquisite lyrical rhythm.',
    collocations: [
      { word: 'Elusive dream', meaning: 'An aspiration difficult to catch, achieve, or hold', band: '8.5' },
      { word: 'Ostentatious display', meaning: 'A vulgar or pretentious exhibition of wealth', band: '9.0' }
    ],
    segments: [
      {
        speaker: 'Nick Carraway',
        time: '0:00',
        seconds: 0,
        en: 'In my younger and more vulnerable years, my father gave me some advice that I’ve been turning over in my mind ever since.',
        uz: 'Yoshlik va tajribasiz paytlarimda otam menga bir maslahat bergan edi va o‘shandan beri men uni xayolimda qayta-qayta takrorlayman.'
      }
    ]
  }
];

export default function PodcastsView({ onBack }) {
  const { language } = useTranslation();
  const [selectedCategory, setSelectedCategory] = useState('ted_talks');
  const [activeEpisode, setActiveEpisode] = useState(null); // When null: show catalog grid; when set: show detailed player!
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSegmentIndex, setCurrentSegmentIndex] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1.0);
  const [currentTimeSec, setCurrentTimeSec] = useState(0);

  const utteranceRef = useRef(null);

  // Filter episodes by category
  const filteredPodcasts = ALL_PODCASTS.filter(p => p.category === selectedCategory);

  // When opening an episode
  const handleOpenEpisode = (ep) => {
    if (isPlaying && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    }
    setActiveEpisode(ep);
    setCurrentSegmentIndex(0);
    setCurrentTimeSec(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Playback engine using Web Speech Synthesis
  useEffect(() => {
    if (!activeEpisode || !isPlaying) {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      return;
    }

    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    const segment = activeEpisode.segments[currentSegmentIndex];
    if (!segment) {
      setIsPlaying(false);
      setCurrentSegmentIndex(0);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(segment.en);
    utterance.rate = playbackRate;
    utterance.pitch = 1.0;
    utterance.lang = activeEpisode.category === 'six_minute' || activeEpisode.category === 'audio_stories' ? 'en-GB' : 'en-US';

    utterance.onend = () => {
      if (currentSegmentIndex < activeEpisode.segments.length - 1) {
        setCurrentSegmentIndex(prev => prev + 1);
      } else {
        setIsPlaying(false);
        setCurrentSegmentIndex(0);
      }
    };

    utterance.onerror = () => setIsPlaying(false);

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);

    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, [isPlaying, currentSegmentIndex, activeEpisode, playbackRate]);

  // Update progress timer
  useEffect(() => {
    let timer;
    if (isPlaying && activeEpisode) {
      timer = setInterval(() => {
        setCurrentTimeSec(prev => {
          if (prev >= activeEpisode.totalSeconds) return 0;
          return prev + 1;
        });
      }, 1000 / playbackRate);
    }
    return () => clearInterval(timer);
  }, [isPlaying, activeEpisode, playbackRate]);

  const handleTogglePlay = () => setIsPlaying(!isPlaying);

  const handleSelectSegment = (idx) => {
    setCurrentSegmentIndex(idx);
    if (!isPlaying) setIsPlaying(true);
  };

  const handleRateChange = (newRate) => {
    setPlaybackRate(newRate);
    if (isPlaying && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  return (
    <div style={{ maxWidth: '1440px', margin: '0 auto', padding: '1.5rem 1rem 5rem 1rem' }}>
      
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {onBack && (
            <button
              type="button"
              onClick={activeEpisode ? () => setActiveEpisode(null) : onBack}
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
              <span>{activeEpisode ? (language === 'uz' ? 'Katalogga Qaytish' : 'Back to Podcasts') : (language === 'uz' ? 'Boshqa bo‘limga qaytish' : 'Back to Other')}</span>
            </button>
          )}

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span className="glass-badge" style={{ color: '#34d399', borderColor: 'rgba(52, 211, 153, 0.4)', fontSize: '0.72rem', padding: '0.2rem 0.65rem' }}>
                🎙️ AUDIO STORIES & PODCASTS
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {ALL_PODCASTS.length} TED Talks, BBC & Masterclass Episodes
              </span>
            </div>
            <h1 style={{ fontSize: '1.85rem', fontWeight: 900, color: '#fff', margin: '0.25rem 0 0 0' }}>
              {activeEpisode ? activeEpisode.title : (language === 'uz' ? 'TED Talks & Audio Podkastlar' : 'TED Talks, BBC & Podcasts')}
            </h1>
          </div>
        </div>

        {/* Speed Controls when inside an active episode */}
        {activeEpisode && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'rgba(15, 23, 42, 0.6)', padding: '0.35rem 0.5rem', borderRadius: '14px', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
            <FastForward size={14} color="#34d399" style={{ marginLeft: '0.3rem' }} />
            <span style={{ fontSize: '0.75rem', color: 'var(--text-sub)', marginRight: '0.3rem', fontWeight: 600 }}>
              {language === 'uz' ? 'Tezlik:' : 'Speed:'}
            </span>
            {[0.8, 1.0, 1.25, 1.5].map(rate => (
              <button
                key={rate}
                type="button"
                onClick={() => handleRateChange(rate)}
                style={{
                  padding: '0.3rem 0.6rem',
                  borderRadius: '8px',
                  border: 'none',
                  fontSize: '0.72rem',
                  fontWeight: playbackRate === rate ? 800 : 500,
                  background: playbackRate === rate ? 'linear-gradient(135deg, #10b981, #047857)' : 'transparent',
                  color: playbackRate === rate ? '#fff' : 'var(--text-muted)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                {rate}x
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Workspace Layout with Side Navbar */}
      <div style={{ display: 'flex', gap: '1.75rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
        
        {/* ========================================================
            SIDE NAVBAR: TED Talks, 6 Minute English, Band 9, Audio Stories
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
          <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#34d399', textTransform: 'uppercase', letterSpacing: '0.06em', padding: '0 0.6rem 0.85rem 0.6rem', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Radio size={15} />
            <span>{language === 'uz' ? 'Podkast Toifalari' : 'Categories'}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            {PODCAST_CATEGORIES.map(cat => {
              const Icon = cat.icon;
              const isActive = selectedCategory === cat.id;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setActiveEpisode(null); // Return to catalog grid
                  }}
                  style={{
                    width: '100%',
                    padding: '0.75rem 0.85rem',
                    borderRadius: '14px',
                    border: isActive ? '1.5px solid rgba(52, 211, 153, 0.6)' : '1px solid transparent',
                    background: isActive ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(6, 182, 212, 0.15) 100%)' : 'transparent',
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
                    <Icon size={18} color={isActive ? '#34d399' : '#64748b'} />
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
                      background: isActive ? 'rgba(52, 211, 153, 0.3)' : 'rgba(255, 255, 255, 0.05)',
                      color: isActive ? '#34d399' : 'var(--text-muted)'
                    }}
                  >
                    {cat.badge}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Quick IELTS Listening Strategy Note */}
          <div style={{ marginTop: '1.5rem', padding: '0.9rem', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.06)', border: '1px solid rgba(16, 185, 129, 0.15)', fontSize: '0.76rem', color: '#d1fae5', lineHeight: 1.5 }}>
            <span style={{ fontWeight: 800 }}>🎧 Listening Tip: </span>
            {language === 'uz'
              ? 'Sinxron matn orqali yangi iboralarni ko‘rib, notiqning urg‘u va intonatsiyasini kuzating.'
              : 'Follow the synced transcript to link unfamiliar words with their spoken phonetics.'}
          </div>
        </aside>

        {/* ========================================================
            MAIN CONTENT AREA:
            View A: Category Catalog Grid
            View B: Specific Detailed Podcast Player & Synced Studio
            ======================================================== */}
        <div style={{ flex: '1 1 650px', minWidth: 0 }}>
          
          {/* VIEW A: CATALOG GRID OF EPISODES */}
          {!activeEpisode && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', margin: 0 }}>
                  {language === 'uz'
                    ? PODCAST_CATEGORIES.find(c => c.id === selectedCategory)?.labelUz
                    : PODCAST_CATEGORIES.find(c => c.id === selectedCategory)?.label}
                </h2>
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  {filteredPodcasts.length} Episodes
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
                {filteredPodcasts.map(ep => (
                  <div
                    key={ep.id}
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
                    {/* Thumbnail with duration badge and play trigger */}
                    <div
                      style={{
                        position: 'relative',
                        width: '100%',
                        height: '185px',
                        overflow: 'hidden',
                        background: '#04161a',
                        cursor: 'pointer'
                      }}
                      onClick={() => handleOpenEpisode(ep)}
                    >
                      <img
                        src={ep.poster}
                        alt={ep.title}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          display: 'block',
                          transition: 'transform 0.4s ease'
                        }}
                        className="arcade-cover-img"
                      />

                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          background: 'linear-gradient(180deg, rgba(6, 30, 25, 0.2) 0%, rgba(15, 23, 42, 0.85) 100%)'
                        }}
                      />

                      <div style={{ position: 'absolute', top: '0.75rem', left: '0.75rem', right: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="glass-badge" style={{ fontSize: '0.68rem', fontWeight: 800, color: '#34d399', borderColor: 'rgba(52, 211, 153, 0.5)', background: 'rgba(0,0,0,0.65)' }}>
                          {ep.duration}
                        </span>
                        <span className="glass-badge" style={{ fontSize: '0.68rem', fontWeight: 800, color: '#fbbf24', borderColor: 'rgba(251, 191, 36, 0.5)', background: 'rgba(0,0,0,0.65)' }}>
                          {ep.bandTarget}
                        </span>
                      </div>

                      {/* Center Play Button */}
                      <div
                        style={{
                          position: 'absolute',
                          top: '50%',
                          left: '50%',
                          transform: 'translate(-50%, -50%)',
                          width: '52px',
                          height: '52px',
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #10b981, #059669)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#fff',
                          boxShadow: '0 0 25px rgba(16, 185, 129, 0.7)',
                          transition: 'transform 0.2s ease'
                        }}
                      >
                        <Play size={22} style={{ marginLeft: '3px' }} />
                      </div>
                    </div>

                    {/* Card Body */}
                    <div style={{ padding: '1.25rem 1.4rem' }}>
                      <div style={{ fontSize: '0.75rem', color: ep.badgeColor, fontWeight: 700, marginBottom: '0.3rem' }}>
                        {ep.series}
                      </div>

                      <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fff', margin: '0 0 0.45rem 0', lineHeight: 1.3 }}>
                        {ep.title}
                      </h3>

                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                        By {ep.speaker}
                      </div>

                      <p style={{ fontSize: '0.84rem', color: 'var(--text-sub)', lineHeight: 1.5, margin: '0 0 1.25rem 0', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {ep.description}
                      </p>

                      {/* Action Button */}
                      <button
                        type="button"
                        onClick={() => handleOpenEpisode(ep)}
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          borderRadius: '12px',
                          border: 'none',
                          background: 'linear-gradient(135deg, #059669, #7c3aed)',
                          color: '#fff',
                          fontWeight: 800,
                          fontSize: '0.82rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.45rem',
                          boxShadow: '0 4px 14px rgba(5, 150, 105, 0.35)',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        <Headphones size={15} />
                        <span>{language === 'uz' ? 'Tinglash & Sinxron Matn' : 'Listen with Synced Transcript'}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW B: DETAILED PODCAST PLAYER & SYNCED SCRIPT STUDIO */}
          {activeEpisode && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1.75rem' }}>
              
              {/* Left Column: Player & YouTube Video Embed */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                
                {/* Embedded Video / Media Player */}
                {activeEpisode.youtubeId && (
                  <div
                    className="glass-panel"
                    style={{
                      borderRadius: '20px',
                      overflow: 'hidden',
                      background: '#000',
                      border: '1.5px solid rgba(52, 211, 153, 0.35)',
                      boxShadow: '0 20px 45px rgba(0, 0, 0, 0.5), 0 0 25px rgba(16, 185, 129, 0.15)',
                      position: 'relative'
                    }}
                  >
                    <div style={{ position: 'relative', width: '100%', paddingBottom: '56.25%', background: '#04161a' }}>
                      <iframe
                        title={activeEpisode.title}
                        src={`https://www.youtube-nocookie.com/embed/${activeEpisode.youtubeId}?autoplay=0&rel=0&modestbranding=1`}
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
                  </div>
                )}

                {/* Studio Audio Player Card */}
                <div
                  className="glass-panel"
                  style={{
                    padding: '1.75rem',
                    borderRadius: '24px',
                    background: 'radial-gradient(circle at 50% 20%, rgba(16, 185, 129, 0.15) 0%, rgba(15, 23, 42, 0.95) 100%)',
                    border: '1.5px solid rgba(52, 211, 153, 0.35)',
                    boxShadow: '0 20px 45px rgba(0, 0, 0, 0.5), 0 0 25px rgba(16, 185, 129, 0.15)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                    <span className="glass-badge" style={{ color: '#34d399', fontSize: '0.7rem' }}>
                      {activeEpisode.series}
                    </span>
                    <span className="glass-badge" style={{ color: '#fbbf24', fontSize: '0.7rem' }}>
                      {activeEpisode.bandTarget}
                    </span>
                  </div>

                  <h2 style={{ fontSize: '1.35rem', fontWeight: 900, color: '#fff', margin: '0 0 0.4rem 0', lineHeight: 1.3 }}>
                    {activeEpisode.title}
                  </h2>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                    By {activeEpisode.speaker}
                  </div>

                  {/* Sound Wave Frequency Visualizer */}
                  <div
                    style={{
                      height: '60px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '5px',
                      background: 'rgba(0, 0, 0, 0.35)',
                      borderRadius: '16px',
                      padding: '0 1rem',
                      marginBottom: '1.25rem',
                      border: '1px solid rgba(255, 255, 255, 0.05)'
                    }}
                  >
                    {[18, 35, 55, 28, 48, 65, 30, 52, 70, 42, 60, 25, 45, 62, 38, 50, 68, 32, 54, 22].map((h, i) => (
                      <div
                        key={i}
                        style={{
                          width: '5px',
                          height: isPlaying ? `${Math.max(12, Math.sin(Date.now() / 150 + i) * h)}px` : `${h * 0.4}px`,
                          background: isPlaying ? 'linear-gradient(180deg, #34d399, #059669)' : 'rgba(52, 211, 153, 0.3)',
                          borderRadius: '4px',
                          transition: 'height 0.15s ease'
                        }}
                      />
                    ))}
                  </div>

                  {/* Scrub Bar & Time */}
                  <div style={{ marginBottom: '1.25rem' }}>
                    <div style={{ width: '100%', height: '6px', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '3px', overflow: 'hidden', marginBottom: '0.45rem' }}>
                      <div
                        style={{
                          width: `${((currentSegmentIndex + 1) / activeEpisode.segments.length) * 100}%`,
                          height: '100%',
                          background: 'linear-gradient(90deg, #10b981, #34d399)',
                          borderRadius: '3px',
                          transition: 'width 0.3s ease'
                        }}
                      />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      <span>{activeEpisode.segments[currentSegmentIndex]?.time || '0:00'}</span>
                      <span>{activeEpisode.duration}</span>
                    </div>
                  </div>

                  {/* Center Play / Pause Controller */}
                  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1.5rem' }}>
                    <button
                      type="button"
                      onClick={() => {
                        if (currentSegmentIndex > 0) setCurrentSegmentIndex(prev => prev - 1);
                      }}
                      className="glass-button"
                      style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: currentSegmentIndex > 0 ? '#fff' : 'rgba(255, 255, 255, 0.25)',
                        background: 'rgba(255, 255, 255, 0.08)'
                      }}
                    >
                      <ArrowLeft size={16} />
                    </button>

                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      style={{
                        width: '60px',
                        height: '60px',
                        borderRadius: '50%',
                        border: 'none',
                        background: 'linear-gradient(135deg, #10b981, #059669)',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        boxShadow: '0 10px 25px rgba(16, 185, 129, 0.45)',
                        transition: 'transform 0.15s ease'
                      }}
                    >
                      {isPlaying ? <Pause size={24} /> : <Play size={24} style={{ marginLeft: '3px' }} />}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (currentSegmentIndex < activeEpisode.segments.length - 1) {
                          setCurrentSegmentIndex(prev => prev + 1);
                        }
                      }}
                      className="glass-button"
                      style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: currentSegmentIndex < activeEpisode.segments.length - 1 ? '#fff' : 'rgba(255, 255, 255, 0.25)',
                        background: 'rgba(255, 255, 255, 0.08)'
                      }}
                    >
                      <FastForward size={16} />
                    </button>
                  </div>
                </div>

                {/* Collocations Bank */}
                <div
                  className="glass-panel"
                  style={{
                    padding: '1.25rem 1.4rem',
                    borderRadius: '20px',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    background: 'rgba(15, 23, 42, 0.65)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
                    <BookOpen size={16} color="#34d399" />
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#fff', margin: 0 }}>
                      {language === 'uz' ? 'Muhim Iboralar & Kollokatsiyalar' : 'Key Vocabulary & Collocations'}
                    </h4>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    {activeEpisode.collocations.map((c, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.65rem 0.85rem', borderRadius: '12px', background: 'rgba(255, 255, 255, 0.04)' }}>
                        <div>
                          <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#34d399' }}>
                            {c.word}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-sub)' }}>
                            {c.meaning}
                          </div>
                        </div>
                        <span className="glass-badge" style={{ color: '#fbbf24', borderColor: 'rgba(251, 191, 36, 0.4)', fontSize: '0.68rem', flexShrink: 0 }}>
                          Band {c.band}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Live Interactive Synced Transcript */}
              <div
                className="glass-panel"
                style={{
                  borderRadius: '24px',
                  border: '1.5px solid rgba(255, 255, 255, 0.12)',
                  background: 'rgba(15, 23, 42, 0.75)',
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden'
                }}
              >
                <div style={{ padding: '1.1rem 1.4rem', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', background: 'rgba(10, 15, 30, 0.6)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <ListMusic size={16} color="#34d399" />
                    <span style={{ fontSize: '0.9rem', fontWeight: 800, color: '#fff' }}>
                      {language === 'uz' ? 'Sinxronlashtirilgan Matn' : 'Synchronized Transcript'}
                    </span>
                  </div>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    Click any sentence to jump
                  </span>
                </div>

                <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', overflowY: 'auto', maxHeight: '620px' }}>
                  {activeEpisode.segments.map((seg, idx) => {
                    const isCurrent = currentSegmentIndex === idx;

                    return (
                      <div
                        key={idx}
                        onClick={() => handleSelectSegment(idx)}
                        style={{
                          padding: '1.25rem',
                          borderRadius: '16px',
                          background: isCurrent ? 'rgba(16, 185, 129, 0.14)' : 'rgba(30, 41, 59, 0.35)',
                          border: isCurrent ? '1.5px solid #10b981' : '1px solid rgba(255, 255, 255, 0.06)',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{ fontSize: '0.78rem', fontWeight: 800, color: isCurrent ? '#34d399' : 'var(--text-sub)' }}>
                              {seg.speaker}
                            </span>
                            {isCurrent && isPlaying && (
                              <span className="glass-badge" style={{ fontSize: '0.65rem', color: '#10b981', borderColor: '#10b981', padding: '0.1rem 0.4rem' }}>
                                NOW PLAYING
                              </span>
                            )}
                          </div>
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                            {seg.time}
                          </span>
                        </div>

                        <div style={{ fontSize: '1rem', fontWeight: isCurrent ? 700 : 500, color: isCurrent ? '#fff' : '#cbd5e1', lineHeight: 1.6, marginBottom: '0.45rem' }}>
                          "{seg.en}"
                        </div>

                        <div style={{ fontSize: '0.86rem', color: '#94a3b8', lineHeight: 1.5, fontStyle: 'italic' }}>
                          {seg.uz}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
