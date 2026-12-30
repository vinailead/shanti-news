import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  Sparkles, 
  Clock, 
  ShieldCheck, 
  Bookmark, 
  ArrowUp, 
  Moon, 
  Sun, 
  Coffee,
  Heart,
  HeartHandshake
} from 'lucide-react';
import { Header } from './components/Header.js';
import { DeskFilter } from './components/DeskFilter.js';
import { LeadStory } from './components/LeadStory.js';
import { StoryCard } from './components/StoryCard.js';
import { StoryModal } from './components/StoryModal.js';
import { SavedStories } from './components/SavedStories.js';
import { SettingsModal } from './components/SettingsModal.js';
import { IngestDashboard } from './components/IngestDashboard.js';
import { PortfolioView } from './components/PortfolioView.js';
import { AccessibilityModal } from './components/AccessibilityModal.js';
import { AccessibilityFAB } from './components/AccessibilityFAB.js';
import { AudioPlayerBar } from './components/AudioPlayerBar.js';
import { ReadingRuler } from './components/ReadingRuler.js';
import { speechService } from './services/speech.js';
import { 
  Article, 
  Desk, 
  Edition, 
  UserSettings, 
  AccessibilitySettings, 
  DEFAULT_ACCESSIBILITY_SETTINGS 
} from './types.js';

const DEFAULT_SETTINGS: UserSettings = {
  desks: {
    National: true,
    Business: true,
    Technology: true,
    Science: true,
    Sports: true,
    Culture: true,
    Health: true,
    'Mental Health': true,
  },
  sensitiveDefault: 'veiled',
  textSize: 'standard',
  themeTint: 'paper',
  accessibility: DEFAULT_ACCESSIBILITY_SETTINGS,
};

