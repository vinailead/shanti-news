import { describe, it, expect } from 'vitest';
import { rankArticlesForEdition } from '../src/services/ranking.js';
import { Article } from '../src/types.js';

const mockArticles: Article[] = [
  {
    id: 'story-1',
    original_headline: 'ISRO Gaganyaan Life Support System Passes Full-Duration Thermal Test',
    rewritten_headline: 'ISRO Gaganyaan Life Support System Passes Full-Duration Thermal Test',
    summary: 'ISRO engineers completed critical endurance trials for the human spaceflight crew module.',
    desk: 'Science',
    publisher: 'ISRO Media',
    publisher_tier: 1,
    published_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString(), // 2 hours old
    canonical_url: 'https://isro.gov.in/test1',
    reading_time_min: 3,
    significance: 9.2,
    is_constructive: true,
    moderation: { safe: true, category: 'clean', confidence: 0.99, reasons: [] },
    also_reported_by: [],
  },
  {
    id: 'story-2',
    original_headline: 'RBI Maintains Repo Rate at 6.5 Percent Highlighting Rural Demand',
    rewritten_headline: 'RBI Maintains Repo Rate at 6.5 Percent Highlighting Rural Demand',
    summary: 'Monetary Policy Committee voted unanimously to maintain status quo.',
    desk: 'Business',
    publisher: 'Livemint',
    publisher_tier: 2,
    published_at: new Date(Date.now() - 1 * 3600 * 1000).toISOString(), // 1 hour old
    canonical_url: 'https://livemint.com/rbi',
    reading_time_min: 4,
    significance: 8.8,
    is_constructive: false,
    moderation: { safe: true, category: 'clean', confidence: 0.98, reasons: [] },
    also_reported_by: [],
  },
  {
    id: 'story-3',
    original_headline: 'Supreme Court Mandates Carbon Neutrality Audits for Coastal Expressways',
    rewritten_headline: 'Supreme Court Mandates Carbon Neutrality Audits for Coastal Expressways',
    summary: 'Apex court directive aims to protect fragile mangrove corridors in Western Ghats.',
    desk: 'National',
    publisher: 'The Hindu',
    publisher_tier: 1,
    published_at: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    canonical_url: 'https://thehindu.com/sc-audit',
    reading_time_min: 4,
    significance: 8.9,
    is_constructive: true,
    moderation: { safe: true, category: 'clean', confidence: 0.98, reasons: [] },
    also_reported_by: [],
  },
  {
    id: 'story-4',
    original_headline: 'Odisha Fisherfolk Cooperative Restores 400 Hectares of Mangroves',
    rewritten_headline: 'Odisha Fisherfolk Cooperative Restores 400 Hectares of Mangroves',
    summary: 'Community-led restoration in Kendrapara achieves 91% mangrove sapling survival.',
    desk: 'Culture',
    publisher: 'Down To Earth',
    publisher_tier: 1,
    published_at: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
    canonical_url: 'https://downtoearth.org.in/mangrove',
    reading_time_min: 4,
    significance: 8.4,
    is_constructive: true,
    moderation: { safe: true, category: 'clean', confidence: 0.99, reasons: [] },
    also_reported_by: [],
  },
  {
    id: 'story-5',
    original_headline: 'Cyclone Alert: IMD Tracks Deep Depression in Bay of Bengal with Wind Shear',
    rewritten_headline: 'Cyclone Alert: IMD Tracks Deep Depression in Bay of Bengal with Wind Shear',
    summary: 'Disaster response teams pre-positioned across northern Andhra and southern Odisha.',
    desk: 'National',
    publisher: 'PTI',
    publisher_tier: 1,
    published_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    canonical_url: 'https://ptinews.com/cyclone',
    reading_time_min: 3,
    significance: 8.5,
    is_constructive: false,
    moderation: { safe: true, category: 'sensitive', confidence: 0.92, reasons: ['Natural hazard / disaster threat'] },
    also_reported_by: [],
  },
  {
    id: 'story-6',
    original_headline: 'Semiconductor Fabrication Unit in Sanand Begins Cleanroom Tool Installation',
    rewritten_headline: 'Semiconductor Fabrication Unit in Sanand Begins Cleanroom Tool Installation',
    summary: 'Trial wafer runs scheduled for early next quarter following cleanroom validation.',
    desk: 'Technology',
    publisher: 'Inc42',
    publisher_tier: 2,
    published_at: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
    canonical_url: 'https://inc42.com/semi',
    reading_time_min: 3,
    significance: 8.6,
    is_constructive: true,
    moderation: { safe: true, category: 'clean', confidence: 0.98, reasons: [] },
    also_reported_by: [],
  },
  {
    id: 'story-7',
    original_headline: 'AIIMS Trials Indigenous Rapid Diagnostic Kit for Scrub Typhus Detection',
    rewritten_headline: 'AIIMS Trials Indigenous Rapid Diagnostic Kit for Scrub Typhus Detection',
    summary: 'Clinical trial shows 98.4% diagnostic sensitivity within 15 minutes.',
    desk: 'Health',
    publisher: 'The Indian Express',
    publisher_tier: 1,
    published_at: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
    canonical_url: 'https://indianexpress.com/typhus',
    reading_time_min: 3,
    significance: 8.7,
    is_constructive: true,
    moderation: { safe: true, category: 'clean', confidence: 0.99, reasons: [] },
    also_reported_by: [],
  },
  {
    id: 'story-8',
    original_headline: 'Old Story from 48 Hours Ago on Agricultural Credit Subsidy',
    rewritten_headline: 'Old Story from 48 Hours Ago on Agricultural Credit Subsidy',
    summary: 'Older policy story with high raw significance but older timestamp.',
    desk: 'Business',
    publisher: 'The Hindu',
    publisher_tier: 1,
    published_at: new Date(Date.now() - 48 * 3600 * 1000).toISOString(), // 48 hours old
    canonical_url: 'https://thehindu.com/old',
    reading_time_min: 4,
    significance: 9.5, // High initial significance
    is_constructive: false,
    moderation: { safe: true, category: 'clean', confidence: 0.98, reasons: [] },
    also_reported_by: [],
  },
];

