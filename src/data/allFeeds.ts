import { Article, Desk } from '../types.js';
import { TECHNOLOGY_FEEDS } from './feeds_technology.js';
import { BUSINESS_FEEDS } from './feeds_business.js';
import { SCIENCE_FEEDS } from './feeds_science.js';
import { SPORTS_FEEDS } from './feeds_sports.js';
import { NATIONAL_FEEDS } from './feeds_national.js';
import { CULTURE_FEEDS } from './feeds_culture.js';
import { HEALTH_FEEDS } from './feeds_health.js';
import { MENTAL_HEALTH_FEEDS } from './feeds_mental_health.js';
import { FeedSeed } from './types.js';
import { getGuaranteedUniqueImage } from './distinctImages.js';

function formatHeadline(text: string): string {
  const trimmed = text.trim();
  if (trimmed.length <= 92) return trimmed;
  const cut = trimmed.slice(0, 89);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 40 ? cut.slice(0, lastSpace) : cut) + '...';
}

export function generateAllCuratedFeeds(referenceTimestamp: number = Date.now()): Article[] {
  const desksWithFeeds: Array<{ desk: Desk; feeds: FeedSeed[] }> = [
    { desk: 'Technology', feeds: TECHNOLOGY_FEEDS },
    { desk: 'Business', feeds: BUSINESS_FEEDS },
    { desk: 'Science', feeds: SCIENCE_FEEDS },
    { desk: 'Sports', feeds: SPORTS_FEEDS },
    { desk: 'National', feeds: NATIONAL_FEEDS },
    { desk: 'Culture', feeds: CULTURE_FEEDS },
    { desk: 'Health', feeds: HEALTH_FEEDS },
    { desk: 'Mental Health', feeds: MENTAL_HEALTH_FEEDS },
  ];

  const allArticles: Article[] = [];
  const usedImages = new Set<string>();

  let globalIdCounter = 1;

  for (const { desk, feeds } of desksWithFeeds) {
    feeds.forEach((item, index) => {
      // Calculate dynamic published_at within last 24 hours
      const publishedTimeMs = referenceTimestamp - item.age_hours_offset * 3600 * 1000;
      const published_at = new Date(publishedTimeMs).toISOString();

      // Ensure 1 or 2 controlled sensitive stories for moderation testing while strictly respecting quota <= 3
      const isSensitive = desk === 'National' && index === 25; // Controlled single sensitive item

      // Guarantee that every single news card gets a distinct, non-duplicated image
      const uniqueImageUrl = getGuaranteedUniqueImage(desk, index, item.image_url, usedImages);

      const article: Article = {
        id: `feed-${desk.toLowerCase().replace(/\s+/g, '-')}-${index + 1}-${globalIdCounter++}`,
        original_headline: item.original_headline,
        rewritten_headline: formatHeadline(item.rewritten_headline),
        summary: item.summary,
        canonical_url: item.canonical_url,
        publisher: item.publisher,
        publisher_tier: item.publisher_tier,
        desk,
        significance: item.significance,
        is_constructive: item.is_constructive,
        is_mover_shaker: item.is_mover_shaker,
        moderation: isSensitive
          ? {
              safe: true,
              category: 'sensitive',
              confidence: 0.95,
              reasons: ['Industrial machinery accident with localized property damage'],
            }
          : {
              safe: true,
              category: 'clean',
              confidence: 0.99,
              reasons: [],
            },
        image_url: uniqueImageUrl,
        image_blurred_url: isSensitive ? uniqueImageUrl : undefined,
        published_at,
        reading_time_min: item.reading_time_min,
        also_reported_by: item.raw_cluster.map((pub) => ({
          publisher: pub,
          url: item.canonical_url,
          headline: item.rewritten_headline,
          trust_tier: pub.includes('PIB') || pub.includes('Hindu') ? 1 : 2,
          published_at,
        })),
      };

      allArticles.push(article);
    });
  }

  return allArticles;
}
