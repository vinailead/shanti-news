import React from 'react';
import { Desk, DESK_CONFIG } from '../types.js';
import { ArrowUp, Bookmark, Settings as SettingsIcon, Accessibility } from 'lucide-react';

interface DeskFilterProps {
  selectedDesk: Desk | 'All';
  onSelectDesk: (desk: Desk | 'All') => void;
  deskCounts: Record<string, number>;
  savedCount?: number;
  onOpenSaved?: () => void;
  onOpenSettings?: () => void;
  onOpenAccessibility?: () => void;
}

const DESK_KEYS: Desk[] = [
  'Technology',
  'Business',
  'Science',
  'Sports',
  'National',
  'Culture',
  'Health',
  'Mental Health',
];

export const DeskFilter: React.FC<DeskFilterProps> = ({
  selectedDesk,
  onSelectDesk,
  deskCounts,
  savedCount,
  onOpenSaved,
  onOpenSettings,
  onOpenAccessibility,
}) => {
  const totalCount = Object.values(deskCounts).reduce<number>((acc, curr) => acc + (Number(curr) || 0), 0);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="py-2.5 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
      <div className="flex items-center gap-1.5 sm:gap-2 min-w-max">
        {/* Quick mini-brand home / top trigger */}
        <button
          onClick={() => {
            onSelectDesk('All');
            scrollToTop();
          }}
          className="text-xs font-serif font-bold tracking-tight text-[#141A24] hover:text-[#B5651D] transition-colors px-1 py-1 shrink-0"
          title="Return to top · All Desks"
        >
          SHANTI
        </button>

        <div className="h-4 w-px bg-[#D6D0C2] shrink-0" />

        {/* All Desks Button */}
        <button
          id="desk-filter-all"
          onClick={() => onSelectDesk('All')}
          className={`px-3 py-1 text-xs sm:text-sm font-medium rounded-full transition-all flex items-center gap-1.5 ${
            selectedDesk === 'All'
              ? 'bg-[#141A24] text-[#F6F5F1] shadow-xs'
              : 'bg-[#EDE8DC] text-[#454B57] hover:bg-[#E4DFC2]'
          }`}
        >
          <span>All Desks</span>
          <span className={`text-[11px] px-1.5 py-0.2 rounded-full ${
            selectedDesk === 'All' ? 'bg-[#323946] text-[#FAF9F6]' : 'bg-[#DDD7C9] text-[#555C6A]'
          }`}>
            {totalCount}
          </span>
        </button>

        <div className="h-4 w-px bg-[#D6D0C2] shrink-0" />

        {/* Individual Desk Buttons */}
        {DESK_KEYS.map((desk) => {
          const config = DESK_CONFIG[desk];
          const count = deskCounts[desk] || 0;
          const isSelected = selectedDesk === desk;

          return (
            <button
              key={desk}
              id={`desk-filter-${desk.toLowerCase().replace(/\s+/g, '-')}`}
              onClick={() => onSelectDesk(desk)}
              className={`px-3 py-1 text-xs sm:text-sm font-medium rounded-full transition-all flex items-center gap-1.5 border ${
                isSelected
                  ? 'bg-[#141A24] text-[#F6F5F1] border-[#141A24] shadow-xs'
                  : `${config.bg} ${config.color} ${config.border} hover:opacity-90`
              }`}
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: config.accent }}
              />
              <span>{desk}</span>
              {count > 0 && (
                <span
                  className={`text-[11px] px-1.5 py-0.2 rounded-full ${
                    isSelected ? 'bg-[#323946] text-[#FAF9F6]' : 'bg-black/5 text-current'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Right controls on the stationary desk menu: Scroll to Top, Quick Saved, Settings */}
      <div className="flex items-center gap-1 shrink-0 ml-2 pl-2 border-l border-[#D6D0C2]">
        <button
          onClick={scrollToTop}
          className="px-2.5 py-1 text-xs font-medium rounded-full bg-[#EDE8DC] hover:bg-[#E2DDD0] text-[#454B57] transition-colors flex items-center gap-1"
          title="Scroll back to top"
        >
          <ArrowUp className="w-3.5 h-3.5" />
          <span className="hidden sm:inline text-[11px]">Top</span>
        </button>

        {onOpenSaved && (
          <button
            onClick={onOpenSaved}
            className="p-1.5 rounded-full hover:bg-[#EDE8DC] text-[#454B57] transition-colors relative"
            title="Open saved reading list"
          >
            <Bookmark className="w-3.5 h-3.5" />
            {savedCount !== undefined && savedCount > 0 && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-[#B5651D] text-white text-[9px] rounded-full flex items-center justify-center font-sans font-semibold">
                {savedCount}
              </span>
            )}
          </button>
        )}

        {onOpenSettings && (
          <button
            onClick={onOpenSettings}
            className="p-1.5 rounded-full hover:bg-[#EDE8DC] text-[#454B57] transition-colors"
            title="Reader preferences & settings"
            aria-label="Reader preferences and settings"
          >
            <SettingsIcon className="w-3.5 h-3.5" />
          </button>
        )}

        {onOpenAccessibility && (
          <button
            onClick={onOpenAccessibility}
            className="p-1.5 rounded-full hover:bg-[#EDE8DC] text-[#734011] bg-[#ECE5D8] transition-colors"
            title="Accessibility & Assistive Reading (Alt + A)"
            aria-label="Accessibility and Assistive Reading options"
          >
            <Accessibility className="w-3.5 h-3.5 text-[#B5651D]" />
          </button>
        )}
      </div>
    </div>
  );
};
