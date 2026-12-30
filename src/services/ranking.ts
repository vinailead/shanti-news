import { Article, Desk } from '../types.js';

export interface RankingOptions {
  halfLifeHours?: number;       // Default: 18 hours
  tier1Boost?: number;          // Default: 1.05
  constructiveBoost?: number;   // Default: 1.04
  minDesks?: number;            // Default: 4
  minConstructive?: number;     // Default: 2
  maxSensitive?: number;        // Default: 3
  targetEditionSize?: number;   // Default: 10
  referenceTime?: string | Date;// Reference timestamp for reproducible scoring / tests
}

export interface ScoredArticle {
  article: Article;
  base_significance: number;
  age_hours: number;
  recency_factor: number;
  tier_boost: number;
  constructive_boost: number;
  final_score: number;
  rank: number;
}

export interface QuotaReport {
  constructive_met: boolean;
  sensitive_within_cap: boolean;
  desks_met: boolean;
  all_quotas_passed: boolean;
  total_stories: number;
  constructive_count: number;
  sensitive_count: number;
  desks_count: number;
  desks_distribution: Record<Desk, number>;
}

export interface RankingResult {
  lead_story: Article;
  stories: Article[];
  all_ranked: ScoredArticle[];
  quota_report: QuotaReport;
}

/**
 * Story Ranking Algorithm for Shanti News Ingest Pipeline
 * - Scores candidates based on editorial significance (1-10)
 * - Applies mathematical recency decay: 2^(-age_hours / half_life)
 * - Applies credibility and constructive solution weights
 * - Strictly enforces edition quotas (≥2 constructive, ≤3 sensitive, ≥4 desks)
 * - Re-ranks with desk interleaving to prevent domain clustering
 */
