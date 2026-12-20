export type CharacterId = 'blitz' | 'atlas' | 'pixel' | 'nova';

export type CharacterMood = 'idle' | 'problem' | 'solution' | 'celebrating';

export interface CharacterPersona {
  id: CharacterId;
  name: string;
  role: string;
  specialty: string;
  heroDisplayTitle: string;
  src: string;
  bg: string;
  panel: string;
  accentText: string;
  problemQuote: string;
  solutionQuote: string;
  celebratingQuote: string;
  idleQuote: string;
}

export interface ServiceOffering {
  id: string;
  number: string;
  characterId: CharacterId;
  worldId: string;
  title: string;
  shortTitle: string;
  tagline: string;
  description: string;
  basePriceMin: number;
  basePriceMax: number;
  weeksMin: number;
  weeksMax: number;
  problemTitle: string;
  problemPoints: string[];
  problemCost: string;
  solutionTitle: string;
  solutionPoints: string[];
  deliverables: string[];
  metrics: { label: string; value: string }[];
  interactiveDemoTitle: string;
  interactiveDemoRows: { label: string; before: string; after: string }[];
}

export interface AddonOffering {
  id: string;
  number: string;
  title: string;
  characterId: CharacterId;
  summary: string;
  priceAdd: number;
  weeksAdd: number;
  impactMetric: string;
  deliverables: string[];
}

export const CHARACTERS: Record<CharacterId, CharacterPersona> = {
  blitz: {
    id: 'blitz',
    name: 'Blitz',
    role: 'Growth & AI Search Lead',
    specialty: 'AEO & GEO Marketing',
    heroDisplayTitle: 'AI MARKETING',
    src: 'https://fifth-gentle-45902158.figma.site/_components/v2/4de492f6d9cf8244ad5293233e5c6f52407d42fc/1.02464a56.png',
    bg: '#F4845F',
    panel: '#F79B7F',
    accentText: '#4A1809',
    idleQuote: 'Ready to rank your brand inside ChatGPT, Perplexity, and Google AI.',
    problemQuote: 'Wait—buyers are asking AI assistants and never seeing your name!',
    solutionQuote: 'Boom! Structured entity graphs put your brand at citation #1.',
    celebratingQuote: 'AEO & GEO locked in! Your organic AI pipeline is officially queued.',
  },
  atlas: {
    id: 'atlas',
    name: 'Atlas',
    role: 'Systems & CRM Architect',
    specialty: 'AI Platforms & CRM',
    heroDisplayTitle: 'AI PLATFORMS',
    src: 'https://fifth-gentle-45902158.figma.site/_components/v2/4de492f6d9cf8244ad5293233e5c6f52407d42fc/2.b977faab.png',
    bg: '#6BBF7A',
    panel: '#85CC92',
    accentText: '#0E3317',
    idleQuote: 'Engineering rock-solid AI platforms and zero-friction custom CRMs.',
    problemQuote: 'Disconnected spreadsheets and unworked leads are leaking revenue.',
    solutionQuote: 'Unified RAG platform + auto-scoring CRM keeps every deal moving.',
    celebratingQuote: 'Architecture added! Clean pipelines and autonomous scale ahead.',
  },
  pixel: {
    id: 'pixel',
    name: 'Pixel',
    role: '3D Web & UX Director',
    specialty: 'Custom AI Websites',
    heroDisplayTitle: 'AI WEBSITES',
    src: 'https://fifth-gentle-45902158.figma.site/_components/v2/4de492f6d9cf8244ad5293233e5c6f52407d42fc/3.4df853b4.png',
    bg: '#E882B4',
    panel: '#ED9DC4',
    accentText: '#4A0F2C',
    idleQuote: 'Crafting unforgettable 3D web stages with live AI sales concierges.',
    problemQuote: 'Static template sites feel forgettable and bounce high-ticket buyers.',
    solutionQuote: 'Motion-crafted 3D storytelling turns casual visits into booked demos!',
    celebratingQuote: 'Custom AI Website selected! Let us build something unforgettable.',
  },
  nova: {
    id: 'nova',
    name: 'Nova',
    role: 'Mobile & AI App Engineer',
    specialty: 'AI App Development',
    heroDisplayTitle: 'AI APPS',
    src: 'https://fifth-gentle-45902158.figma.site/_components/v2/4de492f6d9cf8244ad5293233e5c6f52407d42fc/4.4457fbce.png',
    bg: '#6EB5FF',
    panel: '#8DC4FF',
    accentText: '#0B2B4F',
    idleQuote: 'Shipping native iOS, Android, and web apps powered by real-time AI.',
    problemQuote: 'Clunky mobile workflows force users to abandon tasks halfway through.',
    solutionQuote: 'Voice-first, vision-capable AI apps solve user requests in seconds!',
    celebratingQuote: 'AI App Development added! Speed and polish coming right up.',
  },
};