export default function App() {
  const [edition, setEdition] = useState<Edition | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'today' | 'saved' | 'pipeline' | 'portfolio'>('today');
  const [selectedDesk, setSelectedDesk] = useState<Desk | 'All'>('All');
  const [selectedStory, setSelectedStory] = useState<Article | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAccessibilityOpen, setIsAccessibilityOpen] = useState(false);
  const [activeAudioStory, setActiveAudioStory] = useState<Article | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Saved Stories persisted in localStorage
  const [savedArticles, setSavedArticles] = useState<Article[]>(() => {
    try {
      const stored = localStorage.getItem('shanti_news_saved');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // User Settings persisted in localStorage
  const [settings, setSettings] = useState<UserSettings>(() => {
    try {
      const stored = localStorage.getItem('shanti_news_settings');
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          ...DEFAULT_SETTINGS,
          ...parsed,
          accessibility: {
            ...DEFAULT_ACCESSIBILITY_SETTINGS,
            ...(parsed.accessibility || {}),
          },
        };
      }
      return DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  // Fetch today's cached edition on mount
  useEffect(() => {
    fetchEdition();
  }, []);

  const fetchEdition = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/edition/today');
      if (res.ok) {
        const data = await res.json();
        setEdition(data);
      }
    } catch (err) {
      console.error('Failed to fetch edition', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefreshEdition = async () => {
    setIsRefreshing(true);
    try {
      await fetch('/api/edition/refresh', { method: 'POST' });
      await fetchEdition();
    } catch (err) {
      console.error(err);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleToggleSave = (article: Article) => {
    setSavedArticles((prev) => {
      const exists = prev.some((a) => a.id === article.id);
      let updated: Article[];
      if (exists) {
        updated = prev.filter((a) => a.id !== article.id);
      } else {
        updated = [article, ...prev];
      }
      try {
        localStorage.setItem('shanti_news_saved', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  const handleRemoveSaved = (id: string) => {
    setSavedArticles((prev) => {
      const updated = prev.filter((a) => a.id !== id);
      try {
        localStorage.setItem('shanti_news_saved', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      return updated;
    });
  };

  const handleClearSaved = () => {
    setSavedArticles([]);
    localStorage.removeItem('shanti_news_saved');
  };

  const handleUpdateSettings = (newSettings: UserSettings) => {
    setSettings(newSettings);
    try {
      localStorage.setItem('shanti_news_settings', JSON.stringify(newSettings));
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateAccessibility = (newA11y: AccessibilitySettings) => {
    const updated: UserSettings = {
      ...settings,
      accessibility: newA11y,
    };
    handleUpdateSettings(updated);
  };

  const handleStartListening = (article: Article) => {
    setActiveAudioStory(article);
    const narration = `${article.rewritten_headline}. From ${article.publisher}. Desk: ${article.desk}. Calm digest summary: ${article.summary}`;
    speechService.speak(narration, {
      rate: settings.accessibility.audioSpeed,
      onEnd: () => setActiveAudioStory(null),
      onError: () => setActiveAudioStory(null),
    });
  };

  const handleStopListening = () => {
    speechService.stop();
    setActiveAudioStory(null);
  };

  // Synchronize accessibility styles to document root for global enforcement
  useEffect(() => {
    const root = document.documentElement;
    const a11y = settings.accessibility;
    if (!a11y) return;

    // High Contrast (WCAG AAA)
    if (a11y.highContrast) {
      root.classList.add('a11y-high-contrast');
    } else {
      root.classList.remove('a11y-high-contrast');
    }

    // Font selection
    root.classList.remove('a11y-font-hyperlegible', 'a11y-font-dyslexic');
    if (a11y.fontChoice === 'hyperlegible') {
      root.classList.add('a11y-font-hyperlegible');
    } else if (a11y.fontChoice === 'dyslexic') {
      root.classList.add('a11y-font-dyslexic');
    }

    // Font scale
    root.classList.remove('a11y-scale-115', 'a11y-scale-130', 'a11y-scale-150');
    if (a11y.fontScale === '115') root.classList.add('a11y-scale-115');
    if (a11y.fontScale === '130') root.classList.add('a11y-scale-130');
    if (a11y.fontScale === '150') root.classList.add('a11y-scale-150');

    // Line spacing
    root.classList.remove('a11y-spacing-relaxed', 'a11y-spacing-spacious');
    if (a11y.lineSpacing === 'relaxed') root.classList.add('a11y-spacing-relaxed');
    if (a11y.lineSpacing === 'spacious') root.classList.add('a11y-spacing-spacious');

    // Reduced motion
    if (a11y.reducedMotion) {
      root.classList.add('a11y-reduced-motion');
    } else {
      root.classList.remove('a11y-reduced-motion');
    }

    // Highlight links
    if (a11y.highlightLinks) {
      root.classList.add('a11y-highlight-links');
    } else {
      root.classList.remove('a11y-highlight-links');
    }
  }, [settings.accessibility]);

  // Global accessibility keyboard shortcuts (Alt+A, Alt+R, Escape)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (document.activeElement?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || (document.activeElement as HTMLElement)?.isContentEditable) {
        return;
      }

      // Alt + A: Open/Close Accessibility modal
      if (e.altKey && (e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        setIsAccessibilityOpen((prev) => !prev);
        return;
      }

      // Alt + R: Toggle Reading Guide Ruler
      if (e.altKey && (e.key === 'r' || e.key === 'R')) {
        e.preventDefault();
        handleUpdateAccessibility({
          ...settings.accessibility,
          readingRuler: !settings.accessibility.readingRuler,
        });
        return;
      }

      // Escape key: Stop speaking if active
      if (e.key === 'Escape' && speechService.isSpeaking()) {
        handleStopListening();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [settings.accessibility]);

  // Compute desk article counts
  const allArticles = edition ? [edition.lead_story, ...(edition.stories || [])].filter(Boolean) : [];
  const deskCounts: Record<string, number> = {};
  for (const a of allArticles) {
    if (a && a.desk) {
      deskCounts[a.desk] = (deskCounts[a.desk] || 0) + 1;
    }
  }

  // Filter articles based on desk selection and user preferences
  const filteredStories = edition?.stories ? edition.stories.filter((article) => {
    if (!article) return false;
    // Check desk preference
    if (settings?.desks && settings.desks[article.desk] === false) return false;
    // Check active desk tab
    if (selectedDesk !== 'All' && article.desk !== selectedDesk) return false;
    return true;
  }) : [];

  const shouldShowLeadStory = Boolean(
    edition?.lead_story && 
    (selectedDesk === 'All' || edition.lead_story.desk === selectedDesk)
  );

  return (
    <div className={`min-h-screen flex flex-col bg-[#F6F5F1] text-[#141A24] ${
      settings.textSize === 'compact' ? 'text-sm' : settings.textSize === 'relaxed' ? 'text-lg' : 'text-base'
    }`}>
      {/* WCAG Accessible Skip to Main Content Link */}
      <a 
        href="#main-content" 
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#141A24] focus:text-white focus:font-semibold focus:rounded-md focus:shadow-xl focus:ring-4 focus:ring-[#B5651D]"
      >
        Skip to main content
      </a>

      {/* Top Header */}
      <Header
        edition={edition}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        savedCount={savedArticles.length}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenAccessibility={() => setIsAccessibilityOpen(true)}
        onRefreshEdition={handleRefreshEdition}
        isRefreshing={isRefreshing}
        selectedDesk={selectedDesk}
        setSelectedDesk={setSelectedDesk}
      />

      {/* Persistent / Sticky Desks Navigation Menu During Page Scrolls */}
      {activeTab === 'today' && !loading && (
        <nav 
          aria-label="Desks filter navigation"
          className="sticky top-0 z-30 bg-[#F6F5F1]/95 backdrop-blur-md border-b border-[#DCD6C7] shadow-xs"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <DeskFilter
              selectedDesk={selectedDesk}
              onSelectDesk={setSelectedDesk}
              deskCounts={deskCounts}
              savedCount={savedArticles.length}
              onOpenSaved={() => setActiveTab('saved')}
              onOpenSettings={() => setIsSettingsOpen(true)}
              onOpenAccessibility={() => setIsAccessibilityOpen(true)}
            />
          </div>
        </nav>
      )}

      {/* Main Content Area */}
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 outline-none">
        {loading ? (
          <div className="py-24 text-center">
            <div className="w-8 h-8 border-2 border-[#B5651D] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="font-serif text-lg text-[#141A24]">Assembling today's calm edition...</p>
            <p className="text-xs text-[#6A717E] mt-1">Deduplicating feeds and validating moderation quotas</p>
          </div>
        ) : activeTab === 'saved' ? (
          <SavedStories
            savedArticles={savedArticles}
            onSelectStory={(art) => setSelectedStory(art)}
            onRemoveSaved={handleRemoveSaved}
            onClearAll={handleClearSaved}
            onBackToToday={() => {
              setActiveTab('today');
              setSelectedDesk('All');
            }}
            onListen={handleStartListening}
          />
        ) : activeTab === 'pipeline' ? (
          <IngestDashboard
            onTriggerRefresh={handleRefreshEdition}
            isRefreshing={isRefreshing}
          />
        ) : activeTab === 'portfolio' ? (
          <PortfolioView />
        ) : (
          <div className="space-y-8">
            {/* Lead Story: Full Bleed Magazine Lead (Shown when 'All' or matches desk) */}
            {shouldShowLeadStory && edition?.lead_story && (
              <LeadStory
                article={edition.lead_story}
                onSelect={(art) => setSelectedStory(art)}
                isSaved={savedArticles.some((a) => a.id === edition.lead_story.id)}
                onToggleSave={handleToggleSave}
                sensitiveDefaultVeiled={settings.sensitiveDefault === 'veiled'}
                onListen={handleStartListening}
              />
            )}

            {/* Dedicated Mental Health Desk Editorial Tone & Support Banner */}
            {selectedDesk === 'Mental Health' && (
              <div 
                id="mental-health-desk-banner"
                className="p-5 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] shadow-2xs space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center shrink-0">
                      <HeartHandshake className="w-4 h-4" />
                    </span>
                    <div>
                      <h3 className="font-serif text-base font-bold text-[#14532D]">
                        Mental Health & Emotional Well-Being Desk
                      </h3>
                      <p className="text-xs text-[#166534] mt-0.5">
                        Calm, supportive, and de-stigmatized coverage grounded in peer-reviewed psychological science, community care, and clinical resilience.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white text-[#15803D] border border-[#86EFAC] shadow-2xs flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#16A34A]" />
                      <span>Calm & Supportive Tone</span>
                    </span>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-[#DCFCE7] flex flex-wrap items-center justify-between gap-2 text-xs text-[#166534]">
                  <span className="font-medium">
                    National Support: <strong>Tele-MANAS</strong> 24×7 Toll-Free: <strong>14416</strong> · <strong>NIMHANS</strong> Helpline: <strong>080-46110007</strong>
                  </span>
                  <span className="text-[11px] text-[#15803D]/80">
                    Curated from NIMHANS, Indian Journal of Psychiatry, PIB & The Hindu
                  </span>
                </div>
              </div>
            )}

            {/* Section Divider with Edition Balance Indicator & Typography */}
            <div className="flex flex-wrap items-center justify-between pt-2 pb-2 border-b border-[#E2DFD2] gap-2">
              <div className="flex items-center gap-2">
                <h2 className="shanti-section-title text-[#141A24] mb-0">
                  {selectedDesk === 'All' 
                    ? 'TODAY’S DIGEST STORIES' 
                    : `${selectedDesk.toUpperCase()} DESK`}
                </h2>
                <span className="shanti-meta-text text-[#7F8694]">
                  ({filteredStories.length + (shouldShowLeadStory ? 1 : 0)} verified stories in 24h)
                </span>
              </div>

              <div className="flex items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-1 font-medium text-[#2E6B34] bg-[#EDF6EE] border border-[#C2E2C6] px-2 py-0.5 rounded">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2E6B34]"></span>
                  <span>24h Fresh Wire Active</span>
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[#6D7480]">
                  <Sparkles className="w-3.5 h-3.5 text-[#2E6B34]" />
                  <span>{edition?.stats?.constructive_count ?? 0} Constructive</span>
                </span>
              </div>
            </div>

            {/* Clean, Uniform 3-Column Editorial Grid (NYT / Reuters / BBC Style) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredStories.map((story) => (
                <StoryCard
                  key={story.id}
                  article={story}
                  onSelect={(art) => setSelectedStory(art)}
                  isSaved={savedArticles.some((a) => a.id === story.id)}
                  onToggleSave={handleToggleSave}
                  sensitiveDefaultVeiled={settings.sensitiveDefault === 'veiled'}
                  onListen={handleStartListening}
                />
              ))}
            </div>

            {/* PRODUCT PRINCIPLE 4: A Daily Digest That Actually Ends (No Infinite Doomscroll) */}
            <section className="mt-14 pt-10 pb-8 border-t border-[#D5D0C0] text-center max-w-xl mx-auto">
              <div className="w-10 h-10 rounded-full bg-[#EDE7D9] border border-[#D5CFBF] flex items-center justify-center mx-auto mb-3 text-[#B5651D]">
                <Coffee className="w-5 h-5" />
              </div>
              <h3 className="shanti-section-title text-[#141A24] mb-0">
                You are all caught up for today.
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-[#5D6472] leading-relaxed">
                Shanti News has no algorithmic recommendations, infinite scrolls, or breaking alert sirens. You've reviewed all {filteredStories.length + (shouldShowLeadStory ? 1 : 0)} verified developments {selectedDesk === 'All' ? 'across all desks' : `in ${selectedDesk}`} for today's edition.
              </p>
              <div className="mt-5 inline-flex items-center gap-2 text-xs font-medium text-[#2E6B34] bg-[#EDF6EE] border border-[#C2E2C6] px-3.5 py-1.5 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Next scheduled edition files tomorrow morning</span>
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Story Detail Modal */}
      <StoryModal
        article={selectedStory}
        onClose={() => setSelectedStory(null)}
        isSaved={selectedStory ? savedArticles.some((a) => a.id === selectedStory.id) : false}
        onToggleSave={handleToggleSave}
        onListen={handleStartListening}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
      />

      {/* Accessibility & Assistive Reading Modal */}
      <AccessibilityModal
        isOpen={isAccessibilityOpen}
        onClose={() => setIsAccessibilityOpen(false)}
        settings={settings.accessibility}
        onUpdateSettings={handleUpdateAccessibility}
      />

      {/* Reading Guide Ruler for Dyslexic and ADHD Visual Focus */}
      <ReadingRuler
        enabled={Boolean(settings.accessibility?.readingRuler)}
        heightPreset={settings.accessibility?.readingRulerHeight || 'standard'}
      />

      {/* Fixed Assistive Audio Narration Bar */}
      <AudioPlayerBar
        currentTitle={activeAudioStory?.rewritten_headline || ''}
        onStop={handleStopListening}
        speed={settings.accessibility?.audioSpeed || 1.0}
        onChangeSpeed={(newSpeed) => {
          handleUpdateAccessibility({
            ...settings.accessibility,
            audioSpeed: newSpeed,
          });
        }}
      />

      {/* Floating Accessibility FAB */}
      <AccessibilityFAB
        onClick={() => setIsAccessibilityOpen(true)}
        settings={settings.accessibility}
      />

      {/* Calm Footer */}
      <footer className="border-t border-[#E2DFD2] bg-[#FAF9F6] py-8 text-xs text-[#6A717E] mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <span className="font-serif font-bold text-[#141A24] text-sm tracking-tight mr-2">
              SHANTI NEWS
            </span>
            <span>Zero Clickbait · Transparent Moderation · Direct Publisher Attribution</span>
          </div>

          <div className="flex items-center gap-4 text-[#555C6A]">
            <button 
              onClick={() => {
                setActiveTab('pipeline');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="hover:text-[#141A24] underline"
            >
              Pipeline Audit
            </button>
            <button 
              onClick={() => setIsSettingsOpen(true)}
              className="hover:text-[#141A24] underline"
            >
              Reader Preferences
            </button>
            <button 
              onClick={() => setIsAccessibilityOpen(true)}
              className="hover:text-[#141A24] underline font-semibold text-[#B5651D]"
              title="Open Accessibility Controls (Alt + A)"
            >
              Accessibility Options (Alt+A)
            </button>
            <span>·</span>
            <span className="text-[#888E9B] font-medium">Edition No. 1</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
