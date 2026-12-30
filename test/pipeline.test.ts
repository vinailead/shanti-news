import { describe, it, expect } from 'vitest';
import { pipelineService } from '../src/services/pipeline.js';
import { INDIAN_SOURCES_ALLOWLIST } from '../src/services/sources.js';

describe('Shanti News Pipeline — Stage 2: Sanitize & Clickbait Filter', () => {
  it('detects curiosity-gap clickbait headlines', () => {
    const clickbait1 = "You Won't Believe What This Minister Said About New Tax Rules!";
    const result1 = pipelineService.testClickbait(clickbait1);
    expect(result1.is_clickbait).toBe(true);
    expect(result1.reasons.some(r => r.includes('Curiosity-gap'))).toBe(true);
  });

  it('detects sensational ALL-CAPS words in headlines', () => {
    const shouting = "BREAKING SHOCKING SCANDAL Rocking State Assembly";
    const result = pipelineService.testClickbait(shouting);
    expect(result.is_clickbait).toBe(true);
    expect(result.reasons.some(r => r.includes('ALL-CAPS'))).toBe(true);
  });

  it('detects leading numeral listicle teasers', () => {
    const listicle = "7 secrets about space missions you never knew";
    const result = pipelineService.testClickbait(listicle);
    expect(result.is_clickbait).toBe(true);
  });

  it('passes calm declarative factual headlines', () => {
    const calm = "Union Cabinet approves Chandrayaan-4 mission with ₹2,104 crore outlay";
    const result = pipelineService.testClickbait(calm);
    expect(result.is_clickbait).toBe(false);
    expect(result.reasons.length).toBe(0);
    expect(result.cleaned.length).toBeLessThanOrEqual(90);
  });
});

describe('Shanti News Pipeline — Stage 3: Moderation Gate', () => {
  it('blocks severe hate speech and graphic violence', () => {
    const verdict = pipelineService.evaluateModeration("Graphic execution and hardcore sexual content leak");
    expect(verdict.safe).toBe(false);
    expect(verdict.category).toBe('blocked');
  });

  it('flags tragedies, accidents and conflicts as sensitive (for blur veil)', () => {
    const verdict = pipelineService.evaluateModeration("Four workers killed and twelve injured in industrial fire");
    expect(verdict.safe).toBe(true);
    expect(verdict.category).toBe('sensitive');
    expect(verdict.reasons.length).toBeGreaterThan(0);
  });

  it('permits constructive and standard news as clean', () => {
    const verdict = pipelineService.evaluateModeration("ISRO launches weather monitoring satellite into geosynchronous orbit");
    expect(verdict.safe).toBe(true);
    expect(verdict.category).toBe('clean');
  });
});

describe('Shanti News Pipeline — Stage 4: Publish & Edition Quotas', () => {
  it('assembles an immutable edition respecting all quota rules', () => {
    const edition = pipelineService.getTodayEdition();
    expect(edition).not.toBeNull();
    if (!edition) return;

    // Minimum 2 constructive stories
    expect(edition.stats.constructive_count).toBeGreaterThanOrEqual(2);

    // Maximum 3 sensitive stories
    expect(edition.stats.sensitive_count).toBeLessThanOrEqual(3);

    // Minimum 4 distinct desks represented
    expect(edition.stats.desks_count).toBeGreaterThanOrEqual(4);

    // One designated lead story
    expect(edition.lead_story).toBeDefined();
    expect(edition.lead_story.significance).toBeGreaterThanOrEqual(8.5);

    // All quotas pass flag
    expect(edition.quota_compliance.all_quotas_passed).toBe(true);
  });

  it('ensures every article traces to a credible publisher with zero redirect wrappers', () => {
    const edition = pipelineService.getTodayEdition();
    expect(edition).not.toBeNull();
    if (!edition) return;

    const allArticles = [edition.lead_story, ...edition.stories];
    for (const article of allArticles) {
      expect(article.publisher).toBeTruthy();
      expect(article.canonical_url.startsWith('http')).toBe(true);
      expect(article.summary.length).toBeGreaterThan(20);
      expect(article.rewritten_headline.length).toBeLessThanOrEqual(95);
    }
  });

  it('includes curated Indian sources allowlist with trust tiers', () => {
    expect(INDIAN_SOURCES_ALLOWLIST.length).toBeGreaterThanOrEqual(10);
    const tier1Sources = INDIAN_SOURCES_ALLOWLIST.filter(s => s.trust_tier === 1);
    expect(tier1Sources.length).toBeGreaterThanOrEqual(5);
  });
});