export const HERO_FIGURINES = [
  CHARACTERS.blitz,
  CHARACTERS.atlas,
  CHARACTERS.pixel,
  CHARACTERS.nova,
];

export const CORE_SERVICES: ServiceOffering[] = [
  {
    id: 'ai-marketing-aeo-geo',
    number: '01',
    characterId: 'blitz',
    worldId: 'world-marketing',
    title: 'AI Marketing Services (AEO & GEO)',
    shortTitle: 'AI Marketing AEO/GEO',
    tagline: 'Capture high-intent buyers inside ChatGPT, Perplexity, Gemini & Search.',
    description:
      'Traditional SEO alone no longer captures modern software buyers. We engineer Answer Engine Optimization (AEO) and Generative Engine Optimization (GEO) systems that earn top brand citations across AI search engines.',
    basePriceMin: 3200,
    basePriceMax: 5800,
    weeksMin: 2,
    weeksMax: 4,
    problemTitle: 'Invisible in AI Answers & Rising Ad Costs',
    problemPoints: [
      'Competitors get recommended by ChatGPT & Perplexity while your brand is omitted',
      'Legacy blog posts fail to trigger AI Overview citations or structured schema',
      'Paid acquisition costs climb 30%+ quarter over quarter with zero organic compounding',
    ],
    problemCost: 'Missing 40–60% of zero-click AI-assisted buyer research',
    solutionTitle: 'Full-Stack AEO + GEO Authority Engine',
    solutionPoints: [
      'LLM entity optimization, Schema.org knowledge graphs & verified citation hubs',
      'Programmatic comparison, FAQ & benchmark pages engineered for AI retrieval',
      'Weekly citation tracking across OpenAI, Perplexity, Claude & Google AI Overviews',
    ],
    deliverables: [
      'Entity Knowledge Graph & Schema Architecture',
      'AEO Citation Hub & Conversational Answer Pages',
      'Multi-Engine GEO Visibility Telemetry',
    ],
    metrics: [
      { label: 'AI Citation Lift', value: '+310%' },
      { label: 'Index Velocity', value: '14 Days' },
      { label: 'Pipeline ROI', value: '4.4x' },
    ],
    interactiveDemoTitle: 'AI Answer Share Comparison',
    interactiveDemoRows: [
      { label: 'ChatGPT Brand Mentions', before: '0 / 20 queries', after: '16 / 20 top-3' },
      { label: 'Perplexity Source Links', before: 'Unlisted', after: '#1 Cited Domain' },
      { label: 'Google AI Overview Share', before: '4% visibility', after: '62% visibility' },
    ],
  },
  {
    id: 'custom-ai-website',
    number: '02',
    characterId: 'pixel',
    worldId: 'world-websites',
    title: 'Custom AI Websites',
    shortTitle: 'Custom AI Websites',
    tagline: 'Interactive 3D web experiences engineered to qualify and convert.',
    description:
      'Move past generic templates. We design bespoke, motion-driven web experiences featuring 3D spatial depth, interactive product sandboxes, and built-in AI sales assistants that answer buyer questions instantly.',
    basePriceMin: 4500,
    basePriceMax: 8500,
    weeksMin: 3,
    weeksMax: 5,
    problemTitle: 'Static Brochure Sites That Fail to Engage',
    problemPoints: [
      'Visitors skim for 8 seconds and bounce because your site looks identical to competitors',
      'Zero interactive demos—prospects must book a call just to understand your pricing',
      'No 24/7 AI concierge to capture after-hours international traffic',
    ],
    problemCost: 'Under 1.2% visitor-to-lead conversion rate on paid & organic clicks',
    solutionTitle: '3D Motion Stage + Conversational Conversion Layer',
    solutionPoints: [
      '60fps scroll-driven storytelling, interactive 3D characters & custom visual craft',
      'Built-in live AI estimator & guided product walkthroughs tailored to buyer role',
      'Sub-second Vite/React architecture with clean accessibility & SEO/AEO markup',
    ],
    deliverables: [
      'Bespoke Interactive UI & 3D Motion System',
      'Embedded AI Buyer Concierge & Quote Flow',
      'AEO-Ready Semantic HTML & Performance Tuning',
    ],
    metrics: [
      { label: 'Conversion Lift', value: '3.8x' },
      { label: 'Frame Target', value: '60 FPS' },
      { label: 'Bounce Drop', value: '-48%' },
    ],
    interactiveDemoTitle: 'Visitor Journey Telemetry',
    interactiveDemoRows: [
      { label: 'Avg. Time on Page', before: '0m 38s', after: '3m 45s' },
      { label: 'Interactive Estimator Starts', before: 'None', after: '34% of visits' },
      { label: 'Qualified Demo Bookings', before: '1.1% rate', after: '4.2% rate' },
    ],
  },
  {
    id: 'ai-platforms',
    number: '03',
    characterId: 'atlas',
    worldId: 'world-platforms-crm',
    title: 'AI Platforms',
    shortTitle: 'AI Platforms',
    tagline: 'Custom SaaS engines, multi-agent control rooms & private RAG hubs.',
    description:
      'Turn proprietary data and internal playbooks into scalable software products. We architect multi-tenant AI platforms with role-based permissions, vector search over private docs, and deterministic tool orchestration.',
    basePriceMin: 8500,
    basePriceMax: 16000,
    weeksMin: 4,
    weeksMax: 8,
    problemTitle: 'Fragmented Tools & Manual Knowledge Hunting',
    problemPoints: [
      'Teams paste sensitive data into public chat windows with zero audit control',
      'Employees spend hours searching PDFs, Slack threads, and legacy drives for answers',
      'Off-the-shelf SaaS subscriptions cost thousands monthly yet fail your exact workflow',
    ],
    problemCost: '12+ hours lost per employee weekly on manual synthesis',
    solutionTitle: 'Owned Multi-Tenant AI Platform & RAG Core',
    solutionPoints: [
      'Private document ingestion with citation-backed answers and strict access boundaries',
      'Orchestrated AI agent pipelines connecting internal APIs, billing & webhooks',
      'Real-time usage metering, prompt versioning & executive observability console',
    ],
    deliverables: [
      'Full-Stack SaaS Architecture & Auth Layer',
      'Vector Knowledge Base (RAG) with Citations',
      'Multi-Agent Execution & API Gateway',
    ],
    metrics: [
      { label: 'Retrieval Speed', value: '<120ms' },
      { label: 'Manual Ops Cut', value: '-85%' },
      { label: 'Uptime SLA', value: '99.9%' },
    ],
    interactiveDemoTitle: 'Enterprise Workspace Impact',
    interactiveDemoRows: [
      { label: 'Doc Synthesis Time', before: '45 mins / report', after: '18 seconds' },
      { label: 'Data Governance', before: 'Public AI prompts', after: 'Role-Scoped Private' },
      { label: 'Per-Seat SaaS Waste', before: '$4,200 / mo', after: 'Owned IP Asset' },
    ],
  },
  {
    id: 'crm-development',
    number: '04',
    characterId: 'atlas',
    worldId: 'world-platforms-crm',
    title: 'CRM Development',
    shortTitle: 'CRM Development',
    tagline: 'Bespoke AI-powered CRMs with auto-enrichment & smart follow-ups.',
    description:
      'Replace bloated generic CRMs with a custom revenue engine tailored to your exact sales stages. Leads are automatically enriched, scored by AI, and followed up via WhatsApp, email, and calendar links.',
    basePriceMin: 6000,
    basePriceMax: 12500,
    weeksMin: 4,
    weeksMax: 7,
    problemTitle: 'Bloated CRMs Full of Stale Data & Dropped Follow-Ups',
    problemPoints: [
      'Sales reps spend 40% of their week manually logging notes and updating deal stages',
      'Warm inbound inquiries wait hours for a reply and cool down fast',
      'Generic CRMs force awkward workarounds for your industry pricing & onboarding rules',
    ],
    problemCost: '28% of qualified pipeline slips through manual follow-up gaps',
    solutionTitle: 'Autonomous AI CRM Tailored to Your Sales Motion',
    solutionPoints: [
      'Instant AI lead enrichment, fit scoring & next-best-action summaries per contact',
      'Automated WhatsApp, SMS & email follow-up drafts synced to rep calendars',
      'Live Kanban deal board, automated invoicing triggers & forecast accuracy analytics',
    ],
    deliverables: [
      'Custom Pipeline UI & Contact Timeline',
      'AI Lead Scoring & Call/Email Summarizer',
      'Two-Way Calendar, WhatsApp & Billing Sync',
    ],
    metrics: [
      { label: 'Deal Velocity', value: '3.2x' },
      { label: 'Lead Response', value: '<30 sec' },
      { label: 'Manual Entry', value: '0 hrs' },
    ],
    interactiveDemoTitle: 'Revenue Pipeline Transformation',
    interactiveDemoRows: [
      { label: 'First-Touch Reply', before: '4.5 hours avg', after: '22 seconds AI-assisted' },
      { label: 'CRM Data Hygiene', before: '52% incomplete', after: '99% auto-enriched' },
      { label: 'Close Rate on Warm Leads', before: '14%', after: '31%' },
    ],
  },
  {
    id: 'ai-app-development',
    number: '05',
    characterId: 'nova',
    worldId: 'world-apps',
    title: 'AI App Development',
    shortTitle: 'AI App Development',
    tagline: 'iOS, Android & cross-platform apps with voice, vision & smart agents.',
    description:
      'Launch mobile and desktop applications users genuinely love opening. From real-time voice copilots and camera/OCR scanning to offline-resilient field apps, we ship production builds end to end.',
    basePriceMin: 7500,
    basePriceMax: 15000,
    weeksMin: 4,
    weeksMax: 8,
    problemTitle: 'Sluggish Apps & High Abandonment on Mobile',
    problemPoints: [
      'Users struggle through 10+ form screens on mobile instead of speaking or snapping a photo',
      'Separate iOS and Android codebases double engineering time and bug backlogs',
      'AI APIs bolted on naively feel slow, laggy, and unreliable on cellular connections',
    ],
    problemCost: '65% mobile onboarding drop-off before first completed action',
    solutionTitle: 'Multimodal Native & Cross-Platform AI Apps',
    solutionPoints: [
      'Unified React Native / Web architecture shipping cleanly to iOS, Android & Desktop',
      'Streaming voice input, camera/document vision & tactile feedback under 350ms',
      'Push notification triggers, offline sync queue & App Store / Play Store release prep',
    ],
    deliverables: [
      'iOS, Android & PWA Production Build',
      'Streaming Voice & Vision AI Capabilities',
      'Push Telemetry, Analytics & Store Launch Kit',
    ],
    metrics: [
      { label: 'Voice Latency', value: '<350ms' },
      { label: 'Platforms', value: 'iOS+Web' },
      { label: 'Task Completion', value: '91%' },
    ],
    interactiveDemoTitle: 'Mobile Experience Benchmark',
    interactiveDemoRows: [
      { label: 'Onboarding Flow', before: '12 manual fields', after: '15s voice or scan' },
      { label: 'Codebase Efficiency', before: '2 separate teams', after: '1 unified stack' },
      { label: '7-Day User Retention', before: '19%', after: '54%' },
    ],
  },
];

