import { describe, it, expect } from 'vitest';
import { evaluateHeadline, loadConfig } from '../services/ingest/clickbait_tuner.js';

describe('Clickbait Filter & Tuning Tool', () => {
  const config = loadConfig();

  it('rejects sensational curiosity-gap headlines', () => {
    const res = evaluateHeadline("You won't believe what happened in Mumbai today!", config);
    expect(res.is_clickbait).toBe(true);
    expect(res.reasons.length).toBeGreaterThan(0);
  });

  it('rejects listicle numeral teaser patterns', () => {
    const res = evaluateHeadline('7 Secrets About ISRO Gaganyaan Crew Revealed', config);
    expect(res.is_clickbait).toBe(true);
  });

  it('permits whitelisted capital acronyms without falsely flagging as ALL-CAPS shouting', () => {
    const res = evaluateHeadline('ISRO and DRDO Complete Joint Propulsion Test', config);
    expect(res.is_clickbait).toBe(false);
  });

  it('rejects un-whitelisted ALL-CAPS shouting words', () => {
    const res = evaluateHeadline('SHOCKING News Regarding Fuel Prices in Bengaluru', config);
    expect(res.is_clickbait).toBe(true);
  });

  it('sanitizes and rewrites headlines into calm declarative form', () => {
    const res = evaluateHeadline('BREAKING: Supreme Court Issues Directive on Coastal Zone Management!!', config);
    expect(res.cleaned).not.toContain('BREAKING:');
    expect(res.cleaned).not.toContain('!!');
    expect(res.cleaned).toBe('Supreme Court Issues Directive on Coastal Zone Management');
  });
});
