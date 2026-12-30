import React from 'react';
import { 
  Sparkles, 
  Bookmark, 
  Settings as SettingsIcon, 
  Activity, 
  RefreshCw, 
  CheckCircle2, 
  ShieldCheck,
  Clock,
  Github,
  Accessibility,
  Bird
} from 'lucide-react';
import { Desk, Edition } from '../types.js';

interface HeaderProps {
  edition: Edition | null;
  activeTab: 'today' | 'saved' | 'pipeline' | 'portfolio';
  setActiveTab: (tab: 'today' | 'saved' | 'pipeline' | 'portfolio') => void;
  savedCount: number;
  onOpenSettings: () => void;
  onOpenAccessibility?: () => void;
  onRefreshEdition: () => void;
  isRefreshing: boolean;
  selectedDesk: Desk | 'All';
  setSelectedDesk: (desk: Desk | 'All') => void;
}

export const Header: React.FC<HeaderProps> = ({
  edition,
  activeTab,
  setActiveTab,
  savedCount,
  onOpenSettings,
  onOpenAccessibility,
  onRefreshEdition,
  isRefreshing,
  selectedDesk,
  setSelectedDesk,
}) => {
  const filedDesksCount = edition?.desks_filed?.length || 0;
  const totalDesks = 8;

  return (
    <header className="border-b border-[#E2DFD2] bg-[#F6F5F1] transition-colors">
      {/* Top utility ticker / meta bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 border-b border-[#ECE8DC] flex flex-wrap items-center justify-center sm:justify-between gap-2 text-xs text-[#595F69]">
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-center">
          <span className="font-semibold tracking-wide text-[#141A24]">
            {edition?.date || 'Today’s Edition'}
          </span>
          <span className="text-[#BDB7A6]">·</span>
          <span 
            id="india-edition-top-badge"
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-[#FAF0DE] text-[#9E5716] border border-[#E3CDAA] shadow-2xs"
            title="Shanti News India Edition"
          >
            <span>India Edition</span>
          </span>
          <span className="text-[#BDB7A6]">·</span>
          <span 
            id="edition-number-badge"
            className="font-serif font-bold text-[#141A24] tracking-wide"
          >
            Edition No 1
          </span>
          <span className="text-[#BDB7A6]">·</span>
          <span className="inline-flex items-center gap-1 text-[#2E6B34] font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{filedDesksCount} of {totalDesks} desks filed</span>
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5 text-[#6D7480]">
            <Clock className="w-3.5 h-3.5 text-[#8A919E]" />
            <span>Daily digest · 8 min read</span>
          </div>
          <span className="text-[#BDB7A6]">·</span>
          <div className="flex items-center gap-1 text-[#B5651D] font-medium">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Zero Clickbait · Verified Sources</span>
          </div>
        </div>
      </div>

      {/* Main masthead branding - Centered with symmetrical peace emblems */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-5 text-center">
        <div className="flex items-center justify-center gap-3 sm:gap-4 md:gap-6 mb-2">
          {/* Peace Emblem (Left) */}
          <div 
            id="peace-emblem-left"
            className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-full bg-[#FAF4EA] border-2 border-[#D5C19C] shadow-xs text-[#9E5716] shrink-0 hover:scale-105 transition-transform"
            title="Peace Emblem (Denoting Peace and Tranquility)"
            aria-label="Peace emblem denoting peace"
          >
            <Bird className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 -scale-x-100 transform text-[#9E5716]" />
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-bold tracking-tight text-[#141A24] select-none">
            SHANTI NEWS
          </h1>

          {/* Peace Emblem (Right) */}
          <div 
            id="peace-emblem-right"
            className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-full bg-[#FAF4EA] border-2 border-[#D5C19C] shadow-xs text-[#9E5716] shrink-0 hover:scale-105 transition-transform"
            title="Peace Emblem (Denoting Peace and Tranquility)"
            aria-label="Peace emblem denoting peace"
          >
            <Bird className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 text-[#9E5716]" />
          </div>
        </div>

        {/* Refined brief hook snapshot of purpose */}
        <p className="text-xs sm:text-sm text-[#555D6B] font-sans max-w-xl mx-auto leading-relaxed">
          Stay informed without losing your peace of mind. Honest, noise-free journalism crafted for clarity instead of anxiety — in a daily edition that actually lets you finish.
        </p>
      </div>

      {/* Dedicated Primary Navigation & Utility Row (Never obstructs the title) */}
      <div className="border-t border-[#E2DFD2] bg-[#FAF9F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3 overflow-x-auto no-scrollbar">
          <nav className="flex items-center gap-1.5 sm:gap-2 min-w-max">
            <button
              id="nav-today-btn"
              onClick={() => {
                setActiveTab('today');
                setSelectedDesk('All');
              }}
              className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-all ${
                activeTab === 'today'
                  ? 'bg-[#141A24] text-[#F6F5F1] shadow-xs'
                  : 'text-[#475569] hover:text-[#141A24] hover:bg-[#EFECE3]'
              }`}
            >
              Today’s Edition
            </button>

            <button
              id="nav-saved-btn"
              onClick={() => setActiveTab('saved')}
              className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md flex items-center gap-1.5 transition-all ${
                activeTab === 'saved'
                  ? 'bg-[#141A24] text-[#F6F5F1] shadow-xs'
                  : 'text-[#475569] hover:text-[#141A24] hover:bg-[#EFECE3]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>Saved</span>
              {savedCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.2 text-[10px] bg-[#B5651D] text-white rounded-full">
                  {savedCount}
                </span>
              )}
            </button>

            <button
              id="nav-pipeline-btn"
              onClick={() => setActiveTab('pipeline')}
              className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md flex items-center gap-1.5 transition-all ${
                activeTab === 'pipeline'
                  ? 'bg-[#141A24] text-[#F6F5F1] shadow-xs'
                  : 'text-[#475569] hover:text-[#141A24] hover:bg-[#EFECE3]'
              }`}
            >
              <Activity className="w-3.5 h-3.5 text-[#B5651D]" />
              <span>Ingest & Moderation</span>
            </button>

            <button
              id="nav-portfolio-btn"
              onClick={() => setActiveTab('portfolio')}
              className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md flex items-center gap-1.5 transition-all ${
                activeTab === 'portfolio'
                  ? 'bg-[#141A24] text-[#F6F5F1] shadow-xs'
                  : 'text-[#475569] hover:text-[#141A24] hover:bg-[#EFECE3]'
              }`}
            >
              <Github className="w-3.5 h-3.5 text-stone-700" />
              <span>Portfolio</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-stone-200 text-stone-700 font-mono">@vindon</span>
            </button>
          </nav>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              id="btn-refresh-edition"
              onClick={onRefreshEdition}
              disabled={isRefreshing}
              title="Refresh edition from Indian RSS sources"
              className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-md text-xs font-medium text-[#475569] hover:text-[#141A24] hover:bg-[#EFECE3] transition-colors disabled:opacity-50 flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#B5651D]' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              id="btn-open-settings"
              onClick={onOpenSettings}
              title="Reader preferences & settings"
              className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-md text-xs font-medium text-[#475569] hover:text-[#141A24] hover:bg-[#EFECE3] transition-colors flex items-center gap-1.5"
            >
              <SettingsIcon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Settings</span>
            </button>

            {onOpenAccessibility && (
              <button
                id="btn-open-accessibility"
                onClick={onOpenAccessibility}
                title="Accessibility & Assistive Reading (Alt + A)"
                aria-label="Accessibility & Assistive Reading options"
                className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-md text-xs font-medium bg-[#ECE6D8] text-[#141A24] hover:bg-[#E2DBCB] transition-colors flex items-center gap-1.5 border border-[#D5CDBC]"
              >
                <Accessibility className="w-3.5 h-3.5 text-[#B5651D]" />
                <span className="hidden sm:inline font-semibold">A11y</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
