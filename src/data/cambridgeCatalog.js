/**
 * src/data/cambridgeCatalog.js
 *
 * Client Cambridge IELTS Academic Catalog (Tests 1 to 16).
 * Powers the Cambridge test explorer for Reading, Listening, and Writing.
 */

export const CAMBRIDGE_TESTS = [
  { test: 1, year: 2026, tag: 'Practice Test 1', badge: 'Latest', difficulty: 'Standard' },
  { test: 2, year: 2026, tag: 'Practice Test 2', badge: 'Latest', difficulty: 'Standard' },
  { test: 3, year: 2025, tag: 'Practice Test 3', badge: 'New', difficulty: 'Standard' },
  { test: 4, year: 2025, tag: 'Practice Test 4', badge: 'New', difficulty: 'Standard' },
  { test: 5, year: 2024, tag: 'Practice Test 5', badge: 'Popular', difficulty: 'Standard' },
  { test: 6, year: 2024, tag: 'Practice Test 6', badge: 'Popular', difficulty: 'Standard' },
  { test: 7, year: 2023, tag: 'Practice Test 7', badge: 'Popular', difficulty: 'Standard' },
  { test: 8, year: 2023, tag: 'Practice Test 8', badge: 'Popular', difficulty: 'Standard' },
  { test: 9, year: 2022, tag: 'Practice Test 9', badge: 'Standard', difficulty: 'Standard' },
  { test: 10, year: 2022, tag: 'Practice Test 10', badge: 'Standard', difficulty: 'Standard' },
  { test: 11, year: 2021, tag: 'Practice Test 11', badge: 'Standard', difficulty: 'Standard' },
  { test: 12, year: 2021, tag: 'Practice Test 12', badge: 'Standard', difficulty: 'Standard' },
  { test: 13, year: 2020, tag: 'Practice Test 13', badge: 'Classic', difficulty: 'Standard' },
  { test: 14, year: 2020, tag: 'Practice Test 14', badge: 'Classic', difficulty: 'Standard' },
  { test: 15, year: 2019, tag: 'Practice Test 15', badge: 'Foundation', difficulty: 'Standard' },
  { test: 16, year: 2019, tag: 'Practice Test 16', badge: 'Foundation', difficulty: 'Standard' },
];

// Backward compatibility alias for any component still importing CAMBRIDGE_BOOKS
export const CAMBRIDGE_BOOKS = CAMBRIDGE_TESTS.map((t) => ({
  book: t.test,
  ...t,
}));

const READING_TOPICS_POOL = [
  { p1: 'The Evolution of Maritime Navigation Instruments', p2: 'Bioluminescence and Deep-Sea Chemical Signalling', p3: 'Cognitive Architecture of Bilingual Memory Retrieval' },
  { p1: 'Agricultural Terracing in Pre-Columbian Civilizations', p2: 'Urban Heat Island Mitigation and Microclimates', p3: 'The Neural Substrates of Abstract Musical Cognition' },
  { p1: 'Subterranean Aqueducts and Ancient Hydrology', p2: 'Avian Magnetoreception and Long-Distance Migration', p3: 'Linguistic Relativity: Language Structure and Spatial Reasoning' },
  { p1: 'The Archaeological Re-evaluation of Neolithic Flint Mining', p2: 'Synthetic Photosynthesis and Carbon Capture Materials', p3: 'Neuroplasticity and Semantic Processing in Later Life' },
  { p1: 'Deep-Ocean Hydrothermal Vents and Extremophile Life', p2: 'Early Urban Planning in the Indus Valley Civilization', p3: 'Quantum Foundations of Biological Olfaction' },
  { p1: 'Historical Dynamics of Silk Road Caravan Economies', p2: 'Glacial Hydrology and Alpine Meltwater Systems', p3: 'Computational Linguistics and Decipherment of Lost Scripts' },
  { p1: 'Biomimetic Architectural Engineering in Arid Climates', p2: 'The Evolutionary Genetics of Cetacean Diving Adaptations', p3: 'Metacognition and Memory Consolidation in Deep Sleep' },
  { p1: 'Paleoclimatology and Speleothem Isotope Analysis', p2: 'Renewable Microgrid Infrastructure in Island Communities', p3: 'The Cognitive Mechanics of Visual Optical Illusions' },
];

