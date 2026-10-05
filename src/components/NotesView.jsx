import React, { useState } from 'react';
import { 
  Bookmark, 
  Trash2, 
  Plus, 
  Search, 
  RotateCw, 
  Layers, 
  Check, 
  Sparkles,
  Volume2,
  BookOpen,
  Brain,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Mic,
  Flame,
  ArrowRight,
  HelpCircle,
  FileText
} from 'lucide-react';

const INITIAL_GRAMMAR_ERRORS = [
  {
    id: 'g_1',
    source: 'Speaking Studio — Part 2 Drill',
    category: 'Conditionals',
    error: 'If I would have more time, I will travel to other countries.',
    upgrade: 'If I had more time, I would travel to other countries.',
    rule: "Second Conditional for hypothetical desires requires Past Simple in the 'if' clause ('If I had...') and 'would + infinitive' in the main clause. Never put 'would' directly inside the 'if' condition.",
    bandTip: 'Band 8.0+ examiners listen specifically for clean conditional clause tense balance without modal slippage.'
  },
  {
    id: 'g_2',
    source: 'Mock Exam — Part 1 Hometown',
    category: 'Tense Harmony',
    error: 'I have been living in this city since five years.',
    upgrade: 'I have been living in this city for five years. / I have lived here since 2021.',
    rule: "Use 'for' with periods of duration ('for 5 years', 'for a decade') and 'since' strictly with fixed anchor time-points ('since 2021', 'since I graduated').",
    bandTip: 'Tense preposition confusion is a classic Band 6.0 marker. Mastering for/since locks in Band 7.5+ grammatical accuracy.'
  },
  {
    id: 'g_3',
    source: 'Speaking Studio — Part 3 Society',
    category: 'Subject-Verb',
    error: 'Most of people in my country prefers using private vehicles.',
    upgrade: 'Most people in my country prefer using private vehicles.',
    rule: "Say 'most people' directly (not 'most of people'). Also, 'people' is plural, so it takes the plural verb 'prefer' rather than 'prefers'.",
    bandTip: 'Unnecessary prepositions before collective nouns instantly weaken lexical fluency.'
  },
  {
    id: 'g_4',
    source: 'Speaking Studio — Part 2 Event',
    category: 'Syntax & Clauses',
    error: 'Although it was raining heavily, but we decided to go hiking anyway.',
    upgrade: 'Although it was raining heavily, we decided to go hiking anyway.',
    rule: "Subordinating conjunctions like 'Although' or 'Even though' already bind the dependent clause. Introducing 'but' creates a duplicate conjunction error.",
    bandTip: 'Single-conjunction complex sentences prove mature syntactic control.'
  },
  {
    id: 'g_5',
    source: 'Mock Exam — Part 2 Mentor',
    category: 'Verb Complementation',
    error: 'My professor explained me how to conduct empirical research.',
    upgrade: 'My professor explained to me how to conduct empirical research.',
    rule: "'Explain' is a ditransitive prepositional verb: you explain something to someone, not 'explain someone something'.",
    bandTip: "Reporting verbs like explain, suggest, describe, and recommend always require the preposition 'to' before the recipient."
  }
];

const INITIAL_PRONUNCIATION_MISTAKES = [
  {
    id: 'p_1',
    word: 'Photography',
    ipa: '/fəˈtɒɡ.rə.fi/',
    category: 'Word Stress',
    source: 'Speaking Studio — Part 1 Hobbies',
    mistake: 'Misplaced primary stress on 1st syllable: PHO-to-graphy (/ˈfoʊ.tə.ɡræf.i/)',
    correction: 'Primary stress shifts to 2nd syllable: pho-TOG-ra-phy (/fəˈtɒɡ.rə.fi/) with weakened first schwa.',
    tip: 'In word families, stress moves: PHOtograph (1st) → phoTOGraphy (2nd) → photoGRAPHic (3rd).'
  },
  {
    id: 'p_2',
    word: 'Comfortable',
    ipa: '/ˈkʌmft.ə.bəl/',
    category: 'Vowel Reduction',
    source: 'Mock Exam — Part 1 Accommodation',
    mistake: 'Over-enunciating all 4 syllables heavily: com-FOR-ta-ble (/kəmˈfɔːr.tə.bəl/)',
    correction: 'Natural 3-syllable elision with primary stress on 1st: COMF-ter-ble (/ˈkʌmft.ə.bəl/)',
    tip: 'Native speakers elide the middle unstressed vowel entirely to sound effortless and fluid.'
  },
  {
    id: 'p_3',
    word: 'As a matter of fact',
    ipa: '/æz.əˈmæt.ər.əv.fækt/',
    category: 'Connected Speech',
    source: 'Speaking Studio — Part 3 Discourse',
    mistake: 'Staccato word-by-word separation with hard pauses between words.',
    correction: 'Smooth catenation: consonant-to-vowel linking /æz-ə-mæt-ər-əv-fækt/ without choppy stops.',
    tip: 'Examiner Criterion for Band 8+ Pronunciation explicitly rewards smooth phrase-level linking.'
  },
  {
    id: 'p_4',
    word: 'Colleague',
    ipa: '/ˈkɒl.iːɡ/',
    category: 'Traps',
    source: 'Mock Exam — Part 2 Work & Study',
    mistake: "Confusing with 'college' (/ˈkɒl.ɪdʒ/) or stressing second syllable (/kəˈliːɡ/).",
    correction: "Crisp first-syllable stress with a hard final /ɡ/: 'KOL-eeg' (/ˈkɒl.iːɡ/).",
    tip: "A coworker is a 'colleague' (/ˈkɒl.iːɡ/); an educational institution is a 'college' (/ˈkɒl.ɪdʒ/)."
  },
  {
    id: 'p_5',
    word: 'Development',
    ipa: '/dɪˈvel.əp.mənt/',
    category: 'Word Stress',
    source: 'Speaking Studio — Part 3 Technology',
    mistake: 'Stress placed on 1st syllable: DE-vel-op-ment (/ˈdeɪ.və.lɒp.mənt/)',
    correction: 'Weak reduced initial /dɪ/ with strong primary stress on 2nd syllable: dih-VEL-op-ment.',
    tip: 'Words ending in -ment maintain the exact stress position of the root verb (de-VEL-op → de-VEL-op-ment).'
  }
];

