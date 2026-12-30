import React, { useState } from 'react';
import { 
  Github, 
  ExternalLink, 
  Copy, 
  Check, 
  Terminal, 
  Cpu, 
  Bot, 
  Network, 
  Shield, 
  Zap, 
  Code2, 
  Layers,
  ArrowRight,
  Sparkles,
  PhoneCall,
  Briefcase,
  Compass
} from 'lucide-react';

export const PortfolioView: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'projects' | 'architecture' | 'skills' | 'markdown'>('projects');

  const handleCopyMarkdown = () => {
    fetch('/PORTFOLIO.md')
      .then(res => res.text())
      .then(text => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      })
      .catch(() => {
        // Fallback markdown snippet
        const snippet = `# Vinoth Nataraj (@vindon)\nAI Practitioner @ Verizon | Specialized in Generative AI Pipelines & Multi-Agent Architecture\nhttps://github.com/vindon`;
        navigator.clipboard.writeText(snippet);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      });
  };

  const projects = [
    {
      id: 'telecom-call-intelligence',
      title: 'telecom-call-intelligence',
      subtitle: 'Production-Grade LLM Pipeline for Telecom Customer Transcripts',
      badge: 'Telecom AI / Speech LLM',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
      description: 'Distributed end-to-end streaming pipeline for telecommunication contact centers. Ingests dual-channel audio, runs speaker diarization, redacts PII with deterministic regex/NER, and performs multi-task intent classification and root-cause analysis.',
      highlights: [
        '+24% word accuracy on telecom acronyms (eNodeB, eSIM, APN, IMSI) with custom vocabulary CTC adapter.',
        'Sub-1.2s end-to-end processing for 3-minute calls via continuous batching in vLLM.',
        'Deterministic PII sanitization and zero-hallucination structured disposition generation.',
      ],
      stack: ['Python', 'PyTorch', 'Whisper', 'LangChain', 'FastAPI', 'Qdrant', 'vLLM'],
      github: 'https://github.com/vindon/telecom-call-intelligence',
      icon: PhoneCall,
    },
    {
      id: 'JobHunterAI',
      title: 'JobHunterAI',
      subtitle: 'Autonomous Multi-Agent AI Job Hunting & Application Engine',
      badge: 'Agentic AI / Automation',
      badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800',
      description: 'An open-source multi-agent automation platform that streamlines the job hunt lifecycle while strictly maintaining personalization, factual resume integrity, and rate-limit compliance.',
      highlights: [
        'Multi-agent crew: Scout Agent (culture & stack scoring), Editor Agent (cliché-free cover letters), and Application Agent (form fills).',
        'Dynamic semantic resume tailoring based on vector distance to requirements.',
        'Headless Playwright browser automation with human-in-the-loop review checkpoints.',
      ],
      stack: ['TypeScript', 'Python', 'LangGraph', 'Playwright', 'Chromium', 'SQLite'],
      github: 'https://github.com/vindon/JobHunterAI',
      icon: Briefcase,
    },
    {
      id: 'telecom-copilot',
      title: 'telecom-copilot',
      subtitle: 'Multi-Agent Operational Decision Support System for Telecom Operations',
      badge: 'NOC Operations / CRAG',
      badgeColor: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
      description: 'Intelligent copilot for Network Operations Center (NOC) engineers and field technicians to triage cell tower alarms, diagnose network anomalies, and search thousands of complex standard operating procedures (SOPs).',
      highlights: [
        'Self-reflective Corrective RAG (CRAG) combining dense vector embeddings with BM25 keyword matching.',
        '68% reduction in mean time to distinguish fiber cuts from BGP route flapping incidents.',
        'Permission-gated tool calling allowing live network diagnostics (ping, traceroute, telemetry).',
      ],
      stack: ['Python', 'FastAPI', 'Llama 3', 'Mistral', 'ChromaDB', 'Celery', 'Docker'],
      github: 'https://github.com/vindon/telecom-copilot',
      icon: Network,
    },
    {
      id: 'shanti-news-pipeline',
      title: 'shanti-news-pipeline',
      subtitle: 'Deterministic Ingest, Moderation & Quota-Aware News Digest Engine',
      badge: 'Editorial AI & Ranking',
      badgeColor: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800',
      description: 'The algorithmic backbone powering Shanti News: multi-source RSS collection, deterministic clickbait filtering, recency-decay scoring, and mathematical edition quota adherence.',
      highlights: [
        'Deterministic clickbait rejection CLI and live filter tuner with regex audit capabilities.',
        'Mathematical recency decay algorithm balancing breaking urgency with long-form depth.',
        'Guaranteed desk quotas: ≥2 constructive stories, ≤3 sensitive stories, and ≥4 independent desks.',
      ],
      stack: ['TypeScript', 'Node.js', 'Express', 'Vitest', 'Tailwind CSS'],
      github: 'https://github.com/vindon',
      icon: Compass,
    },
  ];

  const skills = [
    { category: 'Generative AI & LLMs', items: ['PyTorch', 'LangChain', 'LangGraph', 'LlamaIndex', 'vLLM', 'Ollama', 'Prompt Engineering', 'LoRA / PEFT', 'Hugging Face'] },
    { category: 'Vector & Search', items: ['Qdrant', 'ChromaDB', 'Pinecone', 'FAISS', 'Hybrid Search (BM25 + Dense)', 'Cohere Rerank', 'BGE Embeddings'] },
    { category: 'Languages', items: ['Python', 'TypeScript', 'JavaScript', 'SQL', 'Bash', 'Go'] },
    { category: 'Backend & Distributed', items: ['FastAPI', 'Node.js', 'Express', 'Celery', 'Redis', 'PostgreSQL', 'SQLite', 'RabbitMQ'] },
    { category: 'Speech & Multimodal', items: ['Whisper STT', 'PyAnnote Diarization', 'FastPitch', 'WebRTC', 'FFmpeg'] },
    { category: 'Infrastructure & Ops', items: ['Docker', 'Kubernetes', 'AWS SageMaker', 'GCP', 'Linux ARM64', 'GitHub Actions CI/CD'] },
  ];

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-8 space-y-8 animate-fadeIn">
      {/* Profile Header Banner */}
      <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-sm p-6 md:p-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-stone-900 to-stone-700 dark:from-stone-700 dark:to-stone-900 text-white flex items-center justify-center font-serif text-2xl font-bold shadow-sm">
              VN
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="shanti-article-title text-stone-900 dark:text-stone-100 mb-0">
                  Vinoth Nataraj
                </h1>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono font-medium bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300 border border-red-200 dark:border-red-900">
                  AI Practitioner @ Verizon
                </span>
              </div>
              <p className="text-stone-600 dark:text-stone-400 mt-1 text-sm md:text-base font-sans">
                Architecting resilient LLM pipelines, autonomous multi-agent systems, and enterprise telecom intelligence.
              </p>
              <div className="flex items-center gap-3 mt-3 text-xs text-stone-500 font-mono flex-wrap">
                <span>📍 India / Global</span>
                <span>•</span>
                <span>⚡ Focus: LLM Serving & Deterministic Guardrails</span>
                <span>•</span>
                <a 
                  href="https://github.com/vindon" 
                  target="_blank" 
                  rel="noreferrer"
                  className="text-stone-900 dark:text-stone-200 font-medium hover:underline inline-flex items-center gap-1"
                >
                  <Github className="w-3.5 h-3.5" />
                  github.com/vindon
                </a>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5 w-full md:w-auto">
            <button
              onClick={handleCopyMarkdown}
              id="btn-copy-portfolio"
              className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-800 dark:text-stone-200 text-sm font-medium hover:bg-stone-100 dark:hover:bg-stone-700 transition-colors shadow-sm"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-stone-600 dark:text-stone-400" />}
              <span>{copied ? 'Copied Markdown!' : 'Copy README.md'}</span>
            </button>
            <a
              href="https://github.com/vindon"
              target="_blank"
              rel="noreferrer"
              id="btn-visit-github"
              className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 dark:bg-stone-100 dark:hover:bg-white text-white dark:text-stone-900 text-sm font-medium transition-colors shadow-sm"
            >
              <Github className="w-4 h-4" />
              <span>GitHub Profile</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-60" />
            </a>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 mt-6 border-t border-stone-100 dark:border-stone-800 pt-4 overflow-x-auto">
          {[
            { id: 'projects', label: 'Flagship Projects', icon: Layers },
            { id: 'architecture', label: 'Architecture & Principles', icon: Cpu },
            { id: 'skills', label: 'Technical Stack', icon: Code2 },
            { id: 'markdown', label: 'Portfolio Source (PORTFOLIO.md)', icon: Terminal },
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs md:text-sm font-medium transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 shadow-sm'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB CONTENT: PROJECTS */}
      {activeTab === 'projects' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="shanti-section-title text-stone-900 dark:text-stone-100">
              Featured Systems & Repositories
            </h2>
            <span className="text-xs text-stone-500 font-mono">
              4 Production Solutions
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {projects.map((proj) => {
              const Icon = proj.icon;
              return (
                <div
                  key={proj.id}
                  className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-6 flex flex-col justify-between hover:border-stone-300 dark:hover:border-stone-700 transition-all shadow-sm"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-10 h-10 rounded-xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-800 dark:text-stone-200">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${proj.badgeColor}`}>
                        {proj.badge}
                      </span>
                    </div>

                    <div>
                      <h3 className="shanti-feed-card-title text-stone-900 dark:text-stone-100 mb-0.5">
                        {proj.title}
                      </h3>
                      <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                        {proj.subtitle}
                      </p>
                    </div>

                    <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                      {proj.description}
                    </p>

                    <div className="bg-stone-50 dark:bg-stone-950/60 rounded-xl p-3 border border-stone-100 dark:border-stone-800 space-y-1.5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 font-mono">
                        Key Outcomes:
                      </p>
                      {proj.highlights.map((h, i) => (
                        <p key={i} className="text-xs text-stone-600 dark:text-stone-400 flex items-start gap-1.5">
                          <span className="text-emerald-500 font-bold">•</span>
                          <span>{h}</span>
                        </p>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-stone-100 dark:border-stone-800 space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {proj.stack.map(tech => (
                        <span
                          key={tech}
                          className="px-2 py-0.5 rounded-md bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 text-xs font-mono"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <a
                      href={proj.github}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-between w-full text-xs font-medium text-stone-800 dark:text-stone-200 hover:text-stone-950 dark:hover:text-white pt-1 group"
                    >
                      <span className="flex items-center gap-1.5">
                        <Github className="w-3.5 h-3.5" />
                        <span>Inspect repository on GitHub</span>
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB CONTENT: ARCHITECTURE */}
      {activeTab === 'architecture' && (
        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-6 md:p-8 space-y-6">
          <div>
            <h2 className="shanti-section-title text-stone-900 dark:text-stone-100">
              Architectural Philosophy & Engineering Pillars
            </h2>
            <p className="text-stone-600 dark:text-stone-400 text-sm mt-1">
              Guiding principles honed across enterprise telecommunications and generative AI deployments.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-stone-200 dark:border-stone-800 rounded-xl p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-stone-900 dark:text-stone-100 font-semibold text-sm">
                <Shield className="w-4 h-4 text-emerald-600" />
                <span>Deterministic Verification Over Vague Prompts</span>
              </div>
              <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                Prompting alone is never sufficient for enterprise production. Every system is bounded with strict Pydantic schemas, deterministic regex filters, and finite state validation to guarantee verifiable outputs.
              </p>
            </div>

            <div className="border border-stone-200 dark:border-stone-800 rounded-xl p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-stone-900 dark:text-stone-100 font-semibold text-sm">
                <Zap className="w-4 h-4 text-amber-600" />
                <span>Latency is a Feature</span>
              </div>
              <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                Every generative user journey is assigned a strict latency budget. Continuous token streaming, early termination triggers, KV-cache re-use, and speculative decoding keep interfaces snappy (&lt;400ms TTFT).
              </p>
            </div>

            <div className="border border-stone-200 dark:border-stone-800 rounded-xl p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-stone-900 dark:text-stone-100 font-semibold text-sm">
                <Cpu className="w-4 h-4 text-blue-600" />
                <span>Domain Adaptation &gt; Brute Parameter Scale</span>
              </div>
              <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                Curated domain data and LoRA fine-tuned compact models (8B/7B) paired with hybrid retrieval consistently outperform 70B+ generic models on telecom tasks at a fraction of compute cost.
              </p>
            </div>

            <div className="border border-stone-200 dark:border-stone-800 rounded-xl p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-stone-900 dark:text-stone-100 font-semibold text-sm">
                <Bot className="w-4 h-4 text-indigo-600" />
                <span>Multi-Agent Specialization & Human Checkpoints</span>
              </div>
              <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                Breaking complex workflows into modular, discrete agents (Scout, Editor, Form Filler, Validator) allows granular observability, audit logging, and precise human-in-the-loop escalation.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: SKILLS */}
      {activeTab === 'skills' && (
        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-6 md:p-8 space-y-6">
          <div>
            <h2 className="shanti-section-title text-stone-900 dark:text-stone-100">
              Technical Stack & Domain Competencies
            </h2>
            <p className="text-stone-600 dark:text-stone-400 text-sm mt-1">
              Production battle-tested tools, frameworks, and deployment environments.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {skills.map((skillGroup) => (
              <div key={skillGroup.category} className="border border-stone-200 dark:border-stone-800 rounded-xl p-5 space-y-3">
                <h3 className="shanti-feed-card-title text-stone-900 dark:text-stone-100 mb-1">
                  {skillGroup.category}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {skillGroup.items.map((item) => (
                    <span
                      key={item}
                      className="px-2.5 py-1 rounded-md bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 text-xs font-medium border border-stone-200/60 dark:border-stone-700"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT: MARKDOWN */}
      {activeTab === 'markdown' && (
        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-6 md:p-8 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="shanti-section-title text-stone-900 dark:text-stone-100">
                PORTFOLIO.md Content
              </h2>
              <p className="text-xs text-stone-500">
                Raw Markdown ready for GitHub Profile README or portfolio repos.
              </p>
            </div>
            <button
              onClick={handleCopyMarkdown}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 text-xs font-medium"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy to Clipboard'}</span>
            </button>
          </div>

          <div className="bg-stone-950 text-stone-200 p-4 rounded-xl font-mono text-xs overflow-x-auto max-h-[500px] border border-stone-800 leading-relaxed">
            <pre className="whitespace-pre-wrap">{`# Vinoth Nataraj — AI Practitioner & Systems Engineer
GitHub: https://github.com/vindon | AI Practitioner @ Verizon

### Flagship Projects:
1. telecom-call-intelligence: Dual-channel audio STT + CTC domain vocabulary + PII redaction + multi-task LLM reasoning.
2. JobHunterAI: Multi-agent AI job hunter with LangGraph, resume tailoring, and Playwright application agent.
3. telecom-copilot: Multi-agent operational copilot for telecom NOC engineers, CRAG search over SOPs, root cause analysis.
4. shanti-news-pipeline: Ingest pipeline, deterministic clickbait filter, recency decay ranking, and quota-adherent publishing.

### Core Stack:
Python • PyTorch • LangChain • LangGraph • LlamaIndex • vLLM • FastAPI • Qdrant • Docker • TypeScript`}</pre>
          </div>
        </div>
      )}
    </div>
  );
};