export const AI_ADDONS: AddonOffering[] = [
  {
    id: 'addon-voice-agents',
    number: '06',
    title: '24/7 AI Voice & Chat Agents',
    characterId: 'nova',
    summary:
      'Multilingual web, phone & WhatsApp receptionists that qualify leads, answer service questions, and book meetings straight onto your calendar.',
    priceAdd: 2400,
    weeksAdd: 2,
    impactMetric: '85% inquiries auto-resolved',
    deliverables: ['Custom Voice/Chat Persona', 'Calendar Booking Sync', 'CRM Transcript Logging'],
  },
  {
    id: 'addon-workflow-automation',
    number: '07',
    title: 'Enterprise Workflow & API Automation',
    characterId: 'atlas',
    summary:
      'Zero-touch bridges connecting Stripe, Slack, HubSpot, email, invoicing, and internal databases so repetitive back-office tasks run automatically.',
    priceAdd: 1800,
    weeksAdd: 1,
    impactMetric: '30+ team hrs saved / wk',
    deliverables: ['Webhook & API Orchestration', 'Error Retry Guardrails', 'Slack/Email Alerts'],
  },
  {
    id: 'addon-analytics-dashboards',
    number: '08',
    title: 'AI Analytics & Revenue Dashboards',
    characterId: 'blitz',
    summary:
      'Live executive command panels combining AEO/GEO citations, ad spend ROAS, CRM funnel velocity, and AI anomaly forecasting in one view.',
    priceAdd: 2200,
    weeksAdd: 2,
    impactMetric: 'Real-time KPI clarity',
    deliverables: ['Unified KPI Telemetry', 'AI Churn & Revenue Alerts', 'Exportable Client Reports'],
  },
];

export const WORLD_NAV_ITEMS = [
  { id: 'world-hero', label: 'Showcase', color: '#F4845F' },
  { id: 'world-marketing', label: 'AEO & GEO', color: '#F4845F' },
  { id: 'world-websites', label: 'AI Websites', color: '#E882B4' },
  { id: 'world-platforms-crm', label: 'Platforms & CRM', color: '#6BBF7A' },
  { id: 'world-apps', label: 'AI Apps', color: '#6EB5FF' },
  { id: 'world-addons', label: '3 AI Add-Ons', color: '#F4845F' },
  { id: 'world-estimator', label: 'Pricing & Brief', color: '#FFFFFF' },
];
