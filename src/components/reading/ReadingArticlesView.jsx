/**
 * src/components/reading/ReadingArticlesView.jsx
 *
 * Dedicated Academic Neuroscience Articles Reader for IELTS Reading:
 * - Authentic collection of 6 peer-reviewed neuroscience articles
 * - Dynamic View-Swap Architecture (Grid shelf of article cards -> Full reader view)
 * - Styled with pure liquid glass, animated fluid caustics, and specular reflections
 * - Real authentic scientific photography for each article (card previews & panoramic hero banner)
 * - Native text selection floating toolbar positioned directly AT THE TOP OF THE SELECTED TEXT:
 *     1. Highlight / Unhighlight selected words or multi-word phrases
 *     2. Instant Uzbek translation with phonetic guide and IELTS academic context
 *     3. Save to Vocabulary Study Notes (persisted to localStorage) with notes drawer
 * - 3-question IELTS comprehension checkpoint per article with instant feedback
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  NEUROSCIENCE_ARTICLES,
  lookupWordInfo,
} from '../../data/neuroscienceArticles';
import { lookupSentenceTranslation } from '../../data/neuroscienceSentenceTranslations';
import {
  BookOpen,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Highlighter,
  Globe,
  Bookmark,
  CheckCircle2,
  XCircle,
  Trash2,
  Copy,
  Check,
  X,
  Clock,
  Brain,
  Search,
  Camera,
} from 'lucide-react';

const STORAGE_NOTES_KEY = 'cishya_ielts_neuro_vocab_notes_v1';
const STORAGE_HIGHLIGHTS_KEY = 'cishya_ielts_neuro_highlights_v2';

const translationMemoryCache = new Map();

/**
 * Universal async translator for neuroscience reading:
 * 1. Checks memory cache
 * 2. Checks local precomputed sentence dictionary (0ms, 100% human academic)
 * 3. Checks local curated vocabulary dictionary
 * 4. Fallbacks to live free translation endpoint for arbitrary text selections
 */