const LISTENING_TOPICS_POOL = [
  { p1: 'International Student Accommodation & Lease Consultation', p2: 'Maritime Heritage Museum Tour & Interactive Exhibits', p3: 'Postgraduate Research Seminar on Renewable Energy Grids', p4: 'Academic Lecture: Cetacean Acoustic Communication Pathways' },
  { p1: 'Community Sports Complex Membership & Fitness Assessment', p2: 'City Botanical Gardens Orientation & Conservation Trails', p3: 'Environmental Biology Field Trip Planning Tutorial', p4: 'Academic Lecture: Subterranean Fungal Networks in Forest Ecosystems' },
  { p1: 'Airport Express Shuttle & Group Travel Reservation', p2: 'Local Historic Theatre Volunteer Briefing', p3: 'Undergraduate Psychology Project on Memory Consolidation', p4: 'Academic Lecture: Extreme Atmospheric Chemistry on Gas Giant Exoplanets' },
  { p1: 'City Public Library Digital Archive Access Registration', p2: 'Community Wind Farm Public Consultation Briefing', p3: 'Architecture Tutorial on Sustainable Biomimetic Urban Facades', p4: 'Academic Lecture: The Evolutionary Emergence of Symbolic Art in Early Hominids' },
  { p1: 'Campus Bicycle Scheme Registration & Safety Briefing', p2: 'Wildlife Sanctuary Volunteer Orientation & Animal Care', p3: 'Geology Field Survey Data Synthesis Seminar', p4: 'Academic Lecture: Deep Crustal Seismology and Tectonic Subduction Zones' },
  { p1: 'Language Exchange Partner Registration & Level Assessment', p2: 'Local Hydroelectric Station Educational Visitor Center', p3: 'Biomedical Engineering Team Design Review Tutorial', p4: 'Academic Lecture: Bio-Acoustic Signalling in Neotropical Bird Canopy Communities' },
  { p1: 'University Medical Center Health Insurance Registration', p2: 'Regional Observatory Public Stargazing Tour Briefing', p3: 'Environmental Chemistry Estuary Salinity Presentation Review', p4: 'Academic Lecture: Volcanic Ash Dispersion and Global Paleoclimatic Perturbations' },
  { p1: 'Community Art Workshop Studio Booking & Material Consultation', p2: 'Coastal Marine Reserve Guided Kayak Trail Orientation', p3: 'Robotics Laboratory Autonomous Rover Project Review', p4: 'Academic Lecture: Neural Entrainment and Auditory Processing of Complex Rhythm' },
];

const WRITING_TOPICS_POOL = [
  {
    t1: { type: 'Bar Chart', title: 'Global Renewable Energy Investment (2018–2024)' },
    t2: { type: 'Opinion / Discursive', title: 'AI Automation & The Future of Human Employment' },
  },
  {
    t1: { type: 'Line Graph', title: 'Freshwater Extraction Volumes in Three Continents' },
    t2: { type: 'Problem & Solution', title: 'Metropolitan Housing Affordability & Urban Overcrowding' },
  },
  {
    t1: { type: 'Table', title: 'Higher Education Enrolment & Starting Salary Disparity' },
    t2: { type: 'Discussion / Opinion', title: 'Corporate Regulations vs Individual Environmental Action' },
  },
  {
    t1: { type: 'Process Diagram', title: 'Hydrothermal Geothermal Power Station Cycle' },
    t2: { type: 'Agree or Disagree', title: 'Cultural Heritage Preservation in a Globalized Economy' },
  },
  {
    t1: { type: 'Pie Charts', title: 'Energy Generation Mix Across European Nations (2015 vs 2025)' },
    t2: { type: 'Advantages & Disadvantages', title: 'Remote Online Working & Urban Depopulation' },
  },
  {
    t1: { type: 'Map Comparison', title: 'Coastal Town Waterfront Redevelopment Scheme (2010–2025)' },
    t2: { type: 'Two-Part Question', title: 'Rising Consumer Packaging Waste & Corporate Responsibility' },
  },
  {
    t1: { type: 'Bar Chart', title: 'Modes of Commuter Transport in Five Metropolitan Hubs' },
    t2: { type: 'Opinion / Discursive', title: 'Compulsory Physical Education in Secondary School Curricula' },
  },
  {
    t1: { type: 'Line Graph', title: 'Global Electric Vehicle Market Share Projections' },
    t2: { type: 'Problem & Solution', title: 'Youth Mental Health and Digital Social Media Saturation' },
  },
];

