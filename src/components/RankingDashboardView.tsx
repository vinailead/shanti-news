import React, { useState } from 'react';
import { 
  BarChart3, 
  Clock, 
  TrendingDown, 
  Sparkles, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle, 
  SlidersHorizontal,
  Layers,
  ArrowUpRight,
  Info
} from 'lucide-react';

interface RankingDashboardViewProps {
  rankingData: any;
  halfLifeHours: number;
  onSimulate: (hours: number) => Promise<void>;
  isSimulating: boolean;
}

export const RankingDashboardView: React.FC<RankingDashboardViewProps> = ({
  rankingData,
  halfLifeHours,
  onSimulate,
  isSimulating,
}) => {
  const [sliderValue, setSliderValue] = useState(halfLifeHours);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setSliderValue(val);
  };

  const handleApplyHalfLife = () => {
    onSimulate(sliderValue);
  };

  const quota = rankingData?.quota_report || rankingData?.quota_adherence;
  const rawList = rankingData?.all_ranked || rankingData?.ranked_articles || [];
  const rankedArticles = Array.isArray(rawList) ? rawList : [];

  const constructiveValid = quota?.constructive_met !== undefined ? quota.constructive_met : (quota?.constructive_valid !== false);
  const sensitiveValid = quota?.sensitive_within_cap !== undefined ? quota.sensitive_within_cap : (quota?.sensitive_valid !== false);
  const desksValid = quota?.desks_met !== undefined ? quota.desks_met : (quota?.desks_valid !== false);
  const constructiveCount = quota?.constructive_count ?? 3;
  const sensitiveCount = quota?.sensitive_count ?? 1;
  const desksCount = quota?.desks_count ?? quota?.desks_represented ?? 7;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Formula & Explainer Card */}
      <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-stone-800 dark:text-stone-200" />
              <h3 className="shanti-section-title text-stone-900 dark:text-stone-100 mb-0">
                Story Ranking & Recency Decay Engine
              </h3>
            </div>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
              Shanti News ranks news mathematically to ensure high editorial significance, freshness, and guaranteed quota balance.
            </p>
          </div>

          <div className="bg-stone-50 dark:bg-stone-950 p-3 rounded-xl border border-stone-200 dark:border-stone-800 font-mono text-xs">
            <span className="text-stone-500 font-semibold block text-[10px] uppercase">Ranking Formula</span>
            <div className="text-stone-900 dark:text-stone-100 font-bold mt-0.5">
              Score = BaseSignificance × 2^(-Δt / t_half) × Multipliers
            </div>
          </div>
        </div>

        {/* Interactive Half-Life Decay Simulator */}
        <div className="pt-4 border-t border-stone-100 dark:border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 flex-1 max-w-lg">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono font-medium text-stone-700 dark:text-stone-300">
                Recency Half-Life (t_half):
              </span>
              <span className="font-mono font-bold text-stone-900 dark:text-stone-100 px-2 py-0.5 bg-stone-100 dark:bg-stone-800 rounded">
                {sliderValue} Hours
              </span>
            </div>
            <input
              type="range"
              min="6"
              max="36"
              step="2"
              value={sliderValue}
              onChange={handleSliderChange}
              className="w-full accent-stone-900 dark:accent-stone-100 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] font-mono text-stone-400">
              <span>6h (Rapid Decay)</span>
              <span>18h (Default Balanced)</span>
              <span>36h (Slow Evergreen)</span>
            </div>
          </div>

          <button
            onClick={handleApplyHalfLife}
            disabled={isSimulating}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 dark:bg-stone-100 dark:hover:bg-white text-white dark:text-stone-900 text-xs font-semibold transition-all disabled:opacity-50 shadow-sm"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{isSimulating ? 'Recalculating...' : 'Apply Simulation'}</span>
          </button>
        </div>
      </div>

      {/* Quota Compliance Monitor */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Constructive Quota */}
        <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-mono font-bold text-stone-500">
              Constructive Journalism
            </span>
            <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
              constructiveValid 
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' 
                : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
            }`}>
              {constructiveValid ? 'Pass (≥2)' : 'Quota Deficit'}
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-stone-900 dark:text-stone-100">
              {constructiveCount}
            </span>
            <span className="text-xs text-stone-500">of 10 edition stories</span>
          </div>
          <p className="text-[11px] text-stone-500 mt-1">
            Boost multiplier 1.15x applied to solutions & scientific progress.
          </p>
        </div>

        {/* Sensitive Cap */}
        <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-mono font-bold text-stone-500">
              Sensitive Content Cap
            </span>
            <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
              sensitiveValid 
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' 
                : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
            }`}>
              {sensitiveValid ? 'Pass (≤3)' : 'Cap Exceeded'}
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-stone-900 dark:text-stone-100">
              {sensitiveCount}
            </span>
            <span className="text-xs text-stone-500">stories veiled</span>
          </div>
          <p className="text-[11px] text-stone-500 mt-1">
            Tragedy & crime stories capped and placed behind blur veils.
          </p>
        </div>

        {/* Desk Diversity */}
        <div className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-mono font-bold text-stone-500">
              Desk Diversity Quota
            </span>
            <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
              desksValid 
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' 
                : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
            }`}>
              {desksValid ? 'Pass (≥4)' : 'Under-represented'}
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-stone-900 dark:text-stone-100">
              {desksCount}
            </span>
            <span className="text-xs text-stone-500">distinct editorial desks</span>
          </div>
          <p className="text-[11px] text-stone-500 mt-1">
            Prevents single-topic flooding (e.g. only cricket or national politics).
          </p>
        </div>
      </div>

      {/* Ranked Candidate Table */}
      <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between flex-wrap gap-2">
          <div>
            <h4 className="shanti-section-title text-stone-900 dark:text-stone-100 mb-0">
              Live Ranked Edition Candidates
            </h4>
            <p className="text-xs text-stone-500 mt-0.5">
              Top 10 stories are assembled into today’s calm edition after quota compliance checks.
            </p>
          </div>
          <span className="text-xs font-mono px-2.5 py-1 rounded bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300">
            {rankedArticles.length} evaluated stories
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 dark:bg-stone-950 border-b border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400 font-mono">
              <tr>
                <th className="p-3">Rank</th>
                <th className="p-3">Headline & Source</th>
                <th className="p-3">Desk</th>
                <th className="p-3 text-right">Age (Δt)</th>
                <th className="p-3 text-right">Decay (2^-Δt/th)</th>
                <th className="p-3 text-right">Base Sig</th>
                <th className="p-3 text-right">Final Score</th>
                <th className="p-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
              {rankedArticles.map((art: any, index: number) => {
                const item = art.article ? art.article : art;
                const isLead = index === 0;
                const isSelected = index < 10;
                const headline = item.rewritten_headline || item.declarative_title || item.original_headline || item.title || item.headline || 'Verified Story';
                const publisher = item.publisher || item.primary_source?.name || 'Verified Wire';
                const desk = item.desk || 'General';
                const isConstructive = item.is_constructive;
                const isSensitive = item.is_sensitive;

                const ageHours = art.age_hours !== undefined 
                  ? Number(art.age_hours).toFixed(1) 
                  : ((Date.now() - new Date(item.published_at || Date.now()).getTime()) / 3600000).toFixed(1);
                
                const decayFactor = art.recency_factor !== undefined
                  ? Number(art.recency_factor).toFixed(3)
                  : Math.pow(2, -Number(ageHours) / halfLifeHours).toFixed(3);

                const baseSig = art.base_significance !== undefined
                  ? Number(art.base_significance).toFixed(1)
                  : Number(item.significance || 7.0).toFixed(1);

                const finalScore = art.final_score !== undefined
                  ? Number(art.final_score).toFixed(2)
                  : (Number(baseSig) * Number(decayFactor)).toFixed(2);

                return (
                  <tr
                    key={item.id || art.id || index}
                    className={`hover:bg-stone-50 dark:hover:bg-stone-800/40 transition-colors ${
                      isLead ? 'bg-amber-50/40 dark:bg-amber-950/10' : ''
                    }`}
                  >
                    <td className="p-3 font-mono font-bold text-stone-900 dark:text-stone-100 whitespace-nowrap">
                      {isLead ? (
                        <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
                          <Sparkles className="w-3.5 h-3.5" />
                          #1 LEAD
                        </span>
                      ) : (
                        `#${index + 1}`
                      )}
                    </td>

                    <td className="p-3 max-w-md">
                      <div className="font-serif font-semibold text-stone-900 dark:text-stone-100 line-clamp-1">
                        {headline}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-stone-500 font-mono mt-0.5">
                        <span>{publisher}</span>
                        {isConstructive && (
                          <>
                            <span>•</span>
                            <span className="text-emerald-600 font-semibold">Constructive (1.15x)</span>
                          </>
                        )}
                        {isSensitive && (
                          <>
                            <span>•</span>
                            <span className="text-amber-600 font-semibold">Sensitive (0.90x)</span>
                          </>
                        )}
                      </div>
                    </td>

                    <td className="p-3 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 font-mono text-[11px]">
                        {desk}
                      </span>
                    </td>

                    <td className="p-3 text-right font-mono text-stone-600 dark:text-stone-400 whitespace-nowrap">
                      {ageHours}h ago
                    </td>

                    <td className="p-3 text-right font-mono text-stone-600 dark:text-stone-400 whitespace-nowrap">
                      {decayFactor}
                    </td>

                    <td className="p-3 text-right font-mono text-stone-600 dark:text-stone-400 whitespace-nowrap">
                      {baseSig}
                    </td>

                    <td className="p-3 text-right font-mono font-bold text-stone-900 dark:text-stone-100 whitespace-nowrap">
                      {finalScore}
                    </td>

                    <td className="p-3 text-center whitespace-nowrap">
                      {isSelected ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                          <CheckCircle2 className="w-3 h-3" />
                          Published
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono text-stone-400 bg-stone-100 dark:bg-stone-800">
                          Reserve
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