export default function NotesView({ notes = [], onAddNote, onDeleteNote, onOpenSurvival }) {
  // Navigation between the Revise Boxes ('hub' | 'notes' | 'grammar' | 'pronunciation')
  const [activeBox, setActiveBox] = useState('hub');

  // Notes Search & Filter state
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [flashcardMode, setFlashcardMode] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);

  // Grammar practice errors state
  const [grammarErrors, setGrammarErrors] = useState(() => {
    try {
      const saved = localStorage.getItem('cishya_speaking_grammar_errors');
      return saved ? JSON.parse(saved) : INITIAL_GRAMMAR_ERRORS;
    } catch (e) {
      return INITIAL_GRAMMAR_ERRORS;
    }
  });
  const [grammarFilter, setGrammarFilter] = useState('all');
  const [grammarSearch, setGrammarSearch] = useState('');
  const [savedGrammarStatus, setSavedGrammarStatus] = useState({});

  // Pronunciation practice errors state
  const [pronunciationMistakes, setPronunciationMistakes] = useState(() => {
    try {
      const saved = localStorage.getItem('cishya_speaking_pronunciation_errors');
      return saved ? JSON.parse(saved) : INITIAL_PRONUNCIATION_MISTAKES;
    } catch (e) {
      return INITIAL_PRONUNCIATION_MISTAKES;
    }
  });
  const [pronounceFilter, setPronounceFilter] = useState('all');
  const [pronounceSearch, setPronounceSearch] = useState('');
  const [savedPronounceStatus, setSavedPronounceStatus] = useState({});

  // New Note Form State
  const [newTopic, setNewTopic] = useState('');
  const [newText, setNewText] = useState('');
  const [newMeaning, setNewMeaning] = useState('');
  const [newType, setNewType] = useState('Vocabulary');

  const filteredNotes = notes.filter(n => {
    const matchesFilter = activeFilter === 'all' || n.type?.toLowerCase().includes(activeFilter.toLowerCase());
    const matchesSearch = 
      n.text?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.meaning?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.topic?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const filteredGrammar = grammarErrors.filter(g => {
    const matchesFilter = grammarFilter === 'all' || g.category.toLowerCase().includes(grammarFilter.toLowerCase());
    const matchesSearch = 
      g.error.toLowerCase().includes(grammarSearch.toLowerCase()) ||
      g.upgrade.toLowerCase().includes(grammarSearch.toLowerCase()) ||
      g.rule.toLowerCase().includes(grammarSearch.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const filteredPronounce = pronunciationMistakes.filter(p => {
    const matchesFilter = pronounceFilter === 'all' || p.category.toLowerCase().includes(pronounceFilter.toLowerCase());
    const matchesSearch = 
      p.word.toLowerCase().includes(pronounceSearch.toLowerCase()) ||
      p.mistake.toLowerCase().includes(pronounceSearch.toLowerCase()) ||
      p.correction.toLowerCase().includes(pronounceSearch.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleCreateNote = (e) => {
    e.preventDefault();
    if (!newText.trim()) return;

    onAddNote({
      id: 'custom_' + Date.now(),
      topic: newTopic.trim() || 'General Notes',
      type: newType,
      text: newText.trim(),
      meaning: newMeaning.trim(),
      savedAt: new Date().toLocaleDateString()
    });

    setNewTopic('');
    setNewText('');
    setNewMeaning('');
    setShowAddModal(false);
  };

  const speakText = (txt) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(txt);
    utt.rate = 0.92;
    window.speechSynthesis.speak(utt);
  };

  const handleSaveGrammarToNotes = (item) => {
    if (onAddNote) {
      onAddNote({
        id: 'gram_note_' + Date.now(),
        topic: `Grammar Fix: ${item.category}`,
        type: 'Grammar Upgrade',
        text: item.upgrade,
        meaning: `Error: "${item.error}" — ${item.rule}`,
        example: item.bandTip,
        savedAt: new Date().toLocaleDateString()
      });
      setSavedGrammarStatus(prev => ({ ...prev, [item.id]: true }));
      setTimeout(() => {
        setSavedGrammarStatus(prev => ({ ...prev, [item.id]: false }));
      }, 2500);
    }
  };

  const handleSavePronounceToNotes = (item) => {
    if (onAddNote) {
      onAddNote({
        id: 'pron_note_' + Date.now(),
        topic: `Pronunciation: ${item.word}`,
        type: 'Phonology Fix',
        text: `${item.word} ${item.ipa}`,
        meaning: `Correction: ${item.correction}`,
        example: `Avoid: ${item.mistake} | Tip: ${item.tip}`,
        savedAt: new Date().toLocaleDateString()
      });
      setSavedPronounceStatus(prev => ({ ...prev, [item.id]: true }));
      setTimeout(() => {
        setSavedPronounceStatus(prev => ({ ...prev, [item.id]: false }));
      }, 2500);
    }
  };

  return (
    <div className="container-max" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
      
      {/* =========================================================================
          SECTION 1: THE 3 BOXES HUB OVERVIEW (DEFAULT VIEW)
          ========================================================================= */}
      {activeBox === 'hub' && (
        <div>
          {/* Hero Header */}
          <div style={{ marginBottom: '2.5rem', textAlign: 'center', maxWidth: '780px', margin: '0 auto 2.75rem auto' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.65rem' }}>
              <span className="glass-badge" style={{ color: 'var(--accent-cyan)', borderColor: 'rgba(56, 189, 248, 0.45)' }}>
                <Sparkles size={13} /> Active Recall & Diagnostics
              </span>
              <span className="glass-badge">
                4 Mastery Pillars
              </span>
            </div>
            <h1 style={{ fontSize: '2.3rem', fontWeight: 900, letterSpacing: '-0.02em', color: 'var(--text-main)', marginBottom: '0.65rem' }}>
              Revise & Polish Hub
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.98rem', lineHeight: 1.6 }}>
              Consolidate your personalized golden notes, eliminate spoken grammar slips, refine native phonology, and test sudden-death fluency under pressure.
            </p>
          </div>

          {/* The 4 Core Boxes Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
            
            {/* BOX 1: GOLDEN NOTES */}
            <div 
              onClick={() => setActiveBox('notes')}
              className="glass-panel"
              style={{
                padding: '2rem 1.75rem',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '310px',
                position: 'relative',
                transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <div style={{ 
                    width: '48px', 
                    height: '48px', 
                    borderRadius: '1rem', 
                    background: 'linear-gradient(135deg, rgba(251, 191, 36, 0.25), rgba(245, 158, 11, 0.35))',
                    border: '1.5px solid rgba(251, 191, 36, 0.6)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 0 20px rgba(251, 191, 36, 0.3)'
                  }}>
                    <Bookmark size={24} color="#fbbf24" />
                  </div>
                  <span className="glass-badge" style={{ color: '#fbbf24', borderColor: 'rgba(251, 191, 36, 0.5)' }}>
                    <span style={{ color: '#ef4444', fontWeight: 800 }}>{notes.length}</span> Stashed Items
                  </span>
                </div>

                <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.65rem' }}>
                  Golden Notes
                </h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.55 }}>
                  Access your stashed idioms, collocations, Part 2 opening hooks, and custom AI examiner answers with active recall flashcard mode.
                </p>
              </div>

              <div style={{ marginTop: '1.5rem', paddingTop: '1.15rem', borderTop: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#fbbf24' }}>
                  Open Notes & Flashcards
                </span>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(251, 191, 36, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ArrowRight size={16} color="#fbbf24" />
                </div>
              </div>
            </div>

            {/* BOX 2: GRAMMAR ERRORS */}
            <div 
              onClick={() => setActiveBox('grammar')}
              className="glass-panel"
              style={{
                padding: '2rem 1.75rem',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '310px',
                position: 'relative',
                transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <div style={{ 
                    width: '48px', 
                    height: '48px', 
                    borderRadius: '1rem', 
                    background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.25), rgba(129, 140, 248, 0.35))',
                    border: '1.5px solid rgba(129, 140, 248, 0.6)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 0 20px rgba(129, 140, 248, 0.3)'
                  }}>
                    <FileText size={24} color="#818cf8" />
                  </div>
                  <span className="glass-badge" style={{ color: '#818cf8', borderColor: 'rgba(129, 140, 248, 0.5)' }}>
                    <span style={{ color: '#ef4444', fontWeight: 800 }}>{grammarErrors.length}</span> Speaking Errors
                  </span>
                </div>

                <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.65rem' }}>
                  Speaking Grammar
                </h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.55 }}>
                  Review spoken tense slippages, conditional syntax errors, and missing prepositions captured during your speaking drills with Band 8.5+ upgrades.
                </p>
              </div>

              <div style={{ marginTop: '1.5rem', paddingTop: '1.15rem', borderTop: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#818cf8' }}>
                  Review Grammar Fixes
                </span>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(129, 140, 248, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ArrowRight size={16} color="#818cf8" />
                </div>
              </div>
            </div>

            {/* BOX 3: PRONUNCIATION MISTAKES */}
            <div 
              onClick={() => setActiveBox('pronunciation')}
              className="glass-panel"
              style={{
                padding: '2rem 1.75rem',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '310px',
                position: 'relative',
                transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <div style={{ 
                    width: '48px', 
                    height: '48px', 
                    borderRadius: '1rem', 
                    background: 'linear-gradient(135deg, rgba(244, 63, 94, 0.25), rgba(251, 113, 133, 0.35))',
                    border: '1.5px solid rgba(251, 113, 133, 0.6)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 0 20px rgba(244, 63, 94, 0.3)'
                  }}>
                    <Mic size={24} color="#fb7185" />
                  </div>
                  <span className="glass-badge" style={{ color: '#fb7185', borderColor: 'rgba(251, 113, 133, 0.5)' }}>
                    {pronunciationMistakes.length} Phonology Fixes
                  </span>
                </div>

                <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.65rem' }}>
                  Pronunciation Mistakes
                </h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.55 }}>
                  Target misplaced primary stress, silent letter traps, vowel elision, and missing connected speech linking with native audio previews.
                </p>
              </div>

              <div style={{ marginTop: '1.5rem', paddingTop: '1.15rem', borderTop: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#fb7185' }}>
                  Review Pronunciation Fixes
                </span>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(244, 63, 94, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ArrowRight size={16} color="#fb7185" />
                </div>
              </div>
            </div>

            {/* BOX 4: 60S FLUENCY SURVIVAL ARCADE */}
            <div 
              onClick={onOpenSurvival}
              className="glass-panel"
              style={{
                padding: '2rem 1.75rem',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '310px',
                position: 'relative',
                transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <div style={{ 
                    width: '48px', 
                    height: '48px', 
                    borderRadius: '1rem', 
                    background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.25), rgba(239, 68, 68, 0.35))',
                    border: '1.5px solid rgba(249, 115, 22, 0.6)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 0 20px rgba(249, 115, 22, 0.35)'
                  }}>
                    <Flame size={24} color="#f97316" />
                  </div>
                  <span className="glass-badge" style={{ color: '#f97316', borderColor: 'rgba(249, 115, 22, 0.5)' }}>
                    Sudden Death Arcade
                  </span>
                </div>

                <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.65rem' }}>
                  60s Fluency Survival Arcade
                </h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.55 }}>
                  Speak continuously with 100 HP. Pauses over 2 seconds drain health; crutch fillers deal -15 damage. Band 8.5 collocations heal +20 HP!
                </p>
              </div>

              <div style={{ marginTop: '1.5rem', paddingTop: '1.15rem', borderTop: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#f97316' }}>
                  Enter Survival Arcade
                </span>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(249, 115, 22, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ArrowRight size={16} color="#f97316" />
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* =========================================================================
          SUB-VIEW NAVIGATION BAR (When inside any of the 3 boxes)
          ========================================================================= */}
      {activeBox !== 'hub' && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem', paddingBottom: '1.25rem', borderBottom: '1px solid rgba(255, 255, 255, 0.15)' }}>
          <button
            onClick={() => setActiveBox('hub')}
            className="glass-button"
            style={{ padding: '0.5rem 1rem', fontSize: '0.82rem', gap: '0.45rem' }}
          >
            <ArrowLeft size={16} />
            <span>Back to 3 Revise Boxes</span>
          </button>

          {/* Quick Segmented Switcher between the 3 Boxes */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', background: 'rgba(255, 255, 255, 0.15)', padding: '0.25rem', borderRadius: '9999px', border: '1px solid rgba(255, 255, 255, 0.3)' }}>
            <button
              onClick={() => setActiveBox('notes')}
              style={{
                padding: '0.38rem 0.85rem',
                borderRadius: '9999px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.78rem',
                fontWeight: activeBox === 'notes' ? 800 : 600,
                background: activeBox === 'notes' ? '#ffffff' : 'transparent',
                color: activeBox === 'notes' ? '#090d16' : 'var(--text-sub)',
                boxShadow: activeBox === 'notes' ? '0 2px 8px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 0.2s ease'
              }}
            >
              📝 Notes (<span style={{ color: '#ef4444', fontWeight: 800 }}>{notes.length}</span>)
            </button>

            <button
              onClick={() => setActiveBox('grammar')}
              style={{
                padding: '0.38rem 0.85rem',
                borderRadius: '9999px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.78rem',
                fontWeight: activeBox === 'grammar' ? 800 : 600,
                background: activeBox === 'grammar' ? '#ffffff' : 'transparent',
                color: activeBox === 'grammar' ? '#090d16' : 'var(--text-sub)',
                boxShadow: activeBox === 'grammar' ? '0 2px 8px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 0.2s ease'
              }}
            >
              ✍️ Grammar (<span style={{ color: '#ef4444', fontWeight: 800 }}>{grammarErrors.length}</span>)
            </button>

            <button
              onClick={() => setActiveBox('pronunciation')}
              style={{
                padding: '0.38rem 0.85rem',
                borderRadius: '9999px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.78rem',
                fontWeight: activeBox === 'pronunciation' ? 800 : 600,
                background: activeBox === 'pronunciation' ? '#ffffff' : 'transparent',
                color: activeBox === 'pronunciation' ? '#090d16' : 'var(--text-sub)',
                boxShadow: activeBox === 'pronunciation' ? '0 2px 8px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 0.2s ease'
              }}
            >
              🗣️ Pronunciation ({pronunciationMistakes.length})
            </button>
          </div>
        </div>
      )}

      {/* =========================================================================
          SECTION 2: BOX 1 DETAILS — GOLDEN NOTES & FLASHCARDS
          ========================================================================= */}
      {activeBox === 'notes' && (
        <div>
          {/* Notes Header Controls */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.4rem' }}>
                <span className="glass-badge" style={{ color: 'var(--accent-amber)', borderColor: 'rgba(251, 191, 36, 0.4)' }}>
                  <Bookmark size={13} /> Box 1: Personal Golden Notebook
                </span>
                <span className="glass-badge">
                  <span style={{ color: '#ef4444', fontWeight: 800 }}>{notes.length}</span> Stashed Items
                </span>
              </div>
              <h1 style={{ fontSize: '2.1rem', fontWeight: 800 }}>Review & Cement Knowledge</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
                Every phrase, collocation, and AI examiner upgrade you saved in 1 tap is ready for active recall.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button
                onClick={() => {
                  setFlashcardMode(!flashcardMode);
                  setCardIndex(0);
                  setCardFlipped(false);
                }}
                className="glass-button"
                style={{
                  borderColor: flashcardMode ? 'var(--accent-purple)' : 'var(--glass-border)',
                  background: flashcardMode ? 'rgba(192, 132, 252, 0.2)' : 'rgba(255,255,255,0.05)',
                  color: flashcardMode ? '#fff' : 'var(--text-sub)'
                }}
              >
                <Layers size={16} color="var(--accent-purple)" />
                <span>{flashcardMode ? 'Grid View' : 'Flashcard Mode'}</span>
              </button>

              <button
                onClick={() => setShowAddModal(true)}
                className="glass-button glass-button-primary"
              >
                <Plus size={16} />
                <span>Add Custom Note</span>
              </button>
            </div>
          </div>

          {/* Flashcard Active Recall Mode */}
          {flashcardMode ? (
            <div style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
              {filteredNotes.length === 0 ? (
                <div className="glass-panel" style={{ padding: '3rem' }}>
                  <p style={{ color: 'var(--text-muted)' }}>No notes available to flip in this category.</p>
                </div>
              ) : (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      Card {cardIndex + 1} of {filteredNotes.length}
                    </span>
                    <span className="glass-badge" style={{ color: 'var(--accent-cyan)' }}>
                      {filteredNotes[cardIndex].type}
                    </span>
                  </div>

                  {/* Card Container */}
                  <div 
                    onClick={() => setCardFlipped(!cardFlipped)}
                    className="glass-panel"
                    style={{
                      minHeight: '260px',
                      padding: '2.5rem',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      position: 'relative',
                      border: cardFlipped ? '1.5px solid var(--accent-emerald)' : '1.5px solid var(--accent-cyan)',
                      boxShadow: cardFlipped ? '0 0 30px rgba(52, 211, 153, 0.25)' : '0 0 30px rgba(56, 189, 248, 0.25)',
                      transition: 'all 0.3s'
                    }}
                  >
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.75rem', fontWeight: 700 }}>
                      {cardFlipped ? 'Meaning & Application' : 'Prompt / Chunk (Click to Flip)'}
                    </div>

                    <div style={{
                      fontSize: cardFlipped ? '1.15rem' : '1.45rem',
                      fontWeight: 700,
                      color: cardFlipped ? 'var(--accent-emerald)' : 'var(--text-main)',
                      lineHeight: 1.45
                    }}>
                      {cardFlipped 
                        ? (filteredNotes[cardIndex].meaning || 'No definition saved')
                        : filteredNotes[cardIndex].text}
                    </div>

                    {filteredNotes[cardIndex].example && (
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-sub)', marginTop: '1rem', fontStyle: 'italic' }}>
                        "{filteredNotes[cardIndex].example}"
                      </div>
                    )}

                    <div style={{ position: 'absolute', bottom: '1rem', right: '1rem' }}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          speakText(filteredNotes[cardIndex].text);
                        }}
                        style={{ background: 'none', border: 'none', color: 'var(--accent-cyan)', cursor: 'pointer' }}
                      >
                        <Volume2 size={18} />
                      </button>
                    </div>
                  </div>

                  {/* Navigation Controls */}
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '1.5rem' }}>
                    <button
                      disabled={cardIndex === 0}
                      onClick={() => { setCardIndex(prev => prev - 1); setCardFlipped(false); }}
                      className="glass-button"
                      style={{ opacity: cardIndex === 0 ? 0.4 : 1 }}
                    >
                      Previous
                    </button>
                    <button
                      onClick={() => setCardFlipped(!cardFlipped)}
                      className="glass-button"
                    >
                      <RotateCw size={15} />
                      <span>Flip Card</span>
                    </button>
                    <button
                      disabled={cardIndex === filteredNotes.length - 1}
                      onClick={() => { setCardIndex(prev => prev + 1); setCardFlipped(false); }}
                      className="glass-button glass-button-primary"
                      style={{ opacity: cardIndex === filteredNotes.length - 1 ? 0.4 : 1 }}
                    >
                      Next Card
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Regular List / Grid View */
            <div>
              {/* Search & Filter Bar */}
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '1.75rem' }}>
                <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
                  <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    className="glass-input"
                    placeholder="Search notes by keyword, collocation, topic..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ paddingLeft: '2.4rem' }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  {['all', 'vocab', 'hook', 'targeted fix', 'cadence'].map(f => (
                    <button
                      key={f}
                      onClick={() => setActiveFilter(f)}
                      className="glass-button"
                      style={{
                        padding: '0.5rem 0.85rem',
                        fontSize: '0.75rem',
                        textTransform: 'capitalize',
                        border: activeFilter === f ? '1px solid var(--accent-cyan)' : '1px solid var(--glass-border)',
                        background: activeFilter === f ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255,255,255,0.03)',
                        color: activeFilter === f ? '#0284c7' : 'var(--text-muted)',
                        fontWeight: activeFilter === f ? 800 : 600
                      }}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {/* Cards Grid */}
              {filteredNotes.length === 0 ? (
                <div className="glass-panel" style={{ padding: '3.5rem', textAlign: 'center' }}>
                  <Bookmark size={36} color="var(--accent-cyan)" style={{ margin: '0 auto 1rem', opacity: 0.6 }} />
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>No notes found yet</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.4rem' }}>
                    Whenever you see a high-scoring phrase or AI correction in the Master Stories, Part 1, or Speaking Studio, tap "Save to Notes" to keep it here.
                  </p>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1rem' }}>
                  {filteredNotes.map((note) => (
                    <div
                      key={note.id}
                      className="glass-panel"
                      style={{
                        padding: '1.25rem',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        position: 'relative'
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                          <span className="glass-badge" style={{ color: 'var(--accent-cyan)', fontSize: '0.7rem' }}>
                            {note.type || 'Vocabulary'}
                          </span>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{note.savedAt}</span>
                        </div>

                        <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.35rem' }}>
                          {note.text}
                        </h3>

                        {note.meaning && (
                          <p style={{ fontSize: '0.825rem', color: 'var(--text-sub)', marginBottom: '0.4rem', lineHeight: 1.45 }}>
                            {note.meaning}
                          </p>
                        )}

                        {note.example && (
                          <p style={{ fontSize: '0.78rem', color: 'var(--accent-amber)', fontStyle: 'italic', marginBottom: '0.5rem' }}>
                            "{note.example}"
                          </p>
                        )}

                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                          Source: {note.topic}
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                        <button
                          onClick={() => speakText(note.text)}
                          className="glass-button"
                          style={{ padding: '0.35rem 0.6rem', fontSize: '0.75rem' }}
                          title="Pronounce"
                        >
                          <Volume2 size={14} />
                        </button>
                        <button
                          onClick={() => onDeleteNote(note.id)}
                          className="glass-button glass-button-danger"
                          style={{ padding: '0.35rem 0.6rem', fontSize: '0.75rem' }}
                          title="Delete note"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          SECTION 3: BOX 2 DETAILS — SPEAKING GRAMMAR ERRORS & FIXES
          ========================================================================= */}
      {activeBox === 'grammar' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.4rem' }}>
                <span className="glass-badge" style={{ color: '#818cf8', borderColor: 'rgba(129, 140, 248, 0.4)' }}>
                  <FileText size={13} /> Box 2: Grammar Range & Accuracy
                </span>
                <span className="glass-badge">
                  <span style={{ color: '#ef4444', fontWeight: 800 }}>{grammarErrors.length}</span> Speaking Slips Caught
                </span>
              </div>
              <h1 style={{ fontSize: '2.1rem', fontWeight: 800 }}>Speaking Grammar Mistakes & Upgrades</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
                Real spoken tense slips, conditional errors, and syntax breakdowns detected across your speaking sessions.
              </p>
            </div>
          </div>

          {/* Search & Category Filter Pills */}
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '1.75rem' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
              <input
                type="text"
                className="glass-input"
                placeholder="Search grammar errors, rules, or upgrades..."
                value={grammarSearch}
                onChange={(e) => setGrammarSearch(e.target.value)}
                style={{ paddingLeft: '2.4rem' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {['all', 'conditionals', 'tense harmony', 'subject-verb', 'syntax & clauses'].map(f => (
                <button
                  key={f}
                  onClick={() => setGrammarFilter(f)}
                  className="glass-button"
                  style={{
                    padding: '0.5rem 0.85rem',
                    fontSize: '0.75rem',
                    textTransform: 'capitalize',
                    border: grammarFilter === f ? '1.5px solid #818cf8' : '1px solid var(--glass-border)',
                    background: grammarFilter === f ? 'rgba(129, 140, 248, 0.25)' : 'rgba(255,255,255,0.03)',
                    color: grammarFilter === f ? '#4f46e5' : 'var(--text-muted)',
                    fontWeight: grammarFilter === f ? 800 : 600
                  }}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Grammar Cards Grid */}
          {filteredGrammar.length === 0 ? (
            <div className="glass-panel" style={{ padding: '3.5rem', textAlign: 'center' }}>
              <CheckCircle2 size={36} color="var(--accent-emerald)" style={{ margin: '0 auto 1rem' }} />
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>No grammar errors match your search</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.4rem' }}>
                All clear! Practice more speaking answers in Speaking Studio or Mock Exam to auto-detect new syntax upgrades.
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.25rem' }}>
              {filteredGrammar.map((item) => (
                <div
                  key={item.id}
                  className="glass-panel"
                  style={{
                    padding: '1.5rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    position: 'relative'
                  }}
                >
                  <div>
                    {/* Header: Category & Source */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                      <span className="glass-badge" style={{ color: '#4f46e5', fontWeight: 800, fontSize: '0.72rem' }}>
                        {item.category}
                      </span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                        {item.source}
                      </span>
                    </div>

                    {/* What Was Spoken (Error) */}
                    <div style={{ 
                      padding: '0.75rem 0.9rem', 
                      borderRadius: '0.75rem', 
                      background: 'rgba(239, 68, 68, 0.1)', 
                      border: '1px solid rgba(239, 68, 68, 0.25)', 
                      marginBottom: '0.75rem' 
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.68rem', fontWeight: 800, color: '#e11d48', textTransform: 'uppercase', marginBottom: '0.2rem' }}>
                        <AlertCircle size={12} /> Spoken in practice:
                      </div>
                      <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#991b1b', lineHeight: 1.4 }}>
                        "{item.error}"
                      </div>
                    </div>

                    {/* Band 8.5+ Upgrade */}
                    <div style={{ 
                      padding: '0.75rem 0.9rem', 
                      borderRadius: '0.75rem', 
                      background: 'rgba(5, 150, 105, 0.1)', 
                      border: '1px solid rgba(5, 150, 105, 0.3)', 
                      marginBottom: '0.85rem' 
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.68rem', fontWeight: 800, color: '#059669', textTransform: 'uppercase', marginBottom: '0.2rem' }}>
                        <CheckCircle2 size={12} /> Band 8.5+ Correction & Upgrade:
                      </div>
                      <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#065f46', lineHeight: 1.4 }}>
                        "{item.upgrade}"
                      </div>
                    </div>

                    {/* Grammar Rule & Tip */}
                    <div style={{ marginBottom: '0.65rem' }}>
                      <p style={{ fontSize: '0.82rem', color: 'var(--text-sub)', lineHeight: 1.5 }}>
                        <strong>Rule:</strong> {item.rule}
                      </p>
                    </div>

                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontStyle: 'italic', borderLeft: '2px solid #818cf8', paddingLeft: '0.5rem' }}>
                      💡 {item.bandTip}
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginTop: '1.25rem', paddingTop: '0.85rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                    <button
                      onClick={() => speakText(item.upgrade)}
                      className="glass-button"
                      style={{ padding: '0.4rem 0.75rem', fontSize: '0.75rem', gap: '0.35rem' }}
                      title="Listen to native cadence"
                    >
                      <Volume2 size={14} color="#0284c7" />
                      <span>Listen</span>
                    </button>

                    <button
                      onClick={() => handleSaveGrammarToNotes(item)}
                      className="glass-button"
                      style={{ 
                        padding: '0.4rem 0.85rem', 
                        fontSize: '0.75rem',
                        color: savedGrammarStatus[item.id] ? '#059669' : 'inherit',
                        borderColor: savedGrammarStatus[item.id] ? '#059669' : 'var(--glass-border)'
                      }}
                      title="Save this correction to Golden Notes"
                    >
                      {savedGrammarStatus[item.id] ? (
                        <>
                          <Check size={14} color="#059669" />
                          <span>Saved!</span>
                        </>
                      ) : (
                        <>
                          <Bookmark size={14} />
                          <span>Save to Notes</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          SECTION 4: BOX 3 DETAILS — PRONUNCIATION MISTAKES & CADENCE
          ========================================================================= */}
      {activeBox === 'pronunciation' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.4rem' }}>
                <span className="glass-badge" style={{ color: '#fb7185', borderColor: 'rgba(251, 113, 133, 0.4)' }}>
                  <Mic size={13} /> Box 3: Pronunciation & Phonology
                </span>
                <span className="glass-badge">
                  {pronunciationMistakes.length} Phonological Fixes
                </span>
              </div>
              <h1 style={{ fontSize: '2.1rem', fontWeight: 800 }}>Pronunciation Mistakes & Stress Traps</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
                Syllable stress shifts, vowel reductions, and connected speech catenation detected during your practice.
              </p>
            </div>
          </div>

          {/* Search & Category Filter Pills */}
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '1.75rem' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
              <input
                type="text"
                className="glass-input"
                placeholder="Search word, IPA transcription, or phonology trap..."
                value={pronounceSearch}
                onChange={(e) => setPronounceSearch(e.target.value)}
                style={{ paddingLeft: '2.4rem' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {['all', 'word stress', 'vowel reduction', 'connected speech', 'traps'].map(f => (
                <button
                  key={f}
                  onClick={() => setPronounceFilter(f)}
                  className="glass-button"
                  style={{
                    padding: '0.5rem 0.85rem',
                    fontSize: '0.75rem',
                    textTransform: 'capitalize',
                    border: pronounceFilter === f ? '1.5px solid #fb7185' : '1px solid var(--glass-border)',
                    background: pronounceFilter === f ? 'rgba(244, 63, 94, 0.25)' : 'rgba(255,255,255,0.03)',
                    color: pronounceFilter === f ? '#e11d48' : 'var(--text-muted)',
                    fontWeight: pronounceFilter === f ? 800 : 600
                  }}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Pronunciation Cards Grid */}
          {filteredPronounce.length === 0 ? (
            <div className="glass-panel" style={{ padding: '3.5rem', textAlign: 'center' }}>
              <CheckCircle2 size={36} color="var(--accent-emerald)" style={{ margin: '0 auto 1rem' }} />
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>No pronunciation mistakes match</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.4rem' }}>
                Clear phonological delivery! Practice more answers aloud to keep tracking your pronunciation precision.
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.25rem' }}>
              {filteredPronounce.map((item) => (
                <div
                  key={item.id}
                  className="glass-panel"
                  style={{
                    padding: '1.5rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    position: 'relative'
                  }}
                >
                  <div>
                    {/* Header: Category & Source */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                      <span className="glass-badge" style={{ color: '#e11d48', fontWeight: 800, fontSize: '0.72rem' }}>
                        {item.category}
                      </span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                        {item.source}
                      </span>
                    </div>

                    {/* Word + IPA Transcription */}
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.65rem', marginBottom: '0.85rem' }}>
                      <h3 style={{ fontSize: '1.35rem', fontWeight: 900, color: 'var(--text-main)', letterSpacing: '-0.01em' }}>
                        {item.word}
                      </h3>
                      <span style={{ fontFamily: 'monospace', fontSize: '0.95rem', fontWeight: 700, color: 'var(--accent-cyan)' }}>
                        {item.ipa}
                      </span>
                    </div>

                    {/* Spoken Mistake */}
                    <div style={{ 
                      padding: '0.75rem 0.9rem', 
                      borderRadius: '0.75rem', 
                      background: 'rgba(239, 68, 68, 0.1)', 
                      border: '1px solid rgba(239, 68, 68, 0.25)', 
                      marginBottom: '0.75rem' 
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.68rem', fontWeight: 800, color: '#e11d48', textTransform: 'uppercase', marginBottom: '0.2rem' }}>
                        <AlertCircle size={12} /> Spoken Delivery:
                      </div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#991b1b', lineHeight: 1.4 }}>
                        {item.mistake}
                      </div>
                    </div>

                    {/* Native Correction */}
                    <div style={{ 
                      padding: '0.75rem 0.9rem', 
                      borderRadius: '0.75rem', 
                      background: 'rgba(5, 150, 105, 0.1)', 
                      border: '1px solid rgba(5, 150, 105, 0.3)', 
                      marginBottom: '0.85rem' 
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.68rem', fontWeight: 800, color: '#059669', textTransform: 'uppercase', marginBottom: '0.2rem' }}>
                        <CheckCircle2 size={12} /> Band 8.5+ Stress & Pronunciation:
                      </div>
                      <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#065f46', lineHeight: 1.4 }}>
                        {item.correction}
                      </div>
                    </div>

                    {/* Phonology Tip */}
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-sub)', borderLeft: '2px solid #fb7185', paddingLeft: '0.5rem', lineHeight: 1.5 }}>
                      🎙️ <strong>Examiner Tip:</strong> {item.tip}
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginTop: '1.25rem', paddingTop: '0.85rem', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                    <button
                      onClick={() => speakText(item.word)}
                      className="glass-button"
                      style={{ padding: '0.4rem 0.85rem', fontSize: '0.75rem', gap: '0.35rem' }}
                      title="Hear correct pronunciation"
                    >
                      <Volume2 size={14} color="#0284c7" />
                      <span>Hear Pronunciation</span>
                    </button>

                    <button
                      onClick={() => handleSavePronounceToNotes(item)}
                      className="glass-button"
                      style={{ 
                        padding: '0.4rem 0.85rem', 
                        fontSize: '0.75rem',
                        color: savedPronounceStatus[item.id] ? '#059669' : 'inherit',
                        borderColor: savedPronounceStatus[item.id] ? '#059669' : 'var(--glass-border)'
                      }}
                      title="Save this pronunciation tip to Golden Notes"
                    >
                      {savedPronounceStatus[item.id] ? (
                        <>
                          <Check size={14} color="#059669" />
                          <span>Saved!</span>
                        </>
                      ) : (
                        <>
                          <Bookmark size={14} />
                          <span>Save to Notes</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          ADD CUSTOM NOTE MODAL
          ========================================================================= */}
      {showAddModal && (
        <div className="modal-backdrop">
          <div className="glass-panel" style={{ width: '100%', maxWidth: '480px', padding: '1.75rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>Add Custom IELTS Phrase</h3>
            
            <form onSubmit={handleCreateNote} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
                  Topic or Cue Card
                </label>
                <input
                  type="text"
                  className="glass-input"
                  placeholder="e.g. Master Story 1: Marcus / Work & Study"
                  value={newTopic}
                  onChange={(e) => setNewTopic(e.target.value)}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
                  Category
                </label>
                <select
                  className="glass-input"
                  value={newType}
                  onChange={(e) => setNewType(e.target.value)}
                >
                  <option value="Vocabulary">Vocabulary / Idiom</option>
                  <option value="Collocation">Collocation</option>
                  <option value="Opening Hook">Opening Hook</option>
                  <option value="Examiner Fix">Examiner Fix</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
                  Phrase or Sentence
                </label>
                <input
                  type="text"
                  className="glass-input"
                  placeholder="e.g. left an indelible impression"
                  value={newText}
                  onChange={(e) => setNewText(e.target.value)}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
                  Definition or Usage Note
                </label>
                <textarea
                  className="glass-input"
                  placeholder="e.g. Meaning: made an unforgettable positive impact."
                  value={newMeaning}
                  onChange={(e) => setNewMeaning(e.target.value)}
                  style={{ minHeight: '70px' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button
                  type="submit"
                  className="glass-button glass-button-primary"
                  style={{ flex: 1, padding: '0.75rem' }}
                >
                  Save Note
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="glass-button"
                  style={{ padding: '0.75rem 1.25rem' }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