/**
 * Returns test configuration and sections for a specific test number (1 to 16)
 */
export function getCambridgeTestDetails(skill = 'reading', testNum = 1) {
  const isReading = skill === 'reading';
  const isWriting = skill === 'writing';

  const fullId = `cambridge_test_${testNum}_${skill}`;

  let sections = [];
  let durationMinutes = 60;
  let totalQuestions = 40;
  let title = `Cambridge Academic ${isReading ? 'Reading' : isWriting ? 'Writing' : 'Listening'} · Test ${testNum}`;

  if (isReading) {
    const topicsIndex = (testNum * 7) % READING_TOPICS_POOL.length;
    const topics = READING_TOPICS_POOL[topicsIndex];
    durationMinutes = 60;
    totalQuestions = 40;
    sections = [
      { number: 1, label: 'Passage 1', title: topics.p1, questionsCount: 13, timeMinutes: 20, drillId: `${fullId}_sec_1` },
      { number: 2, label: 'Passage 2', title: topics.p2, questionsCount: 13, timeMinutes: 20, drillId: `${fullId}_sec_2` },
      { number: 3, label: 'Passage 3', title: topics.p3, questionsCount: 14, timeMinutes: 20, drillId: `${fullId}_sec_3` },
    ];
  } else if (isWriting) {
    const topicsIndex = (testNum * 13) % WRITING_TOPICS_POOL.length;
    const topics = WRITING_TOPICS_POOL[topicsIndex];
    durationMinutes = 60;
    totalQuestions = 2;
    sections = [
      { number: 1, label: 'Task 1', title: `${topics.t1.type}: ${topics.t1.title}`, questionsCount: 1, timeMinutes: 20, minWords: 150, drillId: `${fullId}_task_1` },
      { number: 2, label: 'Task 2', title: `${topics.t2.type}: ${topics.t2.title}`, questionsCount: 1, timeMinutes: 40, minWords: 250, drillId: `${fullId}_task_2` },
    ];
  } else {
    // listening
    const topicsIndex = (testNum * 11) % LISTENING_TOPICS_POOL.length;
    const topics = LISTENING_TOPICS_POOL[topicsIndex];
    durationMinutes = 32;
    totalQuestions = 40;
    sections = [
      { number: 1, label: 'Part 1', title: topics.p1, questionsCount: 10, timeMinutes: 7, drillId: `${fullId}_sec_1` },
      { number: 2, label: 'Part 2', title: topics.p2, questionsCount: 10, timeMinutes: 7, drillId: `${fullId}_sec_2` },
      { number: 3, label: 'Part 3', title: topics.p3, questionsCount: 10, timeMinutes: 8, drillId: `${fullId}_sec_3` },
      { number: 4, label: 'Part 4', title: topics.p4, questionsCount: 10, timeMinutes: 8, drillId: `${fullId}_sec_4` },
    ];
  }

  return {
    testNumber: testNum,
    fullId,
    title,
    durationMinutes,
    totalQuestions,
    sections,
  };
}

/**
 * Backward compatibility helper for getCambridgeBookTests
 */
export function getCambridgeBookTests(skill = 'reading', bookNumber = 1) {
  // If called with bookNumber 1..16, return details for that test
  const testDetails = getCambridgeTestDetails(skill, bookNumber);
  return [testDetails];
}
