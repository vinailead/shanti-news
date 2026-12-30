#!/usr/bin/env python3
"""
Shanti News Ingest Pipeline — Clickbait Filter Review & Tuning CLI (Python edition)
Accessible from services/ingest/
"""

import json
import os
import re
import sys
from datetime import datetime

DIR = os.path.dirname(os.path.abspath(__file__))
CONFIG_FILE = os.path.join(DIR, "clickbait_config.json")
REJECTIONS_FILE = os.path.join(DIR, "clickbait_rejections.json")

def load_config():
    with open(CONFIG_FILE, "r", encoding="utf-8") as f:
        return json.load(f)

def save_config(config):
    config["last_tuned"] = datetime.utcnow().isoformat() + "Z"
    with open(CONFIG_FILE, "w", encoding="utf-8") as f:
        json.dump(config, f, indent=2)

def load_rejections():
    if not os.path.exists(REJECTIONS_FILE):
        return []
    with open(REJECTIONS_FILE, "r", encoding="utf-8") as f:
        return json.load(f)

def save_rejections(rejections):
    with open(REJECTIONS_FILE, "w", encoding="utf-8") as f:
        json.dump(rejections, f, indent=2)

def evaluate_headline(headline, config):
    reasons = []
    cleaned = headline.strip()

    # Pattern check
    for p in config.get("patterns", []):
        if not p.get("enabled", True):
            continue
        try:
            flags = re.IGNORECASE if "i" in p.get("flags", "i") else 0
            if re.search(p["regex"], cleaned, flags):
                reasons.append(f"Pattern [{p['name']}]: \"{p['regex']}\"")
        except re.error as e:
            print(f"Invalid regex {p['id']}: {e}", file=sys.stderr)

    # Shouting check
    acronyms = set(config.get("parameters", {}).get("allow_caps_acronyms", []))
    min_len = config.get("parameters", {}).get("shouting_word_min_length", 3)
    words = cleaned.split()
    shouting = []
    for w in words:
        clean_w = re.sub(r'[^A-Za-z]', '', w)
        if len(clean_w) >= min_len and clean_w.isupper() and clean_w not in acronyms:
            shouting.append(clean_w)

    if shouting:
        reasons.append(f"Sensational ALL-CAPS: {', '.join(shouting)}")

    # Cleaned rewrite
    cleaned = re.sub(r'^(TRAGIC|SHOCKING|EXCLUSIVE|MUST-WATCH|ALERT|BREAKING):\s*', '', cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r'!+$', '', cleaned)
    cleaned = re.sub(r'\s{2,}', ' ', cleaned).strip()

    if cleaned.isupper():
        cleaned = cleaned.capitalize()

    max_len = config.get("parameters", {}).get("max_headline_length", 90)
    if len(cleaned) > max_len:
        cleaned = cleaned[:max_len - 3] + "..."

    return {
        "is_clickbait": len(reasons) > 0,
        "reasons": reasons,
        "cleaned": cleaned
    }

def print_help():
    print("""
Shanti News — Clickbait Filter Review & Tuning CLI (Python)
Accessible from services/ingest/

Usage:
  python3 services/ingest/clickbait_tuner.py [command]

Commands:
  --review             Interactively review pending logged rejections
  --list               List all logged clickbait rejections
  --list-patterns      List active regex patterns and tuning settings
  --test "<headline>"  Test a headline against current filter
  --stats              Show rejection counts and precision metrics
  --help, -h           Show this help message
""")

def run_stats():
    rejections = load_rejections()
    config = load_config()
    confirmed = sum(1 for r in rejections if r.get("status") == "confirmed_clickbait")
    false_pos = sum(1 for r in rejections if r.get("status") == "false_positive")
    pending = sum(1 for r in rejections if r.get("status") == "pending_review")
    active_pat = sum(1 for p in config.get("patterns", []) if p.get("enabled", True))

    print("\n======================================================")
    print("   SHANTI NEWS INGEST — CLICKBAIT FILTER METRICS     ")
    print("======================================================")
    print(f"Total Rejections Logged:  {len(rejections)}")
    print(f"Pending Manual Review:    {pending}")
    print(f"Confirmed Clickbaits:     {confirmed}")
    print(f"False Positives Marked:   {false_pos}")
    total_reviewed = confirmed + false_pos
    prec = f"{(confirmed / total_reviewed * 100):.1f}%" if total_reviewed > 0 else "N/A"
    print(f"Precision Rate:           {prec}")
    print(f"Active Filter Patterns:   {active_pat} of {len(config.get('patterns', []))}")
    print(f"Filter Version:           {config.get('version')}")
    print("======================================================\n")

def run_list():
    rejections = load_rejections()
    print(f"\n--- Logged Clickbait Rejections ({len(rejections)}) ---")
    for r in rejections:
        status = r.get("status", "pending_review").upper()
        print(f"[{status}] ID: {r['id']} | {r['publisher']}")
        print(f"  Headline: \"{r['headline']}\"")
        print(f"  Matched:  {'; '.join(r.get('matched_patterns', []))}")
        if r.get("reviewer_notes"):
            print(f"  Notes:    {r['reviewer_notes']}")
        print("-" * 50)

def main():
    args = sys.argv[1:]
    if not args or "--help" in args or "-h" in args:
        print_help()
        return

    if "--stats" in args:
        run_stats()
        return

    if "--list" in args:
        run_list()
        return

    if "--test" in args:
        idx = args.index("--test")
        if idx + 1 < len(args):
            config = load_config()
            res = evaluate_headline(args[idx + 1], config)
            print(f"\nHeadline: \"{args[idx + 1]}\"")
            print(f"Verdict:  {'REJECTED (Clickbait)' if res['is_clickbait'] else 'APPROVED (Calm Declarative)'}")
            for r in res["reasons"]:
                print(f"  • {r}")
            print(f"Cleaned:  \"{res['cleaned']}\"\n")
        return

    print("Unrecognized option. Run with --help for instructions.")

if __name__ == "__main__":
    main()
