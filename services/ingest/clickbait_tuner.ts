#!/usr/bin/env node

/**
 * Shanti News Ingest Pipeline — Clickbait Filter Review & Tuning CLI
 * Accessible from services/ingest/
 *
 * Usage:
 *   npx tsx services/ingest/clickbait_tuner.ts [options]
 *   or cd services/ingest && ./tuner.sh
 */

import fs from 'fs';
import path from 'path';
import readline from 'readline';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Paths relative to this script
const CONFIG_FILE = path.resolve(__dirname, 'clickbait_config.json');
const REJECTIONS_FILE = path.resolve(__dirname, 'clickbait_rejections.json');

export interface FilterPattern {
  id: string;
  name: string;
  regex: string;
  flags: string;
  description: string;
  enabled: boolean;
}

export interface FilterConfig {
  version: string;
  last_tuned: string;
  parameters: {
    max_headline_length: number;
    shouting_word_min_length: number;
    strict_punctuation: boolean;
    allow_caps_acronyms: string[];
  };
  patterns: FilterPattern[];
}

export interface LoggedRejection {
  id: string;
  headline: string;
  publisher: string;
  logged_at: string;
  matched_patterns: string[];
  status: 'pending_review' | 'confirmed_clickbait' | 'false_positive';
  reviewed_at: string | null;
  reviewer_verdict: string | null;
  reviewer_notes: string | null;
}

// Helpers to load and save
export function loadConfig(): FilterConfig {
  if (!fs.existsSync(CONFIG_FILE)) {
    throw new Error(`Config file not found at: ${CONFIG_FILE}`);
  }
  const raw = fs.readFileSync(CONFIG_FILE, 'utf-8');
  return JSON.parse(raw);
}

export function saveConfig(config: FilterConfig): void {
  config.last_tuned = new Date().toISOString();
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), 'utf-8');
}

export function loadRejections(): LoggedRejection[] {
  if (!fs.existsSync(REJECTIONS_FILE)) {
    return [];
  }
  const raw = fs.readFileSync(REJECTIONS_FILE, 'utf-8');
  return JSON.parse(raw);
}

export function saveRejections(rejections: LoggedRejection[]): void {
  fs.writeFileSync(REJECTIONS_FILE, JSON.stringify(rejections, null, 2), 'utf-8');
}

// Core test function using current config
export function evaluateHeadline(headline: string, config: FilterConfig): {
  is_clickbait: boolean;
  reasons: string[];
  cleaned: string;
  matched_pattern_ids: string[];
} {
  const reasons: string[] = [];
  const matched_pattern_ids: string[] = [];
  let cleaned = headline.trim();

  // Test active regex patterns
  for (const pat of config.patterns) {
    if (!pat.enabled) continue;
    try {
      const reg = new RegExp(pat.regex, pat.flags || 'i');
      if (reg.test(cleaned)) {
        reasons.push(`Pattern [${pat.name}]: "${pat.regex}"`);
        matched_pattern_ids.push(pat.id);
      }
    } catch (err: any) {
      console.error(`Invalid regex in pattern ${pat.id}: ${err.message}`);
    }
  }

  // Check ALL-CAPS shouting words
  const acronyms = new Set(config.parameters.allow_caps_acronyms);
  const words = cleaned.split(/\s+/);
  const shouting = words.filter((w) => {
    const cleanWord = w.replace(/[^A-Za-z]/g, '');
    return (
      cleanWord.length >= config.parameters.shouting_word_min_length &&
      cleanWord === cleanWord.toUpperCase() &&
      !acronyms.has(cleanWord)
    );
  });

  if (shouting.length > 0) {
    reasons.push(`Sensational ALL-CAPS words: "${shouting.join(', ')}"`);
  }

  // Check punctuation
  if (config.parameters.strict_punctuation && /[!?]{2,}|\.{3,}/.test(cleaned)) {
    reasons.push('Excessive or sensational punctuation detected');
  }

  // Sanitized rewrite
  cleaned = cleaned
    .replace(/^(TRAGIC|SHOCKING|EXCLUSIVE|MUST-WATCH|ALERT|BREAKING):\s*/i, '')
    .replace(/!+$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  if (cleaned === cleaned.toUpperCase()) {
    cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1).toLowerCase();
  }

  if (cleaned.length > config.parameters.max_headline_length) {
    cleaned = cleaned.slice(0, config.parameters.max_headline_length - 3) + '...';
  }

  return {
    is_clickbait: reasons.length > 0,
    reasons,
    cleaned,
    matched_pattern_ids,
  };
}

