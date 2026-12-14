import React from 'react';
import { 
  Home,
  Award, 
  Layers, 
  Mic, 
  Headphones, 
  BarChart3,
  User
} from 'lucide-react';
import { useTranslation } from '../context/LanguageContext';

export default function BottomNav({ 
  activeTab, 
  setActiveTab, 
  onOpenProfile, 
  user 
}) {
  const { t } = useTranslation();

  // Navigation tabs structured for optimal native mobile usability
  const tabs = [
    {
      id: 'home',
      label: t('nav.home'),
      icon: Home
    },
    {
      id: 'mock-exam',
      label: t('nav.exam'),
      icon: Award,
      badge: 'PRO'
    },
    {
      id: 'practice', // Sub-switcher hub or opens bank
      label: t('nav.part2'),
      icon: Layers,
      match: ['part1', 'master-stories', 'part3']
    },
    {
      id: 'speaking-studio',
      label: t('nav.studio'),
      icon: Mic
    },
    {
      id: 'shadowing',
      label: t('nav.shadow'),
      icon: Headphones
    },
    {
      id: 'analytics',
      label: t('nav.stats'),
      icon: BarChart3
    }
  ];

  const isPracticeActive = ['part1', 'master-stories', 'part3'].includes(activeTab);

  return (
    <div className="bottom-nav-container">
      <nav className="bottom-nav-bar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.id === 'practice' ? isPracticeActive : activeTab === tab.id;

          return (
            <button
              key={tab.id}
              data-bottom-nav-id={tab.id}
              onClick={() => {
                if (tab.id === 'practice') {
                  // If not already in one of the practice tabs, go to master-stories (Part 2)
                  if (!isPracticeActive) {
                    setActiveTab('master-stories');
                  }
                } else {
                  setActiveTab(tab.id);
                }
              }}
              className={`bottom-nav-item ${isActive ? 'active' : ''}`}
              title={tab.label}
            >
              <div className="bottom-nav-icon-wrapper">
                <Icon size={20} strokeWidth={isActive ? 2.4 : 1.8} />
                {tab.badge && (
                  <span className="bottom-nav-dot" />
                )}
              </div>
              <span className="bottom-nav-label">{tab.label}</span>
            </button>
          );
        })}

        {/* Profile trigger matching Telegram style */}
        <button
          onClick={onOpenProfile}
          className="bottom-nav-item"
          title="Candidate Profile"
        >
          <div className="bottom-nav-icon-wrapper">
            {user?.avatar ? (
              <img 
                src={user.avatar} 
                alt="Profile" 
                style={{ 
                  width: '24px', 
                  height: '24px', 
                  borderRadius: '50%', 
                  objectFit: 'cover',
                  border: '1.5px solid var(--accent-cyan)'
                }} 
              />
            ) : (
              <User size={20} strokeWidth={1.8} />
            )}
          </div>
          <span className="bottom-nav-label">Profile</span>
        </button>
      </nav>
    </div>
  );
}
