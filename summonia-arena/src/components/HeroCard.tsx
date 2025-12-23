import React from 'react';
import { Hero } from '@/types';
import { Icons, XP_PER_LEVEL } from '@/constants';

interface HeroCardProps {
  hero: Hero;
  onTransfer?: (id: string) => void;
  justLeveledUp?: boolean;
}

export const HeroCard: React.FC<HeroCardProps> = ({
  hero,
  onTransfer,
  justLeveledUp
}) => {
  const xpNeeded = 100 * hero.stats.level;
  const xpPercent = (hero.stats.exp / xpNeeded) * 100;
  const staminaPercent = (hero.stats.stamina / hero.stats.maxStamina) * 100;

  const elements = [
    { name: 'Fire', color: '#ff4d4d', icon: '🔥' },
    { name: 'Water', color: '#4dabff', icon: '💧' },
    { name: 'Earth', color: '#a67c52', icon: '⛰️' },
    { name: 'Leaf', color: '#4dff88', icon: '🌿' }
  ];

  const rarities = [
    { name: 'Common', color: '#94a3b8' },
    { name: 'Rare', color: '#3b82f6' },
    { name: 'Epic', color: '#a855f7' },
    { name: 'Legendary', color: '#fbbf24' }
  ];

  const element = elements[hero.stats.element] || elements[0];
  const rarity = rarities[hero.stats.rarity] || rarities[0];

  return (
    <div className={`group flex flex-col rounded-2xl overflow-hidden border transition-all duration-300 ${justLeveledUp ? 'animate-level-up' : ''}`}
      style={{
        backgroundColor: 'var(--color-card)',
        borderColor: rarity.color,
        boxShadow: `0 0 20px ${rarity.color}22`
      }}>
      {/* Visual Identity Area */}
      <div className="relative aspect-square overflow-hidden bg-slate-950">
        <img
          src={hero.imageUrl}
          alt={hero.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-80" />

        {/* Contextual Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          <span className="px-2 py-1 bg-black/60 backdrop-blur-md border border-white/10 rounded flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest shadow-sm"
            style={{ color: element.color }}>
            {element.icon} {element.name}
          </span>
          <span className="px-2 py-1 bg-black/60 backdrop-blur-md border border-white/10 rounded text-[10px] font-black uppercase tracking-widest shadow-sm"
            style={{ color: rarity.color }}>
            {rarity.name}
          </span>
        </div>

        <div className="absolute top-3 right-3 text-right">
          <div className="flex flex-col items-center justify-center bg-black/40 backdrop-blur-md border border-white/10 rounded-lg px-2 py-1 shadow-sm">
            <span className="text-[9px] uppercase font-bold tracking-tight" style={{ color: 'var(--color-text-secondary)' }}>LVL</span>
            <span className="text-xl font-black" style={{ color: 'var(--color-primary)' }}>{hero.stats.level}</span>
          </div>
        </div>

        <div className="absolute bottom-4 left-4">
          <h3 className="text-xl font-bold tracking-tight" style={{ color: '#ffffff' }}>{hero.name}</h3>
        </div>
      </div>

      {/* Structured Content Area */}
      <div className="p-5 flex flex-col flex-1 space-y-4">

        {/* HP Bar */}
        <div className="space-y-1">
          <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider">
            <span style={{ color: 'var(--color-text-secondary)' }}>Health</span>
            <span style={{ color: 'var(--color-text-primary)' }}>{hero.stats.hp} / {hero.stats.maxHp}</span>
          </div>
          <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ backgroundColor: 'var(--color-bg)' }}>
            <div
              className="h-full transition-all duration-500"
              style={{
                width: `${(hero.stats.hp / hero.stats.maxHp) * 100}%`,
                backgroundColor: 'var(--color-hp)'
              }}
            />
          </div>
        </div>

        {/* Stamina Bar */}
        <div className="space-y-1">
          <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider">
            <span style={{ color: 'var(--color-text-secondary)' }}>Stamina</span>
            <span style={{ color: 'var(--color-text-primary)' }}>{Math.floor(hero.stats.stamina)} / {hero.stats.maxStamina}</span>
          </div>
          <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ backgroundColor: 'var(--color-bg)' }}>
            <div
              className="h-full transition-all duration-500"
              style={{
                width: `${staminaPercent}%`,
                backgroundColor: '#fbbf24'
              }}
            />
          </div>
        </div>

        {/* EXP Bar */}
        <div className="space-y-1">
          <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider">
            <span style={{ color: 'var(--color-text-secondary)' }}>XP</span>
            <span style={{ color: 'var(--color-text-primary)' }}>{hero.stats.exp} / {xpNeeded}</span>
          </div>
          <div className="h-1 w-full rounded-full overflow-hidden" style={{ backgroundColor: 'var(--color-bg)' }}>
            <div
              className="h-full transition-all duration-500"
              style={{
                width: `${Math.min(xpPercent, 100)}%`,
                backgroundColor: 'var(--color-chakra)',
                boxShadow: '0 0 4px var(--color-chakra)'
              }}
            />
          </div>
        </div>

        {/* Professional Stats Display */}
        <div className="grid grid-cols-2 gap-px rounded-lg overflow-hidden border" style={{ backgroundColor: 'var(--color-border)', borderColor: 'var(--color-border)' }}>
          <div className="p-2 flex flex-col items-center gap-0.5" style={{ backgroundColor: 'var(--color-card)' }}>
            <span className="text-[9px] font-bold uppercase tracking-tighter" style={{ color: 'var(--color-text-muted)' }}>Damage</span>
            <span className="text-md font-bold" style={{ color: 'var(--color-damage)' }}>{hero.stats.damage}</span>
          </div>
          <div className="p-2 flex flex-col items-center gap-0.5" style={{ backgroundColor: 'var(--color-card)' }}>
            <span className="text-[9px] font-bold uppercase tracking-tighter" style={{ color: 'var(--color-text-muted)' }}>Defense</span>
            <span className="text-md font-bold" style={{ color: 'var(--color-defense)' }}>{hero.stats.defense}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
