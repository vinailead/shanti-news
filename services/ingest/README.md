# Shanti News — Ingest Pipeline & Clickbait Filter Tuner

This directory contains the ingest pipeline services and the Clickbait Filter Review & Tuning CLI tool for Shanti News.

## Overview
Shanti News enforces a strict **Zero-Clickbait Policy** across all collected feeds. The filter engine uses deterministic regex patterns, curiosity-gap heuristics, punctuation sanity checks, and capitalization analyzers.

To prevent over-filtering (false positives) and adapt to evolving tabloid phrasing, this CLI tool provides:
1. **Logged Rejection Audit**: Review headlines blocked by the filter.
2. **Interactive Manual Review**: Review items as *Confirmed Clickbait* or *False Positive*.
3. **Dynamic Rule Tuning**: Enable/disable patterns, add new regex rules, or whitelist capitalized acronyms (e.g. ISRO, DRDO, RBI, BCCI).
4. **Instant Testing**: Verify headlines against active filter rules in real time.

## Quickstart

From this directory (`services/ingest/`):

```bash
# View help
./tuner.sh --help

# Interactively review pending rejections
./tuner.sh --review

# List all logged clickbait rejections
./tuner.sh --list

# Show filter stats and precision
./tuner.sh --stats

# Test a headline
./tuner.sh --test "You won't believe what happened in Parliament today!"

# Add an allowed capital acronym
./tuner.sh --add-acronym "DRDO"
```

Or using npm/npx from anywhere in the repository:
```bash
npm run tuner -- --stats
npm run tuner -- --test "Supreme Court orders digitisation of court records"
```

Python 3 alternative:
```bash
python3 clickbait_tuner.py --stats
python3 clickbait_tuner.py --test "SHOCKING: 7 Secrets Revealed!"
```

## Data Files
- `clickbait_config.json`: Active regex patterns, acronym whitelists, and string length limits.
- `clickbait_rejections.json`: Historical log of all rejected headlines and reviewer verdicts.
- `ranking.ts`: Story ranking algorithm with recency decay and edition quota enforcement.
