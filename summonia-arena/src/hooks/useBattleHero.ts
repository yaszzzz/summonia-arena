import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSignAndExecuteTransaction, useCurrentAccount, useSuiClient } from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';
import { CONTRACT_CONFIG } from '@/config/contract';
import { Hero, BattleResult } from '@/types';

interface UseBattleHeroOptions {
    onSuccess?: (result: BattleResult) => void;
    onError?: (error: Error) => void;
    showToast?: (message: string, type: 'success' | 'error') => void;
}

/**
 * useBattleHero: Hook untuk menangani logika pertarungan hero di blockchain.
 * Menggunakan React Query Mutation untuk mengelola state loading, error, dan success.
 */
export const useBattleHero = (options?: UseBattleHeroOptions) => {
    const queryClient = useQueryClient();
    const suiClient = useSuiClient();
    const currentAccount = useCurrentAccount();
    // Hook dari dApp Kit untuk menandatangani dan mengeksekusi transaksi melalui wallet
    const { mutateAsync: signAndExecuteTransaction } = useSignAndExecuteTransaction();

    return useMutation({
        mutationFn: async ({ hero, monsterLevel, monsterElement = 0, clockId = '0x6' }: { hero: Hero, monsterLevel?: number, monsterElement?: number, clockId?: string }) => {
            if (!currentAccount) {
                throw new Error('Please connect your wallet first');
            }

            const [heroPackageId] = hero.type.split('::');
            const targetPackageId = CONTRACT_CONFIG.PACKAGE_ID;

            // Check compatibility
            if (heroPackageId !== targetPackageId) {
                throw new Error('This hero is incompatible with the current Battle Arena. Please summon a new hero.');
            }

            const tx = new Transaction();

            const TREASURY_CAP_ID = CONTRACT_CONFIG.TREASURY_CAP_ID;

            tx.moveCall({
                target: `${targetPackageId}::${CONTRACT_CONFIG.MODULE_NAME}::battle`,
                arguments: [
                    tx.object(hero.id),
                    tx.pure.u64(monsterLevel || 1),
                    tx.pure.u8(monsterElement),
                    tx.object(TREASURY_CAP_ID),
                    tx.object(clockId)
                ]
            });

            const { digest } = await signAndExecuteTransaction({
                transaction: tx
            });

            const result = await suiClient.waitForTransaction({
                digest,
                options: {
                    showEvents: true,
                },
            });

            const battleEvent = result.events?.find(e => e.type.includes('::hero::BattleResult'));
            if (battleEvent) {
                const data = battleEvent.parsedJson as any;
                return {
                    heroId: data.hero_id,
                    heroName: data.hero_name,
                    monsterLevel: Number(data.monster_level),
                    won: data.won,
                    xpGained: Number(data.xp_gained),
                    coinsGained: Number(data.coins_gained) / 10000000, // Format to 7 decimals
                    hpRemaining: Number(data.hp_remaining),
                    battleLog: data.battle_log || []
                } as BattleResult;
            }

            throw new Error('Battle result event not found');
        },
        onSuccess: (result) => {
            // Memberikan notifikasi toast berdasarkan hasil menang/kalah
            if (result.won) {
                options?.showToast?.(`Victory! Gained ${result.xpGained} XP.`, 'success');
            } else {
                options?.showToast?.('Defeat! Hero HP dropped to 0.', 'error');
            }

            // Invalidation: Refresh data hero di UI agar statistik terbaru (HP/XP) muncul
            queryClient.invalidateQueries({
                predicate: (query) => {
                    const key = query.queryKey;
                    return Array.isArray(key) && key.some((k: any) =>
                        typeof k === 'string' && k.includes('getOwnedObjects')
                    );
                }
            });

            options?.onSuccess?.(result);
        },
        onError: (error) => {
            console.error('Error in battle:', error);
            options?.onError?.(error instanceof Error ? error : new Error('Battle failed'));
        }
    });
};
