import React from 'react';
import { Hero, BattleResult } from '@/types';
import { Icons } from '@/constants';
import { motion } from 'framer-motion';

interface BattleLog extends BattleResult {
    id: string;
    timestamp: number;
}

interface BattleLogsProps {
    logs: BattleLog[];
    heroes: Hero[];
}

export const BattleLogs: React.FC<BattleLogsProps> = ({ logs, heroes }) => {
    return (
        <div className="max-w-3xl mx-auto space-y-6 fade-in">
            <div className="pb-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
                <h2 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--color-text-primary)' }}>Combat History</h2>
                <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>Recent arena reports and combat performance.</p>
            </div>

            {logs.length === 0 ? (
                <div className="py-24 flex flex-col items-center justify-center rounded-2xl border border-dashed text-center" style={{ backgroundColor: 'rgba(0,0,0,0.1)', borderColor: 'var(--color-border)' }}>
                    <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4 opacity-20" style={{ backgroundColor: 'var(--color-card)' }}>
                        <Icons.Shield size={24} />
                    </div>
                    <p className="text-sm font-medium" style={{ color: 'var(--color-text-muted)' }}>No combat missions logged yet.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {logs.map((log, index) => {
                        const hero = heroes.find(h => h.id === log.heroId);
                        return (
                            <motion.div
                                key={log.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                                className="p-4 rounded-xl border flex gap-4 items-center"
                                style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}
                            >
                                <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                                    style={{ backgroundColor: log.won ? 'rgba(46, 204, 113, 0.1)' : 'rgba(188, 59, 59, 0.1)' }}>
                                    {log.won ? (
                                        <Icons.Sword size={20} style={{ color: 'var(--color-success)' }} />
                                    ) : (
                                        <Icons.Shield size={20} style={{ color: 'var(--color-error)' }} />
                                    )}
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <span className="text-sm font-bold block" style={{ color: 'var(--color-text-primary)' }}>
                                                {hero?.name || log.heroName} vs Lvl {log.monsterLevel} Monster
                                            </span>
                                            <span className="text-[10px] uppercase font-bold tracking-widest" style={{ color: log.won ? 'var(--color-success)' : 'var(--color-error)' }}>
                                                {log.won ? 'Victory' : 'Defeat'}
                                            </span>
                                        </div>
                                        <span className="text-[10px] font-mono uppercase" style={{ color: 'var(--color-text-muted)' }}>
                                            {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                </div>

                                <div className="text-right shrink-0">
                                    <div className="text-xs font-black" style={{ color: 'var(--color-chakra)' }}>
                                        +{log.xpGained} XP
                                    </div>
                                    <div className="text-[9px] font-bold uppercase" style={{ color: 'var(--color-text-muted)' }}>
                                        HP: {log.hpRemaining}
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
