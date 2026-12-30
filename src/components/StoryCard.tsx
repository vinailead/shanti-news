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
import { formatStoryDate, formatStoryTimeAgo } from '../utils/date.js';

interface StoryCardProps {
  article: Article;
  onSelect: (article: Article) => void;
  isSaved: boolean;
  onToggleSave: (article: Article) => void;
  sensitiveDefaultVeiled: boolean;
  isWide?: boolean;
  onListen?: (article: Article) => void;
}

export const StoryCard: React.FC<StoryCardProps> = ({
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

  const storyDateStr = formatStoryDate(article.published_at);
  const storyTimeAgo = formatStoryTimeAgo(article.published_at);

  return (
    <article 
      id={`story-card-${article.id}`}
      className="group editorial-card rounded-lg overflow-hidden flex flex-col justify-between h-full bg-[#FAF9F5] border border-[#E2DFD2] transition-all duration-200 hover:shadow-md hover:border-[#D1CBB8]"
    >
      <div>
        {/* Top desk accent line */}
        <div 
          className="h-1 w-full"
          style={{ backgroundColor: deskConfig.accent }}
        />

        {/* Uniform 16:10 Editorial Photography Banner */}
        {article.image_url && (
          <div className="relative w-full aspect-[16/10] bg-[#ECE7DC] overflow-hidden border-b border-[#ECE8DC]">
            <img
              src={article.image_url}
              alt={article.rewritten_headline}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-103 ${
                isSensitive && !revealed ? 'filter blur-lg scale-105' : 'filter-none'
              }`}
              loading="lazy"
            />

            {isSensitive && !revealed && (
              <div className="absolute inset-0 bg-[#141A24]/80 sensitive-veil flex flex-col items-center justify-center p-3 text-center text-white">
                <span className="text-[10px] uppercase font-semibold text-[#E6A055] mb-1.5 tracking-wider">
                  Sensitive Image Veiled
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setRevealed(true);
                  }}
                  className="px-2.5 py-1 text-[11px] bg-white text-[#141A24] font-medium rounded flex items-center gap-1 shadow-xs hover:bg-[#F3EFE6] transition-colors"
                >
                  <Eye className="w-3 h-3" />
                  <span>Reveal</span>
                </button>
              </div>
            )}
          </div>
        )}

        <div className="p-5 flex-1 flex flex-col justify-between">
          <div>
            {/* Eyebrow: Desk Badge, Publisher & Trust Verification */}
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span 
                  className={`px-2 py-0.5 rounded text-[10.5px] font-semibold tracking-wider uppercase ${deskConfig.bg} ${deskConfig.color} border ${deskConfig.border}`}
                >
                  {article.desk}
                </span>

                <span className="text-xs font-semibold text-[#1C232E] flex items-center gap-1">
                  {article.publisher}
                  <ShieldCheck className="w-3 h-3 text-[#2E6B34]" title="Verified Credible Publisher" />
                </span>
              </div>

              {article.is_constructive && (
                <span className="inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#EDF6EE] text-[#2E6B34] border border-[#C2E2C6]">
                  <Sparkles className="w-2.5 h-2.5" />
                  <span>Constructive</span>
                </span>
              )}
            </div>

            {/* Distinct Authoritative Editorial Headline (Lora Serif Bold) - Fixed 2-line height */}
            <div className="h-[3.25rem] mb-2.5 overflow-hidden">
              <h3 
                onClick={() => onSelect(article)}
                className="shanti-feed-card-title text-[#141A24] cursor-pointer group-hover:text-[#B5651D] transition-colors line-clamp-2"
                title={article.rewritten_headline}
              >
                {article.rewritten_headline}
              </h3>
            </div>

            {/* Distinct Readable Content Summary (Inter Sans-Serif) - Fixed height prevents layout drift */}
            <div className="h-[4.25rem] mb-3 overflow-hidden">
              <p className="shanti-card-body line-clamp-3">
                {article.summary}
              </p>
            </div>

            {/* Discreet, Subtle Metadata (Day, Date, Hours Ago - 11px Inter) */}
            <div className="flex items-center gap-1.5 text-[11px] text-[#64748B] pt-2.5 border-t border-[#F0ECE1]">
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3 h-3 text-[#94A3B8]" />
                <span>{storyDateStr}</span>
              </span>
              <span className="text-[#CBD5E1]">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3 text-[#94A3B8]" />
                <span>{storyTimeAgo}</span>
              </span>
              <span className="text-[#CBD5E1]">·</span>
              <span>{article.reading_time_min}m read</span>
            </div>
          </div>
        </div>
      </div>

      {/* Card Footer: Standardized Padding, Outlets / Wire Verification & Actions */}
      <div className="px-5 py-3.5 border-t border-[#ECE8DC] flex items-center justify-between gap-2 bg-[#F6F4EE]">
        {/* Also reported by cluster */}
        {article.also_reported_by && article.also_reported_by.length > 0 ? (
          <button
            onClick={() => onSelect(article)}
            className="text-[11px] text-[#595F69] hover:text-[#141A24] flex items-center gap-1.5 transition-colors text-left font-medium"
          >
            <Layers className="w-3 h-3 text-[#B5651D]" />
            <span>Across {article.also_reported_by.length} outlets</span>
          </button>
        ) : (
          <div className="text-[11px] text-[#717680] flex items-center gap-1 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2E6B34]"></span>
            <span>Verified 24h wire</span>
          </div>
        )}

        <div className="flex items-center gap-1">
          {onListen && (
            <button
              onClick={() => onListen(article)}
              title="Listen to story read aloud"
              aria-label="Listen to story read aloud"
              className="p-1.5 rounded text-[#6A717E] hover:text-[#734011] hover:bg-[#ECE8DC] transition-colors"
            >
              <Volume2 className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            onClick={() => onToggleSave(article)}
            title={isSaved ? "Remove from saved" : "Save for later"}
            className={`p-1.5 rounded transition-all ${
              isSaved
                ? 'text-[#B5651D] bg-[#FAF2E6]'
                : 'text-[#6A717E] hover:text-[#141A24] hover:bg-[#ECE8DC]'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
          </button>

          <a
            href={article.canonical_url}
            target="_blank"
            rel="noopener noreferrer"
            title={`Read original story on ${article.publisher}`}
            className="p-1.5 rounded text-[#6A717E] hover:text-[#141A24] hover:bg-[#ECE8DC] transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </article>
  );
};
