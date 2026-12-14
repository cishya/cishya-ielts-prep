/**
 * src/components/speaking/SpeakingView.jsx
 * 
 * Primary IELTS Speaking Hub for Cishya Platform:
 * - Liquid-glass fixed sidebar navigation matching Reading and Listening modules.
 * - Sub-sections:
 *   1. Speaking Parts (Part 1, Part 2 Master Stories, Part 3)
 *   2. Speaking Studio (AI-assisted real-time speech assessment)
 *   3. Shadowing Lab (Acoustic native repetition & rhythmic training)
 */

import React, { useState, useEffect } from 'react';
import SkillSidebarNav from '../common/SkillSidebarNav';
import SpeakingPartsView from '../SpeakingPartsView';
import SpeakingStudio from '../SpeakingStudio';
import ShadowingLab from '../ShadowingLab';
import { Layers, Mic, Volume2 } from 'lucide-react';
import { useTranslation } from '../../context/LanguageContext';

export default function SpeakingView({
  initialSubTab = 'parts',
  user,
  practiceStats,
  onSaveNote,
  onSessionComplete,
  onIncrementTopicPractice,
  onOpenScratchpad,
  onOpenVocabTransformer,
  onOpenSurvival,
  onOpenConnectedSpeech,
  onOpenPersona,
  activePersona,
  entitlements,
  onRefreshEntitlements,
  onOpenPlans,
  onOpenFeatureLock,
  activeSpeakingPart = 'part1',
  onSelectPart,
  currentPrompt,
  onLaunchSpeakingStudio
}) {
  const { t } = useTranslation();
  const [activeMenu, setActiveMenu] = useState(initialSubTab || 'parts');
  const [studioPrompt, setStudioPrompt] = useState(currentPrompt || null);

  useEffect(() => {
    if (initialSubTab) {
      setActiveMenu(initialSubTab);
    }
  }, [initialSubTab]);

  useEffect(() => {
    if (currentPrompt) {
      setStudioPrompt(currentPrompt);
    }
  }, [currentPrompt]);

  const handleLaunchStudioWithPrompt = (prompt) => {
    setStudioPrompt(prompt);
    setActiveMenu('studio');
    if (onLaunchSpeakingStudio) {
      onLaunchSpeakingStudio(prompt);
    }
  };

  const SPEAKING_NAV_ITEMS = [
    {
      id: 'parts',
      label: t('nav.parts') || 'Speaking Parts',
      sublabel: 'Part 1, 2 (Stories), Part 3',
      icon: Layers,
      badge: '1–3'
    },
    {
      id: 'studio',
      label: t('nav.studio') || 'Speaking Studio',
      sublabel: 'AI Examiner & Feedback',
      icon: Mic,
      badge: 'AI'
    },
    {
      id: 'shadow',
      label: t('nav.shadow') || 'Shadowing Lab',
      sublabel: 'Native Mimicry & Cadence',
      icon: Volume2,
      badge: 'Trainer'
    }
  ];

  return (
    <div style={{ maxWidth: '1440px', margin: '0 auto', padding: '1.25rem 1.5rem' }}>
      {/* 2-Column Responsive Layout: Fixed Sidebar on Left, Content View on Right */}
      <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start', position: 'relative' }} className="skill-main-layout">
        <SkillSidebarNav
          title="Speaking Hub"
          subtitle="IELTS Oral Practice"
          items={SPEAKING_NAV_ITEMS}
          activeId={activeMenu}
          onSelect={(id) => setActiveMenu(id)}
          accentColor="#0284c7"
          accentRgba="2, 132, 199"
          collapsible={true}
          autoCollapseMs={5000}
        />

        <main style={{ flex: 1, minWidth: 0, contain: 'layout' }}>
          {activeMenu === 'parts' && (
            <SpeakingPartsView
              activePart={activeSpeakingPart}
              onSelectPart={onSelectPart}
              onSaveNote={onSaveNote}
              onLaunchSpeakingStudio={handleLaunchStudioWithPrompt}
              practiceStats={practiceStats}
              onIncrementTopicPractice={onIncrementTopicPractice}
              onOpenScratchpad={onOpenScratchpad}
              user={user}
              entitlements={entitlements}
              onRefreshEntitlements={onRefreshEntitlements}
              onOpenPlans={onOpenPlans}
              onOpenFeatureLock={onOpenFeatureLock}
            />
          )}

          {activeMenu === 'studio' && (
            <SpeakingStudio
              currentPrompt={studioPrompt}
              onSaveNote={onSaveNote}
              onSessionComplete={onSessionComplete}
              user={user}
              onOpenVocabTransformer={onOpenVocabTransformer}
              onOpenScratchpad={onOpenScratchpad}
              onOpenSurvival={onOpenSurvival}
              onOpenConnectedSpeech={onOpenConnectedSpeech}
              onOpenPersona={onOpenPersona}
              activePersona={activePersona}
              onOpenPlans={onOpenPlans}
              onOpenFeatureLock={onOpenFeatureLock}
              entitlements={entitlements}
              onRefreshEntitlements={onRefreshEntitlements}
            />
          )}

          {activeMenu === 'shadow' && (
            <ShadowingLab
              onSaveNote={onSaveNote}
              onIncrementShadowing={() => onIncrementTopicPractice && onIncrementTopicPractice('shadowing')}
              user={user}
              onOpenPlans={onOpenPlans}
              onOpenFeatureLock={onOpenFeatureLock}
            />
          )}
        </main>
      </div>
    </div>
  );
}
