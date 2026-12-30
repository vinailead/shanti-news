import React, { useState } from 'react';
import { Bookmark, Clock, Trash2, ExternalLink, ArrowRight, ShieldCheck, Volume2 } from 'lucide-react';
import { Article, DESK_CONFIG, Desk } from '../types.js';

interface SavedStoriesProps {
  savedArticles: Article[];
  onSelectStory: (article: Article) => void;
  onRemoveSaved: (articleId: string) => void;
  onClearAll: () => void;
  onBackToToday: () => void;
  onListen?: (article: Article) => void;
}

export const SavedStories: React.FC<SavedStoriesProps> = ({
  savedArticles,
  onSelectStory,
  onRemoveSaved,
  onClearAll,
  onBackToToday,
  onListen,
}) => {
  const [filterDesk, setFilterDesk] = useState<Desk | 'All'>('All');

  const totalReadingTime = savedArticles.reduce((acc, curr) => acc + curr.reading_time_min, 0);

  const filtered = filterDesk === 'All' 
    ? savedArticles 
    : savedArticles.filter(a => a.desk === filterDesk);

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2DFD2]">
        <div>
          <div className="flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-[#B5651D] fill-current" />
            <h2 className="shanti-section-title text-[#141A24]">
              Saved Reading List
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#5D6472] mt-1">
            Articles you've bookmarked for focused reading. Stored privately on your device.
          </p>
        </div>

        {savedArticles.length > 0 && (
          <div className="flex items-center gap-3">
            <div className="text-xs text-[#5D6472] flex items-center gap-1.5 bg-[#ECE7DC] px-3 py-1.5 rounded">
              <Clock className="w-3.5 h-3.5 text-[#B5651D]" />
              <span>{savedArticles.length} stories · ~{totalReadingTime} min read</span>
            </div>
            <button
              onClick={onClearAll}
              className="text-xs text-[#903B2B] hover:text-[#B33E2B] font-medium flex items-center gap-1 p-1.5 rounded hover:bg-[#F9ECE7] transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear all</span>
            </button>
          </div>
        )}
      </div>

      {savedArticles.length === 0 ? (
        <div className="py-16 text-center max-w-md mx-auto">
          <div className="w-12 h-12 rounded-full bg-[#EFECE3] border border-[#DCD7C8] flex items-center justify-center mx-auto mb-4 text-[#8C8575]">
            <Bookmark className="w-5 h-5" />
          </div>
          <h3 className="shanti-section-title text-[#141A24]">
            Your reading list is empty
          </h3>
          <p className="text-xs sm:text-sm text-[#5D6472] mt-1.5 mb-5 leading-relaxed">
            Click the bookmark icon on any card in today's edition to save articles here for quiet offline contemplation.
          </p>
          <button
            onClick={onBackToToday}
            className="px-4 py-2 text-xs font-semibold rounded bg-[#141A24] text-[#FAF9F5] hover:bg-[#2A3342] transition-colors inline-flex items-center gap-1.5"
          >
            <span>Browse Today’s Edition</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((article) => {
              const deskConfig = DESK_CONFIG[article.desk];

              return (
                <div
                  key={article.id}
                  className="editorial-card rounded-md p-5 flex flex-col justify-between border border-[#E2DFD2] bg-[#FAF9F6]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs mb-2">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${deskConfig.bg} ${deskConfig.color} border ${deskConfig.border}`}>
                        {article.desk}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[#555D6C] font-medium">{article.publisher}</span>
                        <button
                          onClick={() => onRemoveSaved(article.id)}
                          title="Remove from saved"
                          className="p-1 rounded text-[#8E94A0] hover:text-[#903B2B] hover:bg-[#F9ECE7] transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <h4 
                      onClick={() => onSelectStory(article)}
                      className="shanti-feed-card-title text-[#141A24] cursor-pointer hover:text-[#B5651D] transition-colors leading-snug mb-1"
                    >
                      {article.rewritten_headline}
                    </h4>

                    <p className="text-xs sm:text-sm text-[#464E5B] mt-2 line-clamp-2 leading-relaxed">
                      {article.summary}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#ECE8DC] flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => onSelectStory(article)}
                        className="text-[#B5651D] hover:underline font-medium"
                      >
                        View Story Brief
                      </button>

                      {onListen && (
                        <button
                          onClick={() => onListen(article)}
                          className="text-[#646B78] hover:text-[#734011] flex items-center gap-1 font-medium"
                          title="Listen to story read aloud"
                        >
                          <Volume2 className="w-3 h-3 text-[#B5651D]" />
                          <span>Listen</span>
                        </button>
                      )}
                    </div>

                    <a
                      href={article.canonical_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#595F69] hover:text-[#141A24] flex items-center gap-1"
                    >
                      <span>{article.publisher}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
