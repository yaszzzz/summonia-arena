import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSignAndExecuteTransaction, useCurrentAccount } from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';
import { CONTRACT_CONFIG } from '@/config/contract';
import { Hero } from '@/types';

interface UseMigrateHeroOptions {
    onSuccess?: () => void;
    onError?: (error: Error) => void;
    showToast?: (message: string, type: 'success' | 'error') => void;
}

/**
 * useMigrateHero: Hook untuk melakukan migrasi (Evolusi) Hero dari Package lama ke baru.
 * Strategi: Burn (kirim ke 0x0) + Mint (evolve_hero) dalam satu PTB.
 */
export const useMigrateHero = (options?: UseMigrateHeroOptions) => {
    const queryClient = useQueryClient();
    const currentAccount = useCurrentAccount();
    const { mutateAsync: signAndExecuteTransaction } = useSignAndExecuteTransaction();

    return useMutation({
        mutationFn: async (hero: Hero) => {
            if (!currentAccount) {
                throw new Error('Please connect your wallet first');
            }

            const tx = new Transaction();

            // 1. Burn: Pindahkan Hero lama ke alamat mati (0x0)
            // Di Sui, ini secara efektif mengeluarkan object dari sirkulasi user
            tx.transferObjects(
                [tx.object(hero.id)],
                tx.pure.address('0x0000000000000000000000000000000000000000000000000000000000000000')
            );

            // 2. Mint: Buat Hero baru di Package terbaru dengan stat yang sama
            tx.moveCall({
                target: `${CONTRACT_CONFIG.PACKAGE_ID}::${CONTRACT_CONFIG.MODULE_NAME}::evolve_hero`,
                arguments: [
                    tx.pure.string(hero.name),
                    tx.pure.u64(hero.stats.hp),
                    tx.pure.u64(hero.stats.maxHp),
                    tx.pure.u64(hero.stats.damage),
                    tx.pure.u64(hero.stats.defense),
                    tx.pure.u64(hero.stats.exp),
                    tx.pure.u64(hero.stats.level),
                    tx.pure.string(hero.stats.cakra),
                    tx.pure.u8(hero.stats.element),
                    tx.pure.u8(hero.stats.rarity),
                    tx.pure.string(hero.imageUrl),
                    tx.object('0x6'), // Clock
                ]
            });

            const result = await signAndExecuteTransaction({
                transaction: tx
            });

            return result;
        },
        onSuccess: () => {
            options?.showToast?.('Hero successfully evolved to the latest version!', 'success');

            // Invalidate queries to refresh hero list
            queryClient.invalidateQueries({
                predicate: (query) => {
                    const key = query.queryKey;
                    return Array.isArray(key) && key.some((k: any) =>
                        typeof k === 'string' && k.includes('getOwnedObjects')
                    );
                }
            });

            options?.onSuccess?.();
        },
        onError: (error) => {
            console.error('Error evolving hero:', error);
            const errorMessage = error instanceof Error ? error.message : 'Evolution failed';
            options?.showToast?.(errorMessage, 'error');
            options?.onError?.(error instanceof Error ? error : new Error(errorMessage));
        }
    });
};