// Interactive helper
function promptUser(rl: readline.Interface, query: string): Promise<string> {
  return new Promise((resolve) => rl.question(query, resolve));
}

// CLI Command implementations
async function runInteractiveReview() {
  const config = loadConfig();
  const rejections = loadRejections();
  const pending = rejections.filter((r) => r.status === 'pending_review');

  console.log('\n======================================================');
  console.log('   SHANTI NEWS — CLICKBAIT FILTER REVIEW & TUNER CLI  ');
  console.log('======================================================');
  console.log(`Loaded ${rejections.length} logged rejections (${pending.length} pending manual review).`);
  console.log(`Active Filter Version: ${config.version} (Last tuned: ${config.last_tuned})`);
  console.log('------------------------------------------------------\n');

  if (pending.length === 0) {
    console.log('✓ All logged rejections have already been reviewed!');
    console.log('Use --list to review past verdicts, or --test to test fresh headlines.\n');
    return;
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  let reviewedCount = 0;

  for (let i = 0; i < pending.length; i++) {
    const item = pending[i];
    console.log(`\n[Rejection ${i + 1} of ${pending.length}] ID: ${item.id}`);
    console.log(`Headline:  "${item.headline}"`);
    console.log(`Publisher: ${item.publisher} | Logged: ${item.logged_at}`);
    console.log(`Reasons:`);
    item.matched_patterns.forEach((r) => console.log(`  • ${r}`));

    // Test with current engine
    const evalResult = evaluateHeadline(item.headline, config);
    console.log(`Cleaned:   "${evalResult.cleaned}"`);

    console.log('\nAction:');
    console.log('  [1] Confirm Clickbait (Rejection stands)');
    console.log('  [2] Flag as False Positive (Legitimate news mistakenly rejected)');
    console.log('  [3] Tune Active Pattern (Disable or modify matched pattern)');
    console.log('  [4] Add Whitelisted Acronym');
    console.log('  [S] Skip to next');
    console.log('  [Q] Save & Quit review');

    const choice = (await promptUser(rl, '\nSelect action [1/2/3/4/S/Q]: ')).trim().toUpperCase();

    if (choice === '1' || choice === 'C') {
      item.status = 'confirmed_clickbait';
      item.reviewed_at = new Date().toISOString();
      item.reviewer_verdict = 'clickbait';
      const notes = await promptUser(rl, 'Optional notes (press Enter to skip): ');
      if (notes.trim()) item.reviewer_notes = notes.trim();
      reviewedCount++;
      console.log('✓ Confirmed as clickbait.');
    } else if (choice === '2' || choice === 'F') {
      item.status = 'false_positive';
      item.reviewed_at = new Date().toISOString();
      item.reviewer_verdict = 'false_positive';
      const notes = await promptUser(rl, 'Explain why this was a false positive: ');
      item.reviewer_notes = notes.trim() || 'Reviewed as legitimate factual headline.';
      reviewedCount++;
      console.log('✓ Marked as false positive.');

      const tunePrompt = (await promptUser(rl, 'Would you like to tune the filter to allow this? [y/N]: ')).trim().toLowerCase();
      if (tunePrompt === 'y') {
        await runPatternTuningFlow(rl, config, item.headline);
      }
    } else if (choice === '3' || choice === 'T') {
      await runPatternTuningFlow(rl, config, item.headline);
      i--; // Re-evaluate this item
    } else if (choice === '4' || choice === 'A') {
      const acronym = (await promptUser(rl, 'Enter acronym to whitelist (e.g. DRDO, BCCI): ')).trim().toUpperCase();
      if (acronym && !config.parameters.allow_caps_acronyms.includes(acronym)) {
        config.parameters.allow_caps_acronyms.push(acronym);
        saveConfig(config);
        console.log(`✓ Added "${acronym}" to allowed acronyms.`);
      }
      i--; // Re-evaluate this item
    } else if (choice === 'Q') {
      console.log('\nExiting review session...');
      break;
    } else {
      console.log('Skipped.');
    }
  }

  rl.close();
  saveRejections(rejections);
  console.log(`\nReview session ended. Reviewed ${reviewedCount} items. Database updated successfully.\n`);
}

async function runPatternTuningFlow(rl: readline.Interface, config: FilterConfig, headline: string) {
  console.log('\n--- ACTIVE PATTERNS ---');
  config.patterns.forEach((p, idx) => {
    console.log(`[${idx + 1}] ID: ${p.id} | ${p.name} (${p.enabled ? 'ENABLED' : 'DISABLED'})`);
    console.log(`    Regex: /${p.regex}/${p.flags}`);
  });

  const select = (await promptUser(rl, '\nEnter pattern number to toggle/edit, or [N] to add new, or [C] to cancel: ')).trim();
  if (select.toUpperCase() === 'C' || !select) return;

  if (select.toUpperCase() === 'N') {
    const name = await promptUser(rl, 'Enter descriptive name for pattern: ');
    const regex = await promptUser(rl, 'Enter regex expression (without delimiters): ');
    const desc = await promptUser(rl, 'Enter description: ');
    if (regex) {
      const newPattern: FilterPattern = {
        id: `pat-${Date.now()}`,
        name: name || 'Custom Tuned Pattern',
        regex,
        flags: 'i',
        description: desc || 'Custom pattern tuned via CLI',
        enabled: true,
      };
      config.patterns.push(newPattern);
      saveConfig(config);
      console.log(`✓ Added new pattern ${newPattern.id}.`);
    }
    return;
  }

  const idx = parseInt(select, 10) - 1;
  if (idx >= 0 && idx < config.patterns.length) {
    const p = config.patterns[idx];
    console.log(`\nSelected Pattern: ${p.name}`);
    console.log(`Current Regex: /${p.regex}/${p.flags} (Status: ${p.enabled ? 'ENABLED' : 'DISABLED'})`);
    console.log('Options:');
    console.log('  [1] Toggle enable/disable');
    console.log('  [2] Edit regex expression');
    console.log('  [3] Delete pattern');
    const opt = (await promptUser(rl, 'Select [1/2/3]: ')).trim();
    if (opt === '1') {
      p.enabled = !p.enabled;
      saveConfig(config);
      console.log(`✓ Pattern ${p.name} is now ${p.enabled ? 'ENABLED' : 'DISABLED'}.`);
    } else if (opt === '2') {
      const newReg = await promptUser(rl, `New regex (current: ${p.regex}): `);
      if (newReg.trim()) {
        p.regex = newReg.trim();
        saveConfig(config);
        console.log(`✓ Updated pattern regex to: ${p.regex}`);
      }
    } else if (opt === '3') {
      config.patterns.splice(idx, 1);
      saveConfig(config);
      console.log(`✓ Deleted pattern.`);
    }
  }
}

// Non-interactive CLI commands
export function listRejections(statusFilter?: string) {
  const rejections = loadRejections();
  const filtered = statusFilter ? rejections.filter((r) => r.status === statusFilter) : rejections;

  console.log('\n======================================================');
  console.log(`   SHANTI NEWS — LOGGED CLICKBAIT REJECTIONS (${filtered.length})   `);
  console.log('======================================================\n');

  if (filtered.length === 0) {
    console.log('No rejections found matching filter.');
    return;
  }

  filtered.forEach((r) => {
    const statusLabel =
      r.status === 'confirmed_clickbait'
        ? '[CONFIRMED CLICKBAIT]'
        : r.status === 'false_positive'
        ? '[FALSE POSITIVE]'
        : '[PENDING REVIEW]';

    console.log(`${r.id} | ${statusLabel} | Publisher: ${r.publisher}`);
    console.log(`Headline: "${r.headline}"`);
    console.log(`Reasons:  ${r.matched_patterns.join('; ')}`);
    if (r.reviewer_notes) console.log(`Notes:    ${r.reviewer_notes}`);
    console.log('------------------------------------------------------');
  });
}

export function listPatterns() {
  const config = loadConfig();
  console.log('\n======================================================');
  console.log(`   SHANTI NEWS — ACTIVE CLICKBAIT PATTERNS (${config.patterns.length})   `);
  console.log(`   Filter Version: ${config.version} | Last Tuned: ${config.last_tuned}`);
  console.log('======================================================\n');

  config.patterns.forEach((p, idx) => {
    console.log(`[${idx + 1}] ID: ${p.id} | ${p.name}`);
    console.log(`    Status:      ${p.enabled ? 'ACTIVE' : 'DISABLED'}`);
    console.log(`    Regex:       /${p.regex}/${p.flags}`);
    console.log(`    Description: ${p.description}\n`);
  });

  console.log('Parameters:');
  console.log(`  Max Headline Length:     ${config.parameters.max_headline_length} chars`);
  console.log(`  Shouting Word Min:       ${config.parameters.shouting_word_min_length} chars`);
  console.log(`  Allowed Acronyms (${config.parameters.allow_caps_acronyms.length}): ${config.parameters.allow_caps_acronyms.join(', ')}`);
  console.log('');
}

export function testHeadlineCli(headline: string) {
  const config = loadConfig();
  const res = evaluateHeadline(headline, config);

  console.log('\n======================================================');
  console.log('   CLICKBAIT FILTER EVALUATION RESULT                 ');
  console.log('======================================================');
  console.log(`Original: "${headline}"`);
  console.log(`Verdict:  ${res.is_clickbait ? 'REJECTED (Clickbait Detected)' : 'APPROVED (Calm & Declarative)'}`);
  if (res.reasons.length > 0) {
    console.log(`Reasons:`);
    res.reasons.forEach((r) => console.log(`  • ${r}`));
  }
  console.log(`Cleaned:  "${res.cleaned}"`);
  console.log('======================================================\n');
}

export function printStats() {
  const rejections = loadRejections();
  const config = loadConfig();
  const confirmed = rejections.filter((r) => r.status === 'confirmed_clickbait').length;
  const falsePos = rejections.filter((r) => r.status === 'false_positive').length;
  const pending = rejections.filter((r) => r.status === 'pending_review').length;
  const activePatterns = config.patterns.filter((p) => p.enabled).length;

  console.log('\n======================================================');
  console.log('   SHANTI NEWS INGEST — CLICKBAIT FILTER METRICS     ');
  console.log('======================================================');
  console.log(`Total Rejections Logged:  ${rejections.length}`);
  console.log(`Pending Manual Review:    ${pending}`);
  console.log(`Confirmed Clickbaits:     ${confirmed}`);
  console.log(`False Positives Overridden:${falsePos}`);
  console.log(`Precision Rate:           ${confirmed + falsePos > 0 ? ((confirmed / (confirmed + falsePos)) * 100).toFixed(1) + '%' : 'N/A'}`);
  console.log(`Active Filter Patterns:   ${activePatterns} of ${config.patterns.length}`);
  console.log(`Filter Version:           ${config.version}`);
  console.log(`Last Configuration Save:  ${config.last_tuned}`);
  console.log('======================================================\n');
}

export function addPatternCli(regex: string, name?: string, desc?: string) {
  const config = loadConfig();
  const newPat: FilterPattern = {
    id: `pat-${Date.now()}`,
    name: name || 'CLI Tuned Pattern',
    regex,
    flags: 'i',
    description: desc || 'Added via CLI tool',
    enabled: true,
  };
  config.patterns.push(newPat);
  saveConfig(config);
  console.log(`✓ Added pattern "${newPat.name}" (ID: ${newPat.id}) with regex: /${regex}/i`);
}

export function removePatternCli(patternId: string) {
  const config = loadConfig();
  const idx = config.patterns.findIndex((p) => p.id === patternId || p.name.toLowerCase() === patternId.toLowerCase());
  if (idx === -1) {
    console.error(`Pattern not found: ${patternId}`);
    return;
  }
  const removed = config.patterns.splice(idx, 1)[0];
  saveConfig(config);
  console.log(`✓ Removed pattern: "${removed.name}" (ID: ${removed.id})`);
}

// Main CLI dispatch
async function main() {
  const args = process.argv.slice(2);

  if (args.includes('--help') || args.includes('-h')) {
    console.log(`
Shanti News — Clickbait Filter Review & Tuning CLI Tool
Accessible from services/ingest/

Usage:
  npx tsx services/ingest/clickbait_tuner.ts [command]

Commands:
  --review             Launch interactive terminal review of pending rejections
  --list               List all logged clickbait rejections
  --list --pending     List only pending rejections
  --list-patterns      List all active regex patterns and tuning parameters
  --test "<headline>"  Test any headline against active filter in real time
  --stats              Show precision metrics and rejection counts
  --add-pattern "<reg>" Add a new regex pattern to active filter
  --remove-pattern "<id>" Remove a pattern by ID
  --add-acronym "<ACR>" Whitelist a capital acronym from ALL-CAPS detector
  --help, -h           Show this help message

Interactive Review:
  Run without arguments to start the interactive review session.
`);
    return;
  }

  if (args.includes('--stats')) {
    printStats();
    return;
  }

  if (args.includes('--list-patterns')) {
    listPatterns();
    return;
  }

  if (args.includes('--list')) {
    const filter = args.includes('--pending') ? 'pending_review' : undefined;
    listRejections(filter);
    return;
  }

  const testIdx = args.indexOf('--test');
  if (testIdx !== -1 && args[testIdx + 1]) {
    testHeadlineCli(args[testIdx + 1]);
    return;
  }

  const addPatIdx = args.indexOf('--add-pattern');
  if (addPatIdx !== -1 && args[addPatIdx + 1]) {
    const nameIdx = args.indexOf('--name');
    const name = nameIdx !== -1 ? args[nameIdx + 1] : undefined;
    addPatternCli(args[addPatIdx + 1], name);
    return;
  }

  const remPatIdx = args.indexOf('--remove-pattern');
  if (remPatIdx !== -1 && args[remPatIdx + 1]) {
    removePatternCli(args[remPatIdx + 1]);
    return;
  }

  const acrIdx = args.indexOf('--add-acronym');
  if (acrIdx !== -1 && args[acrIdx + 1]) {
    const config = loadConfig();
    const acr = args[acrIdx + 1].toUpperCase();
    if (!config.parameters.allow_caps_acronyms.includes(acr)) {
      config.parameters.allow_caps_acronyms.push(acr);
      saveConfig(config);
      console.log(`✓ Added "${acr}" to allowed acronyms list.`);
    } else {
      console.log(`Acronym "${acr}" is already whitelisted.`);
    }
    return;
  }

  // Default: launch interactive review session
  await runInteractiveReview();
}

// Run if called directly
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error('Fatal CLI Error:', err);
    process.exit(1);
  });
}
