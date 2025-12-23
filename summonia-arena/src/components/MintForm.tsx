import React, { useState } from 'react';
import { ChakraType } from '@/types';
import { Button } from './Button';
import { LoadingSpinner } from './LoadingSpinner';

interface MintFormData {
  name: string;
  cakra: ChakraType;
  element: number;
  rarity: number;
  imageUrl: string;
}

interface FormErrors {
  name?: string;
  imageUrl?: string;
}

interface MintFormProps {
  onMint: (data: MintFormData) => Promise<void>;
  isLoading?: boolean;
}

export const MintForm: React.FC<MintFormProps> = ({ onMint, isLoading = false }) => {
  const [formData, setFormData] = useState<MintFormData>({
    name: '',
    cakra: ChakraType.FIRE,
    element: 0,
    rarity: 0,
    imageUrl: ''
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [imagePreview, setImagePreview] = useState<string>('');

  const elements = [
    { name: 'Fire', icon: '🔥' },
    { name: 'Water', icon: '💧' },
    { name: 'Earth', icon: '⛰️' },
    { name: 'Leaf', icon: '🌿' }
  ];

  const rarities = [
    { name: 'Common', color: '#94a3b8' },
    { name: 'Rare', color: '#3b82f6' },
    { name: 'Epic', color: '#a855f7' },
    { name: 'Legendary', color: '#eab308' }
  ];

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Hero name is required';
    }

    if (!formData.imageUrl.trim()) {
      newErrors.imageUrl = 'Hero image URL is required';
    } else {
      try {
        new URL(formData.imageUrl);
      } catch {
        newErrors.imageUrl = 'Please enter a valid URL';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleImageUrlChange = (url: string) => {
    handleInputChange('imageUrl', url);
    if (url.trim()) {
      try {
        new URL(url);
        setImagePreview(url);
        setErrors(prev => ({ ...prev, imageUrl: '' }));
      } catch {
        setImagePreview('');
      }
    } else {
      setImagePreview('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      await onMint(formData);
      setFormData({
        name: '',
        cakra: ChakraType.FIRE,
        element: 0,
        rarity: 0,
        imageUrl: ''
      });
      setImagePreview('');
    } catch (error) {
      console.error('Minting failed:', error);
    }
  };

  const handleInputChange = (
    field: keyof MintFormData,
    value: string | ChakraType | number
  ) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="backdrop-blur-sm rounded-3xl border p-10 bg-black/40" style={{ borderColor: 'var(--color-border)' }}>
        <div className="mb-10 text-center">
          <h2 className="text-4xl font-black mb-2 uppercase italic tracking-tighter" style={{ color: 'var(--color-text-primary)' }}>Summon New Champion</h2>
          <p className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>Forge a legendary unit for the arena</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest mb-2 px-1" style={{ color: 'var(--color-text-muted)' }}>Champion Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="w-full px-5 py-4 bg-black/30 border rounded-2xl focus:outline-none focus:border-red-500 transition-all font-bold"
                style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
                placeholder="Enter hero name..."
              />
              {errors.name && <p className="mt-2 text-xs font-bold text-red-500">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest mb-2 px-1" style={{ color: 'var(--color-text-muted)' }}>Cakra Visualization</label>
              <select
                value={formData.cakra}
                onChange={(e) => handleInputChange('cakra', e.target.value as ChakraType)}
                className="w-full px-5 py-4 bg-black/30 border rounded-2xl focus:outline-none font-bold"
                style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
              >
                {Object.values(ChakraType).map((type) => <option key={type} value={type} className="bg-slate-900">{type}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-4">
            <label className="block text-[10px] font-bold uppercase tracking-widest px-1" style={{ color: 'var(--color-text-muted)' }}>Elemental Affinity</label>
            <div className="grid grid-cols-4 gap-4">
              {elements.map((el, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleInputChange('element', i)}
                  className={`flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all ${formData.element === i ? 'bg-white/10 border-white/40' : 'bg-black/20 border-white/5 opacity-50'}`}
                >
                  <span className="text-2xl">{el.icon}</span>
                  <span className="text-[10px] font-black uppercase tracking-tighter">{el.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <label className="block text-[10px] font-bold uppercase tracking-widest px-1" style={{ color: 'var(--color-text-muted)' }}>Rarity Class</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {rarities.map((r, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleInputChange('rarity', i)}
                  className={`py-3 rounded-xl border text-[10px] font-black uppercase transition-all ${formData.rarity === i ? 'bg-white/10 border-white/40' : 'bg-black/20 border-white/5 opacity-50'}`}
                  style={{ color: formData.rarity === i ? r.color : '' }}
                >
                  {r.name}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <label className="block text-[10px] font-bold uppercase tracking-widest px-1" style={{ color: 'var(--color-text-muted)' }}>Asset URL (Image)</label>
            <input
              type="url"
              value={formData.imageUrl}
              onChange={(e) => handleImageUrlChange(e.target.value)}
              className="w-full px-5 py-4 bg-black/30 border rounded-2xl focus:outline-none font-bold"
              style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
              placeholder="https://imgur.com/your-hero-tag.png"
            />
            {imagePreview && (
              <div className="mt-6 aspect-video rounded-3xl overflow-hidden border border-white/10 shadow-2xl relative group">
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <button type="button" onClick={() => handleImageUrlChange('')} className="bg-red-500 text-white px-4 py-2 rounded-full font-bold text-xs uppercase tracking-widest">Clear Image</button>
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-5 rounded-3xl font-black uppercase tracking-widest text-white shadow-2xl shadow-red-500/10 transition-all disabled:opacity-30 disabled:cursor-not-allowed text-sm"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            {isLoading ? 'INITIATING SUMMONING...' : 'SUMMON TO BLOCKCHAIN'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default MintForm;