export function rankArticlesForEdition(
  candidates: Article[],
  options: RankingOptions = {}
): RankingResult {
  if (!candidates || candidates.length === 0) {
    throw new Error('Ranking algorithm received empty candidates list.');
  }

  const {
    halfLifeHours = 18,
    tier1Boost = 1.05,
    constructiveBoost = 1.04,
    minDesks = 4,
    minConstructive = 2,
    maxSensitive = 3,
    targetEditionSize = 10,
    referenceTime = new Date(),
  } = options;

  const nowMs = new Date(referenceTime).getTime();

  // 1. Calculate raw significance + recency decay + multipliers for all candidates
  const scoredPool: ScoredArticle[] = candidates.map((article) => {
    const pubTime = new Date(article.published_at).getTime();
    const ageHours = Math.max(0, (nowMs - pubTime) / (1000 * 60 * 60));
    
    // Half-life recency decay factor: 2^(-age / half_life)
    const recencyFactor = Math.pow(2, -ageHours / halfLifeHours);

    // Multipliers
    const tierMultiplier = article.publisher_tier === 1 ? tier1Boost : 1.0;
    const constructiveMultiplier = article.is_constructive ? constructiveBoost : 1.0;
    const moverShakerMultiplier = article.is_mover_shaker ? 1.06 : 1.0;

    // Final score rounded to 3 decimal places
    const finalScore = Number(
      (article.significance * recencyFactor * tierMultiplier * constructiveMultiplier * moverShakerMultiplier).toFixed(3)
    );

    return {
      article,
      base_significance: article.significance,
      age_hours: Number(ageHours.toFixed(2)),
      recency_factor: Number(recencyFactor.toFixed(3)),
      tier_boost: tierMultiplier,
      constructive_boost: constructiveMultiplier,
      final_score: finalScore,
      rank: 0,
    };
  });

  // Sort pool strictly by final score descending
  scoredPool.sort((a, b) => b.final_score - a.final_score);
  scoredPool.forEach((item, idx) => {
    item.rank = idx + 1;
  });

  // 2. Select the Lead Story:
  // Prefer the highest-scoring 24h fresh article with significance >= 8.0 and unblocked moderation
  let leadIndex = scoredPool.findIndex(
    (item) => item.age_hours <= 24 && item.base_significance >= 8.0 && item.article.moderation.category !== 'blocked'
  );
  if (leadIndex === -1) {
    leadIndex = scoredPool.findIndex(
      (item) => item.base_significance >= 8.0 && item.article.moderation.category !== 'blocked'
    );
  }
  if (leadIndex === -1) {
    leadIndex = 0;
  }

  const leadScored = scoredPool[leadIndex];
  const leadArticle = leadScored.article;

  // Remaining pool for digest selection (preferring 24h fresh stories)
  let remainingPool = scoredPool.filter((_, idx) => idx !== leadIndex);
  const freshRemaining = remainingPool.filter((item) => item.age_hours <= 24);
  if (freshRemaining.length >= Math.min(targetEditionSize - 1, 4)) {
    remainingPool = freshRemaining;
  }

  // 3. Selection with Quota Constraints:
  // Target total stories = targetEditionSize (including lead)
  const requiredDigestCount = Math.min(targetEditionSize - 1, remainingPool.length);

  // Initial candidate set
  const selectedDigest: ScoredArticle[] = [];
  const unselectedDigest: ScoredArticle[] = [...remainingPool];

  // Helper to check quotas with current selections (including lead)
  const getCounts = (digest: ScoredArticle[]) => {
    const all = [leadArticle, ...digest.map((s) => s.article)];
    const constructive = all.filter((a) => a.is_constructive).length;
    const sensitive = all.filter((a) => a.moderation.category === 'sensitive').length;
    const desks = new Set(all.map((a) => a.desk));
    return { constructive, sensitive, desks };
  };

  // Greedily pick top-scoring candidates that don't violate the sensitive cap
  for (let i = 0; i < unselectedDigest.length && selectedDigest.length < requiredDigestCount; i++) {
    const candidate = unselectedDigest[i];
    const isSensitive = candidate.article.moderation.category === 'sensitive';
    const currentSensitive = [leadArticle, ...selectedDigest.map((s) => s.article)].filter(
      (a) => a.moderation.category === 'sensitive'
    ).length;

    if (isSensitive && currentSensitive >= maxSensitive) {
      continue; // Skip to avoid violating sensitive cap
    }

    selectedDigest.push(candidate);
    unselectedDigest.splice(i, 1);
    i--; // Adjust index after splice
  }

  // Quota Fix 1: Ensure minimum constructive stories
  let counts = getCounts(selectedDigest);
  if (counts.constructive < minConstructive) {
    const needed = minConstructive - counts.constructive;
    for (let k = 0; k < needed; k++) {
      const constructiveCandidateIdx = unselectedDigest.findIndex(
        (cand) => cand.article.is_constructive
      );
      if (constructiveCandidateIdx !== -1) {
        // Swap out the lowest scoring non-constructive story that isn't vital for desk count
        const swapOutIdx = [...selectedDigest]
          .reverse()
          .findIndex((cand) => !cand.article.is_constructive);

        if (swapOutIdx !== -1) {
          const actualSwapOutIdx = selectedDigest.length - 1 - swapOutIdx;
          const candidate = unselectedDigest.splice(constructiveCandidateIdx, 1)[0];
          const removed = selectedDigest.splice(actualSwapOutIdx, 1, candidate)[0];
          unselectedDigest.push(removed);
        }
      }
    }
  }

  // Quota Fix 2: Ensure minimum desk diversity (≥ minDesks)
  counts = getCounts(selectedDigest);
  if (counts.desks.size < minDesks) {
    // Find unrepresented desks available in the pool
    for (const cand of unselectedDigest) {
      if (counts.desks.size >= minDesks) break;
      if (!counts.desks.has(cand.article.desk)) {
        // Find a duplicate desk in selectedDigest to swap out
        const deskCounts: Record<string, number> = {};
        [leadArticle, ...selectedDigest.map((s) => s.article)].forEach((a) => {
          deskCounts[a.desk] = (deskCounts[a.desk] || 0) + 1;
        });

        // Find candidate in selectedDigest whose desk has > 1 story
        const swapOutIdx = [...selectedDigest]
          .reverse()
          .findIndex((s) => deskCounts[s.article.desk] > 1);

        if (swapOutIdx !== -1) {
          const actualIdx = selectedDigest.length - 1 - swapOutIdx;
          const removed = selectedDigest.splice(actualIdx, 1, cand)[0];
          counts.desks.add(cand.article.desk);
        }
      }
    }
  }

  // Quota Fix 3: Re-verify sensitive cap
  counts = getCounts(selectedDigest);
  if (counts.sensitive > maxSensitive) {
    // Remove excess sensitive stories in favor of top clean stories
    while (counts.sensitive > maxSensitive) {
      const sensIdx = selectedDigest.findIndex(
        (s) => s.article.moderation.category === 'sensitive'
      );
      const cleanIdx = unselectedDigest.findIndex(
        (s) => s.article.moderation.category !== 'sensitive'
      );
      if (sensIdx !== -1 && cleanIdx !== -1) {
        const cleanCand = unselectedDigest.splice(cleanIdx, 1)[0];
        selectedDigest.splice(sensIdx, 1, cleanCand);
        counts = getCounts(selectedDigest);
      } else {
        break;
      }
    }
  }

  // 4. Desk Interleaving (prevent 2 adjacent stories from having identical desk where possible)
  const finalStories: Article[] = [];
  const digestQueue = [...selectedDigest].sort((a, b) => b.final_score - a.final_score);

  while (digestQueue.length > 0) {
    const lastDesk = finalStories.length === 0 ? leadArticle.desk : finalStories[finalStories.length - 1].desk;
    
    // Look for first story with a different desk
    let nextIdx = digestQueue.findIndex((item) => item.article.desk !== lastDesk);
    if (nextIdx === -1) {
      // If none, take the top remaining
      nextIdx = 0;
    }

    finalStories.push(digestQueue.splice(nextIdx, 1)[0].article);
  }

  // 5. Build final quota report
  const allFinalArticles = [leadArticle, ...finalStories];
  const finalConstructive = allFinalArticles.filter((a) => a.is_constructive).length;
  const finalSensitive = allFinalArticles.filter((a) => a.moderation.category === 'sensitive').length;
  
  const desksDist: Record<Desk, number> = {
    National: 0,
    Business: 0,
    Technology: 0,
    Science: 0,
    Sports: 0,
    Culture: 0,
    Health: 0,
    'Mental Health': 0,
  };
  for (const a of allFinalArticles) {
    desksDist[a.desk] = (desksDist[a.desk] || 0) + 1;
  }
  const uniqueDesksCount = Object.values(desksDist).filter((c) => c > 0).length;

  const quotaReport: QuotaReport = {
    constructive_met: finalConstructive >= minConstructive,
    sensitive_within_cap: finalSensitive <= maxSensitive,
    desks_met: uniqueDesksCount >= minDesks,
    all_quotas_passed:
      finalConstructive >= minConstructive &&
      finalSensitive <= maxSensitive &&
      uniqueDesksCount >= minDesks,
    total_stories: allFinalArticles.length,
    constructive_count: finalConstructive,
    sensitive_count: finalSensitive,
    desks_count: uniqueDesksCount,
    desks_distribution: desksDist,
  };

  return {
    lead_story: leadArticle,
    stories: finalStories,
    all_ranked: scoredPool,
    quota_report: quotaReport,
  };
}
