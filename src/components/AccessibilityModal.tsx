import React from 'react';
import {
  X,
  Accessibility,
  Eye,
  Type,
  Maximize2,
  Minimize2,
  Volume2,
  Sparkles,
  RotateCcw,
  Keyboard,
  Check,
  AlignJustify,
  Sun,
  Activity,
  Layers,
} from 'lucide-react';
import { AccessibilitySettings, DEFAULT_ACCESSIBILITY_SETTINGS } from '../types.js';
import { speechService } from '../services/speech.js';

interface AccessibilityModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AccessibilitySettings;
  onUpdateSettings: (newSettings: AccessibilitySettings) => void;
}

export const AccessibilityModal: React.FC<AccessibilityModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
}) => {
  if (!isOpen) return null;

  const handleTestAudio = () => {
    speechService.speak(
      'Welcome to Shanti News. You are listening with assisted text to speech at ' +
        settings.audioSpeed +
        ' times speed.',
      { rate: settings.audioSpeed }
    );
  };

  const handleResetDefaults = () => {
    onUpdateSettings({ ...DEFAULT_ACCESSIBILITY_SETTINGS });
    speechService.stop();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="a11y-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#141A24]/70 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl bg-[#FAF9F5] rounded-xl border border-[#D5D0C0] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-5 border-b border-[#ECE7DC] bg-[#F4EFE6] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#B5651D] text-white flex items-center justify-center shadow-xs">
              <Accessibility className="w-5 h-5" />
            </div>
            <div>
              <h2 id="a11y-modal-title" className="text-base font-serif font-bold text-[#141A24] leading-tight">
                Accessibility & Assistive Reading
              </h2>
              <p className="text-xs text-[#555C6A] font-sans">
                Universal accommodations for vision, dyslexia, motor, and cognitive ease.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close accessibility options (Esc)"
            className="p-1.5 rounded-md hover:bg-[#E8E2D5] text-[#555C6A] hover:text-[#141A24] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 sm:p-6 space-y-6 overflow-y-auto flex-1 text-xs">
          {/* SECTION 1: Vision & Typography */}
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#734011]">
              <Eye className="w-3.5 h-3.5" />
              <span>Vision & Typography Comfort</span>
            </div>

            {/* High Contrast Mode */}
            <div className="flex items-center justify-between p-3 rounded-lg border border-[#E2DFD2] bg-white">
              <div>
                <span className="font-semibold text-sm text-[#141A24] block">
                  High Contrast Mode (WCAG AAA)
                </span>
                <span className="text-[#64748B]">
                  Enhances text sharpness, borders, and removes subtle tints for low vision.
                </span>
              </div>
              <button
                role="switch"
                aria-checked={settings.highContrast}
                onClick={() =>
                  onUpdateSettings({ ...settings, highContrast: !settings.highContrast })
                }
                className={`w-12 h-6 rounded-full transition-colors relative shrink-0 p-0.5 ${
                  settings.highContrast ? 'bg-[#141A24]' : 'bg-[#D6D0C2]'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${
                    settings.highContrast ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Font Type Selection */}
            <div className="space-y-1.5">
              <label className="font-semibold text-[#141A24] block">
                Reading Font Style (Dyslexia & Low-Vision Options)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  onClick={() => onUpdateSettings({ ...settings, fontChoice: 'editorial' })}
                  className={`p-2.5 rounded-lg border text-left transition-all ${
                    settings.fontChoice === 'editorial'
                      ? 'border-[#B5651D] bg-[#FBF5ED] text-[#141A24] font-semibold ring-1 ring-[#B5651D]'
                      : 'border-[#E2DFD2] bg-white text-[#454B57] hover:bg-[#F7F5EE]'
                  }`}
                >
                  <span className="font-serif text-sm block">Editorial Classic</span>
                  <span className="text-[11px] text-[#717886] font-normal">Standard Lora & Inter</span>
                </button>

                <button
                  onClick={() => onUpdateSettings({ ...settings, fontChoice: 'hyperlegible' })}
                  className={`p-2.5 rounded-lg border text-left transition-all ${
                    settings.fontChoice === 'hyperlegible'
                      ? 'border-[#B5651D] bg-[#FBF5ED] text-[#141A24] font-semibold ring-1 ring-[#B5651D]'
                      : 'border-[#E2DFD2] bg-white text-[#454B57] hover:bg-[#F7F5EE]'
                  }`}
                >
                  <span className="text-sm block font-sans">Atkinson Hyperlegible</span>
                  <span className="text-[11px] text-[#717886] font-normal">Braille Institute low-vision</span>
                </button>

                <button
                  onClick={() => onUpdateSettings({ ...settings, fontChoice: 'dyslexic' })}
                  className={`p-2.5 rounded-lg border text-left transition-all ${
                    settings.fontChoice === 'dyslexic'
                      ? 'border-[#B5651D] bg-[#FBF5ED] text-[#141A24] font-semibold ring-1 ring-[#B5651D]'
                      : 'border-[#E2DFD2] bg-white text-[#454B57] hover:bg-[#F7F5EE]'
                  }`}
                >
                  <span className="text-sm block">Lexend Dyslexic</span>
                  <span className="text-[11px] text-[#717886] font-normal">Optimized spacing & tracking</span>
                </button>
              </div>
            </div>

            {/* Font Scale */}
            <div className="space-y-1.5">
              <label className="font-semibold text-[#141A24] block">
                Text Magnification / Scale
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { id: '100', label: '100%' },
                  { id: '115', label: '115%' },
                  { id: '130', label: '130%' },
                  { id: '150', label: '150%' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() =>
                      onUpdateSettings({
                        ...settings,
                        fontScale: item.id as AccessibilitySettings['fontScale'],
                      })
                    }
                    className={`py-2 px-3 rounded-lg border text-center font-medium transition-all ${
                      settings.fontScale === item.id
                        ? 'border-[#141A24] bg-[#141A24] text-white shadow-xs'
                        : 'border-[#E2DFD2] bg-white text-[#454B57] hover:bg-[#F7F5EE]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Highlight Links */}
            <div className="flex items-center justify-between p-3 rounded-lg border border-[#E2DFD2] bg-white">
              <div>
                <span className="font-semibold text-xs text-[#141A24] block">
                  Highlight Links & Interactive Buttons
                </span>
                <span className="text-[#64748B]">
                  Underlines all clickable controls for easy identification.
                </span>
              </div>
              <button
                role="switch"
                aria-checked={settings.highlightLinks}
                onClick={() =>
                  onUpdateSettings({ ...settings, highlightLinks: !settings.highlightLinks })
                }
                className={`w-10 h-5 rounded-full transition-colors relative shrink-0 p-0.5 ${
                  settings.highlightLinks ? 'bg-[#B5651D]' : 'bg-[#D6D0C2]'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    settings.highlightLinks ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* SECTION 2: Reading & Cognitive Focus */}
          <div className="space-y-3 pt-3 border-t border-[#ECE7DC]">
            <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#734011]">
              <Layers className="w-3.5 h-3.5" />
              <span>Cognitive Focus & Reading Aids</span>
            </div>

            {/* Reading Ruler Guide */}
            <div className="p-3 rounded-lg border border-[#E2DFD2] bg-white space-y-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-semibold text-xs text-[#141A24] block">
                    Focus Reading Ruler (Alt + R)
                  </span>
                  <span className="text-[#64748B]">
                    A visual horizontal guide that isolates the current line and reduces crowding.
                  </span>
                </div>
                <button
                  role="switch"
                  aria-checked={settings.readingRuler}
                  onClick={() =>
                    onUpdateSettings({ ...settings, readingRuler: !settings.readingRuler })
                  }
                  className={`w-10 h-5 rounded-full transition-colors relative shrink-0 p-0.5 ${
                    settings.readingRuler ? 'bg-[#B5651D]' : 'bg-[#D6D0C2]'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white transition-transform ${
                      settings.readingRuler ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {settings.readingRuler && (
                <div className="flex items-center gap-2 pt-1">
                  <span className="text-[11px] text-[#555C6A]">Window height:</span>
                  {(['narrow', 'medium', 'wide'] as const).map((preset) => (
                    <button
                      key={preset}
                      onClick={() => onUpdateSettings({ ...settings, readingRulerHeight: preset })}
                      className={`px-2.5 py-1 text-[11px] capitalize rounded border transition-all ${
                        settings.readingRulerHeight === preset
                          ? 'border-[#B5651D] bg-[#FBF5ED] text-[#141A24] font-medium'
                          : 'border-[#E2DFD2] text-[#64748B] hover:bg-[#F7F5EE]'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Line Spacing */}
            <div className="space-y-1.5">
              <label className="font-semibold text-[#141A24] block">
                Line & Paragraph Spacing
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'standard', label: 'Standard' },
                  { id: 'relaxed', label: 'Relaxed' },
                  { id: 'spacious', label: 'Spacious' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() =>
                      onUpdateSettings({
                        ...settings,
                        lineSpacing: item.id as AccessibilitySettings['lineSpacing'],
                      })
                    }
                    className={`py-2 px-3 rounded-lg border text-center font-medium transition-all ${
                      settings.lineSpacing === item.id
                        ? 'border-[#141A24] bg-[#141A24] text-white shadow-xs'
                        : 'border-[#E2DFD2] bg-white text-[#454B57] hover:bg-[#F7F5EE]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* SECTION 3: Motor & Audio Assistance */}
          <div className="space-y-3 pt-3 border-t border-[#ECE7DC]">
            <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#734011]">
              <Volume2 className="w-3.5 h-3.5" />
              <span>Speech & Motor Accommodations</span>
            </div>

            {/* Reduced Motion */}
            <div className="flex items-center justify-between p-3 rounded-lg border border-[#E2DFD2] bg-white">
              <div>
                <span className="font-semibold text-xs text-[#141A24] block">
                  Reduced Motion (Vestibular Safe)
                </span>
                <span className="text-[#64748B]">
                  Disables page animations, hover scale shifts, and smooth scrolls.
                </span>
              </div>
              <button
                role="switch"
                aria-checked={settings.reducedMotion}
                onClick={() =>
                  onUpdateSettings({ ...settings, reducedMotion: !settings.reducedMotion })
                }
                className={`w-10 h-5 rounded-full transition-colors relative shrink-0 p-0.5 ${
                  settings.reducedMotion ? 'bg-[#B5651D]' : 'bg-[#D6D0C2]'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    settings.reducedMotion ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Audio Speech Narration Rate & Test */}
            <div className="p-3 rounded-lg border border-[#E2DFD2] bg-white space-y-2.5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-semibold text-xs text-[#141A24] block">
                    Text-to-Speech Speed
                  </span>
                  <span className="text-[#64748B]">
                    Controls narration pace for all read-aloud story digests.
                  </span>
                </div>
                <button
                  onClick={handleTestAudio}
                  className="px-2.5 py-1 text-xs font-semibold rounded bg-[#F4EFE6] hover:bg-[#ECE5D8] text-[#734011] border border-[#D5CBB9] transition-colors flex items-center gap-1.5"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Test Voice</span>
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2 pt-1">
                {[0.75, 1, 1.25, 1.5].map((rate) => (
                  <button
                    key={rate}
                    onClick={() =>
                      onUpdateSettings({
                        ...settings,
                        audioSpeed: rate as AccessibilitySettings['audioSpeed'],
                      })
                    }
                    className={`py-1.5 px-2 rounded border text-center font-medium transition-all ${
                      settings.audioSpeed === rate
                        ? 'border-[#B5651D] bg-[#FBF5ED] text-[#141A24] font-semibold'
                        : 'border-[#E2DFD2] bg-white text-[#555C6A] hover:bg-[#F7F5EE]'
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Keyboard Navigation Cheatsheet */}
          <div className="p-3.5 rounded-lg bg-[#EFECE3] border border-[#DDD8C9] space-y-2">
            <div className="flex items-center gap-1.5 font-semibold text-[#141A24]">
              <Keyboard className="w-4 h-4 text-[#734011]" />
              <span>Keyboard Accessibility Shortcuts</span>
            </div>
            <ul className="text-[11px] text-[#4F5562] space-y-1 font-mono">
              <li className="flex items-center justify-between">
                <span className="font-sans">Open Accessibility Menu:</span>
                <kbd className="px-1.5 py-0.5 bg-white rounded border border-[#CCC6B4]">Alt + A</kbd>
              </li>
              <li className="flex items-center justify-between">
                <span className="font-sans">Toggle Reading Ruler:</span>
                <kbd className="px-1.5 py-0.5 bg-white rounded border border-[#CCC6B4]">Alt + R</kbd>
              </li>
              <li className="flex items-center justify-between">
                <span className="font-sans">Pause / Play Audio Reader:</span>
                <kbd className="px-1.5 py-0.5 bg-white rounded border border-[#CCC6B4]">Space</kbd>
              </li>
              <li className="flex items-center justify-between">
                <span className="font-sans">Close Active Dialog / Stop Audio:</span>
                <kbd className="px-1.5 py-0.5 bg-white rounded border border-[#CCC6B4]">Esc</kbd>
              </li>
            </ul>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-[#ECE7DC] bg-[#F4EFE6] flex items-center justify-between">
          <button
            onClick={handleResetDefaults}
            className="px-3 py-1.5 text-xs text-[#6B7280] hover:text-[#141A24] flex items-center gap-1 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Standard</span>
          </button>

          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold rounded-md bg-[#141A24] text-[#FAF9F5] hover:bg-[#2A3342] transition-colors shadow-xs"
          >
            Apply & Done
          </button>
        </div>
      </div>
    </div>
  );
};
