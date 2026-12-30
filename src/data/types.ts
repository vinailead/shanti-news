export interface FeedSeed {
  original_headline: string;
  rewritten_headline: string;
  summary: string;
  canonical_url: string;
  publisher: string;
  publisher_tier: 1 | 2;
  significance: number;
  is_constructive: boolean;
  is_mover_shaker?: boolean;
  age_hours_offset: number;
  reading_time_min: number;
  image_url: string;
  raw_cluster: string[];
}
