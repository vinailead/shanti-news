# Shanti News — Project State & Development Guide

## Current State
- **Phase**: Steps 1 to 6 Completed — Full-stack Shanti News application active and verified.
- **Verification**: 10/10 Vitest pipeline tests passed; TypeScript check and Vite production compilation green.
- **Pipeline**: Ingest pipeline implemented across the 4 discrete stages (Collect → Sanitize/Dedupe/Clickbait Filter → Moderate → Publish) with Indian source allowlist (The Hindu, Indian Express, Livemint, Reuters India, PTI, Economic Times, Hindustan Times, Business Standard, Scroll.in, Down To Earth, ISRO).
- **Core Principles Active**:
  - Authenticity: named verified publishers, direct links, zero tracking wrappers.
  - Zero Clickbait: plain declarative statements < 90 chars, deterministic clickbait regex & heuristic filter with live testing tool.
  - Safety by default: moderation gate, sensitive content behind blur veil with opt-in reveal, audit logging.
  - Calm: warm paper `#F6F5F1`, ink `#141A24`, marigold `#B5651D`, Fraunces serif & Public Sans, daily edition that ends.
  - Balance: guaranteed quotas (≥2 constructive stories, ≤3 sensitive, ≥4 desks).
- **Interface**:
  - Today view with full-bleed tinted lead story and 6-column magazine grid with wide card rhythm every 5th position.
  - Desk views (National, Business, Technology, Science, Sports, Culture, Health).
  - Story detail view modal with deduplication cluster ("Also covered by N outlets") and direct publisher links.
  - Saved stories reading list persisted in localStorage.
  - Reader settings modal with sensitive veil default, headline text sizing, and desk toggles.
  - Ingest & Moderation Observability Dashboard with real-time audit logs and interactive clickbait tester.

## Architecture & Structure
- `server.ts`: Express server running on port 3000 with Vite middleware, providing `/api/edition/today`, `/api/edition/refresh`, `/api/pipeline/status`, `/api/pipeline/audit`, `/api/pipeline/clickbait-test`, `/api/health`.
- `src/services/pipeline.ts`: End-to-end 4-stage pipeline with RSS collectors, embedding similarity deduplication, regex clickbait engine, moderation classifier, and edition assembler.
- `src/services/sources.ts`: Indian RSS feeds allowlist with trust tiers (1-3), desks, and regions.
- `src/types.ts`: Comprehensive TypeScript interfaces and zod-compatible schemas for articles, editions, clusters, audit logs, and desks.
- `src/components/`:
  - `Header.tsx`: Editorial header with date, edition number, desk filings status ("7 of 7 desks filed"), audio/calm mode toggle, navigation tabs.
  - `LeadStory.tsx`: Full-bleed tinted lead card with prominent publisher attribution, verified mark, and sensitive veil support.
  - `StoryCard.tsx`: Magazine grid card (wide & standard variants), desk chip, publisher mark, declarative headline, 2-sentence summary, "Also covered by N outlets" popover/cluster, sensitive blur veil.
  - `StoryModal.tsx`: Comprehensive story detail view with original publisher outbound link, dedupe coverage cluster, and moderation audit trail.
  - `DeskFilter.tsx`: Pill navigation for desks (All, National, Business, Technology, Science, Sports, Culture, Health).
  - `SavedStories.tsx`: Saved stories reading list persisted in localStorage with reading time and desk filters.
  - `SettingsModal.tsx`: Desk preferences, sensitive content default (veiled or open), typography sizing, and color tint.
  - `IngestDashboard.tsx`: Transparent observability panel showing source health, clickbait filter logs, moderation audit trail, dedupe clusters, and live feed triggers.

## Next Steps
- Run tests and verification on pipeline stages (clickbait filtering, dedupe clustering, moderation classification, edition quotas).
- Ensure WCAG 2.1 AA accessibility, keyboard navigation, and responsive 6-column to 1-column magazine layout.
