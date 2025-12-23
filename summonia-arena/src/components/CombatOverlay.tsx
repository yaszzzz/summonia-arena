import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Hero } from '@/types';

interface CombatOverlayProps {
    hero: Hero;
    monsterLevel: number;
    monsterElement: number;
    battleLog: string[];
    onFinish: () => void;
}

export const CombatOverlay: React.FC<CombatOverlayProps> = ({ hero, monsterLevel, monsterElement, battleLog, onFinish }) => {
    const [currentIdx, setCurrentIdx] = useState(0);
    const [heroHp, setHeroHp] = useState(hero.stats.maxHp); // Start from max for visual effect
    const maxMonsterHp = 50 + (monsterLevel * 30);
    const [monsterHp, setMonsterHp] = useState(maxMonsterHp);
    const [heroAction, setHeroAction] = useState<'idle' | 'attack' | 'hit'>('idle');
    const [monsterAction, setMonsterAction] = useState<'idle' | 'attack' | 'hit'>('idle');
    const [floatingDamage, setFloatingDamage] = useState<{ id: number, val: number, side: 'hero' | 'monster' }[]>([]);

    const elements = [
        { name: 'Fire', color: '#ff4d4d', icon: '🔥' },
        { name: 'Water', color: '#4dabff', icon: '💧' },
        { name: 'Earth', color: '#a67c52', icon: '⛰️' },
        { name: 'Leaf', color: '#4dff88', icon: '🌿' }
    ];

    useEffect(() => {
        if (currentIdx >= battleLog.length) {
            const timer = setTimeout(onFinish, 1500);
            return () => clearTimeout(timer);
        }

        const log = battleLog[currentIdx];
        let delay = 1200;

        if (log.toLowerCase().includes('hero attacks') || log.toLowerCase().includes('victory')) {
            setHeroAction('attack');
            setMonsterAction('hit');
            const dmg = Math.floor(Math.random() * 20) + 15;
            setMonsterHp(prev => Math.max(0, prev - dmg));
            setFloatingDamage(prev => [...prev, { id: Date.now(), val: dmg, side: 'monster' }]);

            setTimeout(() => {
                setHeroAction('idle');
                setMonsterAction('idle');
            }, 600);
        } else if (log.toLowerCase().includes('monster attacks') || log.toLowerCase().includes('defeat')) {
            setMonsterAction('attack');
            setHeroAction('hit');
            const dmg = Math.floor(Math.random() * 10) + 5;
            setHeroHp(prev => Math.max(0, prev - dmg));
            setFloatingDamage(prev => [...prev, { id: Date.now(), val: dmg, side: 'hero' }]);

            setTimeout(() => {
                setHeroAction('idle');
                setMonsterAction('idle');
            }, 600);
        } else {
            delay = 800;
        }

        const timer = setTimeout(() => {
            setCurrentIdx(prev => prev + 1);
        }, delay);

        return () => clearTimeout(timer);
    }, [currentIdx, battleLog.length, onFinish]);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-slate-950 flex flex-col items-center justify-center overflow-hidden"
        >
            {/* Background Effects */}
            <div className="absolute inset-0 opacity-20">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-red-500/20 blur-[150px] rounded-full animate-pulse" />
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-50" />
            </div>

            {/* Combat Arena */}
            <div className="relative w-full max-w-5xl h-[500px] flex items-center justify-around px-20">

                {/* Hero Side */}
                <div className="relative flex flex-col items-center gap-6">
                    <div className="absolute -top-20 text-center">
                        <h3 className="text-xl font-black text-white italic tracking-tighter uppercase">{hero.name}</h3>
                        <div className="text-[10px] font-bold text-emerald-400">LVL {hero.stats.level} HERO</div>
                    </div>

                    <motion.div
                        animate={
                            heroAction === 'attack' ? { x: [0, 150, 0], scale: [1, 1.2, 1] } :
                                heroAction === 'hit' ? { x: [0, -10, 10, -5, 0], rotate: [0, -5, 5, 0] } :
                                    { y: [0, -5, 0] }
                        }
                        transition={{ duration: heroAction === 'idle' ? 2 : 0.4, repeat: heroAction === 'idle' ? Infinity : 0 }}
                        className="relative w-48 h-48 rounded-3xl overflow-hidden border-4 border-white/10 shadow-2xl shadow-emerald-500/20"
                    >
                        <img src={hero.imageUrl} className="w-full h-full object-cover" />
                        {heroAction === 'hit' && <div className="absolute inset-0 bg-red-500/40 animate-pulse" />}
                    </motion.div>

                    {/* HP Bar */}
                    <div className="w-56 h-4 bg-black/40 rounded-full border border-white/10 p-0.5 overflow-hidden">
                        <motion.div
                            animate={{ width: `${(heroHp / hero.stats.maxHp) * 100}%` }}
                            className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full"
                        />
                    </div>
                </div>

                {/* VS Center */}
                <div className="relative z-10 flex flex-col items-center gap-4">
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="text-8xl font-black italic text-white/5 tracking-tighter"
                    >
                        VS
                    </motion.div>
                    <div className="px-6 py-2 bg-white/5 border border-white/10 rounded-full backdrop-blur-md">
                        <p className="text-[10px] font-black text-slate-400 tracking-[0.2em] uppercase">
                            {battleLog[currentIdx] || "Combat Concluding..."}
                        </p>
                    </div>
                </div>

                {/* Monster Side */}
                <div className="relative flex flex-col items-center gap-6">
                    <div className="absolute -top-20 text-center">
                        <h3 className="text-xl font-black text-red-500 italic tracking-tighter uppercase">ELITE MONSTER</h3>
                        <div className="text-[10px] font-bold text-slate-400">LVL {monsterLevel} {elements[monsterElement].name}</div>
                    </div>

                    <motion.div
                        animate={
                            monsterAction === 'attack' ? { x: [0, -150, 0], scale: [1, 1.2, 1] } :
                                monsterAction === 'hit' ? { x: [0, 10, -10, 5, 0], rotate: [0, 5, -5, 0] } :
                                    { y: [0, 5, 0] }
                        }
                        transition={{ duration: monsterAction === 'idle' ? 2 : 0.4, repeat: monsterAction === 'idle' ? Infinity : 0 }}
                        className="relative w-48 h-48 rounded-3xl overflow-hidden border-4 border-red-500/20 bg-slate-900 shadow-2xl shadow-red-500/20 flex items-center justify-center group"
                    >
                        <span className="text-8xl filter drop-shadow-lg group-hover:scale-110 transition-transform">{elements[monsterElement].icon}</span>
                        {monsterAction === 'hit' && <div className="absolute inset-0 bg-red-500/40 animate-pulse" />}
                    </motion.div>

                    {/* HP Bar */}
                    <div className="w-56 h-4 bg-black/40 rounded-full border border-white/10 p-0.5 overflow-hidden">
                        <motion.div
                            animate={{ width: `${(monsterHp / maxMonsterHp) * 100}%` }}
                            className="h-full bg-gradient-to-r from-red-600 to-orange-500 rounded-full"
                        />
                    </div>
                </div>
            </div>

            {/* Damage Numbers */}
            <AnimatePresence>
                {floatingDamage.map(dmg => (
                    <motion.div
                        key={dmg.id}
                        initial={{ opacity: 0, y: 0, x: dmg.side === 'hero' ? -100 : 100 }}
                        animate={{ opacity: 1, y: -150, x: dmg.side === 'hero' ? -150 : 150 }}
                        exit={{ opacity: 0 }}
                        className={`absolute top-1/2 left-1/2 pointer-events-none text-4xl font-black ${dmg.side === 'hero' ? 'text-red-500' : 'text-orange-400'}`}
                        style={{ textShadow: '0 0 20px rgba(0,0,0,0.5)' }}
                    >
                        -{dmg.val}
                    </motion.div>
                ))}
            </AnimatePresence>

            {/* Speed Hint */}
            <div className="absolute bottom-10 flex gap-2">
                {[0, 1, 2, 3].map(i => (
                    <div key={i} className={`w-1.5 h-1.5 rounded-full ${i <= (currentIdx % 4) ? 'bg-white' : 'bg-white/20'}`} />
                ))}
            </div>
        </motion.div>
    );
};
