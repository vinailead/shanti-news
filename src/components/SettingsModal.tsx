import React from 'react';
import { X, ShieldAlert, Eye, EyeOff, Type, Sliders, Check } from 'lucide-react';
import { Desk, UserSettings, DESK_CONFIG } from '../types.js';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: UserSettings;
  onUpdateSettings: (newSettings: UserSettings) => void;
}

const DESKS_LIST: Desk[] = [
  'National',
  'Business',
  'Technology',
  'Science',
  'Sports',
  'Culture',
  'Health',
  'Mental Health',
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
}) => {
  if (!isOpen) return null;

  const toggleDesk = (desk: Desk) => {
    onUpdateSettings({
      ...settings,
      desks: {
        ...settings.desks,
        [desk]: !settings.desks[desk],
      },
    });
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141A24]/60 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-lg bg-[#FAF9F6] rounded-lg border border-[#D5D0C0] shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 border-b border-[#ECE8DC] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#B5651D]" />
            <h3 className="shanti-section-title text-[#141A24] mb-0">
              Reader Settings & Calm Mode
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-[#EFECE3] text-[#6A717E] hover:text-[#141A24]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Sensitive Content Default */}
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-wider font-bold text-[#555C6A] block">
              Sensitive Content Default Policy
            </label>
            <p className="text-xs text-[#6F7684]">
              Accident, casualty, and disaster news is marked sensitive. Choose how stories render on first paint.
            </p>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => onUpdateSettings({ ...settings, sensitiveDefault: 'veiled' })}
                className={`p-3 rounded border text-left flex items-start gap-2.5 text-xs transition-all ${
                  settings.sensitiveDefault === 'veiled'
                    ? 'border-[#B5651D] bg-[#FBF5ED] text-[#141A24]'
                    : 'border-[#E2DFD2] bg-[#FAF9F5] text-[#555C6A] hover:bg-[#F2EFE5]'
                }`}
              >
                <EyeOff className="w-4 h-4 text-[#B5651D] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block">Veil by default (Recommended)</span>
                  <span className="text-[11px] text-[#787E8C]">Blurred imagery with opt-in reveal</span>
                </div>
              </button>

              <button
                onClick={() => onUpdateSettings({ ...settings, sensitiveDefault: 'open' })}
                className={`p-3 rounded border text-left flex items-start gap-2.5 text-xs transition-all ${
                  settings.sensitiveDefault === 'open'
                    ? 'border-[#B5651D] bg-[#FBF5ED] text-[#141A24]'
                    : 'border-[#E2DFD2] bg-[#FAF9F5] text-[#555C6A] hover:bg-[#F2EFE5]'
                }`}
              >
                <Eye className="w-4 h-4 text-[#555C6A] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold block">Show directly</span>
                  <span className="text-[11px] text-[#787E8C]">Images revealed immediately</span>
                </div>
              </button>
            </div>
          </div>

          {/* Typography / Reading Comfort */}
          <div className="space-y-2 pt-2 border-t border-[#ECE8DC]">
            <label className="text-xs uppercase tracking-wider font-bold text-[#555C6A] block">
              Headline Reading Comfort
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['compact', 'standard', 'relaxed'] as const).map((size) => (
                <button
                  key={size}
                  onClick={() => onUpdateSettings({ ...settings, textSize: size })}
                  className={`py-2 px-3 rounded text-xs capitalize font-medium border text-center transition-all ${
                    settings.textSize === size
                      ? 'border-[#141A24] bg-[#141A24] text-white shadow-xs'
                      : 'border-[#E2DFD2] bg-[#FAF9F5] text-[#4F5562] hover:bg-[#F2EFE5]'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Desk Preferences */}
          <div className="space-y-2 pt-2 border-t border-[#ECE8DC]">
            <label className="text-xs uppercase tracking-wider font-bold text-[#555C6A] block">
              Active Desks in Your Digest
            </label>
            <p className="text-xs text-[#6F7684]">
              Enable or disable specific desks to curate your personal calm edition.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {DESKS_LIST.map((desk) => {
                const config = DESK_CONFIG[desk];
                const isActive = settings.desks[desk] !== false;

                return (
                  <button
                    key={desk}
                    onClick={() => toggleDesk(desk)}
                    className={`p-2.5 rounded border text-xs flex items-center justify-between transition-all ${
                      isActive
                        ? 'border-[#D5D0C0] bg-white text-[#141A24]'
                        : 'border-[#ECE7DC] bg-[#EFECE3] text-[#868C98]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: config.accent }}
                      />
                      <span className="font-medium">{desk}</span>
                    </div>
                    {isActive && <Check className="w-3.5 h-3.5 text-[#2E6B34]" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-[#ECE8DC] bg-[#F4F1E8] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold rounded bg-[#141A24] text-[#FAF9F5] hover:bg-[#2A3342] transition-colors"
          >
            Apply Preferences
          </button>
        </div>
      </div>
    </div>
  );
};