async function fetchUzbekTranslation(text) {
  if (!text || !text.trim()) return '';
  const trimmed = text.trim();
  const cacheKey = trimmed.toLowerCase();
  if (translationMemoryCache.has(cacheKey)) {
    return translationMemoryCache.get(cacheKey);
  }

  // 1. Check local precomputed sentence dictionary
  const sentenceMatch = lookupSentenceTranslation(trimmed);
  if (sentenceMatch) {
    translationMemoryCache.set(cacheKey, sentenceMatch);
    return sentenceMatch;
  }

  // 2. Check local curated vocabulary dictionary
  const wordInfo = lookupWordInfo(trimmed);
  if (wordInfo?.uz && !wordInfo.uz.startsWith(`"${trimmed}"`) && wordInfo.uz !== trimmed) {
    translationMemoryCache.set(cacheKey, wordInfo.uz);
    return wordInfo.uz;
  }

  // 3. Try backend translation proxy endpoint
  try {
    const apiBase = (import.meta.env?.VITE_API_BASE_URL || '').replace(/\/$/, '');
    const backendRes = await fetch(`${apiBase}/api/translate?text=${encodeURIComponent(trimmed)}&from=en&to=uz`);
    if (backendRes.ok) {
      const data = await backendRes.json();
      if (data?.success && data?.translation && data.translation !== trimmed) {
        translationMemoryCache.set(cacheKey, data.translation);
        return data.translation;
      }
    }
  } catch (err) {
    // Backend endpoint fallback
  }

  // 4. Try direct Google GTX translation service (instant & high accuracy for Uzbek)
  try {
    const gtxUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=uz&dt=t&q=${encodeURIComponent(trimmed)}`;
    const gtxRes = await fetch(gtxUrl);
    if (gtxRes.ok) {
      const gtxData = await gtxRes.json();
      if (Array.isArray(gtxData) && Array.isArray(gtxData[0])) {
        const translated = gtxData[0].map((item) => (item && item[0] ? item[0] : '')).join('').trim();
        if (translated && translated !== trimmed) {
          translationMemoryCache.set(cacheKey, translated);
          return translated;
        }
      }
    }
  } catch (err) {
    // Google GTX fallback
  }

  // 5. Fallback to MyMemory translation API
  try {
    const encoded = encodeURIComponent(trimmed.slice(0, 500));
    const res = await fetch(`https://api.mymemory.translated.net/get?q=${encoded}&langpair=en|uz`);
    if (res.ok) {
      const data = await res.json();
      if (data?.responseData?.translatedText) {
        const cleaned = data.responseData.translatedText
          .replace(/&#39;/g, "'")
          .replace(/&quot;/g, '"')
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>');
        if (cleaned && !cleaned.toLowerCase().includes('mymemory warning') && cleaned !== trimmed) {
          translationMemoryCache.set(cacheKey, cleaned);
          return cleaned;
        }
      }
    }
  } catch (err) {
    console.warn('Online translation lookup failed:', err);
  }

  return wordInfo?.uz && !wordInfo.uz.startsWith(`"${trimmed}"`) ? wordInfo.uz : trimmed;
}

export default function ReadingArticlesView() {
  // Navigation / View-Swap State:
  // selectedArticleId === null -> Grid shelf of all 6 articles
  // selectedArticleId !== null -> Full interactive reader view for selected article
  const [selectedArticleId, setSelectedArticleId] = useState(null);

  // Reader Settings
  const [fontSize, setFontSize] = useState('1.03rem'); // '0.95rem' | '1.03rem' | '1.16rem'

  // Persistent Highlights: Array of { id, articleId, letter, text, timestamp }
  const [highlights, setHighlights] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_HIGHLIGHTS_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed.filter((item) => typeof item === 'object' && item.text);
      }
      return [];
    } catch {
      return [];
    }
  });

  // Persistent Saved Vocabulary Notes
  const [savedNotes, setSavedNotes] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_NOTES_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Floating Action Popover State:
  // { id, text, pLetter, sentence, wordInfo, x, y, arrowOffset, isAbove, isExistingHighlight }
  const [activePopover, setActivePopover] = useState(null);
  const [showTranslateCard, setShowTranslateCard] = useState(false);
  const [translatedText, setTranslatedText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);

  // Notes Drawer State & Search
  const [isNotesDrawerOpen, setIsNotesDrawerOpen] = useState(false);
  const [notesSearch, setNotesSearch] = useState('');

  // Toast Notification Message
  const [toastMessage, setToastMessage] = useState(null);
  const [copiedAll, setCopiedAll] = useState(false);

  // Comprehension Checkpoint Quiz State
  const [userAnswers, setUserAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Ref to the article passage container to restrict text selection
  const passageContainerRef = useRef(null);

  // Active Article Resolution
  const activeArticle =
    NEUROSCIENCE_ARTICLES.find((a) => a.id === selectedArticleId) ||
    NEUROSCIENCE_ARTICLES[0];

  // Save highlights to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HIGHLIGHTS_KEY, JSON.stringify(highlights));
    } catch (err) {
      console.warn('Failed to persist highlights', err);
    }
  }, [highlights]);

  // Save notes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_NOTES_KEY, JSON.stringify(savedNotes));
    } catch (err) {
      console.warn('Failed to persist notes', err);
    }
  }, [savedNotes]);

  // Toast auto-dismiss timer
  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3000);
    return () => clearTimeout(t);
  }, [toastMessage]);

  // Live translation effect when popover opens or showTranslateCard toggles
  useEffect(() => {
    if (!activePopover) {
      setTranslatedText('');
      setIsTranslating(false);
      return;
    }

    const textToTranslate = activePopover.text.trim();
    if (!textToTranslate) return;

    // 1. Direct match check in wordInfo (if real translation, not dummy placeholder)
    if (
      activePopover.wordInfo?.uz &&
      !activePopover.wordInfo.uz.startsWith(`"${textToTranslate}"`) &&
      activePopover.wordInfo.uz !== textToTranslate
    ) {
      setTranslatedText(activePopover.wordInfo.uz);
      setIsTranslating(false);
      return;
    }

    // 2. Sentence dictionary check
    const localSent = lookupSentenceTranslation(textToTranslate);
    if (localSent) {
      setTranslatedText(localSent);
      setIsTranslating(false);
      return;
    }

    // 3. Otherwise fetch online translation asynchronously
    let isCurrent = true;
    setIsTranslating(true);
    fetchUzbekTranslation(textToTranslate)
      .then((res) => {
        if (isCurrent) {
          setTranslatedText(res);
          setIsTranslating(false);
        }
      })
      .catch(() => {
        if (isCurrent) {
          setTranslatedText(activePopover.wordInfo?.uz || textToTranslate);
          setIsTranslating(false);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [activePopover?.text, showTranslateCard]);

  // Close popover on outside click or escape
  useEffect(() => {
    const handleDocumentClick = (e) => {
      if (
        !e.target.closest('.word-action-popover') &&
        !e.target.closest('.passage-highlight-mark')
      ) {
        const sel = window.getSelection();
        if (!sel || sel.isCollapsed || !sel.toString().trim()) {
          setActivePopover(null);
          setShowTranslateCard(false);
        }
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActivePopover(null);
        setShowTranslateCard(false);
      }
    };

    document.addEventListener('mousedown', handleDocumentClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleDocumentClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Dismiss popover on page scroll or resize to prevent detached positioning
  useEffect(() => {
    if (!activePopover) return;
    const handleScroll = (e) => {
      if (e.target && e.target.closest && e.target.closest('.word-action-popover')) {
        return;
      }
      setActivePopover(null);
      setShowTranslateCard(false);
    };
    window.addEventListener('scroll', handleScroll, { capture: true, passive: true });
    window.addEventListener('resize', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll, { capture: true });
      window.removeEventListener('resize', handleScroll);
    };
  }, [activePopover]);

  const handleSelectArticle = (id) => {
    setSelectedArticleId(id);
    setUserAnswers({});
    setQuizSubmitted(false);
    setActivePopover(null);
    setShowTranslateCard(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToShelf = () => {
    setSelectedArticleId(null);
    setActivePopover(null);
    setShowTranslateCard(false);
  };

  // Text Selection Handler: Calculates the exact coordinates at the TOP of the selected text
  const handleTextSelection = useCallback(() => {
    setTimeout(() => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed) return;

      const selectedText = selection.toString().trim();
      if (!selectedText || selectedText.length === 0) return;

      if (!passageContainerRef.current) return;
      if (selection.rangeCount === 0) return;

      const range = selection.getRangeAt(0);
      // Ensure selection is strictly inside the reading passage
      if (!passageContainerRef.current.contains(range.commonAncestorContainer)) return;

      // Detect paragraph letter
      const pNode =
        range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
          ? range.commonAncestorContainer
          : range.commonAncestorContainer.parentElement;
      const paragraphEl = pNode?.closest('[data-paragraph-letter]');
      const pLetter = paragraphEl?.dataset?.paragraphLetter || 'A';

      // Extract surrounding sentence context
      const paragraphData = activeArticle.paragraphs.find((p) => p.letter === pLetter);
      let contextSentence = selectedText;
      if (paragraphData) {
        const sentences =
          paragraphData.text.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g) || [paragraphData.text];
        const matchSent = sentences.find((s) =>
          s.toLowerCase().includes(selectedText.toLowerCase())
        );
        if (matchSent) contextSentence = matchSent.trim();
      }

      const rect = range.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;

      const clientRects = range.getClientRects();
      const primaryRect = clientRects.length > 0 ? clientRects[0] : rect;
      const lastRect = clientRects.length > 0 ? clientRects[clientRects.length - 1] : rect;

      const wordInfo = lookupWordInfo(selectedText);
      const isAbove = primaryRect.top >= 130;
      const targetX = primaryRect.left + primaryRect.width / 2;
      const targetY = isAbove ? primaryRect.top - 12 : lastRect.bottom + 12;
      const clampedX = Math.max(170, Math.min(window.innerWidth - 170, targetX));

      // Check if this text or substring is already in highlights
      const existingHighlight = highlights.find(
        (h) =>
          h.articleId === activeArticle.id &&
          h.letter === pLetter &&
          h.text.toLowerCase() === selectedText.toLowerCase()
      );

      setActivePopover({
        id: existingHighlight ? existingHighlight.id : `sel_${Date.now()}`,
        text: selectedText,
        pLetter,
        sentence: contextSentence,
        wordInfo,
        x: clampedX,
        y: targetY,
        arrowOffset: targetX - clampedX,
        isAbove,
        isExistingHighlight: !!existingHighlight,
      });
      setShowTranslateCard(false);
    }, 10);
  }, [activeArticle, highlights]);



  // Handler when clicking on an already highlighted mark in the passage
  const handleHighlightClick = (e, hl, text) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const isAbove = rect.top >= 130;
    const targetX = rect.left + rect.width / 2;
    const targetY = isAbove ? rect.top - 12 : rect.bottom + 12;
    const clampedX = Math.max(170, Math.min(window.innerWidth - 170, targetX));

    const paragraphData = activeArticle.paragraphs.find((p) => p.letter === hl.letter);
    let contextSentence = text;
    if (paragraphData) {
      const sentences =
        paragraphData.text.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g) || [paragraphData.text];
      const matchSent = sentences.find((s) =>
        s.toLowerCase().includes(text.toLowerCase())
      );
      if (matchSent) contextSentence = matchSent.trim();
    }

    const wordInfo = lookupWordInfo(text);

    setActivePopover({
      id: hl.id,
      text,
      pLetter: hl.letter,
      sentence: contextSentence,
      wordInfo,
      x: clampedX,
      y: targetY,
      arrowOffset: targetX - clampedX,
      isAbove,
      isExistingHighlight: true,
    });
    setShowTranslateCard(false);
  };

  // Toggle Highlight for the current popover text
  const handleToggleHighlight = () => {
    if (!activePopover) return;
    const { id, text, pLetter, isExistingHighlight } = activePopover;

    if (isExistingHighlight) {
      setHighlights((prev) => prev.filter((h) => h.id !== id));
      setToastMessage(
        `Removed highlight from "${text.slice(0, 24)}${text.length > 24 ? '...' : ''}"`
      );
    } else {
      const newHighlight = {
        id: `hl_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        articleId: activeArticle.id,
        letter: pLetter,
        text,
        timestamp: Date.now(),
      };
      setHighlights((prev) => [...prev, newHighlight]);
      setToastMessage(
        `Highlighted "${text.slice(0, 24)}${text.length > 24 ? '...' : ''}" in passage`
      );
      if (window.getSelection) {
        window.getSelection().removeAllRanges();
      }
    }
    setActivePopover(null);
    setShowTranslateCard(false);
  };

  // Save to Notes
  const handleSaveToNotes = () => {
    if (!activePopover) return;
    const { text, sentence, wordInfo } = activePopover;
    const cleanWord = text.trim();

    const existing = savedNotes.find(
      (n) => n.word.toLowerCase() === cleanWord.toLowerCase()
    );

    if (existing) {
      setToastMessage(`"${cleanWord.slice(0, 24)}" is already in your study notes.`);
      setActivePopover(null);
      return;
    }

    const finalUz = translatedText || wordInfo?.uz || `"${cleanWord}" iborasining kontekstdagi ma'nosi`;

    const newNote = {
      id: `note_${Date.now()}_${cleanWord.slice(0, 16)}`,
      word: cleanWord,
      uz: finalUz,
      phonetic: wordInfo?.phonetic || `/${cleanWord}/`,
      pos: wordInfo?.pos || (cleanWord.includes(' ') ? 'academic phrase' : 'academic term'),
      ieltsBand: wordInfo?.ieltsBand || 'IELTS Core',
      def: wordInfo?.def || 'Academic scientific lexical item used in context.',
      sentence: sentence || '',
      articleTitle: activeArticle.title,
      articleId: activeArticle.id,
      timestamp: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setSavedNotes((prev) => [newNote, ...prev]);
    setToastMessage(
      `Saved "${cleanWord.slice(0, 24)}${cleanWord.length > 24 ? '...' : ''}" to your Study Notes!`
    );
    setActivePopover(null);
    setShowTranslateCard(false);
  };

  const handleDeleteNote = (noteId) => {
    setSavedNotes((prev) => prev.filter((n) => n.id !== noteId));
    setToastMessage('Note deleted');
  };

  const handleCopyAllNotes = () => {
    if (savedNotes.length === 0) return;
    const text = savedNotes
      .map(
        (n, i) =>
          `${i + 1}. ${n.word} (${n.phonetic || ''}) [${n.pos || ''}] - ${n.ieltsBand}\n` +
          `   O'zbekcha: ${n.uz}\n` +
          `   Definition: ${n.def}\n` +
          `   Context: "${n.sentence}"\n` +
          `   From: ${n.articleTitle}`
      )
      .join('\n\n');

    navigator.clipboard.writeText(text);
    setCopiedAll(true);
    setToastMessage('All notes copied to clipboard!');
    setTimeout(() => setCopiedAll(false), 2500);
  };

  // Renders a paragraph with highlighted marks embedded cleanly
  const renderParagraphWithHighlights = (paragraphText, pLetter) => {
    const articleHighlights = highlights.filter(
      (h) =>
        h.articleId === activeArticle.id &&
        h.letter === pLetter &&
        paragraphText.toLowerCase().includes(h.text.toLowerCase())
    );

    if (articleHighlights.length === 0) {
      return paragraphText;
    }

    const lowerText = paragraphText.toLowerCase();
    const matches = [];

    articleHighlights.forEach((hl) => {
      const target = hl.text.toLowerCase();
      let idx = 0;
      while ((idx = lowerText.indexOf(target, idx)) !== -1) {
        matches.push({
          id: hl.id,
          highlightObj: hl,
          start: idx,
          end: idx + target.length,
        });
        idx += target.length;
      }
    });

    matches.sort((a, b) => a.start - b.start);

    // Filter overlapping highlights
    const nonOverlapping = [];
    let lastEnd = -1;
    for (const m of matches) {
      if (m.start >= lastEnd) {
        nonOverlapping.push(m);
        lastEnd = m.end;
      }
    }

    const parts = [];
    let cursor = 0;
    nonOverlapping.forEach((m, i) => {
      if (m.start > cursor) {
        parts.push(paragraphText.slice(cursor, m.start));
      }
      const hlString = paragraphText.slice(m.start, m.end);
      parts.push(
        <mark
          key={`hl_${m.id}_${i}`}
          className="passage-highlight-mark"
          onClick={(e) => handleHighlightClick(e, m.highlightObj, hlString)}
          title="Highlighted text · Click to translate, edit or remove"
        >
          {hlString}
        </mark>
      );
      cursor = m.end;
    });

    if (cursor < paragraphText.length) {
      parts.push(paragraphText.slice(cursor));
    }

    return parts;
  };

  // Filtered notes in drawer
  const filteredNotes = savedNotes.filter(
    (n) =>
      n.word.toLowerCase().includes(notesSearch.toLowerCase()) ||
      n.uz.toLowerCase().includes(notesSearch.toLowerCase()) ||
      n.articleTitle.toLowerCase().includes(notesSearch.toLowerCase())
  );

  const activeArticleHighlightsCount = highlights.filter(
    (h) => h.articleId === activeArticle.id
  ).length;

  return (
    <div
      id="articles-reader-scroll-container"
      style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', position: 'relative' }}
    >
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            bottom: '24px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.95) 0%, rgba(15, 23, 42, 0.95) 100%)',
            border: '1.5px solid rgba(255, 255, 255, 0.4)',
            boxShadow: '0 12px 32px rgba(0, 0, 0, 0.5), 0 0 20px rgba(6, 182, 212, 0.4)',
            color: '#ffffff',
            padding: '0.65rem 1.4rem',
            borderRadius: '99px',
            fontSize: '0.86rem',
            fontWeight: 700,
            zIndex: 2000,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            animation: 'popoverFadeIn 0.2s ease forwards',
          }}
        >
          <Sparkles size={16} color="#ffffff" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Header Banner */}
      <div className="cambridge-header-banner glass-panel">
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: '10%',
            right: '10%',
            height: '1.5px',
            background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.8), transparent)',
            pointerEvents: 'none',
          }}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div
            className="cambridge-banner-icon"
            style={{
              background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.4) 0%, rgba(255, 255, 255, 0.1) 100%)',
              border: '1.5px solid rgba(6, 182, 212, 0.55)',
              boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.4), 0 6px 18px rgba(6, 182, 212, 0.35)',
            }}
          >
            <Brain size={24} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <h2
                style={{
                  fontSize: '1.65rem',
                  fontWeight: 800,
                  color: 'var(--text-main, #ffffff)',
                  margin: 0,
                  letterSpacing: '-0.3px',
                }}
              >
                Academic Neuroscience Articles
              </h2>
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  padding: '3px 10px',
                  borderRadius: '99px',
                  background: 'rgba(6, 182, 212, 0.22)',
                  color: '#06b6d4',
                  border: '1px solid rgba(6, 182, 212, 0.45)',
                  boxShadow: '0 2px 8px rgba(6, 182, 212, 0.2)',
                }}
              >
                6 Research Papers
              </span>
            </div>
            <p
              style={{
                fontSize: '0.86rem',
                color: 'var(--text-sub, #cbd5e1)',
                margin: '4px 0 0 0',
                lineHeight: 1.5,
              }}
            >
              Curated authentic academic articles from world-leading neuroscientists. Select any text to highlight, translate to Uzbek, or save to study notes.
            </p>
          </div>
        </div>

        {/* Action pills & Notes drawer button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            onClick={() => setIsNotesDrawerOpen(true)}
            type="button"
            className="glass-button"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0.55rem 1.1rem',
              borderRadius: '12px',
              fontSize: '0.82rem',
              fontWeight: 700,
              background: savedNotes.length > 0 ? 'rgba(6, 182, 212, 0.18)' : 'rgba(255, 255, 255, 0.05)',
              borderColor: savedNotes.length > 0 ? '#06b6d4' : 'rgba(255, 255, 255, 0.15)',
              color: savedNotes.length > 0 ? '#38bdf8' : 'var(--text-main, #ffffff)',
            }}
          >
            <Bookmark size={15} />
            <span>Study Notes ({savedNotes.length})</span>
          </button>
        </div>
      </div>

      {/* 2. DYNAMIC VIEW-SWAP: Conditional Rendering based on selectedArticleId */}
      {selectedArticleId === null ? (
        /* =========================================================================
           VIEW A: MAIN SHELF OF 6 NEUROSCIENCE ARTICLES
           Matching authentic Cambridge books style on animated liquid glass stage
           ========================================================================= */
        <div className="cambridge-view-swap-fade" key="shelf-view">
          <div className="cambridge-liquid-stage">
            {/* Animated Liquid Caustics Layer */}
            <div className="cambridge-liquid-caustics" />

            {/* Stage Header */}
            <div className="cambridge-stage-header">
              <div className="cambridge-stage-title">
                Neuroscience Academic Library (Click an article box to read & annotate)
              </div>
              <span style={{ fontSize: '0.76rem', color: '#06b6d4', fontWeight: 700 }}>
                Showing 6 Curated Articles
              </span>
            </div>

            {/* Article Boxes Grid */}
            <div
              className="cambridge-book-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
                gap: '1.35rem',
                position: 'relative',
                zIndex: 1,
              }}
            >
              {NEUROSCIENCE_ARTICLES.map((a) => (
                <div
                  key={a.id}
                  onClick={() => handleSelectArticle(a.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      handleSelectArticle(a.id);
                    }
                  }}
                  className="cambridge-book-box"
                  style={{ gap: '0.95rem' }}
                >
                  {/* Top Specular Line */}
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: '15%',
                      right: '15%',
                      height: '1.5px',
                      background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.7), transparent)',
                      pointerEvents: 'none',
                    }}
                  />

                  {/* Top Badge & Read Time */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span
                      className="cambridge-book-badge"
                      style={{
                        background: `rgba(${a.accentRgba}, 0.2)`,
                        color: a.accentColor,
                        border: `1px solid rgba(${a.accentRgba}, 0.4)`,
                      }}
                    >
                      {a.category}
                    </span>
                    <span className="cambridge-book-year" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Clock size={12} /> {a.readingTime}
                    </span>
                  </div>

                  {/* Title & Neuroscientist Author */}
                  <div>
                    <div
                      className="cambridge-book-title"
                      style={{
                        fontSize: '1.12rem',
                        lineHeight: 1.35,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {a.title}
                    </div>
                    <div className="cambridge-book-subtitle" style={{ color: a.accentColor, fontWeight: 600 }}>
                      By {a.neuroscientist}
                    </div>
                  </div>

                  {/* Real Scientific Photograph Box */}
                  <div className="article-card-image-box">
                    <img
                      src={a.imageUrl}
                      alt={a.title}
                      loading="lazy"
                      className="article-card-photo"
                    />
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.1) 0%, transparent 40%, rgba(0, 0, 0, 0.65) 100%)',
                        pointerEvents: 'none',
                      }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        bottom: '8px',
                        left: '10px',
                        right: '10px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        pointerEvents: 'none',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '0.68rem',
                          fontWeight: 800,
                          padding: '2px 8px',
                          borderRadius: '99px',
                          background: 'rgba(15, 23, 42, 0.85)',
                          backdropFilter: 'blur(8px)',
                          color: '#38bdf8',
                          border: '1px solid rgba(56, 189, 248, 0.35)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.28rem',
                        }}
                      >
                        <Camera size={11} /> Scientific Photography
                      </span>
                      <span
                        style={{
                          fontSize: '0.66rem',
                          fontWeight: 700,
                          color: 'rgba(255, 255, 255, 0.85)',
                          background: 'rgba(0, 0, 0, 0.6)',
                          padding: '2px 6px',
                          borderRadius: '6px',
                        }}
                      >
                        HD
                      </span>
                    </div>
                  </div>

                  {/* Bottom Footer */}
                  <div className="cambridge-book-footer">
                    <span style={{ fontWeight: 500 }}>
                      {a.wordCount} words · {a.difficulty}
                    </span>
                    <span
                      className="open-card-pill"
                      style={{
                        color: a.accentColor,
                        fontWeight: 700,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                        transition: 'transform 0.18s ease',
                      }}
                    >
                      Read & Annotate <ArrowRight size={13} />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* =========================================================================
           VIEW B: FULL ARTICLE READER VIEW (When selectedArticleId !== null)
           Smooth view-swap with '← Back to Articles' button & interactive tools
           ========================================================================= */
        <div className="cambridge-view-swap-fade" key={`reader-view-${activeArticle.id}`}>
          {/* Top Bar with '← Back to Articles' & Reader Controls */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '1.25rem',
              flexWrap: 'wrap',
              gap: '0.75rem',
            }}
          >
            <button
              onClick={handleBackToShelf}
              type="button"
              className="cambridge-back-btn"
            >
              <ArrowLeft size={16} />
              <span>← Back to Articles</span>
            </button>

            {/* Reader Controls: Font Scale & Highlight count */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '10px',
                  padding: '2px',
                }}
              >
                <button
                  type="button"
                  onClick={() => setFontSize('0.95rem')}
                  style={{
                    padding: '4px 9px',
                    borderRadius: '8px',
                    border: 'none',
                    background: fontSize === '0.95rem' ? 'rgba(6, 182, 212, 0.3)' : 'transparent',
                    color: fontSize === '0.95rem' ? '#38bdf8' : 'var(--text-sub, #94a3b8)',
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                  title="Smaller text"
                >
                  A-
                </button>
                <button
                  type="button"
                  onClick={() => setFontSize('1.03rem')}
                  style={{
                    padding: '4px 9px',
                    borderRadius: '8px',
                    border: 'none',
                    background: fontSize === '1.03rem' ? 'rgba(6, 182, 212, 0.3)' : 'transparent',
                    color: fontSize === '1.03rem' ? '#38bdf8' : 'var(--text-sub, #94a3b8)',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                  title="Standard text"
                >
                  A
                </button>
                <button
                  type="button"
                  onClick={() => setFontSize('1.16rem')}
                  style={{
                    padding: '4px 9px',
                    borderRadius: '8px',
                    border: 'none',
                    background: fontSize === '1.16rem' ? 'rgba(6, 182, 212, 0.3)' : 'transparent',
                    color: fontSize === '1.16rem' ? '#38bdf8' : 'var(--text-sub, #94a3b8)',
                    fontSize: '0.9rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                  title="Larger text"
                >
                  A+
                </button>
              </div>

              {/* Highlights count pill */}
              <span
                style={{
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  padding: '5px 12px',
                  borderRadius: '10px',
                  background: 'rgba(250, 204, 21, 0.15)',
                  color: '#eab308',
                  border: '1px solid rgba(250, 204, 21, 0.35)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                }}
              >
                <Highlighter size={13} />
                <span>{activeArticleHighlightsCount} Highlights</span>
              </span>

              {/* Saved Notes pill button */}
              <button
                type="button"
                onClick={() => setIsNotesDrawerOpen(true)}
                style={{
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  padding: '5px 12px',
                  borderRadius: '10px',
                  background: `rgba(${activeArticle.accentRgba}, 0.2)`,
                  color: activeArticle.accentColor,
                  border: `1px solid rgba(${activeArticle.accentRgba}, 0.4)`,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                }}
              >
                <Bookmark size={13} />
                <span>{savedNotes.length} Notes</span>
              </button>
            </div>
          </div>

          {/* Reader Hero Card with Panoramic Real Scientific Photography */}
          <div
            className="glass-panel"
            style={{
              padding: '1.75rem 2rem',
              borderRadius: '24px',
              background: 'linear-gradient(155deg, rgba(255, 255, 255, 0.1) 0%, rgba(15, 23, 42, 0.75) 50%, rgba(255, 255, 255, 0.04) 100%)',
              border: '1.5px solid rgba(255, 255, 255, 0.18)',
              borderTop: '1.5px solid rgba(255, 255, 255, 0.42)',
              boxShadow: 'inset 0 1.5px 2px 0 rgba(255, 255, 255, 0.28), 0 20px 50px -10px rgba(0, 0, 0, 0.75)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.25rem',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* Top Light Specular Line */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: '10%',
                right: '10%',
                height: '1.5px',
                background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.8), transparent)',
                pointerEvents: 'none',
              }}
            />

            {/* Article Hero Panoramic Real Photograph */}
            <div
              style={{
                position: 'relative',
                height: '240px',
                borderRadius: '20px',
                overflow: 'hidden',
                border: '1.5px solid rgba(255, 255, 255, 0.22)',
                boxShadow: 'inset 0 1.5px 2px rgba(255, 255, 255, 0.3), 0 12px 36px rgba(0, 0, 0, 0.5)',
                background: '#090d16',
              }}
            >
              <img
                src={activeArticle.imageUrl}
                alt={activeArticle.title}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
              {/* Specular Liquid Glass Caustic Gradient */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.15) 0%, rgba(0, 0, 0, 0.1) 40%, rgba(15, 23, 42, 0.88) 100%)',
                  pointerEvents: 'none',
                }}
              />
              {/* Real Scientific Photo Caption Bar */}
              <div
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  padding: '0.75rem 1.25rem',
                  background: 'linear-gradient(to top, rgba(15, 23, 42, 0.95) 0%, rgba(15, 23, 42, 0.65) 75%, transparent 100%)',
                  backdropFilter: 'blur(10px)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, minWidth: '240px' }}>
                  <Camera size={15} color="#38bdf8" style={{ flexShrink: 0 }} />
                  <span
                    style={{
                      fontSize: '0.78rem',
                      color: 'var(--text-sub, #cbd5e1)',
                      lineHeight: 1.4,
                      fontStyle: 'italic',
                    }}
                  >
                    {activeArticle.imageCaption}
                  </span>
                </div>
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    padding: '3px 9px',
                    borderRadius: '6px',
                    background: `rgba(${activeArticle.accentRgba}, 0.25)`,
                    color: activeArticle.accentColor,
                    border: `1px solid rgba(${activeArticle.accentRgba}, 0.5)`,
                    flexShrink: 0,
                  }}
                >
                  Real Scientific Imaging
                </span>
              </div>
            </div>

            {/* Article Metadata & Header */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    padding: '3px 10px',
                    borderRadius: '8px',
                    background: `rgba(${activeArticle.accentRgba}, 0.2)`,
                    color: activeArticle.accentColor,
                    border: `1px solid rgba(${activeArticle.accentRgba}, 0.4)`,
                  }}
                >
                  {activeArticle.category}
                </span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted, #94a3b8)' }}>
                  By <strong>{activeArticle.neuroscientist}</strong>
                </span>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted, #94a3b8)' }}>
                  · {activeArticle.readingTime} read · {activeArticle.wordCount} words · {activeArticle.difficulty}
                </span>
              </div>

              <h1
                style={{
                  fontSize: '1.75rem',
                  fontWeight: 900,
                  color: 'var(--text-main, #ffffff)',
                  margin: '0.3rem 0',
                  lineHeight: 1.25,
                  letterSpacing: '-0.3px',
                }}
              >
                {activeArticle.title}
              </h1>

              <p
                style={{
                  fontSize: '0.94rem',
                  color: 'var(--text-sub, #cbd5e1)',
                  margin: '4px 0 0 0',
                  lineHeight: 1.5,
                }}
              >
                {activeArticle.subtitle}
              </p>
            </div>

            {/* Interactive Feature Tip Banner */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.65rem',
                padding: '0.65rem 1rem',
                borderRadius: '12px',
                background: 'rgba(6, 182, 212, 0.1)',
                border: '1px solid rgba(6, 182, 212, 0.25)',
                fontSize: '0.82rem',
                color: '#38bdf8',
              }}
            >
              <Sparkles size={16} style={{ flexShrink: 0 }} />
              <span>
                <strong>Interactive Text Toolbar:</strong> Select any text or phrase in the passage to automatically display the action menu right above that text to highlight, translate into Uzbek, or save to your notes.
              </span>
            </div>
          </div>

          {/* Interactive Passage Container */}
          <div
            ref={passageContainerRef}
            onMouseUp={handleTextSelection}
            onTouchEnd={handleTextSelection}
            className="cambridge-config-panel glass-panel"
            style={{
              padding: '2.2rem',
              borderRadius: '24px',
              position: 'relative',
              userSelect: 'text',
              WebkitUserSelect: 'text',
            }}
          >
            {/* Paragraphs List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
              {activeArticle.paragraphs.map((p) => (
                <div
                  key={p.letter}
                  data-paragraph-letter={p.letter}
                  style={{
                    display: 'flex',
                    gap: '1.25rem',
                    alignItems: 'flex-start',
                  }}
                >
                  {/* Paragraph Letter Badge */}
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '10px',
                      background: `rgba(${activeArticle.accentRgba}, 0.2)`,
                      border: `1.5px solid rgba(${activeArticle.accentRgba}, 0.5)`,
                      color: activeArticle.accentColor,
                      fontSize: '0.9rem',
                      fontWeight: 900,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      marginTop: '0.15rem',
                      boxShadow: `0 4px 12px rgba(${activeArticle.accentRgba}, 0.25)`,
                    }}
                  >
                    {p.letter}
                  </div>

                  {/* Paragraph Body with Embedded Highlights */}
                  <p
                    style={{
                      fontSize,
                      lineHeight: 1.82,
                      color: 'var(--text-main, #e2e8f0)',
                      margin: 0,
                      fontFamily: "'Plus Jakarta Sans', -apple-system, Roboto, sans-serif",
                    }}
                  >
                    {renderParagraphWithHighlights(p.text, p.letter)}
                  </p>
                </div>
              ))}
            </div>

            {/* Floating Action Popover: Positioned directly AT THE TOP OF THE SELECTED TEXT */}
            {activePopover && typeof document !== 'undefined' && createPortal(
              <div
                className="word-action-popover"
                style={{
                  position: 'fixed',
                  top: `${activePopover.y}px`,
                  left: `${activePopover.x}px`,
                  transform: activePopover.isAbove
                    ? 'translate(-50%, -100%)'
                    : 'translate(-50%, 0)',
                  zIndex: 99999,
                }}
              >
                {/* Arrow Pointer directly targeting the center of the selected text */}
                <div
                  className={activePopover.isAbove ? 'popover-arrow-down' : 'popover-arrow-up'}
                  style={{
                    left: `calc(50% + ${activePopover.arrowOffset || 0}px)`,
                    transform: 'translateX(-50%)',
                  }}
                />

                {/* Popover Header */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '0.65rem',
                    gap: '0.5rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', minWidth: 0 }}>
                    <span
                      className="word-title"
                      style={{
                        fontSize: '0.94rem',
                        fontWeight: 900,
                        color: 'var(--text-main, #ffffff)',
                        maxWidth: '180px',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                      title={activePopover.text}
                    >
                      {activePopover.text}
                    </span>
                    {activePopover.wordInfo?.phonetic && (
                      <span
                        style={{
                          fontSize: '0.72rem',
                          color: activeArticle.accentColor,
                          fontFamily: 'monospace',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {activePopover.wordInfo.phonetic}
                      </span>
                    )}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexShrink: 0 }}>
                    <span
                      style={{
                        fontSize: '0.66rem',
                        fontWeight: 800,
                        padding: '2px 6px',
                        borderRadius: '6px',
                        background: 'rgba(6, 182, 212, 0.2)',
                        color: '#38bdf8',
                      }}
                    >
                      {activePopover.wordInfo?.ieltsBand || 'IELTS'}
                    </span>
                    <button
                      onClick={() => {
                        setActivePopover(null);
                        setShowTranslateCard(false);
                      }}
                      type="button"
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-muted, #94a3b8)',
                        cursor: 'pointer',
                        padding: '2px',
                        display: 'flex',
                        alignItems: 'center',
                      }}
                      title="Close toolbar"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>

                {/* 3 Main Action Buttons: Highlight | Translate | Save Note */}
                <div
                  style={{
                    display: 'flex',
                    gap: '0.45rem',
                    marginBottom: showTranslateCard ? '0.75rem' : '0',
                  }}
                >
                  {/* Action 1: Highlight */}
                  <button
                    onClick={handleToggleHighlight}
                    type="button"
                    className="popover-action-btn"
                    title="Highlight or unhighlight selected text"
                  >
                    <Highlighter size={13} color="#eab308" />
                    <span>{activePopover.isExistingHighlight ? 'Unhighlight' : 'Highlight'}</span>
                  </button>

                  {/* Action 2: Translate */}
                  <button
                    onClick={() => {
                      const next = !showTranslateCard;
                      setShowTranslateCard(next);
                      if (next && (!translatedText || translatedText.startsWith('"') || translatedText === activePopover.text)) {
                        setIsTranslating(true);
                        fetchUzbekTranslation(activePopover.text.trim())
                          .then((res) => {
                            setTranslatedText(res);
                            setIsTranslating(false);
                          })
                          .catch(() => {
                            setIsTranslating(false);
                          });
                      }
                    }}
                    type="button"
                    className="popover-action-btn"
                    style={{
                      background: showTranslateCard ? 'rgba(6, 182, 212, 0.25)' : undefined,
                      borderColor: showTranslateCard ? '#06b6d4' : undefined,
                    }}
                    title="Translate to Uzbek"
                  >
                    <Globe size={13} color="#38bdf8" />
                    <span>Translate</span>
                  </button>

                  {/* Action 3: Save to Notes */}
                  <button
                    onClick={handleSaveToNotes}
                    type="button"
                    className="popover-action-btn"
                    title="Save to study notes"
                  >
                    <Bookmark size={13} color="#a855f7" />
                    <span>Save Note</span>
                  </button>
                </div>

                {/* Expanded Translation & IELTS Context Card */}
                {showTranslateCard && (
                  <div className="article-translate-card">
                    <div className="translate-label">
                      <Globe size={13} />
                      <span>O'zbekcha Tarjimasi:</span>
                    </div>

                    {isTranslating ? (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          fontSize: '0.82rem',
                          color: 'var(--text-sub, #cbd5e1)',
                          padding: '0.35rem 0',
                        }}
                      >
                        <span
                          style={{
                            width: 14,
                            height: 14,
                            border: '2px solid rgba(56, 189, 248, 0.3)',
                            borderTopColor: '#38bdf8',
                            borderRadius: '50%',
                            display: 'inline-block',
                            animation: 'spin 0.8s linear infinite',
                          }}
                        />
                        <span>Tarjima qilinmoqda...</span>
                      </div>
                    ) : (
                      <div className="translate-text">
                        {translatedText && !translatedText.startsWith('"')
                          ? translatedText
                          : activePopover.wordInfo?.uz && !activePopover.wordInfo.uz.startsWith('"')
                          ? activePopover.wordInfo.uz
                          : translatedText || activePopover.text}
                      </div>
                    )}

                    {activePopover.wordInfo?.def && (
                      <div className="translate-def">
                        <strong style={{ color: 'var(--text-muted, #94a3b8)' }}>IELTS Context:</strong>{' '}
                        {activePopover.wordInfo.def}
                      </div>
                    )}

                    {activePopover.sentence &&
                      activePopover.text.trim().toLowerCase() !== activePopover.sentence.trim().toLowerCase() && (
                        <div
                          style={{
                            fontSize: '0.72rem',
                            fontStyle: 'italic',
                            color: 'var(--text-muted, #94a3b8)',
                            marginTop: '2px',
                            borderLeft: '2px solid #06b6d4',
                            paddingLeft: '0.45rem',
                            lineHeight: 1.35,
                          }}
                        >
                          "{activePopover.sentence}"
                        </div>
                      )}
                  </div>
                )}
              </div>,
              document.body
            )}
          </div>

          {/* 3-Question Comprehension Checkpoint */}
          <div
            className="cambridge-config-panel glass-panel"
            style={{
              padding: '2rem',
              borderRadius: '24px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
              <Sparkles size={20} color={activeArticle.accentColor} />
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main, #ffffff)', margin: 0 }}>
                Passage Comprehension Checkpoint (3 Questions)
              </h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.4rem' }}>
              {activeArticle.quiz.map((q, qIdx) => {
                const selectedOpt = userAnswers[qIdx];
                const isCorrect = quizSubmitted && selectedOpt === q.correct;

                return (
                  <div
                    key={qIdx}
                    className="cambridge-test-card"
                    style={{
                      padding: '1.35rem',
                      borderRadius: '16px',
                    }}
                  >
                    <div style={{ fontSize: '0.98rem', fontWeight: 800, color: 'var(--text-main, #ffffff)', marginBottom: '0.85rem' }}>
                      {qIdx + 1}. {q.question}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '0.65rem' }}>
                      {q.options.map((opt, optIdx) => {
                        const isOptionSelected = selectedOpt === optIdx;
                        let optBg = 'rgba(255, 255, 255, 0.04)';
                        let optBorder = 'rgba(255, 255, 255, 0.1)';

                        if (quizSubmitted) {
                          if (optIdx === q.correct) {
                            optBg = 'rgba(16, 185, 129, 0.22)';
                            optBorder = '#10b981';
                          } else if (isOptionSelected) {
                            optBg = 'rgba(239, 68, 68, 0.22)';
                            optBorder = '#ef4444';
                          }
                        } else if (isOptionSelected) {
                          optBg = `rgba(${activeArticle.accentRgba}, 0.22)`;
                          optBorder = activeArticle.accentColor;
                        }

                        return (
                          <button
                            key={optIdx}
                            onClick={() => !quizSubmitted && setUserAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))}
                            disabled={quizSubmitted}
                            type="button"
                            style={{
                              padding: '0.75rem 1rem',
                              borderRadius: '12px',
                              border: `1.5px solid ${optBorder}`,
                              background: optBg,
                              color: 'var(--text-main, #ffffff)',
                              fontSize: '0.86rem',
                              textAlign: 'left',
                              cursor: quizSubmitted ? 'default' : 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.65rem',
                              transition: 'all 0.15s ease',
                            }}
                          >
                            <span
                              style={{
                                width: '22px',
                                height: '22px',
                                borderRadius: '50%',
                                border: `1.5px solid ${optBorder}`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '0.72rem',
                                fontWeight: 800,
                                flexShrink: 0,
                              }}
                            >
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                            <span style={{ lineHeight: 1.4 }}>{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Explanation after checking */}
                    {quizSubmitted && (
                      <div
                        style={{
                          marginTop: '0.85rem',
                          padding: '0.75rem 1rem',
                          borderRadius: '10px',
                          background: isCorrect ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                          border: `1px solid ${isCorrect ? 'rgba(16, 185, 129, 0.35)' : 'rgba(239, 68, 68, 0.35)'}`,
                          fontSize: '0.825rem',
                          color: isCorrect ? '#34d399' : '#f87171',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                        }}
                      >
                        {isCorrect ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                        <span>{q.explanation}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Check Answers Bar */}
            <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              {!quizSubmitted ? (
                <button
                  onClick={() => setQuizSubmitted(true)}
                  disabled={Object.keys(userAnswers).length === 0}
                  type="button"
                  style={{
                    padding: '0.8rem 2rem',
                    borderRadius: '14px',
                    border: 'none',
                    background: `linear-gradient(135deg, ${activeArticle.accentColor} 0%, #3b82f6 100%)`,
                    color: '#ffffff',
                    fontWeight: 800,
                    fontSize: '0.92rem',
                    cursor: Object.keys(userAnswers).length === 0 ? 'not-allowed' : 'pointer',
                    boxShadow: `0 6px 20px rgba(${activeArticle.accentRgba}, 0.4)`,
                    opacity: Object.keys(userAnswers).length === 0 ? 0.6 : 1,
                  }}
                >
                  Check Answers
                </button>
              ) : (
                <button
                  onClick={() => {
                    setUserAnswers({});
                    setQuizSubmitted(false);
                  }}
                  type="button"
                  className="cambridge-back-btn"
                >
                  Reset Exercise
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. Study Notes Slide-Over Drawer */}
      {isNotesDrawerOpen && (
        <>
          <div
            onClick={() => setIsNotesDrawerOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0, 0, 0, 0.65)',
              backdropFilter: 'blur(6px)',
              zIndex: 1040,
            }}
          />
          <div className="article-notes-drawer">
            {/* Drawer Header */}
            <div
              style={{
                padding: '1.4rem 1.6rem',
                borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Bookmark size={20} color="#06b6d4" />
                <h3 style={{ fontSize: '1.15rem', fontWeight: 900, color: 'var(--text-main, #ffffff)', margin: 0 }}>
                  Vocabulary Study Notes
                </h3>
              </div>
              <button
                onClick={() => setIsNotesDrawerOpen(false)}
                type="button"
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted, #94a3b8)',
                  cursor: 'pointer',
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Search & Actions Bar */}
            <div style={{ padding: '1rem 1.6rem 0.6rem 1.6rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ position: 'relative' }}>
                <Search size={15} style={{ position: 'absolute', left: '12px', top: '10px', color: 'var(--text-muted, #94a3b8)' }} />
                <input
                  type="text"
                  placeholder="Search saved vocabulary..."
                  value={notesSearch}
                  onChange={(e) => setNotesSearch(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.55rem 0.85rem 0.55rem 2.2rem',
                    borderRadius: '10px',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    background: 'rgba(255, 255, 255, 0.05)',
                    color: 'var(--text-main, #ffffff)',
                    fontSize: '0.84rem',
                    outline: 'none',
                  }}
                />
              </div>

              {savedNotes.length > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.76rem', color: 'var(--text-muted, #94a3b8)' }}>
                    {filteredNotes.length} saved word{filteredNotes.length === 1 ? '' : 's'}
                  </span>
                  <button
                    onClick={handleCopyAllNotes}
                    type="button"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      background: 'none',
                      border: 'none',
                      color: copiedAll ? '#10b981' : '#06b6d4',
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {copiedAll ? <Check size={13} /> : <Copy size={13} />}
                    <span>{copiedAll ? 'Copied All!' : 'Copy All Notes'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Notes List Body */}
            <div
              style={{
                flex: 1,
                overflowY: 'auto',
                padding: '0.75rem 1.6rem 1.5rem 1.6rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.85rem',
              }}
            >
              {filteredNotes.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted, #94a3b8)' }}>
                  <Bookmark size={36} style={{ opacity: 0.35, marginBottom: '0.75rem' }} />
                  <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: 600 }}>No saved notes found</p>
                  <p style={{ margin: '4px 0 0 0', fontSize: '0.78rem' }}>
                    Select any text or word inside an article to save it with Uzbek translations and sentence context!
                  </p>
                </div>
              ) : (
                filteredNotes.map((note) => (
                  <div
                    key={note.id}
                    className="article-note-card"
                    style={{
                      padding: '1rem',
                      borderRadius: '14px',
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.45rem',
                      position: 'relative',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span style={{ fontSize: '1.05rem', fontWeight: 900, color: 'var(--text-main, #ffffff)' }}>
                            {note.word}
                          </span>
                          <span style={{ fontSize: '0.74rem', color: '#06b6d4', fontFamily: 'monospace' }}>
                            {note.phonetic}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#38bdf8', marginTop: '2px' }}>
                          🇺🇿 {note.uz}
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeleteNote(note.id)}
                        type="button"
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#ef4444',
                          opacity: 0.7,
                          cursor: 'pointer',
                          padding: '2px',
                        }}
                        title="Delete note"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div style={{ fontSize: '0.76rem', color: 'var(--text-sub, #cbd5e1)', lineHeight: 1.4 }}>
                      {note.def}
                    </div>

                    {note.sentence && (
                      <div
                        style={{
                          fontSize: '0.73rem',
                          fontStyle: 'italic',
                          color: 'var(--text-muted, #94a3b8)',
                          background: 'rgba(0, 0, 0, 0.25)',
                          padding: '0.45rem 0.65rem',
                          borderRadius: '8px',
                          borderLeft: '2.5px solid #06b6d4',
                          lineHeight: 1.35,
                        }}
                      >
                        "{note.sentence}"
                      </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.68rem', color: 'var(--text-muted, #64748b)', marginTop: '2px' }}>
                      <span>{note.articleTitle.slice(0, 32)}...</span>
                      <span>{note.timestamp}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
