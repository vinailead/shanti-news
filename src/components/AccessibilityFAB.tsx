import React from 'react';
import { Accessibility } from 'lucide-react';
import { AccessibilitySettings } from '../types.js';

interface AccessibilityFABProps {
  onClick: () => void;
  settings: AccessibilitySettings;
}

export const AccessibilityFAB: React.FC<AccessibilityFABProps> = ({ onClick, settings }) => {
  const isA11yActive =
    settings.highContrast ||
    settings.readingRuler ||
    settings.fontChoice !== 'editorial' ||
    settings.fontScale !== '100' ||
    settings.lineSpacing !== 'standard' ||
    settings.reducedMotion ||
    settings.highlightLinks;

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <button
        id="a11y-quick-fab"
        onClick={onClick}
        aria-label="Open Accessibility & Assisted Reading Menu (Alt + A)"
        title="Accessibility & Assisted Reading (Alt + A)"
        className={`group relative p-3 rounded-full shadow-lg border transition-all active:scale-95 flex items-center justify-center ${
          isA11yActive
            ? 'bg-[#B5651D] text-white border-[#8E4D13] ring-3 ring-[#B5651D]/30'
            : 'bg-[#141A24] text-white border-[#2A3342] hover:bg-[#2A3342]'
        }`}
      >
        <Accessibility className="w-5 h-5" />

        {/* Active features indicator dot */}
        {isA11yActive && (
          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-[#2E6B34] border-2 border-white rounded-full" />
        )}

        {/* Hover / focus text helper */}
        <span className="sr-only">Accessibility Options</span>
      </button>
    </div>
  );
};
