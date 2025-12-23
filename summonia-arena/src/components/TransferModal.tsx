import React from 'react';
import { Hero } from '@/types';

interface TransferModalProps {
  hero: Hero;
  transferAddress: string;
  transferStep: 'input' | 'confirm';
  onAddressChange: (address: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
  onBack: () => void;
  isLoading?: boolean;
}

export const TransferModal: React.FC<TransferModalProps> = ({
  hero,
  transferAddress,
  transferStep,
  onAddressChange,
  onConfirm,
  onCancel,
  onBack,
  isLoading = false
}) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative glass w-full max-w-md overflow-hidden rounded-2xl border border-white/10 shadow-2xl fade-in">
        {/* Modal Header */}
        <div className="p-6 border-b" style={{ backgroundColor: 'var(--color-bg-secondary)', borderColor: 'var(--color-border)' }}>
          <h3 className="text-xl font-bold tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
            {transferStep === 'input' ? 'Transfer Asset' : 'Confirm Transfer'}
          </h3>
          <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>
            {transferStep === 'input'
              ? 'Initiate transfer protocol for your hero.'
              : 'Review transaction details before execution.'}
          </p>
        </div>

        {/* Hero Visual Representation */}
        <div className="p-6 flex items-center gap-4" style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}>
          <div className="w-16 h-16 rounded-xl overflow-hidden border shadow-inner" style={{ borderColor: 'var(--color-border)' }}>
            <img src={hero.imageUrl} alt={hero.name} className="w-full h-full object-cover" />
          </div>
          <div>
            <div className="text-sm font-bold uppercase tracking-wide" style={{ color: 'var(--color-text-primary)' }}>{hero.name}</div>
            <div className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--color-chakra)' }}>{hero.class} • LVL {hero.stats.level}</div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {transferStep === 'input' ? (
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--color-text-muted)' }}>Destination Address</label>
              <input
                type="text"
                autoFocus
                value={transferAddress}
                onChange={(e) => onAddressChange(e.target.value)}
                placeholder="Enter Sui 0x address..."
                className="w-full border rounded-lg px-4 py-3 font-mono text-xs focus:outline-none transition-colors"
                style={{ backgroundColor: 'var(--color-bg)', borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
              />
              <p className="text-[9px] font-medium" style={{ color: 'var(--color-text-muted)' }}>Verify address carefully. Assets sent to incorrect addresses cannot be recovered.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-xl border" style={{ backgroundColor: 'rgba(198, 134, 66, 0.05)', borderColor: 'rgba(198, 134, 66, 0.2)' }}>
                <div className="text-[10px] font-bold uppercase tracking-widest mb-2" style={{ color: 'var(--color-chakra)' }}>Recipient</div>
                <div className="text-xs font-mono break-all p-2 rounded border" style={{ backgroundColor: 'rgba(0,0,0,0.2)', borderColor: 'var(--color-border)', color: 'var(--color-text-secondary)' }}>
                  {transferAddress}
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-lg border" style={{ backgroundColor: 'rgba(188, 59, 59, 0.05)', borderColor: 'rgba(188, 59, 59, 0.1)' }}>
                <span className="text-xs mt-0.5" style={{ color: 'var(--color-error)' }}>⚠️</span>
                <p className="text-[10px] leading-relaxed font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                  Final Confirmation: You are transferring full ownership of <span className="font-bold" style={{ color: 'var(--color-text-primary)' }}>{hero.name}</span>. This unit will be removed from your ledger immediately.
                </p>
              </div>
            </div>
          )}

          {/* Modal Actions */}
          <div className="flex gap-3 pt-2">
            <button
              onClick={transferStep === 'input' ? onCancel : onBack}
              className="flex-1 py-3 text-xs font-bold transition-colors uppercase tracking-widest hover:opacity-80"
              style={{ color: 'var(--color-text-muted)' }}
            >
              {transferStep === 'input' ? 'Cancel' : 'Back'}
            </button>
            <button
              disabled={!transferAddress || isLoading}
              onClick={transferStep === 'input' ? onBack : onConfirm}
              className={`flex-[2] py-3 rounded-lg text-white font-bold text-xs transition-all active:scale-[0.98] uppercase tracking-widest flex items-center justify-center gap-2 ${transferStep === 'input'
                  ? 'opacity-90 hover:opacity-100 disabled:opacity-30'
                  : 'shadow-lg hover:opacity-90 disabled:opacity-30'
                }`}
              style={{
                backgroundColor: transferStep === 'input' ? 'var(--color-bg-secondary)' : 'var(--color-error)'
              }}
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <span>{transferStep === 'input' ? 'Preview' : 'Transfer'}</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};