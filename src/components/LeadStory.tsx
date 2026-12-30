import React, { useState } from 'react';
import { 
  ShieldCheck, 
  ExternalLink, 
  Bookmark, 
  Layers, 
  Eye, 
  Clock,
  Sparkles,
  Calendar,
  Volume2
} from 'lucide-react';
import { Article, DESK_CONFIG } from '../types.js';
import { formatStoryDate, formatStoryTimeAgo, formatStoryFullTimestamp } from '../utils/date.js';

interface LeadStoryProps {
  article: Article;
  onSelect: (article: Article) => void;
  isSaved: boolean;
  onToggleSave: (article: Article) => void;
  sensitiveDefaultVeiled: boolean;
  onListen?: (article: Article) => void;
}

export const LeadStory: React.FC<LeadStoryProps> = ({
  article,
  onSelect,
  isSaved,
  onToggleSave,
  sensitiveDefaultVeiled,
  onListen,
}) => {
  if (!article) return null;

  const isSensitive = article.moderation?.category === 'sensitive';
  const [revealed, setRevealed] = useState(!sensitiveDefaultVeiled || !isSensitive);
  const deskConfig = DESK_CONFIG[article.desk] || DESK_CONFIG['India'] || {
    label: 'India',
    accent: '#B5651D',
    bg: 'bg-amber-50',
    color: 'text-amber-900',
    border: 'border-amber-200',
  };

  const storyDate = formatStoryDate(article.published_at);
  const storyTimeAgo = formatStoryTimeAgo(article.published_at);
  const fullTimestamp = formatStoryFullTimestamp(article.published_at);

  return (
    <section 
      id="lead-story-section"
      className="relative rounded-lg border border-[#E2DFD2] bg-[#FAF9F5] overflow-hidden shadow-xs hover:border-[#D5D0C0] transition-all"
    >
      {/* Top tinted editorial banner & desk accent bar */}
      <div 
        className="h-1.5 w-full"
        style={{ backgroundColor: deskConfig.accent }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 sm:p-8">
        {/* Left Column: Editorial Headline & Summary (7 cols on large screens) */}
        <div className="lg:col-span-7 flex flex-col justify-between order-2 lg:order-1">
          <div>
            {/* Meta header: Desk chip, Publisher, Verified source, Reading time, Movers badge */}
            <div className="flex flex-wrap items-center gap-2 text-xs mb-2.5">
              <span 
                className={`px-2.5 py-0.5 rounded font-medium ${deskConfig.bg} ${deskConfig.color} border ${deskConfig.border}`}
              >
                {article.desk} · Lead Story
              </span>

              <span className="font-medium text-[#242A35]">
                {article.publisher}
              </span>

              <span className="inline-flex items-center gap-1 text-[#2E6B34] font-medium" title="Verified Tier-1 credible Indian publisher">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verified Source</span>
              </span>

              {article.is_constructive && (
                <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded bg-[#EDF6EE] text-[#2E6B34] border border-[#C2E2C6]">
                  <Sparkles className="w-3 h-3" />
                  <span>Constructive</span>
                </span>
              )}
            </div>

            {/* Publication Date & 24h Freshness Tag */}
            <div className="flex items-center gap-2 mb-3 text-xs text-[#64748B] font-sans flex-wrap">
              <span className="inline-flex items-center gap-1 text-[#64748B]">
                <Calendar className="w-3.5 h-3.5 text-[#94A3B8]" />
                <span title={fullTimestamp}>{storyDate}</span>
              </span>
              <span className="text-[#CBD5E1]">·</span>
              <span className="inline-flex items-center gap-1 text-[#64748B]">
                <Clock className="w-3.5 h-3.5 text-[#94A3B8]" />
                <span>{storyTimeAgo}</span>
              </span>
              <span className="text-[#CBD5E1]">·</span>
              <span className="text-[#2E6B34] font-medium">
                Verified 24h Wire
              </span>
              <span className="text-[#CBD5E1]">·</span>
              <span className="text-[#64748B]">{article.reading_time_min} min read</span>
            </div>

            {/* Rewritten Plain Declarative Headline with Typography Class */}
            <h2 
              onClick={() => onSelect(article)}
              className="shanti-article-title text-[#141A24] cursor-pointer hover:text-[#B5651D] transition-colors mb-3"
            >
              {article.rewritten_headline}
            </h2>

            {/* Calm Two-sentence summary with Typography Class */}
            <p className="shanti-article-body text-[#3D4552] max-w-2xl mb-4">
              {article.summary}
            </p>
          </div>

          {/* Bottom metadata & Action Controls */}
          <div className="mt-4 pt-4 border-t border-[#ECE8DC] flex flex-wrap items-center justify-between gap-3">
            {/* "Also covered by N outlets" cluster */}
            {article.also_reported_by && article.also_reported_by.length > 0 && (
              <div 
                onClick={() => onSelect(article)}
                className="cursor-pointer inline-flex items-center gap-1.5 text-xs text-[#595F69] hover:text-[#141A24] transition-colors bg-[#EFECE3] px-2.5 py-1 rounded"
              >
                <Layers className="w-3.5 h-3.5 text-[#B5651D]" />
                <span>Reported across <strong>{article.also_reported_by.length}</strong> outlets ({(article.also_reported_by || []).map(r => r?.publisher || '').filter(Boolean).slice(0, 2).join(', ')}...)</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 ml-auto">
              {/* Listen / Read Aloud Button */}
              {onListen && (
                <button
                  id="btn-listen-lead-story"
                  onClick={() => onListen(article)}
                  title="Listen to lead story read aloud (Text-to-Speech)"
                  aria-label="Listen to lead story read aloud"
                  className="px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 border border-[#D5CBB9] bg-[#FAF7F0] text-[#734011] hover:bg-[#EFE9DC] transition-all"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#B5651D]" />
                  <span>Listen</span>
                </button>
              )}

              {/* Save / Bookmark Button */}
              <button
                id="btn-save-lead-story"
                onClick={() => onToggleSave(article)}
                title={isSaved ? "Remove from saved" : "Save for later"}
                className={`px-3 py-1.5 rounded text-xs font-medium flex items-center gap-1.5 border transition-all ${
                  isSaved
                    ? 'bg-[#B5651D] text-white border-[#B5651D]'
                    : 'bg-[#FAF9F5] text-[#454B57] border-[#D8D4C7] hover:bg-[#EFECE3]'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                <span>{isSaved ? 'Saved' : 'Save story'}</span>
              </button>

              {/* View context & Original link */}
              <button
                id="btn-view-lead-story"
                onClick={() => onSelect(article)}
                className="px-3.5 py-1.5 rounded text-xs font-medium bg-[#141A24] text-[#F6F5F1] hover:bg-[#252E3E] transition-colors flex items-center gap-1.5"
              >
                <span>Read Story Brief</span>
              </button>

              <a
                href={article.canonical_url}
                target="_blank"
                rel="noopener noreferrer"
                title={`Open original canonical report on ${article.publisher}`}
                className="px-3 py-1.5 rounded text-xs font-medium text-[#454B57] hover:text-[#141A24] border border-[#D8D4C7] bg-[#FAF9F5] hover:bg-[#EFECE3] transition-colors flex items-center gap-1"
              >
                <span>Original Wire</span>
                <ExternalLink className="w-3 h-3 ml-0.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Right Column: High-Res Editorial Photography (5 cols on large screens) */}
        <div className="lg:col-span-5 order-1 lg:order-2">
          <div className="relative w-full h-64 sm:h-80 lg:h-full min-h-[240px] rounded bg-[#E8E3D5] overflow-hidden border border-[#D5D0C0]">
            {article.image_url ? (
              <img 
                src={article.image_url} 
                alt={article.rewritten_headline}
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover transition-all duration-300 ${
                  isSensitive && !revealed ? 'filter blur-xl scale-105' : 'filter-none'
                }`}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[#8C8576] font-serif text-sm">
                Shanti Editorial Archive
              </div>
            )}

            {/* Sensitive Content Blur Veil */}
            {isSensitive && !revealed && (
              <div className="absolute inset-0 bg-[#141A24]/75 sensitive-veil flex flex-col items-center justify-center p-6 text-center text-white">
                <div className="w-10 h-10 rounded-full bg-[#343D4E] flex items-center justify-center mb-2.5 text-[#E6A055]">
                  <Eye className="w-5 h-5" />
                </div>
                <span className="text-xs uppercase font-semibold tracking-wider text-[#E6A055] mb-1">
                  Sensitive News Veil
                </span>
                <p className="text-xs text-[#D1D5DB] max-w-xs mb-3">
                  This report covers tragic casualties or hazards. Image is veiled by default to avoid visual shock.
                </p>
                <button
                  id="btn-reveal-lead-image"
                  onClick={() => setRevealed(true)}
                  className="px-3 py-1.5 text-xs bg-white text-[#141A24] font-medium rounded shadow-xs hover:bg-[#EAE6DB] transition-all flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Reveal image</span>
                </button>
              </div>
            )}

            {/* Photo caption badge in bottom corner */}
            {revealed && (
              <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/60 backdrop-blur-xs rounded text-[10px] text-white/90">
                Editorial Wire Photo
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
