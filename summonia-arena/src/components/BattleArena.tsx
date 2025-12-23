import React, { useState } from 'react';
import { Hero, BattleResult } from '@/types';
import { useBattleHero } from '@/hooks/useBattleHero';
import { useHealHero } from '@/hooks/useHealHero';
import { useRestoreStamina } from '@/hooks/useRestoreStamina';
import { useMigrateHero } from '@/hooks/useMigrateHero';
import { CombatOverlay } from './CombatOverlay';
import { Icons } from '@/constants';
import { CONTRACT_CONFIG } from '@/config/contract';
import { motion, AnimatePresence } from 'framer-motion';

interface BattleArenaProps {
    heroes: Hero[];
    arenaChampions: Hero[];
    isLoading: boolean;
    onShowToast: (message: string, type: 'success' | 'error') => void;
}

/**
 * BattleArena: Komponen utama untuk area pertarungan.
 * Mengelola pilihan hero, pemilihan tingkat kesulitan monster (PVE),
 * dan pemilihan lawan (PVP).
 */
export const BattleArena: React.FC<BattleArenaProps> = ({ heroes, arenaChampions, isLoading, onShowToast }) => {
    const [selectedHeroId, setSelectedHeroId] = useState<string | null>(null);
    const [monsterLevel, setMonsterLevel] = useState(1);
    const [monsterElement, setMonsterElement] = useState(0); // 0: Fire, 1: Water, 2: Earth, 3: Leaf
    const [battleResult, setBattleResult] = useState<BattleResult | null>(null);
    const [isSimulating, setIsSimulating] = useState(false);

    const selectedHero = heroes.find(h => h.id === selectedHeroId);

    const battleMutation = useBattleHero({
        onSuccess: (result) => {
            setBattleResult(result);
            setIsSimulating(true); // Jalankan simulasi animasi sebelum tampilkan report
        },
        showToast: onShowToast
    });

    const healMutation = useHealHero({
        showToast: onShowToast
    });

    const restoreStaminaMutation = useRestoreStamina({
        showToast: onShowToast
    });

    const migrateMutation = useMigrateHero({
        showToast: onShowToast,
        onSuccess: () => {
            setSelectedHeroId(null); // Clear selection after evolution
        }
    });

    const handleMigrate = () => {
        if (!selectedHero) return;
        migrateMutation.mutate(selectedHero);
    };

    const handleBattle = () => {
        if (!selectedHero) return;
        setBattleResult(null);
        battleMutation.mutate({
            hero: selectedHero,
            monsterLevel,
            monsterElement
        });
    };

    const handleHeal = () => {
        if (!selectedHero) return;
        healMutation.mutate(selectedHero);
    };

    const handleRestoreStamina = (mode: 'refresh' | 'full' = 'refresh') => {
        if (!selectedHero) return;
        restoreStaminaMutation.mutate({ hero: selectedHero, mode });
    };

    const isLegacyHero = selectedHero && !selectedHero.type.startsWith(CONTRACT_CONFIG.PACKAGE_ID);

    const elements = [
        { name: 'Fire', color: '#ff4d4d', icon: '🔥' },
        { name: 'Water', color: '#4dabff', icon: '💧' },
        { name: 'Earth', color: '#a67c52', icon: '⛰️' },
        { name: 'Leaf', color: '#4dff88', icon: '🌿' }
    ];

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
                <div className="w-12 h-12 border-4 border-red-500/20 border-t-red-500 rounded-full animate-spin" />
                <p className="text-slate-400 font-medium animate-pulse">Loading Arena...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="relative overflow-hidden rounded-3xl border p-8" style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}>
                <div className="absolute top-0 right-0 w-64 h-64 blur-[100px] -mr-32 -mt-32 pointer-events-none" style={{ backgroundColor: 'var(--color-hp)', opacity: 0.1 }} />
                <div className="relative flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="space-y-2 text-center md:text-left">
                        <h2 className="text-3xl font-black tracking-tight" style={{ color: 'var(--color-text-primary)' }}>ULTIMATE ARENA</h2>
                        <p className="font-medium" style={{ color: 'var(--color-text-secondary)' }}>Defeat stronger monsters to earn $MLYN tokens</p>
                    </div>
                </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
                {/* Left Panel: Hero Selection */}
                <div className="space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2" style={{ color: 'var(--color-text-muted)' }}>
                        <Icons.Sword size={16} />
                        Select Champion
                    </h3>
                    <div className="grid grid-cols-1 gap-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                        {heroes.map(hero => (
                            <motion.button
                                key={hero.id}
                                whileHover={{ scale: 1.01 }}
                                onClick={() => setSelectedHeroId(hero.id)}
                                className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${selectedHeroId === hero.id ? 'bg-white/10' : 'bg-var(--color-card)'}`}
                                style={{ borderColor: selectedHeroId === hero.id ? 'var(--color-primary)' : 'var(--color-border)' }}
                            >
                                <img src={hero.imageUrl} className="w-16 h-16 rounded-xl object-cover" />
                                <div className="flex-1 text-left">
                                    <div className="flex justify-between font-bold">
                                        <span>{hero.name}</span>
                                        <span>LVL {hero.stats.level}</span>
                                    </div>
                                    <div className="h-2 w-full bg-slate-800 rounded-full mt-2">
                                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(hero.stats.hp / hero.stats.maxHp) * 100}%` }} />
                                    </div>
                                    <div className="flex justify-between text-[10px] mt-1 font-bold">
                                        <span>HP {hero.stats.hp}</span>
                                        <span style={{ color: '#fbbf24' }}>STA {Math.floor(hero.stats.stamina)}</span>
                                    </div>
                                </div>
                            </motion.button>
                        ))}
                    </div>
                </div>

                {/* Right Panel: Battle Controls */}
                <div className="space-y-6">
                    <div className="border rounded-3xl p-8 bg-var(--color-card) flex flex-col space-y-6" style={{ borderColor: 'var(--color-border)' }}>
                        {!selectedHero ? (
                            <div className="flex-1 flex flex-col items-center justify-center text-center py-12">
                                <Icons.Sword size={48} className="text-slate-700 mb-4" />
                                <h4 className="font-bold text-xl">Prepare for Battle</h4>
                                <p className="text-slate-500">Pick a hero to challenge the monsters</p>
                            </div>
                        ) : (
                            <>
                                <div className="space-y-4">
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Target Monster Level</span>
                                    <div className="grid grid-cols-5 gap-2">
                                        {[1, 5, 10, 20, 50].map(lvl => (
                                            <button key={lvl} onClick={() => setMonsterLevel(lvl)} className={`py-3 rounded-xl font-bold border ${monsterLevel === lvl ? 'bg-red-500 border-red-500 text-white' : 'border-slate-800 text-slate-500'}`}>{lvl}</button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Monster Element</span>
                                    <div className="grid grid-cols-4 gap-2">
                                        {elements.map((el, i) => (
                                            <button key={i} onClick={() => setMonsterElement(i)} className={`py-3 rounded-xl font-bold border flex flex-col items-center gap-1 ${monsterElement === i ? 'bg-slate-800 border-white/20' : 'border-slate-800 text-slate-500'}`} style={{ color: monsterElement === i ? el.color : '' }}>
                                                <span className="text-xl">{el.icon}</span>
                                                <span className="text-[8px] uppercase">{el.name}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="mt-auto space-y-4">
                                    <div className="p-4 bg-black/20 rounded-2xl border border-white/5 flex justify-between items-center">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] uppercase font-bold text-slate-500">Rewards</span>
                                            <span className="font-black text-emerald-400">+{monsterLevel * 10} $MLYN</span>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-[10px] uppercase font-bold text-slate-500">Cost</span>
                                            <span className="font-black text-amber-500">20 Stamina</span>
                                        </div>
                                    </div>

                                    {isLegacyHero && (
                                        <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl mb-4">
                                            <div className="text-xs font-bold text-amber-500 uppercase flex items-center gap-2 mb-2">
                                                <span>⚠️ Evolution Required</span>
                                            </div>
                                            <p className="text-[10px] text-amber-200/80 leading-relaxed mb-4">
                                                This hero belongs to a legacy package and cannot use new features.
                                                Evolve it to the latest version to preserve stats and unlock full stamina support.
                                            </p>
                                            <button
                                                onClick={handleMigrate}
                                                disabled={migrateMutation.isPending}
                                                className="w-full py-3 rounded-lg bg-amber-500 text-black font-black uppercase text-[10px] shadow-lg shadow-amber-900/20 disabled:opacity-50"
                                            >
                                                {migrateMutation.isPending ? 'EVOLVING...' : 'Evolve Hero Now'}
                                            </button>
                                        </div>
                                    )}

                                    <div className="flex flex-col gap-2">
                                        <div className="flex gap-4">
                                            <button onClick={handleHeal} className="flex-1 py-3 rounded-xl border border-emerald-500/20 text-emerald-500 font-bold uppercase text-[10px] flex items-center justify-center gap-2">
                                                {healMutation.isPending ? 'HEALING...' : 'Restore HP'}
                                            </button>
                                            <button
                                                onClick={() => handleRestoreStamina('refresh')}
                                                disabled={restoreStaminaMutation.isPending || isLegacyHero}
                                                className="flex-1 py-3 rounded-xl border border-amber-500/20 text-amber-500 font-bold uppercase text-[10px] flex items-center justify-center gap-2 disabled:opacity-20"
                                            >
                                                {restoreStaminaMutation.isPending ? 'SYNCING...' : 'Sync Stamina'}
                                            </button>
                                        </div>
                                        <button
                                            onClick={() => handleRestoreStamina('full')}
                                            disabled={restoreStaminaMutation.isPending || isLegacyHero}
                                            className="w-full py-3 rounded-xl border border-blue-500/20 text-blue-500 font-bold uppercase text-[10px] flex items-center justify-center gap-2 disabled:opacity-20"
                                        >
                                            {restoreStaminaMutation.isPending ? 'RESTORING...' : 'Full Stamina Restore'}
                                        </button>
                                        <button
                                            onClick={handleBattle}
                                            disabled={battleMutation.isPending || (selectedHero?.stats.stamina ?? 0) < 20 || isLegacyHero}
                                            className="w-full py-4 rounded-xl bg-red-600 text-white font-black uppercase text-sm shadow-lg shadow-red-900/20 disabled:opacity-30"
                                        >
                                            {battleMutation.isPending ? 'COMBATING...' : 'FIGHT MONSTER'}
                                        </button>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Combat Simulation Overlay */}
            <AnimatePresence>
                {isSimulating && battleResult && selectedHero && (
                    <CombatOverlay
                        hero={selectedHero}
                        monsterLevel={monsterLevel}
                        monsterElement={monsterElement}
                        battleLog={battleResult.battleLog}
                        onFinish={() => setIsSimulating(false)}
                    />
                )}
            </AnimatePresence>

            {/* Results Modal */}
            <AnimatePresence>
                {battleResult && !isSimulating && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
                        <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="w-full max-w-lg bg-var(--color-card) border border-white/10 rounded-3xl p-8 flex flex-col space-y-6">
                            <h2 className={`text-4xl font-black text-center ${battleResult.won ? 'text-emerald-500' : 'text-red-500'}`}>{battleResult.won ? 'VICTORY' : 'DEFEATED'}</h2>

                            <div className="bg-black/40 rounded-2xl p-4 border border-white/5 space-y-2 max-h-[200px] overflow-y-auto custom-scrollbar font-mono text-xs text-slate-400">
                                {battleResult.battleLog.map((log, i) => (
                                    <div key={i} className="py-1 border-b border-white/5 last:border-0">{log}</div>
                                ))}
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 bg-slate-900 rounded-2xl border border-white/5">
                                    <div className="text-[10px] uppercase font-bold text-slate-500">Coins Gained</div>
                                    <div className="text-xl font-black text-emerald-400">+{battleResult.coinsGained} MLYN</div>
                                </div>
                                <div className="p-4 bg-slate-900 rounded-2xl border border-white/5">
                                    <div className="text-[10px] uppercase font-bold text-slate-500">EXP Gained</div>
                                    <div className="text-xl font-black text-amber-500">+{battleResult.xpGained} XP</div>
                                </div>
                            </div>

                            <button onClick={() => setBattleResult(null)} className="w-full py-4 rounded-xl bg-white/10 hover:bg-white/20 font-bold transition-all">CLOSE REPORT</button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