describe('Shanti News Story Ranking Algorithm', () => {
  it('applies recency decay: an older story has lower final score than fresh story of similar significance', () => {
    const result = rankArticlesForEdition(mockArticles, { halfLifeHours: 18 });
    const freshStoryScored = result.all_ranked.find(s => s.article.id === 'story-1')!;
    const oldStoryScored = result.all_ranked.find(s => s.article.id === 'story-8')!;

    expect(freshStoryScored.recency_factor).toBeGreaterThan(oldStoryScored.recency_factor);
    // 48 hours is more than 2.5 half-lives (18h), recency factor should be < 0.20
    expect(oldStoryScored.recency_factor).toBeLessThan(0.25);
    expect(freshStoryScored.final_score).toBeGreaterThan(oldStoryScored.final_score);
  });

  it('selects an appropriate lead story adhering to significance criteria', () => {
    const result = rankArticlesForEdition(mockArticles);
    expect(result.lead_story).toBeDefined();
    expect(result.lead_story.significance).toBeGreaterThanOrEqual(8.0);
    expect(result.lead_story.moderation.category).not.toBe('blocked');
  });

  it('strictly satisfies desk quotas and minimum constructive journalism standards', () => {
    const result = rankArticlesForEdition(mockArticles, {
      minConstructive: 2,
      maxSensitive: 3,
      minDesks: 4,
    });

    const report = result.quota_report;
    expect(report.constructive_met).toBe(true);
    expect(report.constructive_count).toBeGreaterThanOrEqual(2);
    expect(report.sensitive_within_cap).toBe(true);
    expect(report.sensitive_count).toBeLessThanOrEqual(3);
    expect(report.desks_met).toBe(true);
    expect(report.desks_count).toBeGreaterThanOrEqual(4);
    expect(report.all_quotas_passed).toBe(true);
  });
});
