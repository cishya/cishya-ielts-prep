import React, { useState, useEffect } from 'react';
import { 
  Gamepad2, 
  Film, 
  Headphones, 
  Sparkles, 
  ArrowRight, 
  Trophy, 
  Flame, 
  Zap, 
  Layers, 
  Compass,
  Radio,
  Clock
} from 'lucide-react';
import { useTranslation } from '../../context/LanguageContext';
import { GamesHubCoverArt, MoviesHubCoverArt, PodcastsHubCoverArt } from './OtherCategoryCovers';
import ArcadeView from '../arcade/ArcadeView';
import MoviesView from './MoviesView';
import PodcastsView from './PodcastsView';

export default function OtherHubView({ initialCategory = null, onNavigateTab }) {
  const { language } = useTranslation();
  const [selectedSection, setSelectedSection] = useState(initialCategory);

  // Sync if initialCategory prop changes
  useEffect(() => {
    if (initialCategory) {
      setSelectedSection(initialCategory);
    }
  }, [initialCategory]);

  // If a specific section is active, render that section directly with a back handler
  if (selectedSection === 'games' || selectedSection === 'arcade') {
    return <ArcadeView onBack={() => setSelectedSection(null)} />;
  }

  if (selectedSection === 'movies') {
    return <MoviesView onBack={() => setSelectedSection(null)} />;
  }

  if (selectedSection === 'podcasts' || selectedSection === 'audio') {
    return <PodcastsView onBack={() => setSelectedSection(null)} />;
  }

  return (
    <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '2rem 1rem 5rem 1rem' }}>
      
      {/* Hero Header */}
      <div style={{ textAlign: 'center', marginBottom: '3rem', position: 'relative' }}>
        
        {/* Ambient Top Glow */}
        <div
          style={{
            position: 'absolute',
            top: '-20px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '450px',
            height: '140px',
            background: 'radial-gradient(circle, rgba(56, 189, 248, 0.15) 0%, rgba(245, 158, 11, 0.12) 50%, transparent 70%)',
            filter: 'blur(40px)',
            pointerEvents: 'none',
            zIndex: 0
          }}
        />

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem', position: 'relative', zIndex: 1 }}>
          <span
            className="glass-badge"
            style={{
              padding: '0.35rem 0.9rem',
              fontSize: '0.78rem',
              fontWeight: 800,
              letterSpacing: '0.04em',
              color: '#38bdf8',
              borderColor: 'rgba(56, 189, 248, 0.35)',
              background: 'rgba(56, 189, 248, 0.1)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem'
            }}
          >
            <Sparkles size={14} />
            <span>{language === 'uz' ? 'QO‘SHIMCHA IMKONIYATLAR' : 'BEYOND THE TEST · IMMERSION HUB'}</span>
          </span>
        </div>

        <h1
          style={{
            fontSize: 'clamp(2rem, 4vw, 2.85rem)',
            fontWeight: 900,
            color: '#fff',
            margin: '0 0 0.85rem 0',
            letterSpacing: '-0.02em',
            position: 'relative',
            zIndex: 1
          }}
        >
          {language === 'uz' ? 'Boshqa Bo‘limlar' : 'Other Features & Media'}
        </h1>

        <p
          style={{
            fontSize: '1rem',
            color: 'var(--text-sub, #94a3b8)',
            maxWidth: '680px',
            margin: '0 auto',
            lineHeight: 1.6,
            position: 'relative',
            zIndex: 1
          }}
        >
          {language === 'uz'
            ? 'Oddiy darsliklardan tashqariga chiqing. Interaktiv o‘yinlar, mashhur kinolar va boy audio podkastlar orqali ingliz tilini tabiiy ravishda o‘zlashtiring.'
            : 'Elevate your language instincts through gamified drills, iconic movie scene shadowing, and thought-provoking academic audio stories.'}
        </p>
      </div>

      {/* 3 Main Categories Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: '2rem',
          position: 'relative',
          zIndex: 1
        }}
      >
        
        {/* ========================================================
            BOX 1: GAMES / O'YINLAR
            ======================================================== */}
        <div
          className="glass-panel arcade-portal-card"
          style={{
            borderRadius: '24px',
            background: 'linear-gradient(135deg, rgba(14, 165, 233, 0.08) 0%, rgba(99, 102, 241, 0.12) 100%)',
            border: '1.5px solid rgba(56, 189, 248, 0.35)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: '0 20px 45px rgba(0, 0, 0, 0.45)',
            transition: 'transform 0.25s ease, border-color 0.25s ease'
          }}
        >
          <div>
            {/* Visual Cover Artwork */}
            <GamesHubCoverArt />

            {/* Box Details */}
            <div style={{ padding: '1.5rem 1.75rem 1rem 1.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <span
                  className="glass-badge"
                  style={{
                    color: '#38bdf8',
                    borderColor: 'rgba(56, 189, 248, 0.4)',
                    fontSize: '0.72rem',
                    padding: '0.2rem 0.65rem'
                  }}
                >
                  🎮 {language === 'uz' ? 'O‘YINLAR MAYDONI' : 'GAMES & ARCADE'}
                </span>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#f59e0b', fontSize: '0.78rem', fontWeight: 700 }}>
                  <Trophy size={15} />
                  <span>3D · 2D · WebGL</span>
                </div>
              </div>

              <h3 style={{ fontSize: '1.55rem', fontWeight: 800, color: '#fff', margin: '0 0 0.5rem 0' }}>
                {language === 'uz' ? 'O‘yinlar' : 'Games'}
              </h3>

              <p style={{ fontSize: '0.88rem', color: 'var(--text-sub, #cbd5e1)', lineHeight: 1.55, margin: '0 0 1.25rem 0' }}>
                {language === 'uz'
                  ? 'Tezkor lug‘at poygasi, 3D Cyber Runner, retro Flappy Band 9 va Mafia Liar detektiv o‘yini orqali nutq reflekslarini charxlang.'
                  : 'Supercharge your lexical reflexes with 3D Cyber Runner, retro Flappy Band 9, Lexical Blitz, and multiplayer Mafia Liar.'}
              </p>

              {/* Chips */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                <span style={{ fontSize: '0.74rem', padding: '0.3rem 0.65rem', borderRadius: '10px', background: 'rgba(56, 189, 248, 0.12)', border: '1px solid rgba(56, 189, 248, 0.3)', color: '#7dd3fc', fontWeight: 600 }}>
                  ⚡ Lexical Blitz (45s)
                </span>
                <span style={{ fontSize: '0.74rem', padding: '0.3rem 0.65rem', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#6ee7b7', fontWeight: 600 }}>
                  🏎️ 3D Cyber Runner
                </span>
                <span style={{ fontSize: '0.74rem', padding: '0.3rem 0.65rem', borderRadius: '10px', background: 'rgba(168, 85, 247, 0.12)', border: '1px solid rgba(168, 85, 247, 0.3)', color: '#d8b4fe', fontWeight: 600 }}>
                  🕊️ Flappy Band 9
                </span>
                <span style={{ fontSize: '0.74rem', padding: '0.3rem 0.65rem', borderRadius: '10px', background: 'rgba(244, 63, 94, 0.12)', border: '1px solid rgba(244, 63, 94, 0.3)', color: '#fda4af', fontWeight: 600 }}>
                  🕵️ Mafia Liar
                </span>
              </div>
            </div>
          </div>

          {/* Action Launch Button */}
          <div style={{ padding: '0 1.75rem 1.75rem 1.75rem' }}>
            <button
              type="button"
              onClick={() => setSelectedSection('games')}
              style={{
                width: '100%',
                padding: '0.95rem',
                borderRadius: '16px',
                border: 'none',
                background: 'linear-gradient(135deg, #0284c7, #6366f1)',
                color: '#fff',
                fontWeight: 800,
                fontSize: '0.95rem',
                cursor: 'pointer',
                boxShadow: '0 8px 24px rgba(2, 132, 199, 0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                transition: 'transform 0.15s ease'
              }}
            >
              <span>{language === 'uz' ? 'O‘yinlarni Boshlash' : 'Play Games'}</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>

        {/* ========================================================
            BOX 2: MOVIES / FILMLAR
            ======================================================== */}
        <div
          className="glass-panel arcade-portal-card"
          style={{
            borderRadius: '24px',
            background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.08) 0%, rgba(239, 68, 68, 0.12) 100%)',
            border: '1.5px solid rgba(251, 191, 36, 0.35)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: '0 20px 45px rgba(0, 0, 0, 0.45)',
            transition: 'transform 0.25s ease, border-color 0.25s ease'
          }}
        >
          <div>
            {/* Visual Cover Artwork */}
            <MoviesHubCoverArt />

            {/* Box Details */}
            <div style={{ padding: '1.5rem 1.75rem 1rem 1.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <span
                  className="glass-badge"
                  style={{
                    color: '#fbbf24',
                    borderColor: 'rgba(251, 191, 36, 0.4)',
                    fontSize: '0.72rem',
                    padding: '0.2rem 0.65rem'
                  }}
                >
                  🎬 {language === 'uz' ? 'KINOLAR VA FILMLAR' : 'MOVIES & CINEMA'}
                </span>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#fbbf24', fontSize: '0.78rem', fontWeight: 700 }}>
                  <Film size={15} />
                  <span>Scene Shadowing</span>
                </div>
              </div>

              <h3 style={{ fontSize: '1.55rem', fontWeight: 800, color: '#fff', margin: '0 0 0.5rem 0' }}>
                {language === 'uz' ? 'Filmlar' : 'Movies'}
              </h3>

              <p style={{ fontSize: '0.88rem', color: 'var(--text-sub, #cbd5e1)', lineHeight: 1.55, margin: '0 0 1.25rem 0' }}>
                {language === 'uz'
                  ? 'Mashhur filmlar (Oppenheimer, The King’s Speech, Sherlock) sahnasidagi nutqlarni takrorlang, iboralar va kinolar intonatsiyasini o‘rganing.'
                  : 'Master real-world British and American English through iconic movie scenes with line-by-line vocal shadowing and idiom breakdowns.'}
              </p>

              {/* Chips */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                <span style={{ fontSize: '0.74rem', padding: '0.3rem 0.65rem', borderRadius: '10px', background: 'rgba(245, 158, 11, 0.12)', border: '1px solid rgba(245, 158, 11, 0.3)', color: '#fcd34d', fontWeight: 600 }}>
                  🎞️ Scene Player
                </span>
                <span style={{ fontSize: '0.74rem', padding: '0.3rem 0.65rem', borderRadius: '10px', background: 'rgba(239, 68, 68, 0.12)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#fca5a5', fontWeight: 600 }}>
                  🎙️ Vocal Shadowing
                </span>
                <span style={{ fontSize: '0.74rem', padding: '0.3rem 0.65rem', borderRadius: '10px', background: 'rgba(217, 119, 6, 0.12)', border: '1px solid rgba(217, 119, 6, 0.3)', color: '#fed7aa', fontWeight: 600 }}>
                  💬 Band 8.5+ Idioms
                </span>
                <span style={{ fontSize: '0.74rem', padding: '0.3rem 0.65rem', borderRadius: '10px', background: 'rgba(56, 189, 248, 0.12)', border: '1px solid rgba(56, 189, 248, 0.3)', color: '#7dd3fc', fontWeight: 600 }}>
                  📝 Dual Subtitles
                </span>
              </div>
            </div>
          </div>

          {/* Action Launch Button */}
          <div style={{ padding: '0 1.75rem 1.75rem 1.75rem' }}>
            <button
              type="button"
              onClick={() => setSelectedSection('movies')}
              style={{
                width: '100%',
                padding: '0.95rem',
                borderRadius: '16px',
                border: 'none',
                background: 'linear-gradient(135deg, #d97706, #dc2626)',
                color: '#fff',
                fontWeight: 800,
                fontSize: '0.95rem',
                cursor: 'pointer',
                boxShadow: '0 8px 24px rgba(217, 119, 6, 0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                transition: 'transform 0.15s ease'
              }}
            >
              <span>{language === 'uz' ? 'Filmlarni Ko‘rish' : 'Explore Movies'}</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>

        {/* ========================================================
            BOX 3: PODCASTS & AUDIO STORIES / PODKASTLAR
            ======================================================== */}
        <div
          className="glass-panel arcade-portal-card"
          style={{
            borderRadius: '24px',
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(139, 92, 246, 0.12) 100%)',
            border: '1.5px solid rgba(52, 211, 153, 0.35)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'relative',
            overflow: 'hidden',
            boxShadow: '0 20px 45px rgba(0, 0, 0, 0.45)',
            transition: 'transform 0.25s ease, border-color 0.25s ease'
          }}
        >
          <div>
            {/* Visual Cover Artwork */}
            <PodcastsHubCoverArt />

            {/* Box Details */}
            <div style={{ padding: '1.5rem 1.75rem 1rem 1.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <span
                  className="glass-badge"
                  style={{
                    color: '#34d399',
                    borderColor: 'rgba(52, 211, 153, 0.4)',
                    fontSize: '0.72rem',
                    padding: '0.2rem 0.65rem'
                  }}
                >
                  🎙️ {language === 'uz' ? 'PODKASTLAR VA AUDIO' : 'PODCASTS & AUDIO'}
                </span>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#34d399', fontSize: '0.78rem', fontWeight: 700 }}>
                  <Headphones size={15} />
                  <span>Synced Transcripts</span>
                </div>
              </div>

              <h3 style={{ fontSize: '1.55rem', fontWeight: 800, color: '#fff', margin: '0 0 0.5rem 0' }}>
                {language === 'uz' ? 'Podkastlar' : 'Podcasts & Audio'}
              </h3>

              <p style={{ fontSize: '0.88rem', color: 'var(--text-sub, #cbd5e1)', lineHeight: 1.55, margin: '0 0 1.25rem 0' }}>
                {language === 'uz'
                  ? 'IELTS ekspertlarining jonli podkastlari, ilmiy hikoyalar va sinxron matn hamrohligida listening va speaking qobiliyatingizni oshiring.'
                  : 'Immerse in captivating academic audio discussions on fluency secrets, urban architecture, and cognitive science with live transcripts.'}
              </p>

              {/* Chips */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                <span style={{ fontSize: '0.74rem', padding: '0.3rem 0.65rem', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#6ee7b7', fontWeight: 600 }}>
                  🎧 Studio Audio
                </span>
                <span style={{ fontSize: '0.74rem', padding: '0.3rem 0.65rem', borderRadius: '10px', background: 'rgba(139, 92, 246, 0.12)', border: '1px solid rgba(139, 92, 246, 0.3)', color: '#c4b5fd', fontWeight: 600 }}>
                  📝 Live Transcripts
                </span>
                <span style={{ fontSize: '0.74rem', padding: '0.3rem 0.65rem', borderRadius: '10px', background: 'rgba(6, 182, 212, 0.12)', border: '1px solid rgba(6, 182, 212, 0.3)', color: '#67e8f9', fontWeight: 600 }}>
                  ⚡ Speed Controls
                </span>
                <span style={{ fontSize: '0.74rem', padding: '0.3rem 0.65rem', borderRadius: '10px', background: 'rgba(245, 158, 11, 0.12)', border: '1px solid rgba(245, 158, 11, 0.3)', color: '#fcd34d', fontWeight: 600 }}>
                  🌟 Band 9 Talks
                </span>
              </div>
            </div>
          </div>

          {/* Action Launch Button */}
          <div style={{ padding: '0 1.75rem 1.75rem 1.75rem' }}>
            <button
              type="button"
              onClick={() => setSelectedSection('podcasts')}
              style={{
                width: '100%',
                padding: '0.95rem',
                borderRadius: '16px',
                border: 'none',
                background: 'linear-gradient(135deg, #059669, #7c3aed)',
                color: '#fff',
                fontWeight: 800,
                fontSize: '0.95rem',
                cursor: 'pointer',
                boxShadow: '0 8px 24px rgba(5, 150, 105, 0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                transition: 'transform 0.15s ease'
              }}
            >
              <span>{language === 'uz' ? 'Audio Tinglash' : 'Listen Now'}</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
