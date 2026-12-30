# Shanti News — Architectural Decision Records (ADR)

## ADR 001: Unified Full-Stack Node/TypeScript Architecture
- **Context**: The product requires an automated 4-stage news pipeline (Collect, Sanitize/Dedupe, Moderate, Publish) alongside a fast, calm editorial reader. In this environment, Vite + Express with TSX provides seamless full-stack execution on port 3000, allowing live RSS feed fetching without browser CORS blocks and fast server caching.
- **Decision**: Implemented an Express backend handling RSS fetching, cosine-similarity deduplication, regex clickbait filtration, and moderation classification, serving cached daily editions to the React frontend.
- **Consequences**: Fast first paint, zero CORS issues with external news feeds, and an interactive real-time observability dashboard for inspecting the pipeline.

## ADR 002: Deterministic Clickbait Filter as Second Line of Defence
- **Context**: LLM rewrites can occasionally leak curiosity gaps, superlative hype, or editorial bias.
- **Decision**: Implemented a two-tiered sanitation strategy:
  1. Declarative rewrite engine targeting plain statements <90 chars and 2-sentence summaries <45 words.
  2. Deterministic regex & heuristic filter checking for curiosity gaps (`\b(you won't believe|shocking|see what happened|here is why|this is how)\b`), ALL-CAPS words, leading numeral teasers, and hyperbolic intensifiers.
- **Consequences**: Ensures 100% adherence to the "Zero clickbait" product principle with an audit log for every rejection.

## ADR 003: Safety by Default & Sensitive Veil
- **Context**: News in India covers vital public-interest events that include conflict, natural disasters, accidents, or tragedies. Censoring them blinds readers; displaying graphic content unannounced violates calm.
- **Decision**: Three-tier moderation classification:
  - `blocked`: Graphic violence, gore, hate speech, pornography, self-harm (never published).
  - `sensitive`: Legitimate conflict, disaster, crime, or public tragedy (published behind an interactive blur veil with explicit "Reveal story" action).
  - `clean`: Published directly.
- **Consequences**: Preserves journalistic integrity while respecting reader peace of mind.

## ADR 004: Deduplication & "Also Covered By" Clustering
- **Context**: Major news events generate dozens of identical wire reports, overwhelming readers.
- **Decision**: Compute text similarity clusters (TF-IDF / token cosine similarity ≥ 0.86). The article with the highest `trust_tier` (1 = Tier 1 national paper/wire like The Hindu, PTI, Reuters) becomes canonical; alternative reports are grouped into the `also_reported_by` cluster.
- **Consequences**: Replicates the Google News clustering model, showing readers comprehensive perspective while keeping the digest concise.

## ADR 005: Edition Quota & The "Digest That Ends"
- **Context**: Modern social feeds and algorithmic news apps deploy infinite doomscroll to extract attention.
- **Decision**: Shanti News is explicitly designed as a discrete edition with strict balance quotas:
  - Minimum 2 constructive stories (science breakthroughs, cultural milestones, community resilience).
  - Maximum 3 sensitive stories.
  - Minimum 4 distinct editorial desks represented.
  - An explicit completion marker: "You are all caught up for today's edition."
- **Consequences**: Reading leaves the user calmer, informed, and with a sense of mental closure.
