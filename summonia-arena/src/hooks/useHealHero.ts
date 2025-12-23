import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSignAndExecuteTransaction, useCurrentAccount } from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';
import { CONTRACT_CONFIG } from '@/config/contract';
import { Hero } from '@/types';

interface UseHealHeroOptions {
    onSuccess?: () => void;
    onError?: (error: Error) => void;
    showToast?: (message: string, type: 'success' | 'error') => void;
}

export const useHealHero = (options?: UseHealHeroOptions) => {
    const queryClient = useQueryClient();
    const currentAccount = useCurrentAccount();
    const { mutateAsync: signAndExecuteTransaction } = useSignAndExecuteTransaction();

    return useMutation({
        mutationFn: async (hero: Hero) => {
            if (!currentAccount) {
                throw new Error('Please connect your wallet first');
            }

            const [heroPackageId] = hero.type.split('::');
            const targetPackageId = CONTRACT_CONFIG.PACKAGE_ID;

            const tx = new Transaction();
            tx.moveCall({
                target: `${heroPackageId}::${CONTRACT_CONFIG.MODULE_NAME}::heal_hero`,
                arguments: [tx.object(hero.id)]
            });

            const result = await signAndExecuteTransaction({
                transaction: tx
            });

            return result;
        },
        onSuccess: () => {
            options?.showToast?.('Hero fully healed!', 'success');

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
            console.error('Error healing hero:', error);
            options?.onError?.(error instanceof Error ? error : new Error('Heal failed'));
        }
    });
};
