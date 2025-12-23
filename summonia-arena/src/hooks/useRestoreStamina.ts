import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSignAndExecuteTransaction, useCurrentAccount } from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui/transactions';
import { CONTRACT_CONFIG } from '@/config/contract';
import { Hero } from '@/types';

interface UseRestoreStaminaOptions {
    onSuccess?: () => void;
    onError?: (error: Error) => void;
    showToast?: (message: string, type: 'success' | 'error') => void;
}

/**
 * useRestoreStamina: Hook untuk memulihkan stamina hero.
 * Mendukung mode 'refresh' (berdasarkan waktu) dan 'full' (pemulihan instan).
 */
export const useRestoreStamina = (options?: UseRestoreStaminaOptions) => {
    const queryClient = useQueryClient();
    const currentAccount = useCurrentAccount();
    const { mutateAsync: signAndExecuteTransaction } = useSignAndExecuteTransaction();

    return useMutation({
        mutationFn: async ({ hero, mode = 'refresh' }: { hero: Hero, mode?: 'refresh' | 'full' }) => {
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
            const functionName = mode === 'full' ? 'restore_stamina' : 'refresh_stamina';

            tx.moveCall({
                target: `${targetPackageId}::${CONTRACT_CONFIG.MODULE_NAME}::${functionName}`,
                arguments: [
                    tx.object(hero.id),
                    tx.object('0x6') // SUI Clock object
                ]
            });

            const result = await signAndExecuteTransaction({
                transaction: tx
            });

            return result;
        },
        onSuccess: () => {
            options?.showToast?.('Stamina successfully updated!', 'success');

            // Invalidate queries to refresh hero data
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
            console.error('Error restoring stamina:', error);
            const errorMessage = error instanceof Error ? error.message : 'Failed to restore stamina';
            options?.showToast?.(errorMessage, 'error');
            options?.onError?.(error instanceof Error ? error : new Error(errorMessage));
        }
    });
};
