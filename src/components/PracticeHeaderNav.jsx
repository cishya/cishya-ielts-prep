import React from 'react';
import { MessageSquare, BookOpen, Brain } from 'lucide-react';

export default function PracticeHeaderNav({ activeTab, setActiveTab }) {
  const tabs = [
    {
      id: 'part1',
      label: 'Part 1 Vault',
      subtitle: '25 Forecast Topics',
      icon: MessageSquare
    },
    {
      id: 'master-stories',
      label: 'Part 2 Master Stories',
      subtitle: '35+ Cue Cards & Universal Archetypes',
      icon: BookOpen
    },
    {
      id: 'part3',
      label: 'Part 3 Discussion',
      subtitle: '15 Societal Themes (PEEL Framework)',
      icon: Brain
    }
  ];

  return (
    <div className="container-max" style={{ paddingTop: '1.25rem', paddingBottom: '0.5rem' }}>
      <div 
        className="glass-panel" 
        style={{
          padding: '0.65rem 0.85rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.75rem',
          flexWrap: 'wrap',
          background: 'rgba(15, 23, 42, 0.7)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderRadius: '1.25rem',
          border: '1px solid var(--glass-border-strong)',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.4)'
        }}
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="glass-button"
              style={{
                flex: '1 1 200px',
                maxWidth: '340px',
                padding: '0.7rem 1.15rem',
                borderRadius: '1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.65rem',
                cursor: 'pointer',
                transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                border: isActive ? '1.5px solid var(--accent-cyan)' : '1px solid rgba(255, 255, 255, 0.08)',
                background: isActive ? 'var(--liquid-gradient)' : 'rgba(255, 255, 255, 0.03)',
                color: isActive ? '#ffffff' : 'var(--text-sub)',
                boxShadow: isActive ? '0 0 25px rgba(56, 189, 248, 0.35)' : 'none',
                transform: isActive ? 'scale(1.02)' : 'scale(1)'
              }}
            >
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '0.65rem',
                background: isActive ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <Icon size={18} color={isActive ? '#ffffff' : 'var(--accent-cyan)'} />
              </div>
              <div style={{ textAlign: 'left', lineHeight: 1.2 }}>
                <div style={{ fontWeight: 800, fontSize: '0.88rem', color: isActive ? '#ffffff' : 'var(--text-main)' }}>
                  {tab.label}
                </div>
                <div style={{ fontSize: '0.7rem', color: isActive ? 'rgba(255, 255, 255, 0.85)' : 'var(--text-muted)', marginTop: '2px' }}>
                  {tab.subtitle}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
