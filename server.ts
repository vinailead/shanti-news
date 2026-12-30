import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { pipelineService } from './src/services/pipeline.js';
import { agenticGovernance } from './src/services/agenticGovernance.js';

// Simple in-memory sliding window rate limiter for security & cost denial-of-service protection
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 120;

function securityAndRateLimitMiddleware(req: express.Request, res: express.Response, next: express.NextFunction) {
  // Safe Security Headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  // Rate Limiting for API routes
  if (req.path.startsWith('/api/')) {
    const clientIp = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';
    const now = Date.now();
    const entry = rateLimitMap.get(clientIp);

    if (!entry || now > entry.resetTime) {
      rateLimitMap.set(clientIp, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS });
    } else {
      entry.count++;
      if (entry.count > MAX_REQUESTS_PER_WINDOW) {
        return res.status(429).json({ 
          error: 'Too Many Requests', 
          message: 'Rate limit exceeded. Security & cost-control gate activated. Please wait.' 
        });
      }
    }
  }

  next();
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '1mb' }));
  app.use(securityAndRateLimitMiddleware);

  // --- API ROUTES FIRST ---


  // Health check
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      product: 'Shanti News',
      version: '1.0.0',
      uptime_sec: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
      edition_available: !!pipelineService.getTodayEdition(),
    });
  });

  // Current edition
  app.get('/api/edition/today', (req, res) => {
    const edition = pipelineService.getTodayEdition();
    if (!edition) {
      return res.status(503).json({ error: 'Edition is being assembled.' });
    }
    res.json(edition);
  });

  // Trigger live ingest & assemble
  app.post('/api/edition/refresh', async (req, res) => {
    try {
      const result = await pipelineService.triggerIngest();
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to trigger pipeline' });
    }
  });

  // Pipeline status & metrics
  app.get('/api/pipeline/status', (req, res) => {
    res.json(pipelineService.getStatus());
  });

  // Moderation audit log
  app.get('/api/pipeline/audit', (req, res) => {
    res.json(pipelineService.getAuditLog());
  });

  // Interactive clickbait filter test
  app.post('/api/pipeline/clickbait-test', (req, res) => {
    const { headline } = req.body;
    if (!headline || typeof headline !== 'string') {
      return res.status(400).json({ error: 'headline string required' });
    }
    const result = pipelineService.testClickbait(headline);
    res.json(result);
  });

  // Clickbait filter config
  app.get('/api/pipeline/clickbait/config', (req, res) => {
    res.json(pipelineService.getClickbaitConfig());
  });

  app.post('/api/pipeline/clickbait/config', (req, res) => {
    pipelineService.saveClickbaitConfig(req.body);
    res.json({ success: true, message: 'Clickbait filter configuration updated' });
  });

  // Clickbait rejections log
  app.get('/api/pipeline/clickbait/rejections', (req, res) => {
    res.json(pipelineService.getClickbaitRejections());
  });

  app.post('/api/pipeline/clickbait/rejections/:id/review', (req, res) => {
    const { id } = req.params;
    const { status, notes } = req.body;
    if (!status || (status !== 'confirmed_clickbait' && status !== 'false_positive')) {
      return res.status(400).json({ error: 'status must be confirmed_clickbait or false_positive' });
    }
    const ok = pipelineService.reviewClickbaitRejection(id, status, notes);
    if (!ok) {
      return res.status(404).json({ error: 'Rejection entry not found' });
    }
    res.json({ success: true, message: 'Review recorded' });
  });

  // Story Ranking Simulation & Quota Metrics
  app.get('/api/pipeline/ranking', (req, res) => {
    const result = pipelineService.rankStories();
    res.json(result);
  });

  app.post('/api/pipeline/ranking/simulate', (req, res) => {
    const options = req.body || {};
    const result = pipelineService.rankStories(undefined, options);
    res.json(result);
  });

  // Sources allowlist
  app.get('/api/sources', (req, res) => {
    res.json(pipelineService.getSources());
  });

  // --- AGENTIC AI, GOVERNANCE, ETHICS & COST GATE ENDPOINTS ---

  // Real-time Agentic Telemetry (Cost leakage, Circuit Breaker, LLM guardrail stats)
  app.get('/api/agentic/telemetry', (req, res) => {
    res.json(agenticGovernance.getTelemetry());
  });

  // Interactive Agentic Evaluation Pipeline (5-agent execution loop)
  app.post('/api/agentic/evaluate', async (req, res) => {
    try {
      const { headline, publisher, desk } = req.body;
      if (!headline || typeof headline !== 'string') {
        return res.status(400).json({ error: 'Valid headline string required' });
      }
      const result = await agenticGovernance.executePipeline(
        headline, 
        publisher || 'Press Wire Bureau', 
        desk || 'National'
      );
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Agentic pipeline failure' });
    }
  });

  // Circuit Breaker controls
  app.post('/api/agentic/circuit-breaker/reset', (req, res) => {
    agenticGovernance.resetCircuitBreaker();
    res.json({ success: true, state: 'CLOSED', message: 'Circuit breaker reset to CLOSED state' });
  });

  app.post('/api/agentic/circuit-breaker/trip', (req, res) => {
    agenticGovernance.tripCircuitBreaker('Manual evaluation test via operator dashboard');
    res.json({ success: true, state: 'OPEN', message: 'Circuit breaker manually tripped to OPEN' });
  });

  // Budget update
  app.post('/api/agentic/budget/update', (req, res) => {
    const { daily_budget_cents } = req.body;
    if (typeof daily_budget_cents !== 'number' || daily_budget_cents < 5) {
      return res.status(400).json({ error: 'Valid daily_budget_cents number >= 5 required' });
    }
    agenticGovernance.updateBudget(daily_budget_cents);
    res.json({ success: true, daily_budget_cents });
  });

  // Prompt Cache Management & Governance Inspection
  app.get('/api/agentic/prompt-cache', (req, res) => {
    const metrics = agenticGovernance.getPromptCacheMetrics();
    const entries = agenticGovernance.listPromptCacheEntries();
    res.json({
      metrics,
      entries,
    });
  });

  app.post('/api/agentic/prompt-cache/warm', (req, res) => {
    const result = agenticGovernance.warmPromptCache();
    res.json({
      success: true,
      message: 'Prompt cache pre-warmed with canonical wire datasets',
      ...result,
    });
  });

  app.post('/api/agentic/prompt-cache/clear', (req, res) => {
    agenticGovernance.clearPromptCache();
    res.json({
      success: true,
      message: 'Prompt cache cleared',
    });
  });


  // --- VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Shanti News server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
