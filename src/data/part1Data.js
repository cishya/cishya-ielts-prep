export const PART1_TOPICS = [
  {
    id: "work-and-studies",
    category: "Work and studies, schools and workplace",
    badge: "always in use",
    badgeType: "permanent",
    icon: "Briefcase",
    description: "The primary IELTS Part 1 foundational topic covering profession, academic trajectory, motivations, likes, and dislikes.",
    questions: [
      {
        id: "ws_q1",
        q: "Do you work or are you a student?",
        model: "At present, I am primarily engaged as a software developer at a tech firm, though I also dedicate weekend evenings to taking online postgraduate courses in data architecture. It requires meticulous time management, but I find combining hands-on technical work with ongoing academic study exceptionally rewarding.",
        vocab: ["primarily engaged as", "dedicate evening hours to", "meticulous time management", "hands-on technical work"],
        tip: "Avoid a bare 'I work' or 'I am a student'. State your role or degree with a brief secondary dimension."
      },
      {
        id: "ws_q2",
        q: "What work do you do?",
        model: "I specialize in front-end user experience and software architecture. On a day-to-day basis, my responsibilities involve drafting scalable code, collaborating with product designers, and ensuring that our digital platforms deliver seamless and responsive experiences for end users.",
        vocab: ["day-to-day responsibilities", "drafting scalable code", "seamless experience", "end users"],
        tip: "Summarize your core duty and the broader objective of what your role delivers."
      },
      {
        id: "ws_q3",
        q: "What subjects are you studying?",
        model: "My academic focus revolves around international business relations and applied corporate finance. In particular, we delve deeply into global macroeconomic trends, risk mitigation models, and strategic market entry analysis.",
        vocab: ["academic focus revolves around", "delve deeply into", "macroeconomic trends", "risk mitigation"],
        tip: "Use formal academic discourse markers such as 'my focus revolves around' and 'we delve deeply into'."
      },
      {
        id: "ws_q4",
        q: "Why did you choose that job?",
        model: "I was primarily drawn to this vocation because it offers the perfect intersection of analytical problem-solving and tangible real-world impact. Even as a child, I possessed an innate curiosity for how digital systems operate, so turning that passion into a full-fledged profession felt entirely natural.",
        vocab: ["drawn to this vocation", "intersection of", "tangible real-world impact", "innate curiosity", "full-fledged profession"],
        tip: "Use 'drawn to this vocation' and connect it to a personal strength or long-term aspiration."
      },
      {
        id: "ws_q5",
        q: "Why did you choose to study that subject?",
        model: "What intrigued me most about this discipline was its practical relevance in our interconnected global economy. Understanding how market forces dictate consumer behavior and influence geopolitical dynamics seemed both intellectually stimulating and crucial for long-term career resilience.",
        vocab: ["what intrigued me most", "practical relevance", "market forces dictate", "intellectually stimulating", "career resilience"],
        tip: "Frame your reason through both intellectual curiosity and pragmatic career value."
      },
      {
        id: "ws_q6",
        q: "Do you like your job?",
        model: "Yes, I am genuinely enthusiastic about what I do. The corporate culture is highly collegial, and leadership actively encourages continuous professional development. Every project presents a distinct creative puzzle, so complacency is never an issue.",
        vocab: ["genuinely enthusiastic", "collegial corporate culture", "continuous professional development", "complacency is never an issue"],
        tip: "Express positivity with sophisticated vocabulary like 'collegial culture' and 'intellectual challenge'."
      },
      {
        id: "ws_q7",
        q: "Is there anything you dislike about your job?",
        model: "If I were to pinpoint a drawback, it would undoubtedly be the occasionally punishing deadlines and the bureaucratic hurdles when seeking approvals for new initiatives. Navigating through multiple layers of corporate red tape can sometimes stifle creative momentum.",
        vocab: ["if I were to pinpoint a drawback", "punishing deadlines", "bureaucratic hurdles", "corporate red tape", "stifle creative momentum"],
        tip: "Use the hypothetical conditional 'If I were to pinpoint a drawback...' to soften critique politely."
      },
      {
        id: "ws_q8",
        q: "What do you like about your studies?",
        model: "Without hesitation, I would highlight the thought-provoking debates we hold during interactive seminars. Our professors encourage rigorous critical thinking rather than rote memorization, which pushes us to examine conventional paradigms from unorthodox angles.",
        vocab: ["without hesitation", "thought-provoking debates", "rigorous critical thinking", "rote memorization", "conventional paradigms"],
        tip: "Contrast high-level engagement (critical evaluation) with low-level learning (rote learning)."
      },
      {
        id: "ws_q9",
        q: "What do you dislike about your studies?",
        model: "The most taxing aspect is definitely the sheer volume of high-stakes theoretical examinations towards the end of term. At times, the overwhelming focus on written memorization feels slightly detached from practical, real-world execution.",
        vocab: ["the most taxing aspect", "sheer volume", "high-stakes examinations", "detached from practical execution"],
        tip: "Use 'the most taxing aspect' and contrast theory with practical application."
      }
    ]
  },
  {
    id: "hometown-and-area",
    category: "Hometown, area you live in",
    badge: "always in use",
    badgeType: "permanent",
    icon: "MapPin",
    description: "Foundational geographical topic exploring your roots, urban evolution, countryside contrast, and future settlement plans.",
    questions: [
      {
        id: "ht_q1",
        q: "Please describe your hometown a little.",
        model: "I hail from a picturesque coastal city situated in the south-western corridor of my country. It is distinguished by its blend of traditional colonial architecture, verdant public botanical parks, and a vibrant promenade that hums with cultural activity year-round.",
        vocab: ["I hail from", "picturesque coastal city", "distinguished by", "verdant botanical parks", "hums with cultural activity"],
        tip: "Use sensory spatial language like 'picturesque coastal city' and 'hums with cultural activity'."
      },
      {
        id: "ht_q2",
        q: "What is your town well-known for?",
        model: "It is predominantly renowned for its rich artisanal culinary heritage, especially its century-old seafood markets and aromatic spice bazaars. Furthermore, tourists flock there annually to visit our UNESCO-recognized historical fortress overlooking the harbor.",
        vocab: ["predominantly renowned for", "artisanal culinary heritage", "aromatic spice bazaars", "flock there annually", "historical fortress"],
        tip: "Replace 'famous for' with 'predominantly renowned for' or 'celebrated for'."
      },
      {
        id: "ht_q3",
        q: "Do you like your home town?",
        model: "I have an immense fondness for it. Beyond its scenic charm, there is a tangible sense of warmth and communal solidarity that makes living there truly comforting. It strikes a rare and harmonious balance between urban vitality and relaxed coastal ease.",
        vocab: ["immense fondness for", "tangible sense of warmth", "communal solidarity", "harmonious balance", "urban vitality"],
        tip: "Highlight both physical appeal and human/social warmth."
      },
      {
        id: "ht_q4",
        q: "Is that a big city or a small place?",
        model: "I would categorize it as a mid-sized metropolitan hub. While it is certainly not a sprawling mega-city with endless skyscrapers, it boasts modern infrastructure, prestigious educational institutions, and lively commercial districts that punch far above its modest population size.",
        vocab: ["categorize it as", "mid-sized metropolitan hub", "sprawling mega-city", "prestigious institutions", "punches far above its weight"],
        tip: "Use idiomatic nuance like 'punches above its weight' or 'mid-sized metropolitan hub'."
      },
      {
        id: "ht_q5",
        q: "How long have you been living there?",
        model: "Virtually my entire life—nearly two decades, to be precise. Having spent my formative childhood years and completed my schooling there, almost every street corner and public park holds some fond sentimental memory for me.",
        vocab: ["virtually my entire life", "to be precise", "formative childhood years", "sentimental memory"],
        tip: "Use the present perfect continuous accurately: 'I have been living there for...'."
      },
      {
        id: "ht_q6",
        q: "Do you think you will continue living there for a long time?",
        model: "In all likelihood, I will probably relocate in the foreseeable future, at least temporarily. As much as I cherish my roots, I believe venturing into larger international capitals is essential for expanding my professional horizons and experiencing broader global perspectives.",
        vocab: ["in all likelihood", "foreseeable future", "cherish my roots", "expanding professional horizons", "global perspectives"],
        tip: "Balance emotional loyalty with forward-looking ambition."
      },
      {
        id: "ht_q7",
        q: "Would you like to live in the countryside in the future?",
        model: "Eventually, yes, particularly in my later years. The prospect of residing in a tranquil rural sanctuary surrounded by rolling hills and crisp, unpolluted air sounds idyllic, especially as an antidote to the relentless pace of metropolitan life.",
        vocab: ["eventually, yes", "tranquil rural sanctuary", "crisp, unpolluted air", "idyllic", "antidote to relentless pace"],
        tip: "Use vivid descriptive collocations: 'tranquil rural sanctuary' and 'antidote to the relentless pace'."
      },
      {
        id: "ht_q8",
        q: "Have you ever lived in the countryside?",
        model: "Not on a permanent basis, but during summer vacations as a child, my siblings and I frequently stayed with our grandparents in their quiet farming village. That immersive experience gave me a genuine appreciation for pastoral rhythms and sustainable rural living.",
        vocab: ["not on a permanent basis", "immersive experience", "genuine appreciation for", "pastoral rhythms", "sustainable rural living"],
        tip: "Distinguish between permanent residency and extended stays."
      },
      {
        id: "ht_q9",
        q: "Do you ever spend time in the countryside?",
        model: "Whenever the opportunity arises, absolutely. Whenever city deadlines become overwhelming, I make a point of taking weekend getaways to rural retreats to hike, breathe fresh mountain air, and digitally detox from electronic screens.",
        vocab: ["whenever the opportunity arises", "overwhelming deadlines", "make a point of", "rural retreats", "digitally detox"],
        tip: "Use the contemporary collocation 'digitally detox'."
      },
      {
        id: "ht_q10",
        q: "What is the difference between living in the countryside and the city?",
        model: "The fundamental distinction boils down to pace of life and sensory environment. Urban centers offer unprecedented convenience, cultural entertainment, and career density, but come with congestion and auditory pollution. Conversely, the countryside offers serene stillness, unhurried temporal rhythms, and intimate kinship with nature.",
        vocab: ["fundamental distinction boils down to", "unprecedented convenience", "auditory pollution", "serene stillness", "unhurried temporal rhythms"],
        tip: "Structure your response with crisp comparative markers like 'Conversely' and 'On the other hand'."
      },
      {
        id: "ht_q11",
        q: "What do people living in the countryside like to do?",
        model: "Recreation in rural areas is heavily centered around nature and close-knit community gatherings. People typically enjoy tending to private organic gardens, going for tranquil forest walks, fishing by local streams, and hosting communal weekend barbecues.",
        vocab: ["recreation is heavily centered around", "close-knit community", "tending to organic gardens", "tranquil walks", "communal gatherings"],
        tip: "Mention both outdoor physical pastimes and tight communal social habits."
      },
      {
        id: "ht_q12",
        q: "What do you like to do in the countryside?",
        model: "My absolute favorite pastime is embarking on long, solitary trail hikes with a notebook or camera. Unplugging from electronic notifications while listening to rustling leaves and birdsong is deeply therapeutic for mental rejuvenation.",
        vocab: ["absolute favorite pastime", "embarking on solitary trail hikes", "deeply therapeutic", "mental rejuvenation"],
        tip: "Describe how rural pastimes refresh your psychological state."
      },
      {
        id: "ht_q13",
        q: "How has your town changed over the last 20 years?",
        model: "The transformation has been staggering. Two decades ago, it was a modest town with quiet two-lane roads and low-rise family shops. Since then, rapid infrastructural investment has introduced high-speed rail links, towering residential complexes, and modern commercial plazas, completely redefining its economic skyline.",
        vocab: ["transformation has been staggering", "two decades ago", "rapid infrastructural investment", "redefining its economic skyline"],
        tip: "Use a past vs present juxtaposition with transition adverbs like 'Since then'."
      }
    ]
  },
  {
    id: "home-and-accommodation",
    category: "Home and accommodation",
    badge: "always in use",
    badgeType: "permanent",
    icon: "Home",
    description: "Core residential theme dealing with interior aesthetics, color psychology, architectural preferences, and home improvements.",
    questions: [
      {
        id: "ha_q1",
        q: "What colour would you choose to paint the walls of your room?",
        model: "I would unquestionably opt for a soft, muted sage green or an understated off-white. Earthy, subdued tones tend to cultivate an aura of psychological calm and spaciousness, which is essential for winding down after an intense day.",
        vocab: ["unquestionably opt for", "muted sage green", "understated off-white", "cultivate an aura of calm", "winding down"],
        tip: "Name nuanced shades (sage green, understated off-white) rather than plain primary colors."
      },
      {
        id: "ha_q2",
        q: "What colour would you never use in your home?",
        model: "I would adamantly avoid aggressive, neon shades like electric orange or glaring highlighter yellow on prominent walls. Overly saturated tones can be sensory-overloading and induce visual fatigue rather than domestic tranquility.",
        vocab: ["adamantly avoid", "aggressive neon shades", "glaring yellow", "sensory-overloading", "domestic tranquility"],
        tip: "Give a psychological rationale: 'induce visual fatigue' or 'disrupt domestic tranquility'."
      },
      {
        id: "ha_q3",
        q: "Can you describe the place where you live?",
        model: "I inhabit a cozy seventh-floor apartment situated in a well-maintained residential complex. It features a bright open-plan kitchen and living room, high ceilings, polished timber flooring, and a sun-drenched balcony that offers pleasant views of the adjacent park.",
        vocab: ["inhabit a cozy apartment", "open-plan layout", "timber flooring", "sun-drenched balcony", "adjacent park"],
        tip: "Describe specific architectural features: open-plan, natural light, high ceilings, timber floors."
      },
      {
        id: "ha_q4",
        q: "What kind of housing accommodation do you live in?",
        model: "Currently, I reside in a purpose-built mid-rise condominium block that was constructed in the early 2010s. It comes equipped with convenient communal amenities, including underground parking, round-the-clock security, and an on-site fitness studio.",
        vocab: ["purpose-built condominium", "communal amenities", "round-the-clock security", "on-site fitness studio"],
        tip: "Use real estate vocabulary like 'purpose-built', 'communal amenities', and 'mid-rise'."
      },
      {
        id: "ha_q5",
        q: "What do you like about your flat?",
        model: "What I appreciate above all is the generous ingress of natural daylight. Because the main living area faces south-east, sunlight cascades into the apartment throughout the morning, making the interior feel wonderfully uplifting and spacious.",
        vocab: ["appreciate above all", "generous ingress of daylight", "sunlight cascades into", "wonderfully uplifting"],
        tip: "Mention orientation and lighting: 'faces south-east', 'ingress of daylight'."
      },
      {
        id: "ha_q6",
        q: "Which room does your family spend most of the time in?",
        model: "Undoubtedly the living room. It functions as the central heartbeat of our household, where everyone naturally convenes in the evenings to share dinner, discuss the day's events, or unwind while watching documentaries together.",
        vocab: ["central heartbeat of our household", "naturally convenes", "unwind together", "discuss the day's events"],
        tip: "Use the evocative metaphor 'the central heartbeat of our household'."
      },
      {
        id: "ha_q7",
        q: "What can you see from the windows where you live?",
        model: "Looking out from my living room window, I have a picturesque panoramic perspective of a leafy municipal park lined with mature oak trees, with modern office glass towers rising gracefully in the distant backdrop.",
        vocab: ["panoramic perspective", "leafy municipal park", "mature oak trees", "rising gracefully in the distant backdrop"],
        tip: "Blend foreground natural scenery with background urban elements."
      },
      {
        id: "ha_q8",
        q: "Do you prefer living in a house or a flat?",
        model: "Each has its distinct merits, but at this stage of my life, I lean towards living in a flat. The low maintenance requirements, enhanced security, and lock-and-leave convenience fit my busy lifestyle far better than managing the upkeep and garden of a standalone house.",
        vocab: ["distinct merits", "lean towards", "low maintenance requirements", "lock-and-leave convenience", "upkeep of a standalone house"],
        tip: "Say 'lock-and-leave convenience' when defending apartment living."
      },
      {
        id: "ha_q9",
        q: "What would you like to change in your flat?",
        model: "If I could remodel one element, I would knock down an interior partition wall to expand the kitchen into a contemporary open-concept cooking and entertaining space with a central island counter.",
        vocab: ["if I could remodel one element", "knock down a partition wall", "open-concept cooking space", "central island counter"],
        tip: "Use specific renovation phrases like 'knock down an interior partition wall'."
      },
      {
        id: "ha_q10",
        q: "What do you dislike about your flat?",
        model: "The primary drawback is the slightly inadequate acoustic insulation between adjoining units. Occasionally, loud music or footsteps from neighboring apartments can filter through the ceiling during quiet late-night hours.",
        vocab: ["primary drawback", "inadequate acoustic insulation", "adjoining units", "filter through during quiet hours"],
        tip: "Use precise technical terms: 'acoustic insulation' instead of 'thin walls'."
      }
    ]
  },
  {
    id: "teachers",
    category: "Teachers",
    badge: "May - December 2026",
    badgeType: "forecast",
    icon: "GraduationCap",
    description: "Official Cambridge forecast topic exploring pedagogical role models, inspiring mentors, and thoughts on joining the teaching profession.",
    questions: [
      {
        id: "tc_q1",
        q: "Would you like to be a teacher?",
        model: "While I possess immense reverence for educators, I don't believe teaching is my true calling. Imparting knowledge effectively demands extraordinary patience, emotional resilience, and lesson adaptability—qualities that I admire deeply in others but may struggle to sustain on a daily basis.",
        vocab: ["immense reverence for educators", "not my true calling", "imparting knowledge effectively", "emotional resilience", "lesson adaptability"],
        tip: "Show balanced respect: praise the teaching skill set even if declining personal aspiration."
      },
      {
        id: "tc_q2",
        q: "Do you think you could be a teacher?",
        model: "In theory, I might manage teaching mature adults or university undergraduates in my specific technical domain, where academic discussions are self-driven. However, managing unruly young pupils in a primary school classroom would definitely test my limits.",
        vocab: ["in theory", "specific technical domain", "self-driven discussions", "unruly pupils", "test my limits"],
        tip: "Demonstrate nuance by distinguishing teaching adults vs young children."
      },
      {
        id: "tc_q3",
        q: "Did (Do) you have a favourite teacher?",
        model: "Without hesitation, my high school literature tutor, Mr. Harrison. Unlike educators who rigidly adhered to syllabus textbooks, he brought classic prose to life through lively dramatic readings and taught us to question underlying thematic motifs.",
        vocab: ["without hesitation", "literature tutor", "rigidly adhered to", "brought classic prose to life", "thematic motifs"],
        tip: "Name a specific instructor and cite their distinct pedagogical method."
      },
      {
        id: "tc_q4",
        q: "How does this teacher help you?",
        model: "Whenever I struggle with a concept, he demonstrates remarkable empathy by reframing abstract ideas using relatable real-life analogies. He also devotes extra time after class to critique my written drafts with constructive, granular feedback.",
        vocab: ["remarkable empathy", "reframing abstract ideas", "relatable analogies", "devotes extra time", "granular feedback"],
        tip: "Use the term 'granular feedback' for detailed mentorship."
      },
      {
        id: "tc_q5",
        q: "How has your favourite teacher helped you?",
        model: "Above all, he instilled in me an enduring intellectual confidence and a passion for articulate expression. Before attending his classes, public speaking terrified me, but his steady encouragement taught me to structure arguments logically and defend my perspectives with conviction.",
        vocab: ["instilled in me", "enduring intellectual confidence", "articulate expression", "structure arguments logically", "defend perspectives with conviction"],
        tip: "Connect their help to a transformative, long-lasting personal shift."
      }
    ]
  },
  {
    id: "social-media",
    category: "Social media",
    badge: "May - December 2026",
    badgeType: "forecast",
    icon: "Share2",
    description: "Official Cambridge forecast topic evaluating digital screen time, algorithmic curation, and modern online behaviors.",
    questions: [
      {
        id: "sm_q1",
        q: "Do you think you spend too much time on social media?",
        model: "To be completely candid, yes, far more than is psychologically healthy. It is alarmingly easy to succumb to mindless infinite scrolling on platforms like Instagram and YouTube Shorts, which silently eats away into hours that could be dedicated to reading or physical exercise.",
        vocab: ["to be completely candid", "succumb to mindless infinite scrolling", "alarmingly easy", "eats away into hours"],
        tip: "Acknowledge the pull of algorithmic 'mindless infinite scrolling'."
      },
      {
        id: "sm_q2",
        q: "What do people often do on social media?",
        model: "The spectrum of activity is vast. Many use it as a virtual conduit to stay abreast of friends' life milestones, while others curate aesthetic content for personal branding. Additionally, a massive demographic consumes algorithmic micro-entertainment, follows news feeds, or participates in niche interest forums.",
        vocab: ["spectrum of activity is vast", "virtual conduit", "stay abreast of milestones", "curate aesthetic content", "personal branding", "micro-entertainment"],
        tip: "Categorize user behaviors: social connection, personal branding, and algorithmic entertainment."
      }
    ]
  },
  {
    id: "being-bored",
    category: "Being bored",
    badge: "September 2026-April 2027",
    badgeType: "new",
    icon: "Clock",
    description: "Brand new real-exam forecast topic examining monotony, attention spans, generational boredom, and coping mechanisms.",
    questions: [
      {
        id: "bb_q1",
        q: "Do you ever (often) get bored?",
        model: "On rare occasions, yes, though seldom for prolonged periods. In our hyper-connected digital era, boredom is rapidly crowded out by portable devices. However, during tedious repetitive tasks like waiting in endless queues, feelings of listlessness can definitely creep in.",
        vocab: ["on rare occasions", "hyper-connected digital era", "crowded out by devices", "tedious repetitive tasks", "feelings of listlessness creep in"],
        tip: "Use 'feelings of listlessness creep in' instead of 'I feel bored'."
      },
      {
        id: "bb_q2",
        q: "When would you feel bored?",
        model: "I tend to feel most exasperated by boredom when trapped in protracted bureaucratic meetings where discussions endlessly circle the same unresolved talking points without yielding any actionable progress.",
        vocab: ["exasperated by boredom", "protracted bureaucratic meetings", "circle unresolved points", "actionable progress"],
        tip: "Point to passive, repetitive situations like lengthy bureaucratic meetings."
      },
      {
        id: "bb_q3",
        q: "Do you think school is boring?",
        model: "It fundamentally hinges on teaching methodology. When pedagogical delivery relies strictly on passive memorization and monotone lecturing, school can be excruciatingly dull. Conversely, when educators incorporate practical experiments, open debates, and collaborative problem-solving, learning becomes genuinely captivating.",
        vocab: ["fundamentally hinges on", "pedagogical delivery", "passive memorization", "excruciatingly dull", "genuinely captivating"],
        tip: "Contrast passive monotone lectures with interactive hands-on problem-solving."
      },
      {
        id: "bb_q4",
        q: "What things are boring to you?",
        model: "Monotonous administrative paperwork, unsolicited sales pitches, and predictable commercial movies with formulaic storylines. Any activity that requires zero cognitive stimulation or personal agency inevitably bores me to tears.",
        vocab: ["monotonous paperwork", "unsolicited sales pitches", "formulaic storylines", "cognitive stimulation", "personal agency", "bores me to tears"],
        tip: "Use the native idiom 'bores me to tears' with a philosophical wrap-up on cognitive stimulation."
      },
      {
        id: "bb_q5",
        q: "What do you do when you feel bored?",
        model: "Rather than reaching mindlessly for my smartphone, I attempt to reframe boredom constructively. I might pick up a challenging non-fiction book, listen to a cerebral science podcast, or simply go for a brisk walk to let my subconscious mind wander and generate fresh ideas.",
        vocab: ["reframe boredom constructively", "cerebral science podcast", "brisk walk", "subconscious mind wander"],
        tip: "Show proactive habits: reframing boredom constructively into creative mental wandering."
      },
      {
        id: "bb_q6",
        q: "Do you feel more bored than when you were young?",
        model: "Decidedly less, actually. As an adult, there is a perpetual influx of professional obligations and personal projects demanding my attention. In contrast, childhood summer afternoons often felt stretching and empty, back before we carried portable supercomputers in our pockets.",
        vocab: ["decidedly less", "perpetual influx of obligations", "demanding my attention", "childhood afternoons felt stretching and empty", "portable supercomputers in our pockets"],
        tip: "Contrast the endless open hours of childhood with the constant cognitive load of modern adulthood."
      }
    ]
  },
  {
    id: "names",
    category: "Names",
    badge: "September 2026-April 2027",
    badgeType: "new",
    icon: "User",
    description: "Brand new real-exam forecast topic on mnemonic memory, social recall, and psychological reactions to forgotten names.",
    questions: [
      {
        id: "nm_q1",
        q: "Is it difficult for you to remember people's names?",
        model: "It can be somewhat challenging upon an initial introduction, especially in bustling social gatherings where multiple people are introduced in rapid succession. While I possess a keen visual memory for facial features, verbal nomenclature occasionally slips my mind unless I consciously reinforce it.",
        vocab: ["somewhat challenging", "rapid succession", "keen visual memory", "verbal nomenclature", "consciously reinforce"],
        tip: "Contrast strong facial recognition with difficulty recalling verbal names."
      },
      {
        id: "nm_q2",
        q: "How do you remember people's names?",
        model: "I rely on a few deliberate mnemonic techniques. Right after an introduction, I repeat the individual's name aloud during the greeting and mentally associate it with a distinctive physical feature or a known acquaintance who shares the identical name.",
        vocab: ["mnemonic techniques", "deliberate repetition", "mentally associate with", "distinctive feature"],
        tip: "Describe a concrete cognitive strategy like repetition and mental association."
      },
      {
        id: "nm_q3",
        q: "How do you feel when people can't remember your name?",
        model: "I harbor no ill will whatsoever. In our frantic, information-saturated lives, cognitive overload is virtually universal. If someone momentarily blanks on my name, I simply offer a friendly prompt with zero awkwardness.",
        vocab: ["harbor no ill will", "information-saturated lives", "cognitive overload", "momentarily blanks on my name", "friendly prompt"],
        tip: "Express emotional maturity using 'harbor no ill will' and 'cognitive overload'."
      },
      {
        id: "nm_q4",
        q: "Do you often forget people's names?",
        model: "Not with regular acquaintances, but with casual contacts or peripheral professional associates, it does happen from time to time. If months have elapsed since our last interaction, the memory trace naturally fades.",
        vocab: ["regular acquaintances", "peripheral professional associates", "from time to time", "elapsed since", "memory trace naturally fades"],
        tip: "Distinguish between close circles and peripheral professional acquaintances."
      }
    ]
  },
  {
    id: "politeness",
    category: "Politeness",
    badge: "September 2026-April 2027",
    badgeType: "new",
    icon: "HeartHandshake",
    description: "Brand new real-exam forecast topic on social etiquette, moral mentorship, and cultural shifts in courtesy.",
    questions: [
      {
        id: "pl_q1",
        q: "Who taught you to be polite?",
        model: "First and foremost, my parents and grandparents played an indispensable role. From an early age, they emphasized the bedrock importance of basic courtesies, respectful address toward elders, and active listening before expressing one's own viewpoints.",
        vocab: ["first and foremost", "indispensable role", "bedrock importance", "basic courtesies", "respectful address"],
        tip: "Cite parental mentorship and outline specific behavioral principles instilled in you."
      },
      {
        id: "pl_q2",
        q: "How do people in your country show politeness?",
        model: "Courtesy in my culture is deeply woven into linguistic honorifics and non-verbal gestures. For instance, people consistently yield seats on public transport, employ respectful titles when addressing seniors, and express heartfelt gratitude with subtle nods and hospitable smiles.",
        vocab: ["deeply woven into", "linguistic honorifics", "non-verbal gestures", "yield seats", "heartfelt gratitude"],
        tip: "Give concrete cultural examples like linguistic honorifics and yielding seats."
      },
      {
        id: "pl_q3",
        q: "What rules of politeness have changed in your country since 10 or 20 years ago?",
        model: "The most noticeable shift lies in digital etiquette and informal communication. Two decades ago, formal honorifics were strictly mandated across all workplaces. Nowadays, social interactions are considerably more egalitarian and relaxed, though new digital courtesies—such as not checking smartphones mid-conversation—have emerged.",
        vocab: ["noticeable shift", "digital etiquette", "strictly mandated", "considerably more egalitarian", "digital courtesies"],
        tip: "Contrast past rigid hierarchies with modern egalitarian and digital etiquette."
      }
    ]
  },
  {
    id: "recycling-and-rubbish",
    category: "Recycling and rubbish",
    badge: "September 2026-April 2027",
    badgeType: "new",
    icon: "Recycle",
    description: "Brand new real-exam forecast topic evaluating waste segregation, civic cleanliness, and changing environmental paradigms.",
    questions: [
      {
        id: "rr_q1",
        q: "Can you name products or materials that are commonly recycled?",
        model: "Certainly. Cardboard packaging, aluminum beverage cans, glass bottles, and specific rigid polymers like PET plastic are the most ubiquitous recyclables processed by municipal waste facilities.",
        vocab: ["certainly", "aluminum beverage cans", "rigid polymers", "ubiquitous recyclables", "municipal waste facilities"],
        tip: "Name specific industrial materials like 'rigid polymers' and 'aluminum cans'."
      },
      {
        id: "rr_q2",
        q: "Do you always try to recycle things like paper and plastic?",
        model: "I make a conscientious effort to do so. In my household, we maintain segregated sorting bins for biodegradable refuse, recyclable paper, and clean plastics. Rinsing and sorting them has become an automatic, second-nature habit.",
        vocab: ["conscientious effort", "segregated sorting bins", "biodegradable refuse", "second-nature habit"],
        tip: "Use the collocation 'conscientious effort' and mention segregated waste bins."
      },
      {
        id: "rr_q3",
        q: "How do you feel when you see rubbish in the streets?",
        model: "It is thoroughly disheartening and frankly irritating. Irresponsible littering not only degrades the aesthetic appeal of a neighborhood, but it also reflects a disappointing disregard for public hygiene and shared communal spaces.",
        vocab: ["thoroughly disheartening", "frankly irritating", "irresponsible littering", "degrades aesthetic appeal", "shared communal spaces"],
        tip: "Express strong civic sentiment: 'degrades the aesthetic appeal' and 'disregard for hygiene'."
      },
      {
        id: "rr_q4",
        q: "Why have people's attitudes towards recycling changed over the last several years?",
        model: "Primarily due to heightened ecological awareness and tangible climate volatility. Widespread documentary coverage of microplastics and municipal educational campaigns have transformed recycling from a niche fringe hobby into a mainstream civic responsibility.",
        vocab: ["heightened ecological awareness", "tangible climate volatility", "microplastics", "fringe hobby", "mainstream civic responsibility"],
        tip: "Mention media coverage, climate volatility, and the shift to mainstream civic responsibility."
      },
      {
        id: "rr_q5",
        q: "Do you think recycling is important?",
        model: "Undoubtedly. With natural reserves rapidly depleting and landfills reaching maximum capacity, recycling is vital for conserving raw materials, curbing greenhouse emissions, and shifting our society toward a circular economy.",
        vocab: ["undoubtedly", "rapidly depleting", "landfills reaching capacity", "curbing greenhouse emissions", "circular economy"],
        tip: "Employ high-level sustainability vocabulary like 'circular economy' and 'curbing emissions'."
      }
    ]
  },
  {
    id: "shoes",
    category: "Shoes",
    badge: "September 2026-April 2027",
    badgeType: "new",
    icon: "Footprints",
    description: "Brand new real-exam forecast topic exploring footwear consumerism, ergonomic comfort versus aesthetics, and fashion habits.",
    questions: [
      {
        id: "sh_q1",
        q: "How often do you buy shoes?",
        model: "I would say roughly two or three times a year, purely on a need-to-replace basis. I firmly subscribe to purchasing high-quality, durable footwear that lasts several seasons rather than cycling through disposable fast-fashion pairs.",
        vocab: ["need-to-replace basis", "firmly subscribe to", "durable footwear", "cycling through disposable pairs"],
        tip: "State your purchasing frequency and articulate a deliberate philosophy: quality over quantity."
      },
      {
        id: "sh_q2",
        q: "How much money do you usually spend on shoes?",
        model: "Generally between seventy to one hundred and twenty dollars per pair. Since shoes directly impact spinal posture and foot ergonomics, I view spending a reasonable sum on supportive arch cushioning as a worthwhile investment in physical well-being.",
        vocab: ["spinal posture", "foot ergonomics", "supportive arch cushioning", "worthwhile investment", "physical well-being"],
        tip: "Frame price as an ergonomic investment in physical posture and health."
      },
      {
        id: "sh_q3",
        q: "Have you ever bought shoes online?",
        model: "Yes, quite frequently, although sizing discrepancies can be a gamble. Provided the digital retailer offers an uncomplicated, hassle-free return policy, ordering online saves immense time compared to browsing crowded retail malls.",
        vocab: ["sizing discrepancies", "can be a gamble", "digital retailer", "hassle-free return policy"],
        tip: "Weigh convenience against the practical risk of sizing discrepancies."
      },
      {
        id: "sh_q4",
        q: "Do you like to wear shoes that are comfortable or good-looking?",
        model: "For me, ergonomic comfort decisively trumps pure aesthetics. While I naturally appreciate stylish footwear, enduring blistering heels or cramped toes for the sake of visual glamour is an absurd trade-off in everyday life.",
        vocab: ["decisively trumps", "pure aesthetics", "blistering heels", "cramped toes", "absurd trade-off"],
        tip: "Use the idiom 'decisively trumps' and describe physical sensations like blistering or arch support."
      },
      {
        id: "sh_q5",
        q: "Do people like to wear shoes that are comfortable or good-looking?",
        model: "It largely depends on age demographics and social context. Younger fashion-conscious individuals frequently prioritize trendy aesthetics on social evenings, whereas professionals working long shifts and older adults almost exclusively prioritize orthotic comfort.",
        vocab: ["age demographics", "fashion-conscious individuals", "trendy aesthetics", "working long shifts", "orthotic comfort"],
        tip: "Segment your answer across demographics: fashion youth vs working adults."
      },
      {
        id: "sh_q6",
        q: "What is your favourite type of shoes?",
        model: "Hands down, minimalist athletic running sneakers. They provide responsive cushioning, breathable mesh fabric, and seamless versatility, making them equally suited for power walking, workouts, or casual social outings.",
        vocab: ["hands down", "minimalist athletic sneakers", "responsive cushioning", "breathable mesh", "seamless versatility"],
        tip: "Describe specific physical features: responsive cushioning, breathable fabric, versatility."
      },
      {
        id: "sh_q7",
        q: "Why do some people have too many shoes?",
        model: "Partly due to consumerist trend cycles and targeted influencer marketing, but also because footwear is seen as a potent medium of self-expression. For sneaker enthusiasts, accumulating limited-edition models functions as an enjoyable collector's hobby.",
        vocab: ["consumerist trend cycles", "influencer marketing", "potent medium of self-expression", "sneaker enthusiasts", "limited-edition models"],
        tip: "Explain both consumer psychology (marketing) and hobbyist passion (sneakerhead culture)."
      }
    ]
  },
  {
    id: "computers-and-tablets",
    category: "Computers and tablets",
    badge: "September 2026-April 2027",
    badgeType: "new",
    icon: "Laptop",
    description: "Brand new real-exam forecast topic reviewing digital literacy, hardware evolution, learning milestones, and screen usage.",
    questions: [
      {
        id: "ct_q1",
        q: "Is it difficult for you to use a computer?",
        model: "Not in the slightest. Having grown up during the advent of modern operating systems, navigating interfaces, executing software, and troubleshooting minor technical bugs feels virtually intuitive to me.",
        vocab: ["not in the slightest", "advent of modern operating systems", "navigating interfaces", "troubleshooting bugs", "virtually intuitive"],
        tip: "Say 'Not in the slightest' and 'virtually intuitive' to show native fluency."
      },
      {
        id: "ct_q2",
        q: "Who taught you how to use a computer?",
        model: "It was a joint combination. I initially acquired fundamental keyboard and mouse basics in elementary school computer lab sessions, but my older sibling subsequently taught me shortcuts, software installation, and web navigation at home.",
        vocab: ["joint combination", "elementary school lab", "subsequently taught me", "keyboard shortcuts"],
        tip: "Mention both formal school training and informal home exploration."
      },
      {
        id: "ct_q3",
        q: "When was the first time you used a computer?",
        model: "If my memory serves me well, I was around seven or eight years old. We had a bulky desktop machine with a CRT monitor in the family den, and I used it primarily to play simple educational puzzle games and paint digital sketches.",
        vocab: ["if memory serves me well", "bulky desktop machine", "CRT monitor", "educational puzzle games"],
        tip: "Paint a nostalgic picture: bulky monitors, family den, childhood educational games."
      },
      {
        id: "ct_q4",
        q: "How often do you use a computer?",
        model: "On an everyday basis, without fail. Between professional software development, drafting correspondence, conducting academic research, and personal entertainment, a computer is an indispensable centerpiece of my daily workflow.",
        vocab: ["without fail", "drafting correspondence", "academic research", "indispensable centerpiece", "daily workflow"],
        tip: "Use 'indispensable centerpiece of my daily workflow'."
      },
      {
        id: "ct_q5",
        q: "What do you usually use your computer for?",
        model: "My usage spans multiple domains: primarily productivity tasks like coding and data analysis during working hours, followed by stream-watching documentaries, graphic editing, and catching up on current affairs during leisure time.",
        vocab: ["spans multiple domains", "productivity tasks", "leisure time", "catching up on current affairs"],
        tip: "Divide usage into professional productivity and personal leisure."
      },
      {
        id: "ct_q6",
        q: "What kinds of computers are popular in your country?",
        model: "Ultra-portable laptops and high-performance tablets dominate the market for students and professionals on the move, while high-spec custom desktop rigs remain immensely popular among software developers, engineers, and gaming enthusiasts.",
        vocab: ["ultra-portable laptops", "dominate the market", "on the move", "high-spec custom rigs", "gaming enthusiasts"],
        tip: "Contrast lightweight portables for commuting with high-spec desktop rigs for gamers."
      }
    ]
  },
  {
    id: "collecting-things",
    category: "Collecting things",
    badge: "September 2026-April 2027",
    badgeType: "new",
    icon: "Layers",
    description: "Brand new real-exam forecast topic assessing collecting psychology, national collectible traditions, and cognitive benefits.",
    questions: [
      {
        id: "cl_q1",
        q: "Do you collect things?",
        model: "I do, in a modest way. Whenever I visit a novel city or historical landmark, I collect vintage illustrated postcards and commemorative fridge magnets. They serve as tactile memory anchors of my travels without cluttering living space.",
        vocab: ["in a modest way", "novel city", "vintage illustrated postcards", "tactile memory anchors", "without cluttering living space"],
        tip: "Mention small sentimental items and call them 'tactile memory anchors'."
      },
      {
        id: "cl_q2",
        q: "What items are considered collectibles in your country?",
        model: "The range spans traditional items like commemorative coins, antique banknotes, and philatelic stamps to contemporary collectibles such as designer art toys, vintage vinyl records, and limited-edition sneakers.",
        vocab: ["range spans traditional items", "commemorative coins", "philatelic stamps", "designer art toys", "vintage vinyl records"],
        tip: "Use accurate terminology: philatelic stamps, numismatic coins, vinyl records."
      },
      {
        id: "cl_q3",
        q: "Is collecting a popular pastime in your country?",
        model: "It is reasonably prevalent, especially among two distinct segments: older generations preserving antique artifacts and youth cultures who form passionate online trading communities around pop-culture memorabilia.",
        vocab: ["reasonably prevalent", "two distinct segments", "preserving antique artifacts", "passionate trading communities", "pop-culture memorabilia"],
        tip: "Categorize the trend between antique purists and youth pop-culture collectors."
      },
      {
        id: "cl_q4",
        q: "Do a lot of people in your country collect things?",
        model: "A sizable portion of the population engages in some form of collecting, even casually. Whether it is gardening enthusiasts amassing rare succulent varieties or book lovers curating personal home libraries, the collecting impulse is widespread.",
        vocab: ["sizable portion", "collecting impulse is widespread", "amassing rare succulent varieties", "curating personal libraries"],
        tip: "Expand beyond stamps to collecting plants, books, or art."
      },
      {
        id: "cl_q5",
        q: "Why do people like collecting?",
        model: "At its core, collecting fulfills a psychological desire for order, curation, and the thrill of the hunt. Finding a rare missing piece activates a deep sense of accomplishment and establishes a tangible connection to personal nostalgia.",
        vocab: ["at its core", "psychological desire for order", "thrill of the hunt", "sense of accomplishment", "personal nostalgia"],
        tip: "Use evocative psychological concepts: 'the thrill of the hunt' and 'curation'."
      },
      {
        id: "cl_q6",
        q: "What are the benefits of collecting?",
        model: "It cultivates patience, meticulous research skills, and attention to detail. Furthermore, it often integrates collectors into vibrant social communities with shared passions, mitigating social isolation.",
        vocab: ["cultivates patience", "meticulous research skills", "attention to detail", "vibrant social communities", "mitigating social isolation"],
        tip: "List both cognitive benefits (research, patience) and social benefits (community bonding)."
      }
    ]
  },
  {
    id: "travelling",
    category: "Travelling",
    badge: "September 2026-April 2027",
    badgeType: "new",
    icon: "Plane",
    description: "Brand new real-exam forecast topic examining travel wanderlust, long-distance journeys, flight preferences, and future itineraries.",
    questions: [
      {
        id: "tr_q1",
        q: "Do you like travelling?",
        model: "Immensely. I consider travel an unparalleled vehicle for personal growth. Immersing oneself in unfamiliar cultures, hearing foreign tongues, and sampling authentic local cuisines shatters narrow preconceptions and broadens one's global worldview.",
        vocab: ["immensely", "unparalleled vehicle for growth", "unfamiliar cultures", "shatters narrow preconceptions", "broadens global worldview"],
        tip: "Frame travel philosophically: 'shatters narrow preconceptions'."
      },
      {
        id: "tr_q2",
        q: "Do you like travelling long distances?",
        model: "I do, provided the transit is comfortable. While transcontinental flights and grueling time-zone shifts can be physically taxing, the exhilarating reward of stepping out into a completely contrasting hemisphere makes the long voyage worth every hour.",
        vocab: ["provided transit is comfortable", "transcontinental flights", "physically taxing", "exhilarating reward", "contrasting hemisphere"],
        tip: "Balance the physical fatigue of transit with the emotional thrill of arrival."
      },
      {
        id: "tr_q3",
        q: "Would you like to travel long distances more often in the future?",
        model: "Without a shadow of a doubt. Once professional commitments permit extended sabbaticals, I would love to embark on cross-continental overland train expeditions across Central Asia and the Scandinavian fjords.",
        vocab: ["without a shadow of a doubt", "extended sabbaticals", "overland train expeditions", "Scandinavian fjords"],
        tip: "Mention specific aspirational itineraries like Scandinavian fjords or overland rail trips."
      },
      {
        id: "tr_q4",
        q: "Do you often travel by plane?",
        model: "A few times a year, typically for interstate family reunions or distant holiday vacations. While air travel is remarkably swift and efficient, I try to balance aviation with high-speed rail whenever practical to minimize my carbon footprint.",
        vocab: ["interstate family reunions", "remarkably swift and efficient", "balance aviation with rail", "minimize carbon footprint"],
        tip: "Include a thoughtful environmental consideration about balancing air travel with rail."
      }
    ]
  },
  {
    id: "street-markets",
    category: "Street markets",
    badge: "September 2026-April 2027",
    badgeType: "new",
    icon: "ShoppingBag",
    description: "Brand new real-exam forecast topic investigating open-air bazaars, haggling culture, street markets vs supermarkets, and sensory consumerism.",
    questions: [
      {
        id: "smk_q1",
        q: "What do street markets sell?",
        model: "Street markets typically exhibit an eclectic assortment of goods: farm-fresh organic produce, street food delicacies, handcrafted souvenirs, vintage garments, and inexpensive household kitchenware.",
        vocab: ["eclectic assortment of goods", "farm-fresh organic produce", "street food delicacies", "handcrafted souvenirs", "vintage garments"],
        tip: "Use the sophisticated phrase 'eclectic assortment of goods'."
      },
      {
        id: "smk_q2",
        q: "What do people usually buy at street markets?",
        model: "Shoppers predominantly seek seasonal fruits and vegetables harvested that morning, traditional street snacks cooked right before their eyes, and distinctive artisanal crafts that cannot be found in sterile commercial chain stores.",
        vocab: ["predominantly seek", "seasonal produce", "cooked before their eyes", "distinctive artisanal crafts", "sterile commercial chain stores"],
        tip: "Contrast fresh street specialties against sterile supermarket chains."
      },
      {
        id: "smk_q3",
        q: "Are there many street markets in your country?",
        model: "Abundant, yes. Almost every suburban neighborhood and township hosts weekly open-air bazaars or weekend farmers' markets, which serve as bustling social anchors for the local community.",
        vocab: ["abundant, yes", "weekly open-air bazaars", "farmers' markets", "bustling social anchors"],
        tip: "Describe street markets as 'bustling social anchors for the community'."
      },
      {
        id: "smk_q4",
        q: "What is the difference between street markets and supermarkets?",
        model: "The distinction lies in sensory atmosphere and human connection. Supermarkets are climate-controlled, standardized, and transactional. In contrast, street markets are vibrant sensory spectacles filled with shouting vendors, aroma of spices, and opportunities for spontaneous bargaining.",
        vocab: ["sensory atmosphere", "standardized and transactional", "vibrant sensory spectacles", "shouting vendors", "spontaneous bargaining"],
        tip: "Contrast transactional supermarkets with the sensory spectacle and bargaining of markets."
      },
      {
        id: "smk_q5",
        q: "Do you prefer shopping in a shopping mall or at a street market?",
        model: "It depends entirely on the purpose. For branded electronics, clothing, and air-conditioned convenience, I head to shopping malls. However, for weekend exploration, authenticity, and vibrant street eats, street markets are unbeatable.",
        vocab: ["depends entirely on the purpose", "air-conditioned convenience", "weekend exploration", "vibrant street eats", "unbeatable"],
        tip: "Show nuance: functional retail (malls) vs experiential authentic culture (markets)."
      },
      {
        id: "smk_q6",
        q: "Do many people go to street markets in your country?",
        model: "Enormously so. Street markets draw diverse crowds—from elderly residents buying affordable groceries at dawn to young foodies and tourists exploring twilight night markets on weekends.",
        vocab: ["enormously so", "draw diverse crowds", "elderly residents", "young foodies", "twilight night markets"],
        tip: "Portray the diverse demographic cross-section: morning elders vs weekend twilight youth."
      },
      {
        id: "smk_q7",
        q: "Do you like going to street markets?",
        model: "I genuinely cherish the experience. The lively hubbub, the sizzle of food stalls, and the warm banter with charismatic local stallholders makes walking through a street market deeply engaging and restorative.",
        vocab: ["genuinely cherish", "lively hubbub", "sizzle of food stalls", "warm banter", "charismatic stallholders"],
        tip: "Use sensory auditory descriptions: 'the lively hubbub' and 'warm banter'."
      }
    ]
  },
  {
    id: "dreams-and-ambitions",
    category: "Dreams and ambitions",
    badge: "May - December 2026",
    badgeType: "forecast",
    icon: "Sparkles",
    description: "Official Cambridge forecast topic evaluating career aspirations, childhood fantasies, persistence, and internal drive.",
    questions: [
      {
        id: "da_q1",
        q: "What is your dream job?",
        model: "My ultimate aspiration would be leading an innovative educational technology initiative that democratizes high-tier academic resources for underprivileged students globally. Combining tech scalability with profound societal impact represents the zenith of professional fulfillment for me.",
        vocab: ["ultimate aspiration", "innovative initiative", "democratizes resources", "zenith of fulfillment", "societal impact"],
        tip: "Frame your dream job around both technological competence and meaningful social impact."
      },
      {
        id: "da_q2",
        q: "What was your dream when you were a child?",
        model: "When I was in primary school, I was thoroughly captivated by the cosmos and harbored romantic ambitions of becoming an astrophysicist or astronaut. Gazing at the constellations through a telescope fueled endless boyhood fantasies of interstellar exploration.",
        vocab: ["thoroughly captivated by", "harbored romantic ambitions", "cosmos", "boyhood fantasies", "interstellar exploration"],
        tip: "Use vivid nostalgic words: 'harbored romantic ambitions' and 'captivated by the cosmos'."
      },
      {
        id: "da_q3",
        q: "Are you the kind of person who sticks to dreams?",
        model: "I would certainly consider myself tenacious, though I balance persistence with pragmatic adaptability. When pursuing a core objective, I relentlessly push through setbacks; however, I am not so dogmatic that I refuse to recalibrate when circumstances dictate.",
        vocab: ["tenacious", "pragmatic adaptability", "relentlessly push through", "dogmatic", "recalibrate"],
        tip: "Show emotional intelligence: tenacity balanced with pragmatic adaptability."
      },
      {
        id: "da_q4",
        q: "Do you think you are an ambitious person?",
        model: "Yes, I possess a strong intrinsic drive to continually elevate my capabilities. I set demanding milestones for my professional and intellectual growth because complacency feels stifling. To me, healthy ambition is about continual self-mastery rather than simply outperforming peers.",
        vocab: ["intrinsic drive", "elevate capabilities", "demanding milestones", "complacency feels stifling", "continual self-mastery"],
        tip: "Define ambition positively as 'continual self-mastery' rather than aggressive competition."
      },
      {
        id: "da_q5",
        q: "Are you an ambitious person?",
        model: "Unquestionably, yes. I have an internal restlessness that propels me to seek out complex challenges and step outside comfortable routines. I firmly believe that without high aspirations, one's latent potential remains largely untapped.",
        vocab: ["unquestionably", "internal restlessness", "propels me to", "comfortable routines", "latent potential"],
        tip: "Use powerful verbs and imagery: 'internal restlessness propels me'."
      }
    ]
  },
  {
    id: "mirrors",
    category: "Mirrors",
    badge: "May - December 2026",
    badgeType: "forecast",
    icon: "Sparkles",
    description: "Official Cambridge forecast topic exploring interior aesthetics, grooming psychology, consumer habits, and decorative spatial tricks.",
    questions: [
      {
        id: "mr_q1",
        q: "Would you use mirrors to decorate your room?",
        model: "Most definitely. From an interior design standpoint, strategically positioned mirrors work wonders in reflecting ambient daylight and creating an optical illusion of expansive depth, which makes compact spaces feel substantially airier.",
        vocab: ["interior design standpoint", "strategically positioned", "ambient daylight", "optical illusion of depth", "substantially airier"],
        tip: "Explain the visual mechanics: 'reflecting ambient daylight' and 'optical illusion of depth'."
      },
      {
        id: "mr_q2",
        q: "Do you usually take a mirror with you?",
        model: "Hardly ever. In this digital era, having a portable compact mirror is somewhat redundant because the front-facing camera on a smartphone serves the exact same diagnostic purpose for quick grooming checks.",
        vocab: ["hardly ever", "digital era", "somewhat redundant", "front-facing camera", "grooming checks"],
        tip: "Give a practical modern reason: smartphones have rendered compact pocket mirrors redundant."
      },
      {
        id: "mr_q3",
        q: "How often do you use a mirror?",
        model: "Typically two or three times a day—principally during my morning hygiene routine to shave and style my hair, and perhaps a quick glance before heading out the door for professional engagements to ensure my attire is presentable.",
        vocab: ["principally during", "morning hygiene routine", "professional engagements", "attire is presentable"],
        tip: "Detail morning grooming routines and pre-departure appearance checks."
      },
      {
        id: "mr_q4",
        q: "Do you like looking at yourself in a mirror?",
        model: "I wouldn't say I revel in it; my relationship with mirrors is strictly utilitarian rather than vain. I check my reflection solely to confirm neatness and grooming before social interactions, rather than lingering out of self-admiration.",
        vocab: ["revel in it", "strictly utilitarian", "solely to confirm neatness", "lingering out of self-admiration"],
        tip: "Use the advanced contrast 'strictly utilitarian rather than vain'."
      },
      {
        id: "mr_q5",
        q: "Have you ever bought a mirror?",
        model: "Yes, just last winter when redecorating my hallway. I purchased a full-length minimalist mirror enclosed in a brushed brass metallic frame, which serves both a functional grooming role and adds an elegant aesthetic accent.",
        vocab: ["minimalist full-length mirror", "brushed brass frame", "functional grooming role", "aesthetic accent"],
        tip: "Specify material and placement: 'brushed brass frame' in the 'hallway'."
      },
      {
        id: "mr_q6",
        q: "Do you use a mirror before buying clothing?",
        model: "Invariably, yes. While clothes may look impeccable on a retail mannequin or hanger, assessing how the fabric drapes across one's specific posture and silhouette in a dressing room mirror is indispensable before making a purchase.",
        vocab: ["invariably, yes", "impeccable", "retail mannequin", "fabric drapes across", "silhouette", "indispensable"],
        tip: "Use fashion and tailoring terms: 'silhouette', 'fabric drapes', and 'dressing room mirror'."
      },
      {
        id: "mr_q7",
        q: "What functions does a mirror have?",
        model: "Beyond fundamental personal grooming and aesthetic reflection, mirrors fulfill vital technical roles—such as rear-view navigation in automotive vehicles, optical magnification in scientific telescopes and microscopes, and ambient light distribution in architectural design.",
        vocab: ["fundamental grooming", "rear-view navigation", "optical magnification", "scientific telescopes", "ambient light distribution"],
        tip: "Broaden the answer beyond vanity: automotive safety, optics, and architectural lighting."
      },
      {
        id: "mr_q8",
        q: "Do you think a mirror is a good decoration?",
        model: "Unquestionably. A statement mirror with an ornate or contemporary geometric frame functions as captivating wall art, simultaneously elevating room elegance while brightening otherwise dim corridors.",
        vocab: ["statement mirror", "ornate or contemporary frame", "captivating wall art", "elevating elegance", "dim corridors"],
        tip: "Use interior design terminology like 'statement mirror' and 'focal point'."
      }
    ]
  },
  {
    id: "music",
    category: "Music",
    badge: "May - December 2026",
    badgeType: "forecast",
    icon: "Music",
    description: "Official Cambridge forecast topic exploring emotional resonance, mood regulation, melancholy versus euphoria in melody.",
    questions: [
      {
        id: "mu_q1",
        q: "Do you prefer sad or happy music?",
        model: "It fundamentally corresponds to my emotional headspace at the moment. When I need contemplative solitude or creative focus, melancholic acoustic ballads offer profound emotional resonance and catharsis. Conversely, upbeat energetic tracks are unbeatable for morning workouts or social gatherings.",
        vocab: ["emotional headspace", "contemplative solitude", "melancholic acoustic ballads", "emotional resonance", "catharsis"],
        tip: "Use psychological vocabulary like 'contemplative solitude' and 'catharsis'."
      },
      {
        id: "mu_q2",
        q: "Does happy music make you feel more excited?",
        model: "Without a doubt. Uplifting chord progressions and brisk tempos stimulate an immediate physiological response—quickening heart rate and releasing dopamine, which effortlessly dispels fatigue and injects vibrant vitality into whatever I am doing.",
        vocab: ["uplifting chord progressions", "brisk tempos", "physiological response", "releasing dopamine", "vibrant vitality"],
        tip: "Mention the physiological reaction: dopamine release and elevated heart rate."
      },
      {
        id: "mu_q3",
        q: "Do you prefer sad or happy music?",
        model: "If compelled to pick one, I lean toward introspective, somber melodies. Melancholic compositions often showcase far richer harmonic complexity and poetic lyrical depth, providing a comforting, therapeutic balm that transient pop anthems rarely match.",
        vocab: ["if compelled to pick", "introspective, somber melodies", "harmonic complexity", "poetic lyrical depth", "therapeutic balm"],
        tip: "Say 'therapeutic balm' and praise 'harmonic complexity'."
      },
      {
        id: "mu_q4",
        q: "Does happy music make you feel more excited?",
        model: "Enormously so. Vibrant rhythms act like an auditory caffeine boost; whenever I hit an afternoon slump or need motivation to power through domestic chores, putting on infectious upbeat tunes instantly alters my mental state and bolsters my enthusiasm.",
        vocab: ["auditory caffeine boost", "afternoon slump", "infectious upbeat tunes", "alters my mental state", "bolsters enthusiasm"],
        tip: "Use the creative metaphor 'auditory caffeine boost'."
      }
    ]
  },
  {
    id: "tidiness",
    category: "Tidiness",
    badge: "May - December 2026",
    badgeType: "forecast",
    icon: "CheckSquare",
    description: "Official Cambridge forecast topic exploring domestic organization, decluttering habits, childhood discipline, and psychological order.",
    questions: [
      {
        id: "td_q1",
        q: "Would you say you are a tidy person?",
        model: "By and large, yes. I have an inherent aversion to clutter because physical disorder invariably induces cognitive friction for me. Maintaining an orderly workspace and an uncluttered living environment keeps my mind calm, centered, and productive.",
        vocab: ["by and large", "inherent aversion to clutter", "cognitive friction", "uncluttered living environment", "calm and centered"],
        tip: "Link external cleanliness directly with internal mental clarity: 'cognitive friction'."
      },
      {
        id: "td_q2",
        q: "Do you like to keep things tidy?",
        model: "I genuinely take satisfaction in it. The ritual of organizing shelves, wiping down counters, and returning belongings to their designated places feels surprisingly meditative, and the resultant tidy space brings immense peace of mind.",
        vocab: ["take satisfaction in", "designated places", "surprisingly meditative", "resultant tidy space", "peace of mind"],
        tip: "Describe cleaning as 'surprisingly meditative' rather than a dull chore."
      },
      {
        id: "td_q3",
        q: "Did you use to keep your room tidy as a child?",
        model: "Admittedly, not in the slightest. Back then, my bedroom was an unmitigated disaster zone strewn with action figures, comic books, and scattered stationery. It required persistent nagging from my parents before I would reluctantly tidy up.",
        vocab: ["admittedly", "unmitigated disaster zone", "strewn with", "scattered stationery", "persistent nagging"],
        tip: "Be humorously honest using idioms like 'unmitigated disaster zone'."
      },
      {
        id: "td_q4",
        q: "How do you keep things tidy?",
        model: "I abide by the 'one-touch rule' and nightly reset sessions. Instead of putting items down haphazardly, I immediately restore them to their allocated storage spots, and I dedicate ten minutes before bedtime to tidying flat surfaces so I wake up to an immaculate room.",
        vocab: ["one-touch rule", "nightly reset sessions", "haphazardly", "allocated storage spots", "immaculate room"],
        tip: "Mention actionable organizing systems: the 'one-touch rule' and 'nightly reset sessions'."
      },
      {
        id: "td_q5",
        q: "Do you think it is possible for people to be tidy all the time?",
        model: "Practically speaking, no. Life is inherently dynamic and chaotic; during stressful exam periods or grueling work deadlines, energy is scarce, and domestic order inevitably takes a back seat. Demanding permanent perfection is unrealistic and counterproductive.",
        vocab: ["practically speaking", "inherently dynamic", "grueling deadlines", "takes a back seat", "counterproductive"],
        tip: "Demonstrate realistic balance: during intense deadlines, tidiness takes a back seat."
      }
    ]
  },
  {
    id: "websites",
    category: "Websites",
    badge: "May - December 2026",
    badgeType: "forecast",
    icon: "Globe",
    description: "Official Cambridge forecast topic evaluating digital navigation, online information consumption, favorite platforms, and algorithmic changes.",
    questions: [
      {
        id: "wb_q1",
        q: "What kinds of websites do you often visit?",
        model: "My digital browsing generally falls into two distinct categories: information-rich platforms like Wikipedia, GitHub, and Substack newsletters for research and technical learning, alongside digital news outlets and video-streaming platforms for leisure.",
        vocab: ["digital browsing", "information-rich platforms", "technical learning", "digital news outlets", "for leisure"],
        tip: "Categorize your web browsing into informative/academic vs recreational."
      },
      {
        id: "wb_q2",
        q: "What kinds of websites are popular in your country?",
        model: "E-commerce marketplaces and short-form media platforms reign supreme, with shopping portals like Amazon and localized service portals seeing colossal daily traffic alongside social networking platforms and mobile banking gateways.",
        vocab: ["reign supreme", "e-commerce marketplaces", "colossal daily traffic", "mobile banking gateways"],
        tip: "Cite e-commerce, banking portals, and social entertainment hubs."
      },
      {
        id: "wb_q3",
        q: "What is your favourite website?",
        model: "My personal favorite is YouTube. Beyond superficial entertainment, it functions as an extraordinary decentralized university where one can acquire virtually any skill—from mastering foreign language cadence to learning advanced programming paradigms—free of charge.",
        vocab: ["decentralized university", "superficial entertainment", "acquire virtually any skill", "advanced programming paradigms"],
        tip: "Praise its educational versatility: a 'decentralized university'."
      },
      {
        id: "wb_q4",
        q: "Are there any changes to the websites you often visit?",
        model: "Noticeably, yes. Almost every prominent site has integrated generative AI assistants into their search interfaces, alongside more aggressive paywalls and algorithmic recommendation feeds designed to maximize user retention and dwell time.",
        vocab: ["noticeably, yes", "generative AI assistants", "aggressive paywalls", "algorithmic recommendation feeds", "dwell time"],
        tip: "Use contemporary tech terminology: 'generative AI assistants', 'paywalls', and 'dwell time'."
      }
    ]
  },
  {
    id: "watches",
    category: "Watches",
    badge: "May - December 2026",
    badgeType: "forecast",
    icon: "Clock",
    description: "Official Cambridge forecast topic exploring wristwear, luxury timepieces, horology status symbols, and smartwatch utility.",
    questions: [
      {
        id: "wt_q1",
        q: "Do you like to wear watches?",
        model: "I wear one on a daily basis without fail. Aside from offering instant timekeeping without pulling a distracting smartphone from my pocket, a well-crafted watch adds a polished, refined touch to any professional wardrobe.",
        vocab: ["without fail", "instant timekeeping", "distracting smartphone", "well-crafted watch", "polished, refined touch"],
        tip: "Point out the advantage: checking time without the temptation of smartphone screen distractions."
      },
      {
        id: "wt_q2",
        q: "Do you think a watch is important for you?",
        model: "It is exceptionally important. Being punctual is a fundamental personal value, and my smartwatch tracks biometric markers like resting heart rate, sleep quality, and daily step count, turning it into an indispensable wellness monitor.",
        vocab: ["exceptionally important", "punctual", "biometric markers", "indispensable wellness monitor"],
        tip: "Highlight both punctuality and biometric health tracking functions."
      },
      {
        id: "wt_q3",
        q: "Have you ever received a watch as a gift?",
        model: "Yes, on my eighteenth birthday, my father gifted me an elegant mechanical wristwatch with an engraved case back. It holds profound sentimental value for me and serves as a cherished family heirloom that I preserve for special occasions.",
        vocab: ["mechanical wristwatch", "engraved case back", "profound sentimental value", "cherished family heirloom"],
        tip: "Evoke nostalgia and craftsmanship: 'engraved case back' and 'family heirloom'."
      },
      {
        id: "wt_q4",
        q: "Why do people like expensive watches?",
        model: "Primarily because luxury horology serves as a conspicuous status symbol of wealth, taste, and social prestige. Beyond prestige, discerning collectors appreciate the extraordinary micro-engineering, heritage craftsmanship, and long-term investment value that luxury Swiss timepieces embody.",
        vocab: ["luxury horology", "conspicuous status symbol", "social prestige", "discerning collectors", "heritage craftsmanship", "investment value"],
        tip: "Use the term 'luxury horology' and explain both prestige and micro-engineering craftsmanship."
      }
    ]
  },
  {
    id: "shopping",
    category: "Shopping",
    badge: "May - December 2026",
    badgeType: "forecast",
    icon: "ShoppingBag",
    description: "Official Cambridge forecast topic evaluating retail therapy, price comparisons, choice overload, and purchasing frequency.",
    questions: [
      {
        id: "sp_q1",
        q: "Do you like shopping?",
        model: "I would say I have a nuanced relationship with shopping. I enjoy intentional retail experiences like browsing indie bookstores or selecting quality electronics; however, aimless window shopping through crowded, noisy malls quickly drains my energy.",
        vocab: ["nuanced relationship", "intentional retail experiences", "aimless window shopping", "drains my energy"],
        tip: "Distinguish between purposeful shopping and exhausting aimless mall-wandering."
      },
      {
        id: "sp_q2",
        q: "How often do you go shopping?",
        model: "For routine household groceries, approximately once or twice a week. For discretionary items like apparel or technology, perhaps once a quarter, as I deliberately practice mindful consumerism rather than impulsive buying.",
        vocab: ["routine household groceries", "discretionary items", "once a quarter", "mindful consumerism", "impulsive buying"],
        tip: "Differentiate grocery restocking from quarterly discretionary purchases."
      },
      {
        id: "sp_q3",
        q: "Do you compare prices when you shop?",
        model: "Rigorously, particularly for big-ticket purchases. With price-tracking websites and aggregator applications, taking a few minutes to compare rates across multiple digital vendors ensures I secure the best value and avoids buyer's remorse.",
        vocab: ["rigorously", "big-ticket purchases", "price-tracking websites", "secure the best value", "buyer's remorse"],
        tip: "Use the phrase 'big-ticket purchases' and mention avoiding 'buyer's remorse'."
      },
      {
        id: "sp_q4",
        q: "Is it difficult for you to make choices when you shop?",
        model: "Occasionally, yes, primarily due to the modern dilemma of choice paralysis. When faced with dozens of virtually identical product variants with minor feature differences, over-analyzing reviews can lead to needless hesitation.",
        vocab: ["choice paralysis", "virtually identical variants", "over-analyzing reviews", "needless hesitation"],
        tip: "Use the psychological concept 'choice paralysis' (paradox of choice)."
      }
    ]
  },
  {
    id: "cars",
    category: "Cars",
    badge: "May - December 2026",
    badgeType: "forecast",
    icon: "Truck",
    description: "Official Cambridge forecast topic exploring automotive preferences, color psychology, traffic jam coping, and driving vs passenger roles.",
    questions: [
      {
        id: "cr_q1",
        q: "What type of car do you like?",
        model: "I have a distinct preference for compact electric vehicles or hybrid crossovers. They provide instant torque,whisper-quiet acceleration, and zero tailpipe emissions, which aligns with modern eco-friendly urban mobility.",
        vocab: ["distinct preference", "compact electric vehicles", "instant torque", "whisper-quiet acceleration", "zero tailpipe emissions"],
        tip: "Mention electric vehicle technology: 'instant torque' and 'zero tailpipe emissions'."
      },
      {
        id: "cr_q2",
        q: "What colour car would you choose to buy?",
        model: "I would opt for an understated metallic charcoal grey or midnight navy. These darker, subdued shades exude an air of timeless sophistication while being relatively forgiving when it comes to road dust and grime.",
        vocab: ["understated metallic charcoal", "midnight navy", "subdued shades", "timeless sophistication", "road dust and grime"],
        tip: "Name refined colors like metallic charcoal grey and mention practicality regarding road grime."
      },
      {
        id: "cr_q3",
        q: "Do you think car colours are important?",
        model: "Surpassingly so, both aesthetically and practically. Car color is a prominent extension of personal identity, but it also impacts visibility and safety during foul weather, as well as influencing thermal absorption in blistering summer heat.",
        vocab: ["surpassingly so", "extension of personal identity", "visibility and safety", "foul weather", "thermal absorption"],
        tip: "Highlight both aesthetic identity and functional safety/thermal absorption."
      },
      {
        id: "cr_q4",
        q: "What do you usually do when there's a traffic jam?",
        model: "Rather than letting road rage fester, I seize the gridlock as bonus downtime. I usually queue up an engaging audiobook or an informative long-form podcast, which transforms an exasperating delay into productive mental stimulation.",
        vocab: ["road rage fester", "seize gridlock as bonus downtime", "queue up an audiobook", "exasperating delay", "mental stimulation"],
        tip: "Show emotional maturity: turning exasperating gridlock into podcast/audiobook listening time."
      },
      {
        id: "cr_q5",
        q: "Do you prefer to be a driver or a passenger?",
        model: "I decidedly prefer being the driver. Having physical control over vehicle maneuvering and route navigation is genuinely engaging and keeps motion sickness at bay, whereas sitting as a passenger can occasionally feel passive and confining.",
        vocab: ["decidedly prefer", "physical control", "vehicle maneuvering", "keeps motion sickness at bay", "passive and confining"],
        tip: "Give concrete sensory reasons: personal control and preventing motion sickness."
      }
    ]
  },
  {
    id: "parks",
    category: "Parks",
    badge: "May - December 2026",
    badgeType: "forecast",
    icon: "Trees",
    description: "Official Cambridge forecast topic exploring public green spaces, recreation, urban ecology, and community gatherings.",
    questions: [
      {
        id: "pk_q1",
        q: "Do you like to go to parks?",
        model: "Enormously so. Public botanical parks act as essential green lungs in congested urban landscapes. Stepping into a quiet park allows me to unplug from screen glare, breathe cleaner oxygen, and reconnect with nature amid towering trees.",
        vocab: ["green lungs", "congested urban landscapes", "unplug from screen glare", "reconnect with nature"],
        tip: "Use the classic architectural metaphor 'green lungs of the city'."
      },
      {
        id: "pk_q2",
        q: "When was the last time you went to the park?",
        model: "Just this past Sunday morning. I strolled through our municipal park for about an hour, watching pet owners walk their dogs and families picnic on the lawn, which was wonderfully restorative before beginning the work week.",
        vocab: ["just this past Sunday", "strolled through", "municipal park", "wonderfully restorative"],
        tip: "Name a specific recent timeframe and describe the peaceful scene."
      },
      {
        id: "pk_q3",
        q: "Do people in your country often go to parks?",
        model: "Very frequently, especially across intergenerational boundaries. You'll observe senior citizens practicing Tai Chi or morning calisthenics at daybreak, office workers eating al fresco lunches at midday, and youths playing badminton or jogging at dusk.",
        vocab: ["intergenerational boundaries", "morning calisthenics", "al fresco lunches", "jogging at dusk"],
        tip: "Portray the park across daily timeslots: daybreak seniors, midday workers, and dusk joggers."
      }
    ]
  },
  {
    id: "science",
    category: "Science",
    badge: "May - December 2026",
    badgeType: "forecast",
    icon: "Atom",
    description: "Official Cambridge forecast topic evaluating interest in scientific inquiry, empirical methods, and childhood school laboratories.",
    questions: [
      {
        id: "sc_q1",
        q: "Do you like science?",
        model: "Immensely. Science is essentially our most reliable candle in the dark—it demystifies natural phenomena and drives human progress through empirical inquiry. I find staying abreast of breakthroughs in biotechnology and artificial intelligence deeply intellectually stimulating.",
        vocab: ["candle in the dark", "demystifies natural phenomena", "empirical inquiry", "breakthroughs in biotechnology", "intellectually stimulating"],
        tip: "Use poetic yet rigorous phrases: 'candle in the dark' and 'empirical inquiry'."
      },
      {
        id: "sc_q2",
        q: "Did you like science classes when you were young?",
        model: "I thoroughly relished practical laboratory sessions where we conducted hands-on chemistry experiments with Bunsen burners and litmus paper. However, memorizing dense abstract equations for physics exams felt considerably more tedious.",
        vocab: ["thoroughly relished", "hands-on chemistry experiments", "Bunsen burners", "abstract equations", "considerably more tedious"],
        tip: "Contrast enjoyable practical lab work with dry theoretical memorization."
      }
    ]
  },
  {
    id: "outer-space-and-stars",
    category: "Outer space and stars",
    badge: "May - December 2026",
    badgeType: "forecast",
    icon: "Rocket",
    description: "Official Cambridge forecast topic exploring space tourism, interplanetary exploration, astrophysics, and sci-fi cinema.",
    questions: [
      {
        id: "oss_q1",
        q: "Do you want to travel in outer space?",
        model: "In an ideal world with guaranteed safety, absolutely. The opportunity to gaze upon Earth from orbit and experience the profound cognitive shift known as the 'overview effect' would be life-altering, though space tourism remains prohibitively perilous for everyday citizens.",
        vocab: ["in an ideal world", "overview effect", "profound cognitive shift", "life-altering", "prohibitively perilous"],
        tip: "Cite the psychological phenomenon 'the overview effect'."
      },
      {
        id: "oss_q2",
        q: "What would you do if you had an opportunity?",
        model: "If granted the opportunity to journey into space, I would spend hours floating in zero gravity beside an observation cupola, photographing Earth's atmospheric curvature and contemplating our place in the cosmic expanse.",
        vocab: ["observation cupola", "zero gravity", "atmospheric curvature", "cosmic expanse"],
        tip: "Describe concrete space imagery: 'observation cupola' and 'atmospheric curvature'."
      },
      {
        id: "oss_q3",
        q: "Do you think it's necessary to see other planets?",
        model: "Scientific exploration of other celestial bodies is vital. Studying Martian geology or the atmospheres of Venus and Titan provides critical data about climate equilibria and planetary survival, directly informing our stewardship of Earth.",
        vocab: ["celestial bodies", "Martian geology", "climate equilibria", "planetary survival", "stewardship of Earth"],
        tip: "Argue that planetary science directly benefits our ecological survival on Earth."
      },
      {
        id: "oss_q4",
        q: "Are you interested in films about outer space and stars?",
        model: "Fascinated by them, particularly cinematic masterworks that ground their narratives in rigorous astrophysics—such as Christopher Nolan's Interstellar. They evoke a profound sense of cosmic awe and existential wonder.",
        vocab: ["cinematic masterworks", "rigorous astrophysics", "cosmic awe", "existential wonder"],
        tip: "Reference realistic cinema and use terms like 'existential wonder'."
      },
      {
        id: "oss_q5",
        q: "Do you like science fiction movies?",
        model: "Yes, because the sci-fi genre functions as a powerful philosophical sandbox. By projecting technological breakthroughs and ethical dilemmas into the distant future, these films challenge us to reflect on present-day human nature.",
        vocab: ["philosophical sandbox", "technological breakthroughs", "ethical dilemmas", "challenge us to reflect"],
        tip: "Define science fiction as an intellectual 'philosophical sandbox'."
      },
      {
        id: "oss_q6",
        q: "Have you ever taken a course about stars?",
        model: "Not a formal university degree module, but I did complete an introductory online astronomy course covering stellar evolution, black holes, and the Hertzsprung-Russell diagram, which was utterly captivating.",
        vocab: ["degree module", "stellar evolution", "black holes", "utterly captivating"],
        tip: "Mention self-study via online modules or planetarium lectures."
      },
      {
        id: "oss_q7",
        q: "Is it important to study stars?",
        model: "Crucially important. Stars are the nuclear furnaces that forged all heavy elements in our universe, including the atoms within human bodies. Comprehending stellar lifecycles unlocks the fundamental origins of matter and cosmic time.",
        vocab: ["crucially important", "nuclear furnaces", "forged heavy elements", "stellar lifecycles", "fundamental origins"],
        tip: "Cite Carl Sagan's concept: stars as the cosmic forges of all chemical elements."
      },
      {
        id: "oss_q8",
        q: "Do you want to know more about outer space?",
        model: "Continuously so. Unsolved enigmas like dark matter, dark energy, and the potential existence of microbial biosignatures beneath Europa's ice sheet keep my scientific curiosity endlessly stoked.",
        vocab: ["continuously so", "unsolved enigmas", "dark matter and dark energy", "microbial biosignatures", "scientific curiosity stoked"],
        tip: "Mention cutting-edge mysteries: dark matter, dark energy, or biosignatures."
      }
    ]
  },
  {
    id: "headphones",
    category: "Headphones",
    badge: "May - December 2026",
    badgeType: "forecast",
    icon: "Headphones",
    description: "Official Cambridge forecast topic analyzing audio hardware, acoustic isolation, situational etiquette, and urban acoustic safety.",
    questions: [
      {
        id: "hp_q1",
        q: "Do you use headphones?",
        model: "Practically on a daily basis. They are an indispensable modern tool that enables me to listen to audiobooks, join virtual teleconferences, and enjoy high-fidelity music without disturbing colleagues or family members around me.",
        vocab: ["indispensable modern tool", "virtual teleconferences", "high-fidelity music", "disturbing colleagues"],
        tip: "State both productivity and leisure uses: teleconferences, audiobooks, music."
      },
      {
        id: "hp_q2",
        q: "In what situations would you use headphones?",
        model: "Predominantly during noisy commutes on the subway to carve out an acoustic sanctuary, and during deep-work study sessions in libraries where active noise-cancellation is crucial for shielding my concentration.",
        vocab: ["noisy commutes", "carve out an acoustic sanctuary", "deep-work study sessions", "active noise-cancellation", "shielding concentration"],
        tip: "Use the evocative metaphor 'carve out an acoustic sanctuary'."
      },
      {
        id: "hp_q3",
        q: "What type of headphones do you use?",
        model: "I alternate between compact wireless earbuds with silicone tips for mobile workouts, and plush over-ear studio headphones with active noise-cancellation for long desk-bound productivity sessions.",
        vocab: ["compact wireless earbuds", "plush over-ear studio headphones", "active noise-cancellation", "desk-bound productivity"],
        tip: "Contrast in-ear wireless buds for mobility with over-ear cans for desk productivity."
      },
      {
        id: "hp_q4",
        q: "In what situations would you not use headphones?",
        model: "Whenever situational awareness is paramount for personal safety—such as jogging across busy street intersections at dusk—as well as during shared meals and social conversations where wearing audio gear is impolite.",
        vocab: ["situational awareness is paramount", "busy street intersections", "social conversations", "impolite"],
        tip: "Highlight physical safety (navigating road traffic) and social etiquette."
      }
    ]
  },
  {
    id: "singing",
    category: "Singing",
    badge: "May - December 2026",
    badgeType: "forecast",
    icon: "Mic",
    description: "Official Cambridge forecast topic evaluating vocal expression, communal musical joy, and emotional neurochemistry.",
    questions: [
      {
        id: "sg_q1",
        q: "Do you think singing can bring happiness to people?",
        model: "Unquestionably. From a physiological standpoint, singing triggers the release of endorphins and oxytocin while promoting deep diaphragmatic breathing, which alleviates anxiety. Culturally, communal singing at concerts or karaoke creates an electrifying sense of shared euphoria.",
        vocab: ["unquestionably", "physiological standpoint", "endorphins and oxytocin", "diaphragmatic breathing", "shared euphoria"],
        tip: "Cite both physiological benefits (endorphins, oxytocin) and communal joy."
      }
    ]
  },
  {
    id: "art",
    category: "Art",
    badge: "May - December 2026",
    badgeType: "forecast",
    icon: "Palette",
    description: "Official Cambridge forecast topic assessing aesthetic preferences, galleries, creative careers, and traditional vs avant-garde art.",
    questions: [
      {
        id: "ar_q1",
        q: "Do you like modern art or traditional art?",
        model: "I appreciate both for contrasting reasons, but I lean toward traditional art—especially Renaissance oil painting and Impressionism. The classical mastery of light, realistic proportions, and meticulous brushwork evokes an immediate emotional resonance that abstract avant-garde art sometimes lacks.",
        vocab: ["contrasting reasons", "classical mastery of light", "meticulous brushwork", "emotional resonance", "abstract avant-garde art"],
        tip: "Name specific classical movements: Renaissance or Impressionism."
      },
      {
        id: "ar_q2",
        q: "Do you like art?",
        model: "Very much so. Art serves as a profound mirror to the human condition, capturing emotions, societal revolutions, and spiritual longings that language alone often struggles to articulate.",
        vocab: ["profound mirror", "human condition", "societal revolutions", "spiritual longings", "struggles to articulate"],
        tip: "Define art as a 'profound mirror to the human condition'."
      },
      {
        id: "ar_q3",
        q: "Have you ever visited an art gallery?",
        model: "Yes, quite frequently whenever I travel. My most memorable excursion was visiting the national gallery in the capital, where viewing monumental masterworks up close allowed me to examine the layered texture and brushstroke details that photos simply fail to capture.",
        vocab: ["memorable excursion", "monumental masterworks", "layered texture", "brushstroke details"],
        tip: "Highlight the sensory experience of seeing physical brushstroke textures in person."
      },
      {
        id: "ar_q4",
        q: "Do you think it would be interesting for you to be an artist?",
        model: "It would undoubtedly be a creatively liberating vocation, allowing one to channel pure imagination onto canvas. However, the accompanying financial precariousness and commercial volatility would likely make it too stressful for me to pursue as a full-time career.",
        vocab: ["creatively liberating vocation", "channel pure imagination", "financial precariousness", "commercial volatility"],
        tip: "Acknowledge the romantic creative freedom while noting realistic financial volatility."
      }
    ]
  },
  {
    id: "clothes",
    category: "Clothes",
    badge: "May - December 2026",
    badgeType: "forecast",
    icon: "Shirt",
    description: "Official Cambridge forecast topic evaluating wardrobe habits, chromatic preferences, gender conventions, and weekend dress codes.",
    questions: [
      {
        id: "clt_q1",
        q: "Do you usually wear T-shirts?",
        model: "Almost daily in casual settings. A well-fitted plain cotton T-shirt is the quintessential staple of modern leisurewear—it offers unmatched comfort, breathability, and effortless pairing with denim or chinos.",
        vocab: ["quintessential staple", "modern leisurewear", "unmatched comfort", "effortless pairing"],
        tip: "Use the fashion collocation 'quintessential staple of leisurewear'."
      },
      {
        id: "clt_q2",
        q: "Do you like wearing T-shirts?",
        model: "I do, predominantly because of their ergonomic simplicity. There are no stiff collars, formal cufflinks, or binding fabrics to restrict mobility, which makes them ideal for relaxed living.",
        vocab: ["ergonomic simplicity", "stiff collars", "restrict mobility", "relaxed living"],
        tip: "Praise their ergonomic comfort over stiff tailored garments."
      },
      {
        id: "clt_q3",
        q: "Do you like T-shirts with pictures and prints?",
        model: "Generally, I avoid gaudy graphic prints. I firmly gravitate toward clean, monochromatic designs or subtle embroidered logos, as oversized slogans often look overly juvenile and date very quickly.",
        vocab: ["gaudy graphic prints", "monochromatic designs", "subtle embroidered logos", "juvenile", "date quickly"],
        tip: "Say 'monochromatic designs' and explain that loud prints 'date quickly'."
      },
      {
        id: "clt_q4",
        q: "What colour clothes do you like to wear?",
        model: "My wardrobe is anchored in neutral, understated hues—specifically navy blue, charcoal grey, olive, and off-white. These tones exude quiet elegance and harmonize effortlessly without requiring elaborate color coordination.",
        vocab: ["anchored in neutral hues", "understated hues", "exude quiet elegance", "harmonize effortlessly"],
        tip: "Mention neutral palettes and 'quiet elegance'."
      },
      {
        id: "clt_q5",
        q: "What are the differences between men and women's preference in colour?",
        model: "Historically, societal conventions pigeonholed men toward sombre greys and dark blues while encouraging women toward pastels and vibrant tones. While modern fashion is becoming increasingly fluid, mainstream menswear still remains noticeably more conservative in color experimentation.",
        vocab: ["societal conventions", "pigeonholed", "sombre greys", "increasingly fluid", "conservative in experimentation"],
        tip: "Analyze how traditional gender conventions are evolving toward fluid styling."
      },
      {
        id: "clt_q6",
        q: "What kind of clothes do you like to wear?",
        model: "Smart-casual attire is my sweet spot. Tailored chinos paired with linen shirts, minimalist sneakers, and structured knitwear provide a polished silhouette suitable for informal client meetings as well as dinner with friends.",
        vocab: ["smart-casual attire", "tailored chinos", "minimalist sneakers", "polished silhouette"],
        tip: "Describe a specific aesthetic: smart-casual with tailored chinos and linen."
      },
      {
        id: "clt_q7",
        q: "What kind of clothes do you never wear?",
        model: "I adamantly steer clear of skin-tight synthetic apparel or extravagantly flashy designer outfits with aggressive monogram logos. Anything that compromises physical mobility or screams for external validation feels alien to my taste.",
        vocab: ["adamantly steer clear", "skin-tight synthetic apparel", "extravagantly flashy", "monogram logos", "screams for external validation"],
        tip: "Use the vivid critique 'screams for external validation'."
      },
      {
        id: "clt_q8",
        q: "Do you wear the same style of clothes on weekdays and weekends?",
        model: "There is a distinct contrast. During weekdays, my dress code leans towards structured professional attire—collared shirts, blazers, and dress shoes. Come the weekend, I transition immediately into relaxed sportswear, loose hoodies, and running sneakers.",
        vocab: ["distinct contrast", "structured professional attire", "come the weekend", "transition into relaxed sportswear"],
        tip: "Contrast structured weekday tailoring with unstructured weekend sportswear."
      }
    ]
  },
  {
    id: "jokes",
    category: "Jokes",
    badge: "May - December 2026",
    badgeType: "forecast",
    icon: "Laugh",
    description: "Official Cambridge forecast topic exploring comedy, social banter, stand-up cinema, and timing in humor.",
    questions: [
      {
        id: "jk_q1",
        q: "Are you good at telling jokes?",
        model: "I would rate myself as mediocre at scripted jokes because comedic punchlines demand impeccable timing and vocal delivery. Instead, I excel at spontaneous, self-deprecating banter and dry situational wit during casual conversations.",
        vocab: ["mediocre at scripted jokes", "impeccable timing", "self-deprecating banter", "dry situational wit"],
        tip: "Distinguish memorized scripted jokes from spontaneous situational wit."
      },
      {
        id: "jk_q2",
        q: "Do your friends like to tell jokes?",
        model: "Enormously so. Our social circle thrives on witty ribbing, absurd memes, and playful teasing. Laughter functions as the primary social lubricant that diffuses tension and cements our camaraderie.",
        vocab: ["thrives on witty ribbing", "playful teasing", "social lubricant", "diffuses tension", "cements camaraderie"],
        tip: "Use the sociological concept 'social lubricant that cements camaraderie'."
      },
      {
        id: "jk_q3",
        q: "Do you like to watch comedies?",
        model: "Frequently. After exhausting cognitive work, satirical comedy films or stand-up specials provide lighthearted escapism. A clever comedic narrative offers therapeutic relief from everyday stress.",
        vocab: ["exhausting cognitive work", "satirical comedy", "stand-up specials", "lighthearted escapism", "therapeutic relief"],
        tip: "Describe comedy as 'lighthearted escapism and therapeutic relief'."
      }
    ]
  },
  {
    id: "morning-routines",
    category: "Morning routines",
    badge: "May - December 2026",
    badgeType: "forecast",
    icon: "Sun",
    description: "Official Cambridge forecast topic examining circadian habits, breakfast nutrition, early rising, and weekday vs weekend tempo.",
    questions: [
      {
        id: "mrn_q1",
        q: "What is your morning routine?",
        model: "I follow a structured ritual: waking around six-thirty, hydrating with a tall glass of water, performing fifteen minutes of calisthenic stretching, followed by a hot shower and freshly brewed pour-over coffee while reading news headlines.",
        vocab: ["structured ritual", "calisthenic stretching", "freshly brewed pour-over coffee", "news headlines"],
        tip: "Outline a calm, sequential morning sequence."
      },
      {
        id: "mrn_q2",
        q: "Do you spend your mornings doing the same things on both weekends and weekdays?",
        model: "Not entirely. Weekday mornings are tightly choreographed to beat rush-hour transit, whereas weekend mornings are gloriously unhurried—I enjoy sleeping in, preparing elaborate breakfasts, and lingering over books.",
        vocab: ["tightly choreographed", "beat rush-hour transit", "gloriously unhurried", "lingering over books"],
        tip: "Contrast tightly choreographed weekdays with gloriously unhurried weekends."
      },
      {
        id: "mrn_q3",
        q: "Is breakfast important?",
        model: "Vital, in my view. Breaking the overnight fast replenishes depleted glycogen stores and stabilizes blood sugar, which provides the sustained cognitive fuel required for productive morning work.",
        vocab: ["vital, in my view", "overnight fast", "replenishes glycogen stores", "stabilizes blood sugar", "sustained cognitive fuel"],
        tip: "Provide nutritional rationale: 'replenishes glycogen stores and stabilizes blood sugar'."
      },
      {
        id: "mrn_q4",
        q: "Do you like to get up early?",
        model: "I genuinely cherish early rising. The pristine stillness of the early morning hours, before the bustling metropolis awakens, offers an uninterrupted window of focus and deep clarity.",
        vocab: ["cherish early rising", "pristine stillness", "bustling metropolis awakens", "uninterrupted window of focus"],
        tip: "Use the evocative image: 'the pristine stillness before the metropolis awakens'."
      }
    ]
  },
  {
    id: "evening-time",
    category: "Evening time",
    badge: "May - December 2026",
    badgeType: "forecast",
    icon: "Moon",
    description: "Official Cambridge forecast topic evaluating diurnal preferences, evening decompression, and wind-down rituals.",
    questions: [
      {
        id: "ev_q1",
        q: "Do you like the morning or the evening?",
        model: "I have a stronger affinity for evenings. While mornings are filled with anticipation and to-do lists, twilight brings a sense of accomplishment, freedom, and peaceful decompression from daily obligations.",
        vocab: ["stronger affinity for", "anticipation", "twilight brings", "peaceful decompression"],
        tip: "Contrast morning task anticipation with evening decompression."
      },
      {
        id: "ev_q2",
        q: "What do you usually do in the evening?",
        model: "After winding down work, I prepare a home-cooked dinner, take an evening stroll, and spend an hour reading literature or listening to acoustic music to transition into deep, restful sleep.",
        vocab: ["winding down", "home-cooked dinner", "evening stroll", "transition into restful sleep"],
        tip: "Detail a screen-free winding-down ritual."
      }
    ]
  },
  {
    id: "history",
    category: "History",
    badge: "May - December 2026",
    badgeType: "forecast",
    icon: "BookOpen",
    description: "Official Cambridge forecast topic examining historical literacy, cultural heritage, and online historiography.",
    questions: [
      {
        id: "hs_q1",
        q: "Do you think history is important?",
        model: "Profoundly important. As the famous adage goes, those who cannot remember the past are condemned to repeat it. Historical literacy illuminates the root causes of contemporary geopolitical conflicts and inspires civic gratitude.",
        vocab: ["profoundly important", "famous adage", "condemned to repeat it", "historical literacy", "contemporary conflicts"],
        tip: "Cite George Santayana's adage: 'those who cannot remember the past are condemned to repeat it'."
      },
      {
        id: "hs_q2",
        q: "Do you like to learn about history?",
        model: "I am deeply intrigued by it, particularly social history and economic transformations rather than dry memorization of battlefield dates. Understanding how ordinary people lived, worked, and survived across eras is endlessly fascinating.",
        vocab: ["deeply intrigued", "social history", "economic transformations", "dry memorization", "ordinary people survived"],
        tip: "Differentiate between rote battlefield dates and living social history."
      },
      {
        id: "hs_q3",
        q: "Do you think the internet is a good place to learn about history?",
        model: "It is an unparalleled treasure trove, provided one exercises critical evaluation. Digital archives, historical documentaries, and digitized manuscripts offer democratized access, although one must verify sources to avoid misinformation.",
        vocab: ["unparalleled treasure trove", "exercises critical evaluation", "digitized manuscripts", "democratized access", "verify sources"],
        tip: "Praise democratized access while noting the necessity of source verification."
      }
    ]
  },
  {
    id: "old-buildings",
    category: "Old buildings",
    badge: "May - December 2026",
    badgeType: "forecast",
    icon: "Landmark",
    description: "Official Cambridge forecast topic exploring architectural conservation, historical identity, and urban visual character.",
    questions: [
      {
        id: "ob_q1",
        q: "Do you prefer living in an old building or a modern house?",
        model: "While historical buildings possess undeniable vintage charm, I lean toward modern housing for daily living. Contemporary structures offer superior thermal insulation, earthquake resilience, and modern plumbing that heritage properties often lack.",
        vocab: ["vintage charm", "contemporary structures", "thermal insulation", "resilience", "heritage properties"],
        tip: "Weigh vintage charm against modern thermal insulation and structural resilience."
      },
      {
        id: "ob_q2",
        q: "Should old buildings be preserved?",
        model: "Imperatively, yes. Historic architecture is the physical soul and tangible memory of a civilization. Demolishing historic landmarks for sterile glass skyscrapers strips a city of its cultural heritage and unique narrative.",
        vocab: ["imperatively, yes", "tangible memory", "demolishing landmarks", "sterile glass skyscrapers", "cultural heritage"],
        tip: "Argue passionately that historic architecture is the physical soul of a city."
      },
      {
        id: "ob_q3",
        q: "Are there any old buildings you want to see in the future?",
        model: "I would be thrilled to visit the ancient Pantheon in Rome and the historical wooden temples of Kyoto. Witnessing monumental masonry and carpentry that has endured for centuries would be awe-inspiring.",
        vocab: ["ancient Pantheon", "wooden temples of Kyoto", "monumental masonry", "awe-inspiring"],
        tip: "Name specific world heritage sites: Rome's Pantheon or Kyoto's wooden temples."
      },
      {
        id: "ob_q4",
        q: "What aspect of culture do old buildings reflect?",
        model: "They mirror the religious beliefs, economic prosperity, and craftsmanship technologies of their respective eras. For example, Gothic cathedrals reflect spiritual aspirations, while merchant guild houses showcase trade wealth.",
        vocab: ["craftsmanship technologies", "Gothic cathedrals", "spiritual aspirations", "merchant guild houses"],
        tip: "Give concrete architectural examples: Gothic cathedrals or merchant guild halls."
      },
      {
        id: "ob_q5",
        q: "How do old buildings affect the appearance of a place?",
        model: "They imbue urban spaces with profound character, depth, and visual variety. Without historical landmarks, cities become monotonous concrete jungles; historical facades grant a location a distinct, recognizable identity.",
        vocab: ["imbue urban spaces", "profound character", "monotonous concrete jungles", "historical facades", "recognizable identity"],
        tip: "Use the phrase 'imbue urban spaces with profound character and visual depth'."
      }
    ]
  },
  {
    id: "films",
    category: "Films",
    badge: "May - December 2026",
    badgeType: "forecast",
    icon: "Film",
    description: "Official Cambridge forecast topic evaluating cinematic tastes, theater excursions, childhood memories, and domestic vs foreign cinema.",
    questions: [
      {
        id: "fl_q1",
        q: "What kinds of movies do you like best?",
        model: "I am drawn toward psychological thrillers and character-driven dramas. Compelling scripts that challenge moral ambiguities and explore nuanced human motives resonate far more with me than generic, formulaic blockbusters.",
        vocab: ["psychological thrillers", "character-driven dramas", "moral ambiguities", "nuanced human motives", "formulaic blockbusters"],
        tip: "State your favorite genre and contrast it with generic blockbusters."
      },
      {
        id: "fl_q2",
        q: "How often do you go to a cinema to watch a movie?",
        model: "Approximately once or twice a month, typically for visually ambitious spectacles where the monumental IMAX screen and immersive Dolby Atmos surround sound truly justify the theater ticket price.",
        vocab: ["visually ambitious spectacles", "monumental IMAX screen", "immersive Dolby Atmos", "justify ticket price"],
        tip: "Mention cinema-exclusive technology like IMAX and Dolby Atmos."
      },
      {
        id: "fl_q3",
        q: "Did you usually go to the cinema when you were a kid?",
        model: "Only on special festive occasions or birthdays. Back then, cinema outings were a memorable family treat, usually followed by pizza, whereas nowadays digital streaming has made movies far more commonplace.",
        vocab: ["festive occasions", "memorable family treat", "digital streaming", "commonplace"],
        tip: "Contrast childhood cinema treats with today's ubiquitous streaming."
      },
      {
        id: "fl_q4",
        q: "What was the first film that you watched?",
        model: "If memory serves me right, it was Disney's The Lion King on VHS tape. The sweeping African soundtrack and emotional narrative left an indelible impression on my childhood imagination.",
        vocab: ["if memory serves me right", "sweeping soundtrack", "left an indelible impression", "childhood imagination"],
        tip: "Use the idiom 'left an indelible impression on my imagination'."
      },
      {
        id: "fl_q5",
        q: "Do you like to watch movies alone or with your friends?",
        model: "It depends on the genre. For intellectually complex dramas requiring undivided contemplation, I prefer watching solo. Conversely, for comedies or horror movies, watching with friends amplifies the communal laughter and thrills.",
        vocab: ["undivided contemplation", "watching solo", "amplifies communal laughter", "shared thrills"],
        tip: "Differentiate: solo watching for deep drama vs communal friends for comedy/horror."
      },
      {
        id: "fl_q6",
        q: "Do you like to go to the cinema with your friends?",
        model: "Yes, because the post-movie debrief over coffee is half the pleasure. Dissecting plot twists and debating character motivations with close friends turns film-watching into an engaging social ritual.",
        vocab: ["post-movie debrief", "dissecting plot twists", "debating motivations", "engaging social ritual"],
        tip: "Use the phrase 'the post-movie debrief over coffee'."
      },
      {
        id: "fl_q7",
        q: "Do you prefer foreign films or films made in your country?",
        model: "I consume both, but I often lean towards foreign cinema because it provides an authentic window into unfamiliar cultural worldviews, foreign idioms, and unconventional storytelling conventions.",
        vocab: ["authentic window", "unfamiliar cultural worldviews", "foreign idioms", "storytelling conventions"],
        tip: "Praise foreign films as windows into distinct cultural idioms."
      }
    ]
  },
  {
    id: "sports-programs",
    category: "Sports programs",
    badge: "May - December 2026",
    badgeType: "forecast",
    icon: "Trophy",
    description: "Official Cambridge forecast topic assessing televised athletics, spectator culture, and communal match viewing.",
    questions: [
      {
        id: "sp_prog1",
        q: "Do you like watching sports programs on TV?",
        model: "I thoroughly enjoy tuning in to major tournaments like the Olympic Games or football World Cup matches. The high-stakes athletic drama, unpredictable momentum swings, and masterclass performances make for captivating television.",
        vocab: ["tuning in to", "high-stakes athletic drama", "unpredictable momentum swings", "masterclass performances", "captivating television"],
        tip: "Use vivid sports terminology: 'high-stakes athletic drama' and 'momentum swings'."
      },
      {
        id: "sp_prog2",
        q: "Who do you like to watch live sports games with?",
        model: "Always with close friends and fellow sports enthusiasts. Sharing the collective cheers, groans over referee decisions, and jubilant high-fives magnifies the excitement tenfold compared to watching in isolation.",
        vocab: ["fellow sports enthusiasts", "collective cheers", "jubilant high-fives", "magnifies excitement tenfold"],
        tip: "Describe shared physical reactions: 'collective cheers' and 'jubilant high-fives'."
      }
    ]
  },
  {
    id: "crowded-places",
    category: "Crowded places",
    badge: "January - August 2026",
    badgeType: "forecast",
    icon: "Users",
    description: "Official Cambridge forecast topic exploring demographic density, urbanization, sensory stimulation, and solitude.",
    questions: [
      {
        id: "cp_q1",
        q: "Do most people like crowded places?",
        model: "Opinions are polarized. Extroverts and youth often feed off the infectious energy and bustling vitality of festivals and concerts. On the other hand, many find packed crowds claustrophobic, noisy, and sensorially exhausting.",
        vocab: ["opinions are polarized", "infectious energy", "bustling vitality", "claustrophobic", "sensorially exhausting"],
        tip: "Show duality: extroverts energized vs introverts finding crowds sensorially exhausting."
      },
      {
        id: "cp_q2",
        q: "Do you like crowded places?",
        model: "Personally, I have a low threshold for crowded environments. While small doses of festive energy are fine, prolonged exposure to shoulder-to-shoulder throngs rapidly depletes my mental battery.",
        vocab: ["low threshold for", "in small doses", "shoulder-to-shoulder throngs", "depletes mental battery"],
        tip: "Use the modern idiom 'depletes my mental battery'."
      },
      {
        id: "cp_q3",
        q: "When was the last time you were in a crowded place?",
        model: "Just two weeks ago during an international tech expo. The convention center was practically teeming with thousands of attendees, making navigating between presentation booths an absolute endurance test.",
        vocab: ["teeming with thousands", "convention center", "presentation booths", "absolute endurance test"],
        tip: "Name a specific event (e.g. an international tech expo) and describe the density."
      },
      {
        id: "cp_q4",
        q: "Is the city where you live crowded?",
        model: "During peak commuter rush hours, undeniably yes. Subway platforms and central traffic arteries become heavily congested, although peripheral residential suburbs remain relatively calm and spacious.",
        vocab: ["peak commuter rush hours", "central traffic arteries", "heavily congested", "peripheral suburbs"],
        tip: "Contrast congested downtown commuter arteries with spacious peripheral suburbs."
      },
      {
        id: "cp_q5",
        q: "Is there a crowded place near where you live?",
        model: "Yes, there is a prominent weekend retail promenade and farmers' market just ten minutes away. On Saturday afternoons, it is absolutely packed with families, street performers, and hungry shoppers.",
        vocab: ["retail promenade", "farmers' market", "absolutely packed", "street performers"],
        tip: "Point to a local weekend market or pedestrian promenade."
      }
    ]
  },
  {
    id: "memory",
    category: "Memory",
    badge: "January - August 2026",
    badgeType: "forecast",
    icon: "Brain",
    description: "Official Cambridge forecast topic exploring cognitive recall, forgetfulness, mnemonic strategies, and daily obligations.",
    questions: [
      {
        id: "mm_q1",
        q: "How do you remember important things?",
        model: "I rely on a hybrid system of digital productivity tools and analog notes. I log hard deadlines into calendar alerts, while maintaining a written planner for daily priority tasks so nothing slips through the cracks.",
        vocab: ["hybrid system", "hard deadlines", "calendar alerts", "written planner", "slips through the cracks"],
        tip: "Mention both digital notifications and analog written checklists."
      },
      {
        id: "mm_q2",
        q: "Are you good at memorising things?",
        model: "I have strong conceptual and narrative memory; once I grasp the logical framework of an idea, it sticks indefinitely. However, remembering arbitrary strings of numbers or unfamiliar names requires deliberate mnemonic effort.",
        vocab: ["conceptual memory", "logical framework", "sticks indefinitely", "arbitrary strings of numbers", "deliberate mnemonic effort"],
        tip: "Distinguish strong conceptual memory from weak rote-number recall."
      },
      {
        id: "mm_q3",
        q: "Have you ever forgotten something important?",
        model: "Regrettably, yes. A couple of years ago, I forgot an essential identification document when traveling to an airport, which resulted in a frantic taxi sprint back home and a very close call with missing my flight.",
        vocab: ["regrettably, yes", "essential identification document", "frantic taxi sprint", "close call"],
        tip: "Share a concise, relatable anecdote with high narrative tension."
      },
      {
        id: "mm_q4",
        q: "What do you need to remember in your daily life?",
        model: "A wide array: project milestones, client commitments, bill payment dates, dietary grocery needs, and personal security passwords, alongside keeping in touch with close family members.",
        vocab: ["wide array", "project milestones", "client commitments", "keeping in touch"],
        tip: "Categorize: professional deliverables, administrative chores, and family obligations."
      }
    ]
  },
  {
    id: "spare-time",
    category: "Spare time",
    badge: "January - August 2026",
    badgeType: "forecast",
    icon: "Coffee",
    description: "Official Cambridge forecast topic examining leisure patterns, restorative hobbies, and social downtime.",
    questions: [
      {
        id: "st_q1",
        q: "What free time activities are popular with people in your country?",
        model: "Recreation varies across generations: café culture, social dining, outdoor park walks, and gym fitness classes are ubiquitous among working adults, while home video-gaming and streaming dominate youth pastimes.",
        vocab: ["café culture", "social dining", "fitness classes", "ubiquitous", "dominate youth pastimes"],
        tip: "Segment by generation: café/dining culture vs digital gaming."
      },
      {
        id: "st_q2",
        q: "What do you do when you have free time?",
        model: "I enjoy a balance between active pursuit and quiet solitude—often cycling along local riverside paths, reading philosophy books, or cooking an elaborate weekend dinner from scratch.",
        vocab: ["active pursuit and quiet solitude", "riverside paths", "cooking from scratch"],
        tip: "Show healthy balance: outdoor exercise combined with indoor reflection."
      },
      {
        id: "st_q3",
        q: "Who do you usually spend your spare time with?",
        model: "Chiefly with close friends and immediate family, though I deliberately reserve a few solitary hours each weekend for quiet self-reflection, reading, and personal projects.",
        vocab: ["chiefly with", "immediate family", "deliberately reserve", "solitary hours", "quiet self-reflection"],
        tip: "Balance quality time with loved ones and essential solitary recharge hours."
      }
    ]
  },
  {
    id: "animals-and-pets",
    category: "Animals and pets",
    badge: "January - August 2026",
    badgeType: "forecast",
    icon: "Heart",
    description: "Official Cambridge forecast topic evaluating pet care, domestic versus outdoor keeping, fauna species, and national animal affections.",
    questions: [
      {
        id: "an_q1",
        q: "Where do you prefer to keep your pet, indoors or outdoors?",
        model: "Decidedly indoors, provided hygiene is rigorously maintained. Keeping a companion animal inside integrates them as a bona fide family member and protects them from harsh weather, road traffic, and stray infections, though dogs certainly need daily outdoor exercise.",
        vocab: ["decidedly indoors", "rigorously maintained", "companion animal", "bona fide family member", "harsh weather"],
        tip: "Give concrete animal welfare reasons: traffic protection, extreme weather, and family integration."
      },
      {
        id: "an_q2",
        q: "What's your favourite animal?",
        model: "I have always been deeply fond of dolphins. Beyond their playful grace, their extraordinary cognitive intelligence, complex echolocation communication, and cooperative social bonds are endlessly fascinating.",
        vocab: ["deeply fond of", "playful grace", "cognitive intelligence", "echolocation", "cooperative social bonds"],
        tip: "Praise advanced traits: cognitive intelligence, echolocation, and social empathy."
      },
      {
        id: "an_q3",
        q: "Have you ever had a pet?",
        model: "Yes, during my adolescence my family adopted a stray tabby cat named Leo. Tending to his daily feeding routines and grooming taught me practical responsibility and the comforting power of quiet animal companionship.",
        vocab: ["during my adolescence", "tabby cat", "feeding routines", "practical responsibility", "quiet companionship"],
        tip: "Mention the pet's name and how caring for it fostered personal responsibility."
      },
      {
        id: "an_q4",
        q: "What's the most popular animal in your country?",
        model: "Domestically, small companion canines and domestic cats are undeniably the most widespread pets, whereas culturally, the national tiger or indigenous horse holds immense patriotic and mythological symbolism.",
        vocab: ["companion canines", "undeniably widespread", "patriotic and mythological symbolism", "indigenous"],
        tip: "Differentiate between domestic household pets and symbolic cultural/wild animals."
      }
    ]
  },
  {
    id: "days-off",
    category: "Days off",
    badge: "January - August 2026",
    badgeType: "forecast",
    icon: "Calendar",
    description: "Official Cambridge forecast topic assessing respite from work/studies, spontaneous holidays, restorative hobbies, and social choices.",
    questions: [
      {
        id: "do_q1",
        q: "When was the last time you had a few days off?",
        model: "About three weeks ago during a national public holiday long weekend. I took four consecutive days away from academic and work obligations to unplug, catch up on sleep, and venture into the countryside for a hiking retreat.",
        vocab: ["consecutive days", "unplug", "hiking retreat", "public holiday long weekend"],
        tip: "Specify a realistic timeframe and emphasize the restorative objective."
      },
      {
        id: "do_q2",
        q: "What do you do when you have days off?",
        model: "I strive to strike a healthy balance between active recreation and pure sloth. I might spend one day doing a long bicycle ride or cooking an elaborate dinner, followed by a completely quiet day immersed in fiction novels and podcasts.",
        vocab: ["strike a healthy balance", "active recreation", "pure sloth", "immersed in fiction"],
        tip: "Humorously balance active recreation with 'pure sloth' (guilt-free rest)."
      },
      {
        id: "do_q3",
        q: "What would you like to do if you had a day off tomorrow?",
        model: "If granted a surprise holiday tomorrow, I would immediately embark on a spontaneous day trip to the coast—packing a book and walking barefoot along the shoreline while savoring fresh seafood by the harbor.",
        vocab: ["surprise holiday", "spontaneous day trip", "walking barefoot", "shoreline", "savoring fresh seafood"],
        tip: "Use the conditional 'I would immediately embark on...' to paint a sensory picture."
      },
      {
        id: "do_q4",
        q: "Do you usually spend your days off with your parents or with your friends?",
        model: "It alternates based on the nature of the break. Shorter weekend respites are usually shared with close friends for dining or sports, whereas longer holiday periods are dedicated to quality bonding time and home-cooked dinners with my parents.",
        vocab: ["alternates based on", "weekend respites", "dedicated to quality bonding", "home-cooked dinners"],
        tip: "Show nuance: friends for quick social recreation, parents for deep holiday bonding."
      }
    ]
  },
  {
    id: "food",
    category: "Food",
    badge: "January - August 2026",
    badgeType: "forecast",
    icon: "Utensils",
    description: "Official Cambridge forecast topic analyzing childhood culinary memories, palate evolution, staple national dishes, and dietary dislikes.",
    questions: [
      {
        id: "fd_q1",
        q: "What kind of food did you like when you were young?",
        model: "Like most youngsters, I had a notorious sweet tooth—gravitating toward sugary cereals, strawberry pastries, and homemade dumplings stuffed with minced meat. Bitter vegetables like bitter gourd or raw spinach were an absolute nightmare back then.",
        vocab: ["notorious sweet tooth", "gravitating toward", "homemade dumplings", "absolute nightmare"],
        tip: "Contrast childhood sugar cravings with intense aversion to bitter vegetables."
      },
      {
        id: "fd_q2",
        q: "What kinds of food do you particularly like?",
        model: "I am exceptionally fond of traditional Mediterranean and South-East Asian cuisines. The generous use of cold-pressed olive oil, fragrant herbs like lemongrass and basil, and vibrant, freshly prepared seafood hits all the right culinary notes for me.",
        vocab: ["exceptionally fond of", "cold-pressed olive oil", "fragrant herbs", "hits all the right culinary notes"],
        tip: "Name specific culinary styles and praise ingredient freshness."
      },
      {
        id: "fd_q3",
        q: "What kinds of food are most popular in your country?",
        model: "Aromatic rice and noodle dishes accompanied by slow-cooked braised stews form the cultural backbone of our gastronomy, alongside a booming modern street food scene serving spicy grilled skewers and fusion dumplings.",
        vocab: ["cultural backbone", "gastronomy", "slow-cooked braised stews", "booming street food scene", "fusion dumplings"],
        tip: "Describe both ancestral staples and trendy modern street food culture."
      },
      {
        id: "fd_q4",
        q: "Is there any food you don't like?",
        model: "I have a strong aversion to overly pungent blue cheese and excessively greasy deep-fried fast food. The heavy oily film leaves a lingering unpleasant aftertaste and makes me feel uncomfortably lethargic.",
        vocab: ["strong aversion to", "pungent blue cheese", "excessively greasy", "unpleasant aftertaste", "uncomfortably lethargic"],
        tip: "Explain the physiological reason: greasy textures cause an unpleasant aftertaste and lethargy."
      }
    ]
  },
  {
    id: "keys",
    category: "Keys",
    badge: "January - August 2026",
    badgeType: "old",
    icon: "Key",
    description: "Archived forecast topic evaluating personal key management, lockouts, neighbor trust, and smart lock transitions.",
    questions: [
      {
        id: "ky_q1",
        q: "Have you ever locked yourself out?",
        model: "Regrettably, yes. On one chilly autumn evening, I stepped out into the hallway to dispose of trash and the apartment fire door slammed shut behind me with my keys resting on the hallway console. I had to wait three hours for a locksmith to pick the lock.",
        vocab: ["regrettably, yes", "hallway console", "fire door slammed shut", "locksmith to pick the lock"],
        tip: "Tell a vivid, micro-narrative of stepping out without keys."
      },
      {
        id: "ky_q2",
        q: "Do you think it's a good idea to leave your keys with a neighbour?",
        model: "It hinges entirely on the depth of the relationship and mutual trust. If you have lived beside trustworthy neighbors for years and fostered genuine rapport, leaving a spare key is an invaluable lifeline during emergencies; otherwise, it presents a security gamble.",
        vocab: ["hinges entirely on", "mutual trust", "fostered genuine rapport", "invaluable lifeline", "security gamble"],
        tip: "Distinguish between established trust and a careless security gamble."
      },
      {
        id: "ky_q3",
        q: "Have you ever lost your keys?",
        model: "Fortunately never permanently, but I have certainly endured frantic fifteen-minute scrambles retracing my steps around the house, only to uncover them lodged deep between the living room sofa cushions.",
        vocab: ["frantic scrambles", "retracing my steps", "lodged deep between cushions"],
        tip: "Describe the universally relatable panic of searching between sofa cushions."
      },
      {
        id: "ky_q4",
        q: "Do you always bring a lot of keys with you?",
        model: "Quite the opposite—I practice strict minimalism. Since my residential block upgraded to an electronic smart-lock with biometric fingerprint entry, I now carry only a lone physical key for my desk drawer.",
        vocab: ["strict minimalism", "electronic smart-lock", "biometric fingerprint entry", "lone physical key"],
        tip: "Mention the modern shift to biometric or digital smart-locks."
      }
    ]
  },
  {
    id: "dreams",
    category: "Dreams",
    badge: "January - August 2026",
    badgeType: "old",
    icon: "Moon",
    description: "Archived forecast topic exploring subconscious dream recall, symbolic interpretations, and social sharing of dreams.",
    questions: [
      {
        id: "dm_q1",
        q: "Do you want to make your dreams come true?",
        model: "If referring to aspirational life goals, passionately yes. Turning abstract ambitions into concrete reality through disciplined daily execution is the central driving force of my personal philosophy.",
        vocab: ["passionately yes", "aspirational life goals", "disciplined daily execution", "central driving force"],
        tip: "Clarify whether the question means sleeping dreams or waking life ambitions."
      },
      {
        id: "dm_q2",
        q: "Do you remember your dreams when you wake up?",
        model: "Only fleeting fragments that evaporate within minutes of rising. Unless an oneiric narrative was exceptionally vivid or emotionally bizarre, the storyline dissipates the moment conscious reality sets in.",
        vocab: ["fleeting fragments", "evaporate within minutes", "oneiric narrative", "exceptionally vivid", "dissipates"],
        tip: "Use sophisticated terms like 'oneiric narrative' and 'fleeting fragments'."
      },
      {
        id: "dm_q3",
        q: "Do you think dreams will affect life?",
        model: "Not in any mystical or prophetic sense, but they can certainly influence mood. Waking from an intense nightmare can leave an emotional residue of unease that lingers for a few hours into the morning.",
        vocab: ["mystical or prophetic sense", "emotional residue", "lingers for a few hours", "unease"],
        tip: "Acknowledge the emotional hangover or psychological residue of bad dreams."
      },
      {
        id: "dm_q4",
        q: "Do you think dreams have special meanings?",
        model: "I lean toward the neurological consensus that dreams are primarily the brain's overnight housekeeping—processing memories and synthesizing emotional residue—rather than encrypted cosmic omens.",
        vocab: ["neurological consensus", "overnight housekeeping", "synthesizing emotional residue", "encrypted cosmic omens"],
        tip: "Phrase it scientifically: 'the brain's overnight cognitive housekeeping'."
      },
      {
        id: "dm_q5",
        q: "Do you like hearing other people's dreams?",
        model: "To be completely candid, only if the dream is brief and humorously absurd. Listening to lengthy, disjointed dream monologues can be rather tedious because the bizarre logic rarely translates effectively to a listener.",
        vocab: ["to be completely candid", "humorously absurd", "disjointed monologues", "tedious", "bizarre logic"],
        tip: "Give an honest, nuanced perspective: disjointed dream stories are often tedious to hear."
      },
      {
        id: "dm_q6",
        q: "Do you share your dreams with others?",
        model: "Hardly ever, unless it involved a hilariously surreal situation featuring the person I am talking to. Otherwise, I prefer keeping those fleeting nighttime musings to myself.",
        vocab: ["hardly ever", "hilariously surreal", "fleeting nighttime musings", "keeping to myself"],
        tip: "Keep it authentic: only sharing when it involves a humorous shared reference."
      }
    ]
  },
  {
    id: "reading",
    category: "Reading",
    badge: "January - August 2026",
    badgeType: "forecast",
    icon: "BookOpen",
    description: "Official Cambridge forecast topic evaluating digital vs paper literacy, scanning vs deep reading, and recent literary insights.",
    questions: [
      {
        id: "rd_q1",
        q: "Do you prefer to read on paper or on a screen?",
        model: "For deep, sustained immersion, I unequivocally favor paper. The tactile sensation of turning pages, the absence of electronic notifications, and zero blue-light eye strain foster far deeper retention than scrolling on a backlit screen.",
        vocab: ["sustained immersion", "unequivocally favor", "tactile sensation", "blue-light eye strain", "deeper retention"],
        tip: "Highlight sensory benefits: tactile page turning and freedom from electronic screen distractions."
      },
      {
        id: "rd_q2",
        q: "When do you need to read carefully, and when not?",
        model: "Close, meticulous reading is mandatory when scrutinizing legal contracts, academic research papers, or technical code documentation where every nuance matters. Conversely, skimming headlines or perusing restaurant menus requires only superficial scanning.",
        vocab: ["meticulous reading", "scrutinizing legal contracts", "every nuance matters", "superficial scanning"],
        tip: "Distinguish high-stakes technical/legal reading from superficial browsing."
      },
      {
        id: "rd_q3",
        q: "Do you prefer scanning or detailed reading?",
        model: "It is a matter of contextual utility. I scan initially to filter out irrelevant fluff and assess structural value, but once I identify a high-value chapter, I transition directly into analytical, detailed reading with annotations.",
        vocab: ["contextual utility", "filter out irrelevant fluff", "structural value", "analytical detailed reading", "annotations"],
        tip: "Combine both strategies: scanning for triage, detailed reading for comprehension."
      },
      {
        id: "rd_q4",
        q: "Do you like reading?",
        model: "Reading is arguably my most treasured intellectual pastime. It grants intimate access to the greatest minds across centuries, allowing one to borrow their hard-won wisdom for the modest price of a book.",
        vocab: ["treasured intellectual pastime", "intimate access to greatest minds", "borrow hard-won wisdom", "modest price"],
        tip: "State eloquently: borrowing the hard-won wisdom of great thinkers."
      },
      {
        id: "rd_q5",
        q: "What books do you like to read?",
        model: "I gravitate heavily toward non-fiction—specifically behavioral psychology, biographies of visionary historical innovators, and philosophical treatises on ethics and resilience.",
        vocab: ["gravitate heavily toward", "behavioral psychology", "visionary innovators", "philosophical treatises"],
        tip: "Name specific non-fiction genres like behavioral economics or biographies."
      },
      {
        id: "rd_q6",
        q: "What book did you read recently?",
        model: "I recently finished James Clear's Atomic Habits. It is an incisive masterclass in behavioral architecture, demonstrating how micro-adjustments compounding over time yield monumental personal transformations.",
        vocab: ["incisive masterclass", "behavioral architecture", "micro-adjustments compounding", "monumental transformations"],
        tip: "Name a recognized book and summarize its core thesis concisely."
      },
      {
        id: "rd_q7",
        q: "What did you learn from it?",
        model: "The most profound takeaway was that we do not rise to the level of our goals; rather, we fall to the level of our systems. Focusing on identity-based habits and friction reduction is far more sustainable than relying on fleeting willpower.",
        vocab: ["profound takeaway", "level of our systems", "identity-based habits", "friction reduction", "fleeting willpower"],
        tip: "Quote or paraphrase the key conceptual takeaway."
      }
    ]
  },
  {
    id: "gifts",
    category: "Gifts",
    badge: "January - August 2026",
    badgeType: "forecast",
    icon: "Gift",
    description: "Official Cambridge forecast topic examining gift-giving etiquette, emotional thoughtfulness, handmade presents, and selection criteria.",
    questions: [
      {
        id: "gf_q1",
        q: "Do you think you are good at choosing gifts?",
        model: "I would consider myself quite proficient because I am an active listener. I pay close attention throughout the year to casual remarks my loved ones make about items they desire, allowing me to present thoughtful, personalized surprises.",
        vocab: ["quite proficient", "active listener", "casual remarks", "thoughtful, personalized surprises"],
        tip: "Frame your gift-giving skill as a byproduct of attentive year-round listening."
      },
      {
        id: "gf_q2",
        q: "Have you ever sent handmade gifts to others?",
        model: "Yes, on my mother's milestone birthday, I curated a custom leather-bound scrapbook documenting our family journeys with hand-written reflections and vintage photos. It moved her to tears far more than any store-bought luxury item could have.",
        vocab: ["milestone birthday", "leather-bound scrapbook", "hand-written reflections", "moved to tears", "store-bought luxury"],
        tip: "Cite an emotional handmade keepsake and contrast it with generic store items."
      },
      {
        id: "gf_q3",
        q: "What kind of gifts are popular in your country?",
        model: "Traditional festive occasions feature red envelopes containing monetary gifts, premium artisanal tea, and seasonal fruit baskets. Among youth circles, tech accessories and bespoke skincare sets are prevalent.",
        vocab: ["traditional festive occasions", "monetary gifts", "artisanal tea", "bespoke skincare sets", "prevalent"],
        tip: "Mention both traditional customs (red envelopes, tea) and modern tech/beauty gifts."
      },
      {
        id: "gf_q4",
        q: "What's the best gift you have ever received?",
        model: "On my graduation, my parents surprised me with a sturdy, high-end noise-canceling headset. It has accompanied me through hundreds of hours of intense study and long flights, serving as a faithful daily companion.",
        vocab: ["graduation gift", "high-end noise-canceling headset", "intense study", "faithful daily companion"],
        tip: "Pick a gift that holds high utility and sentimental memory."
      },
      {
        id: "gf_q5",
        q: "What do you give others as gifts?",
        model: "I predominantly gift experiential tokens—such as concert tickets, artisanal dining vouchers, or compelling books with a handwritten personal inscription inside the front cover.",
        vocab: ["predominantly gift", "experiential tokens", "artisanal dining vouchers", "handwritten personal inscription"],
        tip: "Highlight experiential presents and personalized inscriptions."
      },
      {
        id: "gf_q6",
        q: "What gift have you received recently?",
        model: "For my recent birthday, a close colleague gifted me an elegant ceramic pour-over coffee dripper. As a passionate coffee enthusiast, it has genuinely elevated my morning brewing ritual.",
        vocab: ["close colleague", "ceramic pour-over dripper", "passionate enthusiast", "elevated morning brewing ritual"],
        tip: "Mention a gift that matches one of your genuine everyday passions."
      },
      {
        id: "gf_q7",
        q: "How do we choose gifts?",
        model: "The gold standard is empathy. One must step into the recipient's shoes, considering their personal hobbies, current lifestyle friction, and tastes, ensuring the item reflects genuine consideration rather than perfunctory obligation.",
        vocab: ["gold standard is empathy", "step into recipient's shoes", "lifestyle friction", "genuine consideration", "perfunctory obligation"],
        tip: "Contrast 'genuine consideration' with 'perfunctory obligation'."
      }
    ]
  },
  {
    id: "morning-time",
    category: "Morning time",
    badge: "January - August 2026",
    badgeType: "forecast",
    icon: "Sun",
    description: "Official Cambridge forecast topic exploring early rising, childhood mornings, weekday rhythms, and morning mindfulness.",
    questions: [
      {
        id: "mt_q1",
        q: "Do you like to get up early?",
        model: "I genuinely relish early mornings. The undisturbed tranquility of daybreak provides an invaluable golden hour to exercise, plan priorities, and enjoy quiet coffee before the relentless demands of the world kick in.",
        vocab: ["undisturbed tranquility", "daybreak", "invaluable golden hour", "relentless demands"],
        tip: "Use the classic metaphor 'an invaluable golden hour'."
      },
      {
        id: "mt_q2",
        q: "What did you do in the morning when you were little?",
        model: "My childhood mornings were usually a frantic scramble. My mother would wake me up for school, and I would wolf down a bowl of porridge while watching animated cartoons before racing out the door with my backpack.",
        vocab: ["frantic scramble", "wolf down porridge", "animated cartoons", "racing out the door"],
        tip: "Use the expressive idiom 'wolf down' and describe a playful morning scramble."
      },
      {
        id: "mt_q3",
        q: "Do you spend your mornings doing the same things on both weekends and weekdays?",
        model: "There is a stark contrast. Weekday mornings are disciplined and time-boxed for career productivity, whereas weekends are luxuriously slow—sleeping in, brewing artisan coffee, and taking long, unhurried strolls.",
        vocab: ["stark contrast", "time-boxed for productivity", "luxuriously slow", "unhurried strolls"],
        tip: "Contrast structured weekday mornings with luxuriously slow weekends."
      },
      {
        id: "mt_q4",
        q: "What is your morning routine?",
        model: "I start at six-thirty with hydration, ten minutes of mindful stretching, a refreshing shower, and twenty minutes of reading over a warm breakfast before launching into focused work.",
        vocab: ["hydration", "mindful stretching", "refreshing shower", "focused work"],
        tip: "Provide a smooth chronological outline of your morning habits."
      },
      {
        id: "mt_q5",
        q: "What do you usually do in the morning?",
        model: "My morning hours are reserved strictly for high-cognitive tasks—drafting complex documents or planning project strategies—when my mental battery is fully charged and free from notification fatigue.",
        vocab: ["high-cognitive tasks", "mental battery fully charged", "notification fatigue"],
        tip: "Highlight using peak morning energy for high-leverage intellectual tasks."
      }
    ]
  },
  {
    id: "hobby",
    category: "Hobby",
    badge: "January - August 2026",
    badgeType: "forecast",
    icon: "Smile",
    description: "Official Cambridge forecast topic analyzing recreational pastimes, intergenerational hobbies, and lifelong passions.",
    questions: [
      {
        id: "hb_q1",
        q: "Do you have any hobbies?",
        model: "I do. My principal creative outlet is landscape photography combined with trail running. Balancing the physical exertion of trail running with the patient artistic eye needed for photography provides wonderful mental equilibrium.",
        vocab: ["principal creative outlet", "landscape photography", "trail running", "physical exertion", "mental equilibrium"],
        tip: "Mention complementary hobbies that balance physical and artistic pursuits."
      },
      {
        id: "hb_q2",
        q: "Do you have the same hobbies as your family members?",
        model: "There is some overlap. My father and I share a mutual enthusiasm for tending to bonsai plants and gardening, whereas my siblings are far more inclined toward competitive esports and video gaming.",
        vocab: ["some overlap", "mutual enthusiasm", "tending to bonsai plants", "competitive esports"],
        tip: "Cite shared interests with one family member and contrasts with others."
      },
      {
        id: "hb_q3",
        q: "Did you have any hobbies when you were a child?",
        model: "As a youngster, I was utterly obsessed with building intricate Lego architectural models and assembling scale-model airplanes. That hobby fostered early spatial awareness and meticulous patience.",
        vocab: ["utterly obsessed with", "intricate Lego models", "scale-model airplanes", "spatial awareness", "meticulous patience"],
        tip: "Highlight early childhood hobbies and how they shaped adult cognitive skills."
      },
      {
        id: "hb_q4",
        q: "Do you have a hobby that you've had since childhood?",
        model: "Yes, sketching and freehand drawing. Although the medium has migrated from crayons to digital illustration tablets, sketching has remained an enduring therapeutic companion throughout my life.",
        vocab: ["freehand drawing", "migrated from crayons to digital", "enduring therapeutic companion"],
        tip: "Explain how the childhood hobby modernized as you grew into adulthood."
      }
    ]
  },
  {
    id: "sports-teams",
    category: "Sports teams",
    badge: "January - August 2026",
    badgeType: "forecast",
    icon: "Users",
    description: "Official Cambridge forecast topic evaluating spectator athletics, team dynamics versus individual sports, and athletic membership.",
    questions: [
      {
        id: "spt_q1",
        q: "Are team sports popular in your culture?",
        model: "Tremendously so. Football and basketball command massive followings across television broadcasts and neighborhood courts, functioning as powerful social glues that unite diverse demographics.",
        vocab: ["command massive followings", "neighborhood courts", "social glues", "unite diverse demographics"],
        tip: "Describe team sports as 'social glues that unite diverse demographics'."
      },
      {
        id: "spt_q2",
        q: "Do you like watching team games?",
        model: "I find them thrilling. The collaborative synergy, tactical positioning, and unpredictable momentum swings between two cohesive squads create dramatic tension that individual sports rarely duplicate.",
        vocab: ["collaborative synergy", "tactical positioning", "unpredictable momentum swings", "cohesive squads", "dramatic tension"],
        tip: "Highlight the drama of tactical teamwork and momentum shifts."
      },
      {
        id: "spt_q3",
        q: "What are the differences between team sports and individual sports?",
        model: "The core divergence lies in accountability and communication. Individual sports like tennis or marathon running place the entire psychological burden on a single athlete, whereas team sports necessitate collective trust, synchronized roles, and mutual encouragement.",
        vocab: ["core divergence", "accountability", "psychological burden", "collective trust", "synchronized roles"],
        tip: "Contrast the solitary mental burden of individual sports with shared team synchrony."
      },
      {
        id: "spt_q4",
        q: "Have you ever been part of a sports team?",
        model: "Yes, throughout high school I was an active member of our varsity basketball squad. Playing competitive matches instilled in me the value of selfless teamwork, strategic resilience, and graceful composure under pressure.",
        vocab: ["varsity squad", "competitive matches", "selfless teamwork", "strategic resilience", "graceful composure under pressure"],
        tip: "List valuable character traits: selfless teamwork, resilience, and composure."
      }
    ]
  },
  {
    id: "typing",
    category: "Typing",
    badge: "January - August 2026",
    badgeType: "forecast",
    icon: "Keyboard",
    description: "Official Cambridge forecast topic exploring touch typing, keyboard hardware, digital ergonomics, and speed improvement.",
    questions: [
      {
        id: "tp_q1",
        q: "Do you type on a desktop or laptop keyboard every day?",
        model: "Invariably, yes. Given my line of work, I spend hours typing lines of code, correspondence, and analytical reports on a tactile mechanical keyboard with ergonomic switches.",
        vocab: ["invariably, yes", "lines of code", "correspondence", "tactile mechanical keyboard", "ergonomic switches"],
        tip: "Mention hardware specifics: tactile mechanical keyboards and ergonomic switches."
      },
      {
        id: "tp_q2",
        q: "When did you learn how to type on a keyboard?",
        model: "I initially learned around the age of ten in elementary school computer classes, where gamified typing tutorials trained us in proper touch-typing ergonomics and home-row finger placement.",
        vocab: ["gamified typing tutorials", "touch-typing ergonomics", "home-row finger placement"],
        tip: "Use the technical typing terms 'home-row finger placement' and 'touch-typing'."
      },
      {
        id: "tp_q3",
        q: "How do you improve your typing?",
        model: "Consistent daily practice combined with occasional speed tests on online typing platforms. Minimizing looking down at the keys and focusing on rhythmic muscle memory is key to elevating words-per-minute.",
        vocab: ["consistent daily practice", "speed tests", "rhythmic muscle memory", "elevating words-per-minute"],
        tip: "Explain muscle memory and tracking words-per-minute (WPM)."
      }
    ]
  },
  {
    id: "walking",
    category: "Walking",
    badge: "January - August 2026",
    badgeType: "forecast",
    icon: "Footprints",
    description: "Official Cambridge forecast topic evaluating pedestrian habits, green park strolls, cognitive benefits, and aspirational hikes.",
    questions: [
      {
        id: "wk_q1",
        q: "Do you walk a lot?",
        model: "I make a conscious point to do so. I regularly hit eight to ten thousand steps daily by opting for staircases, walking during short errands, and taking brisk pedestrian strolls during lunch breaks.",
        vocab: ["conscious point", "eight to ten thousand steps", "brisk pedestrian strolls"],
        tip: "Cite realistic step metrics: 8,000 to 10,000 steps daily."
      },
      {
        id: "wk_q2",
        q: "Did you often go outside to have a walk when you were a child?",
        model: "Very frequently. Growing up in a tranquil neighborhood, neighborhood kids would stroll around the block, explore nearby wooded trails, and play outside until the streetlights flickered on.",
        vocab: ["tranquil neighborhood", "wooded trails", "streetlights flickered on"],
        tip: "Evoke nostalgia with the classic idiom 'until the streetlights flickered on'."
      },
      {
        id: "wk_q3",
        q: "Why do people like to walk in parks?",
        model: "Parks offer an unpolluted natural oasis away from vehicular traffic and urban din. Walking among trees and greenery lowers cortisol levels, encourages deep breathing, and provides safe pedestrian paths.",
        vocab: ["unpolluted natural oasis", "urban din", "lowers cortisol levels", "pedestrian paths"],
        tip: "Cite physiological benefits: lowering cortisol levels away from the urban din."
      },
      {
        id: "wk_q4",
        q: "Where would you like to take a long walk if you had the chance?",
        model: "I would relish hiking along the historic Camino de Santiago in northern Spain or walking through the dramatic coastal cliffs of the Scottish Highlands.",
        vocab: ["relish hiking along", "Camino de Santiago", "dramatic coastal cliffs", "Scottish Highlands"],
        tip: "Name world-renowned walking routes: Camino de Santiago or Scottish Highlands."
      },
      {
        id: "wk_q5",
        q: "Where have you gone for a walk lately?",
        model: "Just two evenings ago, I took a peaceful forty-minute walk along our municipal river promenade, watching dusk settle over the water and city lights reflect off the river.",
        vocab: ["peaceful walk", "municipal river promenade", "dusk settle over the water", "reflect off the river"],
        tip: "Describe a recent walk with sensory details of water and evening lights."
      }
    ]
  },
  {
    id: "buildings",
    category: "Buildings",
    badge: "January - August 2026",
    badgeType: "forecast",
    icon: "Building",
    description: "Official Cambridge forecast topic exploring architectural photography and landmark buildings.",
    questions: [
      {
        id: "bd_q1",
        q: "Do you take photos of buildings?",
        model: "Frequently when traveling. I am drawn to architectural geometry—capturing bold structural lines, intricate facade textures, and how glass skyscrapers reflect the changing sky at golden hour.",
        vocab: ["drawn to architectural geometry", "bold structural lines", "intricate facade textures", "golden hour"],
        tip: "Use photography terms: architectural geometry, facade textures, and golden hour."
      },
      {
        id: "bd_q2",
        q: "Is there a building that you would like to visit?",
        model: "I would love to witness the Sagrada Família in Barcelona. Antoni Gaudí's organic, nature-inspired stone canopy and breathtaking stained-glass illumination represent an unparalleled architectural marvel.",
        vocab: ["Sagrada Família", "organic nature-inspired", "stained-glass illumination", "architectural marvel"],
        tip: "Name a monumental world masterpiece like Gaudí's Sagrada Família."
      }
    ]
  },
  {
    id: "views",
    category: "Views",
    badge: "January - August 2026",
    badgeType: "forecast",
    icon: "Eye",
    description: "Official Cambridge forecast topic evaluating visual vantage points, photography, urban skylines vs rural panoramas.",
    questions: [
      {
        id: "vw_q1",
        q: "Do you like taking pictures of different views?",
        model: "Yes, capturing panoramic vistas is a regular habit of mine. A sweeping photographic view encapsulates the geographical spirit of a destination far better than a simple closeup snapshot.",
        vocab: ["panoramic vistas", "regular habit", "encapsulates the geographical spirit", "closeup snapshot"],
        tip: "Say 'panoramic vistas encapsulate the spirit of a destination'."
      },
      {
        id: "vw_q2",
        q: "Do you prefer views in urban areas or rural areas?",
        model: "While a glittering metropolitan skyline viewed from an observation deck is visually electrifying, I ultimately prefer rural vistas. An unobstructed horizon of misty mountain peaks or ocean waves brings profound inner tranquility.",
        vocab: ["glittering metropolitan skyline", "visually electrifying", "unobstructed horizon", "misty mountain peaks", "inner tranquility"],
        tip: "Contrast the electric stimulation of skylines with the tranquility of rural horizons."
      },
      {
        id: "vw_q3",
        q: "Do you prefer views in your own country or in other countries?",
        model: "I appreciate both, but foreign landscapes often hold greater novelty because exotic topography—such as volcanic fjords or desert dunes—contrasts dramatically with what I grew up seeing.",
        vocab: ["hold greater novelty", "exotic topography", "volcanic fjords", "contrasts dramatically"],
        tip: "Acknowledge homeland beauty while explaining the novelty of exotic topography."
      }
    ]
  },
  {
    id: "scenery",
    category: "Scenery",
    badge: "January - August 2026",
    badgeType: "forecast",
    icon: "Mountain",
    description: "Official Cambridge forecast topic exploring transit views, alpine vs maritime landscapes, and memorable vistas.",
    questions: [
      {
        id: "sc_q1",
        q: "Do you look out the window at the scenery when travelling by bus or car?",
        model: "Almost compulsively. Watching rolling hills, countryside villages, and shifting skies unfurl past the windowpane turns an ordinary road transit into an engaging cinematic journey.",
        vocab: ["almost compulsively", "rolling hills", "unfurl past the windowpane", "cinematic journey"],
        tip: "Use the vivid phrase 'unfurl past the windowpane like a cinematic journey'."
      },
      {
        id: "sc_q2",
        q: "Do you prefer the mountains or the sea?",
        model: "I lean slightly toward the sea. The rhythmic cadence of crashing ocean waves, the vastness of the maritime horizon, and the fresh coastal breeze offer an unmatched sensory balm.",
        vocab: ["rhythmic cadence", "crashing ocean waves", "maritime horizon", "sensory balm"],
        tip: "Use sensory phrases: 'rhythmic cadence of waves' and 'sensory balm'."
      },
      {
        id: "sc_q3",
        q: "What are the most beautiful sights you have seen while travelling?",
        model: "Without hesitation, watching the sunrise illuminate the snow-capped Himalayan peaks, turning the crags into brilliant shades of amber and gold against a crisp cerulean sky.",
        vocab: ["without hesitation", "snow-capped peaks", "crags", "amber and gold", "cerulean sky"],
        tip: "Paint a vivid color palette: amber, gold, cerulean sky."
      },
      {
        id: "sc_q4",
        q: "Do you like to take pictures of good scenery?",
        model: "I do, but I try not to let photography detract from the present moment. I snap a couple of thoughtful landscape compositions and then deliberately pocket my phone to absorb the scenery with my own eyes.",
        vocab: ["present moment", "thoughtful landscape compositions", "deliberately pocket my phone", "absorb with my own eyes"],
        tip: "Show mindfulness: snapping a few compositions, then soaking in the view without screens."
      }
    ]
  },
  {
    id: "childhood-activities",
    category: "Childhood activities",
    badge: "January - August 2026",
    badgeType: "forecast",
    icon: "Sparkles",
    description: "Official Cambridge forecast topic evaluating childhood autonomy, social play, outdoor games, and nostalgia.",
    questions: [
      {
        id: "ca_q1",
        q: "Did you prefer to do activities alone or with a group of people when you were a child?",
        model: "I naturally preferred group activities. Playing team sports, building outdoor forts, and riding bicycles with neighborhood friends created exhilarating adventures that solitary play could never match.",
        vocab: ["naturally preferred", "building outdoor forts", "neighborhood friends", "exhilarating adventures"],
        tip: "Mention specific childhood games: building outdoor forts and neighborhood biking."
      },
      {
        id: "ca_q2",
        q: "What did you enjoy doing as a child?",
        model: "I relished hands-on exploration—climbing trees, constructing elaborate treehouses, and playing hide-and-seek outdoors until sundown, alongside sketching cartoons on rainy afternoons.",
        vocab: ["relished hands-on exploration", "constructing elaborate treehouses", "hide-and-seek", "sketching cartoons"],
        tip: "Contrast energetic outdoor games with creative rainy-day sketching."
      },
      {
        id: "ca_q3",
        q: "Did you enjoy your childhood?",
        model: "Immensely. I was fortunate to experience an idyllic childhood blessed with loving family support, ample outdoor freedom, and virtually zero exposure to the digital smartphone pressures modern kids face.",
        vocab: ["idyllic childhood", "ample outdoor freedom", "digital smartphone pressures"],
        tip: "Praise the simple joys of a pre-smartphone childhood."
      }
    ]
  },
  {
    id: "stages-in-life",
    category: "Stages in life",
    badge: "January - August 2026",
    badgeType: "forecast",
    icon: "Clock",
    description: "Official Cambridge forecast topic examining life milestones, happiness demographics, present satisfaction, and 5-year visions.",
    questions: [
      {
        id: "sl_q1",
        q: "How do people remember each stage of their lives?",
        model: "People preserve life chapters through photographs, cherished keepsakes, and pivotal milestones like graduations, marriages, and career pivots, alongside evocative nostalgia triggered by music.",
        vocab: ["preserve life chapters", "pivotal milestones", "career pivots", "evocative nostalgia"],
        tip: "Mention photos, milestone celebrations, and musical nostalgia."
      },
      {
        id: "sl_q2",
        q: "At what age do you think people are the happiest?",
        model: "Research often highlights a U-shaped curve: early youth enjoys blissful carefreeness, followed by mid-life career pressures, and a resurgence of deep contentment in retirement when obligations subside.",
        vocab: ["U-shaped curve", "blissful carefreeness", "resurgence of contentment", "obligations subside"],
        tip: "Cite the sociological 'U-shaped happiness curve'."
      },
      {
        id: "sl_q3",
        q: "Do you enjoy being the age you are now?",
        model: "I genuinely do. I enjoy an optimal intersection of physical vigor, personal independence, and intellectual clarity without yet shouldering the severe physical frailties of elderhood.",
        vocab: ["optimal intersection", "physical vigor", "personal independence", "intellectual clarity"],
        tip: "Praise the sweet spot: physical vigor combined with personal autonomy."
      },
      {
        id: "sl_q4",
        q: "What did you often do with your friends in your childhood?",
        model: "We spent endless hours playing neighborhood soccer, trading collectible cards, and sharing fabricated spooky stories during summer sleepovers.",
        vocab: ["endless hours", "collectible cards", "fabricated spooky stories", "summer sleepovers"],
        tip: "Mention nostalgic games: trading cards and spooky sleepover stories."
      },
      {
        id: "sl_q5",
        q: "Do you have any plans for the next five years?",
        model: "Professionally, I aim to establish senior leadership in my technical field; personally, I plan to achieve fluency in a third language and travel across three new continents.",
        vocab: ["senior leadership", "technical field", "achieve fluency", "new continents"],
        tip: "Provide both a clear professional aspiration and an enriching personal goal."
      },
      {
        id: "sl_q6",
        q: "What do you think is the most important thing at the moment?",
        model: "Consolidating core competencies and maintaining physical and mental health. With rapid economic and technological shifts, adaptability and grounded well-being are paramount.",
        vocab: ["consolidating core competencies", "grounded well-being", "paramount", "adaptability"],
        tip: "Emphasize health, adaptability, and mastery of core skills."
      }
    ]
  },
  {
    id: "daily-routine",
    category: "Daily routine",
    badge: "January - August 2026",
    badgeType: "old",
    icon: "Clock",
    description: "Archived forecast topic examining study routines, diurnal peaks, schedule flexibility, and sleep habits.",
    questions: [
      {
        id: "dr_q1",
        q: "Do you think it's important to have a daily routine for your study?",
        model: "Indispensably so. An established study routine automates self-discipline and removes the cognitive friction of deciding what or when to study, fostering compounding academic gains.",
        vocab: ["indispensably so", "automates self-discipline", "cognitive friction", "compounding gains"],
        tip: "Use the behavioral term 'automates self-discipline and removes cognitive friction'."
      },
      {
        id: "dr_q2",
        q: "How do you organise your study time?",
        model: "I implement the Pomodoro technique—twenty-five minutes of laser-focused, distraction-free study interspersed with five-minute restorative breathers to sustain high mental acuity.",
        vocab: ["Pomodoro technique", "laser-focused study", "interspersed with", "restorative breathers", "mental acuity"],
        tip: "Cite the Pomodoro technique and restorative intervals."
      },
      {
        id: "dr_q3",
        q: "What is your daily study routine?",
        model: "I tackle the most intellectually demanding concepts first thing in the morning when my mind is sharpest, reserving lighter review, vocabulary drills, and reading for evening hours.",
        vocab: ["intellectually demanding", "mind is sharpest", "lighter review", "vocabulary drills"],
        tip: "Explain the 'eat that frog' principle: hardest topics in the morning."
      },
      {
        id: "dr_q4",
        q: "Do you ever change your plans?",
        model: "Frequently, as life is inherently dynamic. I build thirty-minute buffer slots into my schedule to absorb unforeseen emergencies without derailing my primary objectives.",
        vocab: ["inherently dynamic", "buffer slots", "unforeseen emergencies", "primary objectives"],
        tip: "Say you build in 'buffer slots' to stay adaptable."
      },
      {
        id: "dr_q5",
        q: "Have you ever changed your routine?",
        model: "Yes, I recently phased out late-night cramming in favor of waking at dawn. Shifting my study hours to the morning radically elevated my concentration and reduced burnout.",
        vocab: ["phased out late-night cramming", "waking at dawn", "radically elevated", "reduced burnout"],
        tip: "Cite a positive change: switching from late-night studying to dawn focus."
      },
      {
        id: "dr_q6",
        q: "What's your favourite time of the day?",
        model: "Early evening around sunset, when work obligations conclude and the soft golden light signals a transition into peaceful leisure, dining, and deep conversation.",
        vocab: ["early evening sunset", "soft golden light", "peaceful leisure", "deep conversation"],
        tip: "Describe the transitional magic of early sunset."
      },
      {
        id: "dr_q7",
        q: "Do you go to sleep early or stay up late?",
        model: "I adhere to an early-to-bed philosophy, usually turning off lights by ten-thirty to ensure seven to eight hours of restorative REM sleep.",
        vocab: ["early-to-bed philosophy", "turning off lights", "restorative REM sleep"],
        tip: "Use sleep science terms like 'restorative REM sleep'."
      },
      {
        id: "dr_q8",
        q: "Do you often stay up late?",
        model: "Rarely nowadays. Staying up past midnight inevitably leaves me groggy the following morning, impairing my cognitive sharpness and productivity.",
        vocab: ["rarely nowadays", "groggy the following morning", "impairing cognitive sharpness"],
        tip: "Explain the negative consequence of grogginess and impaired cognitive function."
      }
    ]
  }
];
