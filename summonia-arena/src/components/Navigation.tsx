import React from 'react';
import { Icons } from '@/constants';

interface NavigationProps {
  activeTab: 'collection' | 'forge' | 'arena' | 'battle_history';
  onTabChange: (tab: 'collection' | 'forge' | 'arena' | 'battle_history') => void;
}

export const Navigation: React.FC<NavigationProps> = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: 'collection' as const, label: 'Units', icon: <Icons.Sword /> },
    { id: 'arena' as const, label: 'Arena', icon: <Icons.Shield /> },
    { id: 'forge' as const, label: 'Summon', icon: <Icons.Zap /> },
    { id: 'battle_history' as const, label: 'Battles', icon: <Icons.Shield /> }
  ];

  return (
    <div className="hidden md:flex h-8 rounded-lg p-1 border" style={{ backgroundColor: 'var(--color-bg)', borderColor: 'var(--color-border)' }}>
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`px-4 h-full rounded flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === tab.id
            ? 'shadow-sm'
            : ''
            }`}
          style={{
            backgroundColor: activeTab === tab.id ? 'var(--color-card)' : 'transparent',
            color: activeTab === tab.id ? 'var(--color-primary)' : 'var(--color-text-muted)'
          }}
        >
          {tab.icon}
          {tab.label}
        </button>
      ))}
    </div>
  );
};