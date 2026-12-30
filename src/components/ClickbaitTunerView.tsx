import React, { useState } from 'react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Filter, 
  Terminal, 
  ThumbsUp, 
  ThumbsDown, 
  SlidersHorizontal,
  Code,
  Sparkles,
  RotateCcw
} from 'lucide-react';
import { ClickbaitFilterResult } from '../types.js';

interface ClickbaitTunerViewProps {
  rejections: any[];
  config: any;
  onReview: (id: string, status: 'confirmed_clickbait' | 'false_positive', notes?: string) => Promise<void>;
  onTogglePattern: (patternId: string) => Promise<void>;
  isReviewing: string | null;
  onTestHeadline: (headline: string) => Promise<void>;
  testHeadline: string;
  setTestHeadline: (val: string) => void;
  clickbaitResult: ClickbaitFilterResult | null;
  isTesting: boolean;
}

export const ClickbaitTunerView: React.FC<ClickbaitTunerViewProps> = ({
  rejections,
  config,
  onReview,
  onTogglePattern,
  isReviewing,
  onTestHeadline,
  testHeadline,
  setTestHeadline,
  clickbaitResult,
  isTesting,
}) => {
  const [filter, setFilter] = useState<'all' | 'pending_review' | 'confirmed_clickbait' | 'false_positive'>('all');
  const [activeTool, setActiveTool] = useState<'tester' | 'queue' | 'rules' | 'cli'>('queue');
  const [newNotes, setNewNotes] = useState<{ [id: string]: string }>({});

  const safeRejections = Array.isArray(rejections) ? rejections : [];

  const filteredRejections = safeRejections.filter((r) => {
    if (!r) return false;
    if (filter === 'all') return true;
    return r.status === filter;
  });

  const pendingCount = safeRejections.filter((r) => r?.status === 'pending_review').length;
  const confirmedCount = safeRejections.filter((r) => r?.status === 'confirmed_clickbait').length;
  const falsePositiveCount = safeRejections.filter((r) => r?.status === 'false_positive').length;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Overview Metric Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-sm">
          <span className="text-[10px] uppercase font-bold text-stone-500 font-mono block">Total Rejections</span>
          <span className="text-xl font-bold font-mono text-stone-900 dark:text-stone-100">{rejections.length}</span>
          <span className="text-[10px] text-stone-500 block mt-0.5">Logged by ingest filter</span>
        </div>

        <div className="p-3.5 rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/50 dark:bg-amber-950/20 shadow-sm">
          <span className="text-[10px] uppercase font-bold text-amber-700 dark:text-amber-400 font-mono block">Pending Review</span>
          <span className="text-xl font-bold font-mono text-amber-700 dark:text-amber-300">{pendingCount}</span>
          <span className="text-[10px] text-amber-600 dark:text-amber-500 block mt-0.5">Awaiting editorial audit</span>
        </div>

        <div className="p-3.5 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50/50 dark:bg-red-950/20 shadow-sm">
          <span className="text-[10px] uppercase font-bold text-red-700 dark:text-red-400 font-mono block">Confirmed Clickbait</span>
          <span className="text-xl font-bold font-mono text-red-700 dark:text-red-300">{confirmedCount}</span>
          <span className="text-[10px] text-red-600 dark:text-red-500 block mt-0.5">Accurate filter catches</span>
        </div>

        <div className="p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/50 dark:bg-emerald-950/20 shadow-sm">
          <span className="text-[10px] uppercase font-bold text-emerald-700 dark:text-emerald-400 font-mono block">False Positives</span>
          <span className="text-xl font-bold font-mono text-emerald-700 dark:text-emerald-300">{falsePositiveCount}</span>
          <span className="text-[10px] text-emerald-600 dark:text-emerald-500 block mt-0.5">Tuning opportunities</span>
        </div>
      </div>

      {/* Mode Navigation */}
      <div className="flex items-center gap-1.5 border-b border-stone-200 dark:border-stone-800 pb-2 overflow-x-auto">
        {[
          { id: 'queue', label: `Review Queue (${pendingCount} Pending)`, icon: Filter },
          { id: 'tester', label: 'Interactive Tester', icon: Sparkles },
          { id: 'rules', label: 'Regex Patterns & Whitelist', icon: SlidersHorizontal },
          { id: 'cli', label: 'CLI Tuner Terminal Commands', icon: Terminal },
        ].map((t) => {
          const Icon = t.icon;
          const isActive = activeTool === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTool(t.id as any)}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 shadow-sm'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* MODE 1: REVIEW QUEUE */}
      {activeTool === 'queue' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-stone-900 p-4 rounded-xl border border-stone-200 dark:border-stone-800">
            <div>
              <h3 className="shanti-section-title text-stone-900 dark:text-stone-100">
                Editorial Review Queue
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Audit headlines blocked by deterministic regex. Confirm valid catch or label false positives to refine filter patterns.
              </p>
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {(['all', 'pending_review', 'confirmed_clickbait', 'false_positive'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setFilter(s)}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono transition-all ${
                    filter === s
                      ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                      : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-700'
                  }`}
                >
                  {s.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {filteredRejections.length === 0 ? (
            <div className="p-12 text-center border border-dashed border-stone-300 dark:border-stone-800 rounded-xl bg-white dark:bg-stone-900">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2 opacity-80" />
              <p className="font-serif text-sm font-semibold text-stone-800 dark:text-stone-200">
                No rejections match filter "{filter}"
              </p>
              <p className="text-xs text-stone-500 mt-1">All headline reviews are up to date.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRejections.map((item) => {
                const isPending = item.status === 'pending_review';
                const isConfirmed = item.status === 'confirmed_clickbait';
                const isFalsePositive = item.status === 'false_positive';

                return (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-sm space-y-3 transition-all hover:border-stone-300 dark:hover:border-stone-700"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2 flex-wrap text-xs text-stone-500 font-mono">
                          <span className="font-semibold text-stone-900 dark:text-stone-100">{item.publisher}</span>
                          <span>•</span>
                          <span>{new Date(item.logged_at || item.timestamp || Date.now()).toLocaleString()}</span>
                          <span>•</span>
                          <span className="text-stone-400">ID: {item.id}</span>
                        </div>
                        <h4 className="shanti-feed-card-title text-stone-900 dark:text-stone-100 leading-snug">
                          "{item.headline}"
                        </h4>
                      </div>

                      {/* Status Tag */}
                      <div>
                        {isPending && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono font-medium bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                            Pending Audit
                          </span>
                        )}
                        {isConfirmed && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono font-medium bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300 border border-red-200 dark:border-red-800">
                            Confirmed Clickbait
                          </span>
                        )}
                        {isFalsePositive && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                            False Positive
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Matched Patterns Badge */}
                    <div className="bg-stone-50 dark:bg-stone-950/50 rounded-lg p-2.5 border border-stone-100 dark:border-stone-800 text-xs">
                      <span className="font-semibold font-mono text-stone-700 dark:text-stone-300">
                        Triggered Rules:
                      </span>
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        {(item.matched_patterns || item.reasons || []).map((r: string, i: number) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded bg-red-100/70 text-red-800 dark:bg-red-950/40 dark:text-red-300 font-mono text-[11px]"
                          >
                            {r}
                          </span>
                        ))}
                      </div>
                      {item.reviewer_notes && (
                        <p className="mt-2 text-stone-600 dark:text-stone-400 italic text-[11px]">
                          Note: {item.reviewer_notes}
                        </p>
                      )}
                    </div>

                    {/* Action Bar */}
                    <div className="flex items-center justify-between pt-1 border-t border-stone-100 dark:border-stone-800 flex-wrap gap-2">
                      <div className="flex items-center gap-2 flex-1 max-w-sm">
                        <input
                          type="text"
                          placeholder="Optional audit notes..."
                          value={newNotes[item.id] || ''}
                          onChange={(e) => setNewNotes({ ...newNotes, [item.id]: e.target.value })}
                          className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 focus:outline-none"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onReview(item.id, 'confirmed_clickbait', newNotes[item.id])}
                          disabled={isReviewing === item.id}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium transition-colors disabled:opacity-50"
                        >
                          <ThumbsDown className="w-3.5 h-3.5" />
                          <span>Confirm Clickbait</span>
                        </button>
                        <button
                          onClick={() => onReview(item.id, 'false_positive', newNotes[item.id])}
                          disabled={isReviewing === item.id}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium transition-colors disabled:opacity-50"
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                          <span>Mark False Positive</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MODE 2: INTERACTIVE TESTER */}
      {activeTool === 'tester' && (
        <div className="bg-white dark:bg-stone-900 p-6 rounded-xl border border-stone-200 dark:border-stone-800 space-y-4">
          <div>
            <h3 className="shanti-section-title text-stone-900 dark:text-stone-100">
              Live Clickbait Regex Evaluator
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Simulate live headline ingestion. See instant regex pattern matching and sanitized declarative output.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onTestHeadline(testHeadline);
            }}
            className="space-y-3"
          >
            <div className="flex gap-2">
              <input
                type="text"
                value={testHeadline}
                onChange={(e) => setTestHeadline(e.target.value)}
                placeholder="Paste a headline to test..."
                className="flex-1 px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-1 focus:ring-stone-400"
              />
              <button
                type="submit"
                disabled={isTesting}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-stone-900 hover:bg-stone-800 dark:bg-stone-100 dark:hover:bg-white text-white dark:text-stone-900 transition-colors disabled:opacity-50"
              >
                {isTesting ? 'Evaluating...' : 'Evaluate'}
              </button>
            </div>

            {/* Quick samples */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
              <span>Try sample:</span>
              <button
                type="button"
                onClick={() => setTestHeadline("SHOCKING: 7 Secrets About Space Program You Won't Believe!")}
                className="text-stone-800 dark:text-stone-200 underline hover:no-underline"
              >
                Curiosity Gap + Numeral
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => setTestHeadline("ISRO launches weather satellite INSAT-3DS from Sriharikota")}
                className="text-stone-800 dark:text-stone-200 underline hover:no-underline"
              >
                Calm ISRO Statement (Acronym Safe)
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => setTestHeadline("THIS IS WHY THE ENTIRE COUNTRY IS TALKING ABOUT NEW RULES!!")}
                className="text-stone-800 dark:text-stone-200 underline hover:no-underline"
              >
                Excessive Caps + Sensationalism
              </button>
            </div>
          </form>

          {/* Test result output */}
          {clickbaitResult && (
            <div
              className={`p-4 rounded-xl border text-xs space-y-2 ${
                clickbaitResult.is_clickbait
                  ? 'border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30'
                  : 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30'
              }`}
            >
              <div className="flex items-center gap-2 font-bold font-mono">
                {clickbaitResult.is_clickbait ? (
                  <>
                    <XCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
                    <span className="text-red-800 dark:text-red-300">CLICKBAIT DETECTED — REJECTED FROM INGEST</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-emerald-800 dark:text-emerald-300">CLEAN DECLARATIVE HEADLINE — PASSES STAGE 2</span>
                  </>
                )}
              </div>

              {(clickbaitResult.reasons || []).length > 0 && (
                <div>
                  <span className="font-semibold text-stone-800 dark:text-stone-200 font-mono">
                    Triggered Filter Rules:
                  </span>
                  <ul className="list-disc list-inside mt-1 text-red-700 dark:text-red-300 font-mono space-y-0.5">
                    {(clickbaitResult.reasons || []).map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-2 border-t border-stone-200/60 dark:border-stone-800">
                <span className="font-semibold text-stone-800 dark:text-stone-200">
                  Cleaned Declarative Title:
                </span>
                <div className="mt-1 font-serif text-sm font-semibold text-stone-900 dark:text-stone-100">
                  "{clickbaitResult.cleaned_headline}"
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 3: ACTIVE RULES & PATTERNS */}
      {activeTool === 'rules' && config && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-stone-900 p-5 rounded-xl border border-stone-200 dark:border-stone-800">
            <h3 className="shanti-section-title text-stone-900 dark:text-stone-100">
              Active Regex Patterns & Thresholds
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Live configurations loaded dynamically from <code>services/ingest/clickbait_config.json</code>. Toggle individual patterns on/off.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
              {(config?.patterns || []).map((p: any) => (
                <div
                  key={p.id}
                  className="p-3.5 rounded-lg border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950/60 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-stone-900 dark:text-stone-100">
                        {p.name}
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-stone-200 dark:bg-stone-800 text-stone-600 dark:text-stone-400">
                        {p.severity || 'high'}
                      </span>
                    </div>
                    <code className="text-[11px] text-amber-700 dark:text-amber-400 font-mono block break-all">
                      {p.regex || p.pattern}
                    </code>
                    <p className="text-xs text-stone-500">{p.description}</p>
                  </div>

                  <button
                    onClick={() => onTogglePattern(p.id)}
                    className={`px-2.5 py-1 rounded text-xs font-mono font-medium transition-colors ${
                      p.enabled
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-stone-200 text-stone-500 dark:bg-stone-800 dark:text-stone-400'
                    }`}
                  >
                    {p.enabled ? 'Enabled' : 'Disabled'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Acronym Whitelist */}
          <div className="bg-white dark:bg-stone-900 p-5 rounded-xl border border-stone-200 dark:border-stone-800 space-y-3">
            <h4 className="shanti-feed-card-title text-stone-500 mb-1">
              Whitelisted Acronyms (Zero False Flag Shouting)
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {(config?.whitelisted_acronyms || config?.parameters?.allow_caps_acronyms || []).map((acronym: string) => (
                <span
                  key={acronym}
                  className="px-2.5 py-1 rounded bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 font-mono text-xs"
                >
                  {acronym}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODE 4: CLI TUNER */}
      {activeTool === 'cli' && (
        <div className="bg-stone-950 text-stone-200 p-6 rounded-xl border border-stone-800 font-mono text-xs space-y-4">
          <div className="flex items-center gap-2 text-stone-400">
            <Terminal className="w-4 h-4 text-emerald-400" />
            <span className="font-bold text-white">CLI Tool: services/ingest/clickbait_tuner</span>
          </div>

          <p className="text-stone-400 leading-relaxed">
            The ingest pipeline provides a command-line interface in <code>services/ingest/</code> that loads logged rejections, allows step-by-step interactive terminal review, and tunes regex parameters directly.
          </p>

          <div className="space-y-2 pt-2 border-t border-stone-800">
            <span className="text-stone-500"># Interactive review mode for pending rejections</span>
            <div className="bg-black/60 p-3 rounded-lg text-emerald-400 select-all">
              cd services/ingest && ./tuner.sh --review
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-stone-500"># Or run via npm script</span>
            <div className="bg-black/60 p-3 rounded-lg text-emerald-400 select-all">
              npm run tuner -- --review
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-stone-500"># Inspect active configuration and patterns</span>
            <div className="bg-black/60 p-3 rounded-lg text-emerald-400 select-all">
              cd services/ingest && ./tuner.sh --list-patterns
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-stone-500"># Test any headline directly from CLI</span>
            <div className="bg-black/60 p-3 rounded-lg text-emerald-400 select-all">
              cd services/ingest && ./tuner.sh --test "BREAKING: You Won't Believe What Happened"
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
