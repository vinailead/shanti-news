export type Desk = 
  | 'National'
  | 'Business'
  | 'Technology'
  | 'Science'
  | 'Sports'
  | 'Culture'
  | 'Health'
  | 'Mental Health';

export type TrustTier = 1 | 2 | 3;

export type ModerationCategory = 'clean' | 'sensitive' | 'blocked';

export interface ModerationVerdict {
  safe: boolean;
  category: ModerationCategory;
  reasons: string[];
  confidence: number;
}

export interface Source {
  id: string;
  name: string;
  feed_url: string;
  desks: Desk[];
  trust_tier: TrustTier;
  region: string;
  website_url?: string;
  active: boolean;
  last_status?: 'ok' | 'error';
  last_item_count?: number;
}

export interface RelatedCoverage {
  publisher: string;
  url: string;
  headline: string;
  trust_tier: TrustTier;
  published_at?: string;
}

export interface Article {
  id: string;
  original_headline: string;
  rewritten_headline: string;
  summary: string;
  canonical_url: string;
  publisher: string;
  publisher_tier: TrustTier;
  desk: Desk;
  significance: number; // 1 to 10
  is_constructive: boolean; // Science, culture, achievement, progress
  moderation: ModerationVerdict;
  image_url?: string;
  image_blurred_url?: string;
  published_at: string;
  also_reported_by: RelatedCoverage[];
  reading_time_min: number;
  is_mover_shaker?: boolean;
}

export interface EditionQuotaCompliance {
  constructive_met: boolean; // >= 2 constructive stories
  sensitive_within_cap: boolean; // <= 3 sensitive stories
  desks_met: boolean; // >= 4 distinct desks
  all_quotas_passed: boolean;
}

export interface Edition {
  id: string;
  date: string;
  edition_number: number;
  published_at: string;
  lead_story: Article;
  stories: Article[];
  desks_filed: { desk: Desk; count: number }[];
  stats: {
    total_stories: number;
    constructive_count: number;
    sensitive_count: number;
    desks_count: number;
    sources_represented: number;
    avg_significance: number;
  };
  quota_compliance: EditionQuotaCompliance;
}

export interface ModerationAuditRow {
  id: string;
  timestamp: string;
  article_title: string;
  publisher: string;
  desk: Desk;
  verdict: ModerationVerdict;
  action_taken: 'published_clean' | 'published_veiled' | 'quarantined_blocked';
}

export interface ClickbaitFilterResult {
  is_clickbait: boolean;
  reasons: string[];
  original_headline: string;
  cleaned_headline: string;
  passed: boolean;
}

export interface PipelineStatus {
  last_run: string;
  sources_total: number;
  sources_online: number;
  articles_collected: number;
  duplicates_merged: number;
  clickbait_rejected: number;
  moderation_blocked: number;
  moderation_sensitive: number;
  published_count: number;
  is_running: boolean;
}

export interface AccessibilitySettings {
  highContrast: boolean;
  fontChoice: 'editorial' | 'hyperlegible' | 'dyslexic';
  fontScale: '100' | '115' | '130' | '150';
  readingRuler: boolean;
  readingRulerHeight: 'narrow' | 'medium' | 'wide';
  lineSpacing: 'standard' | 'relaxed' | 'spacious';
  reducedMotion: boolean;
  highlightLinks: boolean;
  audioSpeed: 0.75 | 1 | 1.25 | 1.5;
}

export const DEFAULT_ACCESSIBILITY_SETTINGS: AccessibilitySettings = {
  highContrast: false,
  fontChoice: 'editorial',
  fontScale: '100',
  readingRuler: false,
  readingRulerHeight: 'medium',
  lineSpacing: 'standard',
  reducedMotion: false,
  highlightLinks: false,
  audioSpeed: 1,
};

export interface UserSettings {
  desks: Record<Desk, boolean>;
  sensitiveDefault: 'veiled' | 'open';
  textSize: 'compact' | 'standard' | 'relaxed';
  themeTint: 'paper' | 'neutral' | 'night';
  accessibility: AccessibilitySettings;
}

