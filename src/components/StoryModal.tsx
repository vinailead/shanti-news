import React from 'react';
import { 
  X, 
  ExternalLink, 
  Bookmark, 
  ShieldCheck, 
  Layers, 
  Sparkles, 
  Clock, 
  AlertTriangle, 
  Info,
  Calendar,
  Volume2,
  HeartHandshake
} from 'lucide-react';
import { Article, DESK_CONFIG } from '../types.js';
import { formatStoryDate, formatStoryTimeAgo, formatStoryFullTimestamp } from '../utils/date.js';

interface StoryModalProps {
  article: Article | null;
  onClose: () => void;
  isSaved: boolean;
  onToggleSave: (article: Article) => void;
  onListen?: (article: Article) => void;
}

export const StoryModal: React.FC<StoryModalProps> = ({
  article,
  onClose,
  isSaved,
  onToggleSave,
  onListen,
}) => {
  if (!article) return null;

  const deskConfig = DESK_CONFIG[article.desk] || DESK_CONFIG['India'] || {
    label: 'India',
    accent: '#B5651D',
    bg: 'bg-amber-50',
    color: 'text-amber-900',
    border: 'border-amber-200',
  };
  const isSensitive = article.moderation?.category === 'sensitive';
  const storyDate = formatStoryDate(article.published_at);
  const storyTimeAgo = formatStoryTimeAgo(article.published_at);
  const fullTimestamp = formatStoryFullTimestamp(article.published_at);

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141A24]/60 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-2xl bg-[#FAF9F6] rounded-lg border border-[#D5D0C0] shadow-xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top desk accent stripe */}
        <div 
          className="h-1.5 w-full"
          style={{ backgroundColor: deskConfig.accent }}
        />

        {/* Modal Header */}
        <div className="p-6 pb-4 border-b border-[#ECE8DC] flex items-start justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span 
              className={`px-2.5 py-0.5 rounded font-medium ${deskConfig.bg} ${deskConfig.color} border ${deskConfig.border}`}
            >
              {article.desk} Desk
            </span>

            <span className="font-medium text-[#242A35]">
              {article.publisher}
            </span>

            <span className="inline-flex items-center gap-1 text-[#2E6B34] font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Verified Publisher</span>
            </span>

            {article.is_constructive && (
              <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded bg-[#EDF6EE] text-[#2E6B34] border border-[#C2E2C6]">
                <Sparkles className="w-3 h-3" />
                <span>Constructive Story</span>
              </span>
            )}
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-[#EFECE3] text-[#6A717E] hover:text-[#141A24] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* 24-Hour Freshness and Date Bar */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] font-sans p-2.5 rounded bg-[#ECE7DB] border border-[#DED9CB]">
            <span className="inline-flex items-center gap-1 font-medium text-[#2E6B34]">
              <span className="w-2 h-2 rounded-full bg-[#2E6B34]"></span>
              24-Hour Fresh News Wire
            </span>
            <span className="text-[#B5B0A2]">·</span>
            <span className="inline-flex items-center gap-1 text-[#4F5664]">
              <Calendar className="w-3.5 h-3.5 text-[#7E8592]" />
              <span title={fullTimestamp}>{storyDate} ({storyTimeAgo})</span>
            </span>
            <span className="text-[#B5B0A2]">·</span>
            <span className="inline-flex items-center gap-1 text-[#4F5664]">
              <Clock className="w-3.5 h-3.5 text-[#7E8592]" />
              <span>{article.reading_time_min} min read</span>
            </span>
          </div>

          {/* Sensitive banner if applicable */}
          {isSensitive && (
            <div className="p-3.5 rounded border border-[#E8D1B5] bg-[#FDF8F2] flex items-start gap-3 text-xs text-[#7A4B1A]">
              <AlertTriangle className="w-4 h-4 text-[#B5651D] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">Sensitive Reporting Notice:</span>
                <p className="mt-0.5 text-[#6D4217]">
                  This report touches on accidents, casualty, or disaster. Shanti News maintains factual objectivity without graphic sensationalism.
                </p>
              </div>
            </div>
          )}

          {/* Mental Health supportive editorial banner */}
          {article.desk === 'Mental Health' && (
            <div className="p-3.5 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] flex items-start gap-3 text-xs text-[#166534]">
              <HeartHandshake className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#14532D]">Calm Mental Health Editorial Tone:</span>
                <p className="mt-0.5 text-[#166534] leading-relaxed">
                  Shanti News curates mental well-being reporting with compassionate dignity, clinical peer review, and de-stigmatization. 
                  If you or someone you care for seeks confidential psychological support in India, Tele-MANAS provides 24×7 bilingual counselling at <strong>14416</strong> (Toll-Free) alongside NIMHANS support (<strong>080-46110007</strong>).
                </p>
              </div>
            </div>
          )}

          {/* Rewritten Headline */}
          <div>
            <h2 className="shanti-article-title text-[#141A24] mb-2">
              {article.rewritten_headline}
            </h2>
            <div className="text-xs text-[#777D88] flex items-center gap-2">
              <span className="font-medium">Original feed headline:</span>
              <span className="italic text-[#595F69]">"{article.original_headline}"</span>
            </div>
          </div>

          {/* Two-sentence executive summary */}
          <div className="p-4 rounded bg-[#F4F1E8] border border-[#E5E0D2]">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] uppercase tracking-wider font-bold text-[#707682] block">
                Two-Sentence Calm Digest
              </span>
              {onListen && (
                <button
                  onClick={() => onListen(article)}
                  className="px-2.5 py-1 text-xs font-semibold rounded bg-[#FAF7F0] hover:bg-[#EFE9DC] text-[#734011] border border-[#D5CBB9] transition-colors flex items-center gap-1.5"
                  title="Listen to this report read aloud (TTS for accessibility)"
                  aria-label="Listen to this report read aloud"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#B5651D]" />
                  <span>Listen</span>
                </button>
              )}
            </div>
            <p className="shanti-article-body text-[#242A35] mb-0">
              {article.summary}
            </p>
          </div>

          {/* "Also covered by" cluster */}
          {article.also_reported_by && article.also_reported_by.length > 0 && (
            <div className="p-4 rounded border border-[#E2DFD2] bg-white">
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#141A24]">
                  <Layers className="w-4 h-4 text-[#B5651D]" />
                  <span>Coverage Cluster ({article.also_reported_by.length} other sources)</span>
                </div>
                <span className="text-[11px] text-[#7A808C]">Deduplicated via pgvector clustering</span>
              </div>
              <p className="text-xs text-[#5D6472] mb-3">
                To prevent cognitive overload, Shanti News groups related reports under the primary source. Other outlets covering this same event:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(article.also_reported_by || []).map((item, idx) => (
                  <a
                    key={idx}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 rounded border border-[#ECE7DC] hover:border-[#D5CFBF] bg-[#FAF9F5] hover:bg-[#F3F0E6] flex items-center justify-between text-xs transition-colors group"
                  >
                    <div>
                      <span className="font-medium text-[#1E2530] group-hover:text-[#B5651D]">
                        {item.publisher}
                      </span>
                      <span className="block text-[10px] text-[#757C8A]">
                        Tier {item.trust_tier} verified wire
                      </span>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-[#9399A5] group-hover:text-[#141A24]" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Moderation & Editorial Transparency */}
          <div className="p-4 rounded border border-[#E2DFD2] bg-[#FAF9F5] text-xs space-y-2">
            <span className="font-semibold text-[#141A24] flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-[#466B4A]" />
              <span>Editorial Integrity & Safety Audit</span>
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[#4F5562]">
              <div>
                <span className="text-[#888E9B] block text-[10px]">SIGNIFICANCE</span>
                <span className="font-semibold text-[#141A24]">{article.significance} / 10</span>
              </div>
              <div>
                <span className="text-[#888E9B] block text-[10px]">MODERATION</span>
                <span className="font-semibold text-[#2E6B34] capitalize">{article.moderation?.category || 'safe'}</span>
              </div>
              <div>
                <span className="text-[#888E9B] block text-[10px]">CONFIDENCE</span>
                <span className="font-semibold text-[#141A24]">{((article.moderation?.confidence ?? 0.95) * 100).toFixed(0)}%</span>
              </div>
              <div>
                <span className="text-[#888E9B] block text-[10px]">READING TIME</span>
                <span className="font-semibold text-[#141A24]">{article.reading_time_min} mins</span>
              </div>
            </div>
            {(article.moderation?.reasons || []).length > 0 && (
              <div className="pt-2 text-[11px] text-[#6A717E]">
                <span className="font-medium">Evaluated rationale:</span> {(article.moderation?.reasons || []).join(', ')}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer with Primary Outbound Link */}
        <div className="p-4 sm:p-6 border-t border-[#ECE8DC] bg-[#F4F1E8] flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => onToggleSave(article)}
            className={`px-3.5 py-2 rounded text-xs font-medium flex items-center gap-1.5 border transition-all ${
              isSaved
                ? 'bg-[#B5651D] text-white border-[#B5651D]'
                : 'bg-white text-[#454B57] border-[#D5CFBF] hover:bg-[#EAE6D8]'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
            <span>{isSaved ? 'Story Saved' : 'Save Story'}</span>
          </button>

          <a
            href={article.canonical_url}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2 rounded text-xs sm:text-sm font-semibold bg-[#141A24] text-[#FAF9F5] hover:bg-[#252E3E] transition-all flex items-center gap-2 shadow-xs"
          >
            <span>Read Full Article on {article.publisher}</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
};
