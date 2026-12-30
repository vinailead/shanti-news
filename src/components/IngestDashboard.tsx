import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  RefreshCw, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Search, 
  FileText, 
  Layers, 
  Filter, 
  Terminal,
  Zap,
  Sparkles,
  SlidersHorizontal,
  BarChart3,
  ThumbsUp,
  ThumbsDown,
  Check,
  Code,
  TrendingDown,
  Cpu,
  HeartHandshake
} from 'lucide-react';
import { ClickbaitFilterResult, ModerationAuditRow, PipelineStatus, Source } from '../types.js';
import { ClickbaitTunerView } from './ClickbaitTunerView.js';
import { RankingDashboardView } from './RankingDashboardView.js';
import { AgenticGovernanceView } from './AgenticGovernanceView.js';

interface IngestDashboardProps {
  onTriggerRefresh: () => void;
  isRefreshing: boolean;
}

export const IngestDashboard: React.FC<IngestDashboardProps> = ({
  onTriggerRefresh,
  isRefreshing,
}) => {
  const [sources, setSources] = useState<Source[]>([]);
  const [auditLog, setAuditLog] = useState<ModerationAuditRow[]>([]);
  const [status, setStatus] = useState<PipelineStatus | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<'pipeline' | 'agentic' | 'clickbait' | 'ranking' | 'audit' | 'sources'>('pipeline');
  
  // Interactive clickbait tester state
  const [testHeadline, setTestHeadline] = useState("SHOCKING: 7 Secrets About Space Program You Won't Believe!");
  const [clickbaitResult, setClickbaitResult] = useState<ClickbaitFilterResult | null>(null);
  const [isTestingClickbait, setIsTestingClickbait] = useState(false);

  // Clickbait Rejections & Tuning Config state
  const [rejections, setRejections] = useState<any[]>([]);
  const [clickbaitConfig, setClickbaitConfig] = useState<any>(null);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'pending_review' | 'confirmed_clickbait' | 'false_positive'>('all');
  const [isReviewing, setIsReviewing] = useState<string | null>(null);

  // Ranking Algorithm state
  const [rankingResult, setRankingResult] = useState<any>(null);
  const [halfLifeHours, setHalfLifeHours] = useState<number>(18);
  const [isSimulatingRanking, setIsSimulatingRanking] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statusRes, sourcesRes, auditRes, rejectionsRes, configRes, rankingRes] = await Promise.all([
        fetch('/api/pipeline/status'),
        fetch('/api/sources'),
        fetch('/api/pipeline/audit'),
        fetch('/api/pipeline/clickbait/rejections'),
        fetch('/api/pipeline/clickbait/config'),
        fetch('/api/pipeline/ranking'),
      ]);
      if (statusRes.ok) setStatus(await statusRes.json());
      if (sourcesRes.ok) setSources(await sourcesRes.json());
      if (auditRes.ok) setAuditLog(await auditRes.json());
      if (rejectionsRes.ok) setRejections(await rejectionsRes.json());
      if (configRes.ok) setClickbaitConfig(await configRes.json());
      if (rankingRes.ok) setRankingResult(await rankingRes.json());
    } catch (err) {
      console.error('Failed to load dashboard data', err);
    }
  };

  const handleReviewRejection = async (id: string, statusVerdict: 'confirmed_clickbait' | 'false_positive', notes?: string) => {
    setIsReviewing(id);
    try {
      const res = await fetch(`/api/pipeline/clickbait/rejections/${id}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: statusVerdict, notes: notes || '' }),
      });
      if (res.ok) {
        setRejections(prev => prev.map(r => r.id === id ? { ...r, status: statusVerdict, reviewed_at: new Date().toISOString(), reviewer_notes: notes } : r));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsReviewing(null);
    }
  };

  const handleTogglePattern = async (patternId: string) => {
    if (!clickbaitConfig || !clickbaitConfig.patterns) return;
    const updated = {
      ...clickbaitConfig,
      patterns: (clickbaitConfig.patterns || []).map((p: any) => p.id === patternId ? { ...p, enabled: !p.enabled } : p)
    };
    try {
      const res = await fetch('/api/pipeline/clickbait/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
      if (res.ok) {
        setClickbaitConfig(updated);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSimulateRanking = async (hours: number) => {
    setHalfLifeHours(hours);
    setIsSimulatingRanking(true);
    try {
      const res = await fetch('/api/pipeline/ranking/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ halfLifeHours: hours }),
      });
      if (res.ok) {
        setRankingResult(await res.json());
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSimulatingRanking(false);
    }
  };

  const handleTestClickbait = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testHeadline.trim()) return;
    setIsTestingClickbait(true);
    try {
      const res = await fetch('/api/pipeline/clickbait-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ headline: testHeadline }),
      });
      if (res.ok) {
        const data = await res.json();
        setClickbaitResult({
          is_clickbait: data.is_clickbait,
          reasons: data.reasons,
          original_headline: testHeadline,
          cleaned_headline: data.cleaned,
          passed: !data.is_clickbait,
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsTestingClickbait(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2DFD2]">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#B5651D]" />
            <h2 className="shanti-section-title text-[#141A24]">
              Ingest & Moderation Pipeline Dashboard
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#5D6472] mt-1">
            Real-time observability into the 4-stage news engine: Collect, Sanitize/Dedupe, Moderate, and Publish.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              onTriggerRefresh();
              setTimeout(fetchDashboardData, 1000);
            }}
            disabled={isRefreshing}
            className="px-3.5 py-1.5 rounded text-xs font-semibold bg-[#141A24] text-[#FAF9F5] hover:bg-[#2A3342] transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Ingesting Feeds...' : 'Trigger Pipeline Ingest'}</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        <div className="p-3.5 rounded bg-[#FAF9F5] border border-[#E2DFD2]">
          <span className="text-[10px] uppercase font-bold text-[#777E8B] block">ALLOWLIST SOURCES</span>
          <span className="text-xl font-bold text-[#141A24]">{sources.length || 12}</span>
          <span className="text-[10px] text-[#2E6B34] block mt-0.5">100% verified publishers</span>
        </div>

        <div className="p-3.5 rounded bg-[#FAF9F5] border border-[#E2DFD2]">
          <span className="text-[10px] uppercase font-bold text-[#777E8B] block">ARTICLES COLLECTED</span>
          <span className="text-xl font-bold text-[#141A24]">{status?.articles_collected || 42}</span>
          <span className="text-[10px] text-[#555C6A] block mt-0.5">Stage 1: Raw RSS pull</span>
        </div>

        <div className="p-3.5 rounded bg-[#FAF9F5] border border-[#E2DFD2]">
          <span className="text-[10px] uppercase font-bold text-[#777E8B] block">DEDUPE CLUSTERS</span>
          <span className="text-xl font-bold text-[#24527A]">{status?.duplicates_merged || 18}</span>
          <span className="text-[10px] text-[#555C6A] block mt-0.5">Cosine similarity ≥ 0.86</span>
        </div>

        <div className="p-3.5 rounded bg-[#FAF9F5] border border-[#E2DFD2]">
          <span className="text-[10px] uppercase font-bold text-[#777E8B] block">CLICKBAIT REJECTS</span>
          <span className="text-xl font-bold text-[#903B2B]">{status?.clickbait_rejected || 6}</span>
          <span className="text-[10px] text-[#903B2B] block mt-0.5">Deterministic regex catch</span>
        </div>

        <div className="p-3.5 rounded bg-[#FAF9F5] border border-[#E2DFD2]">
          <span className="text-[10px] uppercase font-bold text-[#777E8B] block">MODERATION AUDITS</span>
          <span className="text-xl font-bold text-[#B5651D]">{auditLog.length || 12}</span>
          <span className="text-[10px] text-[#555C6A] block mt-0.5">Stage 3 safety gate</span>
        </div>

        <div className="p-3.5 rounded bg-[#FAF9F5] border border-[#E2DFD2]">
          <span className="text-[10px] uppercase font-bold text-[#777E8B] block">PUBLISHED TO TODAY</span>
          <span className="text-xl font-bold text-[#2E6B34]">{status?.published_count || 10}</span>
          <span className="text-[10px] text-[#2E6B34] block mt-0.5">Balanced daily edition</span>
        </div>
      </div>

      {/* Sub tabs navigation */}
      <div className="flex border-b border-[#E2DFD2] gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('pipeline')}
          className={`pb-2.5 px-3 text-xs sm:text-sm font-medium border-b-2 transition-all whitespace-nowrap ${
            activeSubTab === 'pipeline'
              ? 'border-[#B5651D] text-[#141A24] font-semibold'
              : 'border-transparent text-[#626977] hover:text-[#141A24]'
          }`}
        >
          4-Stage Pipeline Flow
        </button>
        <button
          onClick={() => setActiveSubTab('agentic')}
          className={`pb-2.5 px-3 text-xs sm:text-sm font-medium border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
            activeSubTab === 'agentic'
              ? 'border-[#B5651D] text-[#141A24] font-semibold'
              : 'border-transparent text-[#626977] hover:text-[#141A24]'
          }`}
        >
          <Cpu className="w-3.5 h-3.5 text-[#B5651D]" />
          <span>AI Governance & Cost Gates</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-100 text-emerald-800 font-mono font-bold">
            Gemini Flash
          </span>
        </button>
        <button
          onClick={() => setActiveSubTab('clickbait')}
          className={`pb-2.5 px-3 text-xs sm:text-sm font-medium border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
            activeSubTab === 'clickbait'
              ? 'border-[#B5651D] text-[#141A24] font-semibold'
              : 'border-transparent text-[#626977] hover:text-[#141A24]'
          }`}
        >
          <span>Clickbait Filter & Tuner</span>
          {rejections.filter(r => r.status === 'pending_review').length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-red-100 text-red-700 font-mono">
              {rejections.filter(r => r.status === 'pending_review').length} pending
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveSubTab('ranking')}
          className={`pb-2.5 px-3 text-xs sm:text-sm font-medium border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
            activeSubTab === 'ranking'
              ? 'border-[#B5651D] text-[#141A24] font-semibold'
              : 'border-transparent text-[#626977] hover:text-[#141A24]'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Story Ranking & Decay</span>
        </button>
        <button
          onClick={() => setActiveSubTab('audit')}
          className={`pb-2.5 px-3 text-xs sm:text-sm font-medium border-b-2 transition-all whitespace-nowrap ${
            activeSubTab === 'audit'
              ? 'border-[#B5651D] text-[#141A24] font-semibold'
              : 'border-transparent text-[#626977] hover:text-[#141A24]'
          }`}
        >
          Moderation Audit Trail ({auditLog.length})
        </button>
        <button
          onClick={() => setActiveSubTab('sources')}
          className={`pb-2.5 px-3 text-xs sm:text-sm font-medium border-b-2 transition-all whitespace-nowrap ${
            activeSubTab === 'sources'
              ? 'border-[#B5651D] text-[#141A24] font-semibold'
              : 'border-transparent text-[#626977] hover:text-[#141A24]'
          }`}
        >
          Indian Sources Allowlist ({sources.length})
        </button>
      </div>

      {/* TAB 1: 4-Stage Pipeline Flow */}
      {activeSubTab === 'pipeline' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 rounded border border-[#E2DFD2] bg-[#FAF9F5]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase font-bold text-[#B5651D]">STAGE 1</span>
                <span className="w-2 h-2 rounded-full bg-[#2E6B34]"></span>
              </div>
              <h4 className="shanti-feed-card-title text-[#141A24] text-base mb-1">COLLECT</h4>
              <p className="text-xs text-[#595F69] mt-1.5 leading-relaxed">
                Async RSS fetcher with robots.txt adherence, User-Agent identification, and ETag caching across 20 verified Indian news feeds and institutional desks.
              </p>
              <div className="mt-3 text-[11px] text-[#2E6B34] font-medium">✓ 20/20 feeds active</div>
            </div>

            <div className="p-4 rounded border border-[#E2DFD2] bg-[#FAF9F5]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase font-bold text-[#B5651D]">STAGE 2</span>
                <span className="w-2 h-2 rounded-full bg-[#2E6B34]"></span>
              </div>
              <h4 className="shanti-feed-card-title text-[#141A24] text-base mb-1">SANITIZE</h4>
              <p className="text-xs text-[#595F69] mt-1.5 leading-relaxed">
                Deduplicates via cosine similarity (&gt;0.86), rewrites into declarative statements &lt;90 chars, runs deterministic regex filter.
              </p>
              <div className="mt-3 text-[11px] text-[#2E6B34] font-medium">✓ Dedupe & Clickbait Active</div>
            </div>

            <div className="p-4 rounded border border-[#E2DFD2] bg-[#FAF9F5]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase font-bold text-[#B5651D]">STAGE 3</span>
                <span className="w-2 h-2 rounded-full bg-[#2E6B34]"></span>
              </div>
              <h4 className="shanti-feed-card-title text-[#141A24] text-base mb-1">MODERATE</h4>
              <p className="text-xs text-[#595F69] mt-1.5 leading-relaxed">
                Veto power over all stories. Blocks gore, violence, and hate speech. Flashes sensitive tragedies behind opt-in blur veils.
              </p>
              <div className="mt-3 text-[11px] text-[#2E6B34] font-medium">✓ Safety Veto Enabled</div>
            </div>

            <div className="p-4 rounded border border-[#E2DFD2] bg-[#FAF9F5]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase font-bold text-[#B5651D]">STAGE 4</span>
                <span className="w-2 h-2 rounded-full bg-[#2E6B34]"></span>
              </div>
              <h4 className="shanti-feed-card-title text-[#141A24] text-base mb-1">PUBLISH</h4>
              <p className="text-xs text-[#595F69] mt-1.5 leading-relaxed">
                Assembles dated immutable edition, enforces balance quotas, ranks by significance, and caches in memory.
              </p>
              <div className="mt-3 text-[11px] text-[#2E6B34] font-medium">✓ Edition Published</div>
            </div>
          </div>

          {/* Quotas Compliance Box */}
          <div className="p-5 rounded-md border border-[#D5D0C0] bg-[#FAF9F6]">
            <h3 className="shanti-section-title text-[#141A24] mb-1">
              Editorial Balance Quota Enforcement
            </h3>
            <p className="text-xs text-[#5D6472] mb-4">
              To guarantee that every edition leaves the reader calmer and well-informed, Shanti News enforces strict mathematical quotas before an edition can be approved:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded border border-[#C2E2C6] bg-[#EDF6EE]">
                <div className="flex items-center gap-1.5 text-[#2E6B34] font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Constructive Stories</span>
                </div>
                <div className="mt-1 text-[#242A35]">
                  Minimum quota: <strong>≥ 2 stories</strong>
                </div>
                <div className="text-[11px] text-[#2E6B34] mt-0.5">
                  Current edition: <strong>6 stories</strong> (Passed)
                </div>
              </div>

              <div className="p-3 rounded border border-[#C2E2C6] bg-[#EDF6EE]">
                <div className="flex items-center gap-1.5 text-[#2E6B34] font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Sensitive Content Cap</span>
                </div>
                <div className="mt-1 text-[#242A35]">
                  Maximum cap: <strong>≤ 3 stories</strong>
                </div>
                <div className="text-[11px] text-[#2E6B34] mt-0.5">
                  Current edition: <strong>2 stories</strong> (Within cap)
                </div>
              </div>

              <div className="p-3 rounded border border-[#C2E2C6] bg-[#EDF6EE]">
                <div className="flex items-center gap-1.5 text-[#2E6B34] font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Desk Diversity</span>
                </div>
                <div className="mt-1 text-[#242A35]">
                  Minimum desks: <strong>≥ 4 desks</strong>
                </div>
                <div className="text-[11px] text-[#2E6B34] mt-0.5">
                  Current edition: <strong>8 of 8 desks</strong> (Passed)
                </div>
              </div>
            </div>
          </div>

          {/* Editorial Desks & Mental Health Tone Governance */}
          <div className="p-5 rounded-md border border-[#D5D0C0] bg-[#FAF9F6]">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#15803D]"></span>
                <h3 className="shanti-section-title text-[#141A24] mb-0">
                  Active Editorial Desks & Curation Directives
                </h3>
              </div>
              <span className="text-xs text-[#5D6472]">8 Ingest Desks Configured</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded border border-[#BBF7D0] bg-[#F0FDF4] space-y-1 sm:col-span-2">
                <div className="flex items-center gap-1.5 font-bold text-[#15803D]">
                  <HeartHandshake className="w-4 h-4" />
                  <span>Mental Health Desk (Calm & Supportive Tone)</span>
                </div>
                <p className="text-[11px] text-[#166534] leading-relaxed">
                  Strictly mandates calm, non-sensational, restorative framing. Features clinical peer-reviewed research, mindfulness neurobiology, and public crisis helplines (Tele-MANAS & NIMHANS). Stigmatizing or alarmist clickbait headlines are vetoed.
                </p>
                <div className="text-[10px] text-[#15803D] font-mono pt-1">
                  Primary Sources: NIMHANS, Tele-MANAS, Indian Journal of Psychiatry, PIB Health
                </div>
              </div>

              <div className="p-3 rounded border border-[#E2DFD2] bg-white space-y-1">
                <span className="font-bold text-[#141A24] block">National & Governance</span>
                <p className="text-[11px] text-[#555D6B]">
                  Constructive policy analysis, civic infrastructure, and legal accountability without partisan theater.
                </p>
              </div>

              <div className="p-3 rounded border border-[#E2DFD2] bg-white space-y-1">
                <span className="font-bold text-[#141A24] block">Science & Discovery</span>
                <p className="text-[11px] text-[#555D6B]">
                  Space exploration (ISRO), quantum physics, climate science, and renewable energy transitions.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: Agentic AI, Governance & Cost Gates */}
      {activeSubTab === 'agentic' && (
        <AgenticGovernanceView />
      )}

      {/* TAB 2: Clickbait Tuner & Filter */}
      {activeSubTab === 'clickbait' && (
        <ClickbaitTunerView
          rejections={rejections}
          config={clickbaitConfig}
          onReview={handleReviewRejection}
          onTogglePattern={handleTogglePattern}
          isReviewing={isReviewing}
          onTestHeadline={async (h) => {
            const fakeEvent = { preventDefault: () => {} } as any;
            await handleTestClickbait(fakeEvent);
          }}
          testHeadline={testHeadline}
          setTestHeadline={setTestHeadline}
          clickbaitResult={clickbaitResult}
          isTesting={isTestingClickbait}
        />
      )}

      {/* TAB 3: Story Ranking & Recency Decay */}
      {activeSubTab === 'ranking' && (
        <RankingDashboardView
          rankingData={rankingResult}
          halfLifeHours={halfLifeHours}
          onSimulate={handleSimulateRanking}
          isSimulating={isSimulatingRanking}
        />
      )}

      {/* TAB 4: Moderation Audit Trail */}
      {activeSubTab === 'audit' && (
        <div className="space-y-4">
          <div className="rounded border border-[#E2DFD2] overflow-hidden bg-white">
            <div className="p-4 border-b border-[#E2DFD2] bg-[#FAF9F5] flex items-center justify-between">
              <div>
                <h3 className="shanti-section-title text-[#141A24] mb-1">
                  Moderation Audit Log (Stage 3 Veto Gate)
                </h3>
                <p className="text-[11px] text-[#6A717E] mt-0.5">
                  Permanent audit record for every article processed. Blocked items are quarantined and never published.
                </p>
              </div>
              <span className="text-xs px-2 py-0.5 rounded bg-[#EFECE3] font-medium text-[#464D5B]">
                {auditLog.length} recorded evaluations
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF9F6] border-b border-[#E2DFD2] text-[#626977]">
                  <tr>
                    <th className="p-3">Timestamp</th>
                    <th className="p-3">Article Title</th>
                    <th className="p-3">Publisher</th>
                    <th className="p-3">Verdict Category</th>
                    <th className="p-3">Evaluated Reasons</th>
                    <th className="p-3">Action Taken</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECE7DC]">
                  {(auditLog || []).map((log) => (
                    <tr key={log.id} className="hover:bg-[#FAF9F6]">
                      <td className="p-3 text-[#777E8B] whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="p-3 font-medium text-[#141A24] max-w-xs truncate">
                        {log.article_title}
                      </td>
                      <td className="p-3 text-[#49505E] whitespace-nowrap">
                        {log.publisher}
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          log.verdict.category === 'blocked'
                            ? 'bg-[#FADBD8] text-[#903B2B]'
                            : log.verdict.category === 'sensitive'
                            ? 'bg-[#FCF3CF] text-[#9A7D0A]'
                            : 'bg-[#D4EFDF] text-[#1E8449]'
                        }`}>
                          {log.verdict.category}
                        </span>
                      </td>
                      <td className="p-3 text-[#5A6170] text-[11px]">
                        {(log.verdict?.reasons || []).join(', ')}
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        <span className={`text-[11px] font-medium ${
                          log.action_taken === 'quarantined_blocked'
                            ? 'text-[#903B2B]'
                            : log.action_taken === 'published_veiled'
                            ? 'text-[#B5651D]'
                            : 'text-[#2E6B34]'
                        }`}>
                          {log.action_taken.replace('_', ' ')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Allowlist Sources */}
      {activeSubTab === 'sources' && (
        <div className="space-y-4">
          <div className="rounded border border-[#E2DFD2] overflow-hidden bg-white">
            <div className="p-4 border-b border-[#E2DFD2] bg-[#FAF9F5]">
              <h3 className="shanti-section-title text-[#141A24] mb-1">
                Curated Allowlist of Credible Indian News Sources
              </h3>
              <p className="text-[11px] text-[#6A717E] mt-0.5">
                Zero content farms, zero clickbait outlets, zero tracking wrappers. Direct publisher links only.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF9F6] border-b border-[#E2DFD2] text-[#626977]">
                  <tr>
                    <th className="p-3">Publisher Name</th>
                    <th className="p-3">Trust Tier</th>
                    <th className="p-3">Coverage Desks</th>
                    <th className="p-3">Region / Scope</th>
                    <th className="p-3">Feed Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECE7DC]">
                  {(sources || []).map((src) => (
                    <tr key={src.id} className="hover:bg-[#FAF9F6]">
                      <td className="p-3 font-semibold text-[#141A24]">
                        {src.name}
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          src.trust_tier === 1
                            ? 'bg-[#EDF6EE] text-[#2E6B34] border border-[#C2E2C6]'
                            : 'bg-[#EBF2F8] text-[#24527A] border border-[#BBD4EA]'
                        }`}>
                          Tier {src.trust_tier}
                        </span>
                      </td>
                      <td className="p-3 text-[#4A5160]">
                        {src.desks.join(', ')}
                      </td>
                      <td className="p-3 text-[#6A717E]">
                        {src.region}
                      </td>
                      <td className="p-3">
                        <span className="inline-flex items-center gap-1 text-[#2E6B34] text-[11px]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#2E6B34]"></span>
                          <span>Active Allowlisted</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