export const DESK_CONFIG: Record<Desk, { color: string; bg: string; border: string; accent: string; label: string }> = {
  National: {
    color: 'text-[#8C3A27]',
    bg: 'bg-[#F9ECE7]',
    border: 'border-[#E2C3B9]',
    accent: '#8C3A27',
    label: 'National',
  },
  Business: {
    color: 'text-[#1E5D57]',
    bg: 'bg-[#EAF3F2]',
    border: 'border-[#BDDDD9]',
    accent: '#1E5D57',
    label: 'Business & Economy',
  },
  Technology: {
    color: 'text-[#24527A]',
    bg: 'bg-[#EBF2F8]',
    border: 'border-[#BBD4EA]',
    accent: '#24527A',
    label: 'Technology',
  },
  Science: {
    color: 'text-[#2E6B34]',
    bg: 'bg-[#EDF6EE]',
    border: 'border-[#C2E2C6]',
    accent: '#2E6B34',
    label: 'Science & Discovery',
  },
  Sports: {
    color: 'text-[#87520C]',
    bg: 'bg-[#FAF2E6]',
    border: 'border-[#EAD3B2]',
    accent: '#87520C',
    label: 'Sports',
  },
  Culture: {
    color: 'text-[#6C3483]',
    bg: 'bg-[#F5EEF8]',
    border: 'border-[#D7BDE2]',
    accent: '#6C3483',
    label: 'Culture & Arts',
  },
  Health: {
    color: 'text-[#196F3D]',
    bg: 'bg-[#EAF5EE]',
    border: 'border-[#B7DFCA]',
    accent: '#196F3D',
    label: 'Health & Well-being',
  },
  'Mental Health': {
    color: 'text-[#1B7068]',
    bg: 'bg-[#EBF7F5]',
    border: 'border-[#BFE5E0]',
    accent: '#1B7068',
    label: 'Mental Health & Mind',
  },
};

// ==========================================
// AGENTIC AI ARCHITECTURE & GOVERNANCE TYPES
// ==========================================

export type CircuitBreakerState = 'CLOSED' | 'HALF_OPEN' | 'OPEN';

export interface PromptCacheMetrics {
  enforced: boolean;
  tier1_memory_cache_entries: number;
  tier2_prefix_context_caching: boolean;
  prefix_hash: string;
  total_hits: number;
  total_misses: number;
  hit_rate_pct: number;
  tokens_saved_estimate: number;
  cost_saved_usd: number;
  ttl_seconds: number;
  last_warmed_at: string;
}

export interface AgentRoleStatus {
  id: string;
  name: string;
  role: string;
  status: 'active' | 'idle' | 'warning' | 'bypassed';
  invocations: number;
  avg_latency_ms: number;
  last_executed_at: string;
}

export interface CostGateMetrics {
  daily_budget_cents: number;
  current_spend_cents: number;
  tokens_consumed_total: number;
  input_tokens: number;
  output_tokens: number;
  leakage_prevented_cents: number;
  cache_hits: number;
  cache_misses: number;
  cache_hit_rate_pct: number;
  circuit_breaker: {
    state: CircuitBreakerState;
    consecutive_failures: number;
    failure_threshold: number;
    last_tripped_at: string | null;
    trip_reason: string | null;
  };
}

export interface SecurityGuardrailStats {
  injections_blocked: number;
  xss_sanitized: number;
  toxic_defanged: number;
  sensitive_veiled: number;
  hallucinations_prevented: number;
  schema_validations_passed: number;
}

export interface AgenticPipelineTelemetry {
  timestamp: string;
  cost_gate: CostGateMetrics;
  prompt_cache: PromptCacheMetrics;
  security_stats: SecurityGuardrailStats;
  agents: AgentRoleStatus[];
  model_id: string;
  provenance_verified_ratio_pct: number;
  source_pluralism_compliant: boolean;
  constructive_quota_compliant: boolean;
}

export interface AgenticEvaluationStep {
  agent_id: string;
  agent_name: string;
  timestamp: string;
  latency_ms: number;
  status: 'passed' | 'sanitized' | 'flagged' | 'cached' | 'failed';
  details: string;
}

export interface AgenticEvaluationResult {
  original_headline: string;
  sanitized_input: string;
  rewritten_headline: string;
  summary: string;
  prompt_cache_hit?: boolean;
  prompt_cache_key?: string;
  security: {
    safe: boolean;
    injection_detected: boolean;
    flags: string[];
    sanitized: boolean;
  };
  guardrails: {
    calm_index_pct: number; // 0 - 100
    factual_consistency_pct: number; // 0 - 100
    objective_tone_pct: number; // 0 - 100
    length_compliance: boolean;
    sensitivity_category: ModerationCategory;
  };
  critique: string;
  execution_method: 'gemini-3.8-flash' | 'semantic-cache' | 'heuristic-fallback' | 'circuit-breaker-fallback';
  cost_cents: number;
  tokens_used: number;
  total_latency_ms: number;
  steps: AgenticEvaluationStep[];
  provenance_hash: string;
}

