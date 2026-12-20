export type ChapterTheme = 'dark' | 'light';

export type AstroPose =
  | 'hero'
  | 'scan'
  | 'type'
  | 'phone'
  | 'chart'
  | 'agents'
  | 'radar'
  | 'finale';

export interface ChapterSpec {
  id: string;
  index: number;
  hudLabel: string;
  kicker: string;
  title: string;
  subtitle: string;
  theme: ChapterTheme;
  heightClass: string;
  side: 'center' | 'left' | 'right';
  pose: AstroPose;
  desktopPos: [number, number, number];
  desktopRotY: number;
  desktopScale: number;
  mobilePos: [number, number, number];
  mobileScale: number;
  resultBadge?: string;
}

export const CHAPTERS: ChapterSpec[] = [
  {
    id: 'ch-intro',
    index: 0,
    hudLabel: '01 Intro',
    kicker: 'Welcome to the Selgatek World',
    title: 'SELGATEK AI',
    subtitle: 'Full-Stack AI Engineering. We Build Autonomous Systems. You Scale.',
    theme: 'dark',
    heightClass: 'min-h-[100vh]',
    side: 'center',
    pose: 'hero',
    desktopPos: [0, -0.58, 0.15],
    desktopRotY: 0,
    desktopScale: 1.08,
    mobilePos: [0, -0.35, -0.3],
    mobileScale: 0.78,
  },
  {
    id: 'ch-problem',
    index: 1,
    hudLabel: '02 Problem',
    kicker: 'Diagnostic Report',
    title: 'Why Manual Teams Stall',
    subtitle:
      'Disconnected legacy tools, slow follow-ups, static sites, and zero visibility inside AI search.',
    resultBadge: 'Unified AI fix',
    theme: 'dark',
    heightClass: 'min-h-[120vh]',
    side: 'right',
    pose: 'scan',
    desktopPos: [-2.05, -0.45, 0.35],
    desktopRotY: 0.34,
    desktopScale: 0.96,
    mobilePos: [0, 0.85, -0.6],
    mobileScale: 0.62,
  },
  {
    id: 'ch-web',
    index: 2,
    hudLabel: '03 AI Web',
    kicker: 'AI Website Development',
    title: 'Smart Websites Built to Convert.',
    subtitle:
      'High-speed interactive platforms with embedded smart search and real-time AI concierges.',
    resultBadge: '4–6 week build',
    theme: 'light',
    heightClass: 'min-h-[110vh]',
    side: 'left',
    pose: 'type',
    desktopPos: [2.05, -0.45, 0.3],
    desktopRotY: -0.34,
    desktopScale: 0.96,
    mobilePos: [0, 0.92, -0.7],
    mobileScale: 0.6,
  },
  {
    id: 'ch-apps',
    index: 3,
    hudLabel: '04 AI Apps',
    kicker: 'AI App Development',
    title: 'Mobile & SaaS Powered by AI.',
    subtitle:
      'End-to-end iOS, Android, and cloud platforms with voice, vision, and resilient APIs.',
    resultBadge: 'iOS · Android · SaaS',
    theme: 'dark',
    heightClass: 'min-h-[110vh]',
    side: 'right',
    pose: 'phone',
    desktopPos: [-2.05, -0.42, 0.3],
    desktopRotY: 0.32,
    desktopScale: 0.96,
    mobilePos: [0, 0.92, -0.7],
    mobileScale: 0.6,
  },
  {
    id: 'ch-crm',
    index: 4,
    hudLabel: '05 AI CRM',
    kicker: 'Custom CRMs & Platforms',
    title: 'Pipelines That Run Themselves.',
    subtitle:
      'Bespoke CRMs and portals built around your workflows with automated lead scoring.',
    resultBadge: 'Zero dropped deals',
    theme: 'light',
    heightClass: 'min-h-[110vh]',
    side: 'left',
    pose: 'chart',
    desktopPos: [2.05, -0.38, 0.25],
    desktopRotY: -0.3,
    desktopScale: 0.96,
    mobilePos: [0, 0.92, -0.7],
    mobileScale: 0.6,
  },
  {
    id: 'ch-agents',
    index: 5,
    hudLabel: '06 AI Agents',
    kicker: 'AI Agents & Automation',
    title: 'Digital Workers, On 24/7.',
    subtitle:
      'Multi-step agents across WhatsApp, email, support desks, and ERPs clearing repetitive work.',
    resultBadge: '< 15s lead reply',
    theme: 'dark',
    heightClass: 'min-h-[110vh]',
    side: 'right',
    pose: 'agents',
    desktopPos: [-1.9, -0.25, 0.45],
    desktopRotY: 0.28,
    desktopScale: 0.95,
    mobilePos: [0, 0.92, -0.7],
    mobileScale: 0.6,
  },
  {
    id: 'ch-aeo',
    index: 6,
    hudLabel: '07 AEO / GEO',
    kicker: 'AI Search Visibility',
    title: 'Get Cited First by AI.',
    subtitle:
      'Answer Engine and Generative Engine Optimization across ChatGPT, Gemini, and Perplexity.',
    resultBadge: 'Top AI citations',
    theme: 'light',
    heightClass: 'min-h-[110vh]',
    side: 'left',
    pose: 'radar',
    desktopPos: [2.0, -0.4, 0.35],
    desktopRotY: -0.32,
    desktopScale: 0.96,
    mobilePos: [0, 0.92, -0.7],
    mobileScale: 0.6,
  },
  {
    id: 'ch-launch',
    index: 7,
    hudLabel: '08 Launch',
    kicker: 'Mission Launchpad',
    title: 'Build Your Future With Selgatek',
    subtitle:
      'Pick what you need · 20-min scoping call · Fixed roadmap in 48 hours.',
    theme: 'dark',
    heightClass: 'min-h-[100vh]',
    side: 'center',
    pose: 'finale',
    desktopPos: [0, -0.42, 0.55],
    desktopRotY: 0,
    desktopScale: 1.0,
    mobilePos: [0, 0.95, -0.65],
    mobileScale: 0.64,
  },
];

export const BOTTLENECKS = [
  {
    label: 'Legacy Silos',
    problem: 'Disconnected spreadsheets, CRMs, and inboxes leak context.',
    fix: 'Unified AI-native data graph synced automatically in real time.',
  },
  {
    label: 'Manual Follow-Ups',
    problem: 'Leads cool off while teams copy-paste replies by hand.',
    fix: 'Autonomous response flows qualify and schedule leads 24/7.',
  },
  {
    label: 'Static Websites',
    problem: 'Brochure pages look dated and fail to guide buyer intent.',
    fix: 'Interactive AI web platforms tailored to each visitor session.',
  },
  {
    label: 'AI Search Invisibility',
    problem: 'Missing citations inside ChatGPT, Gemini, and Perplexity answers.',
    fix: 'Structured AEO/GEO entity architecture built to earn top citations.',
  },
];

export const WEB_TABS = [
  {
    id: 'webgl',
    label: 'React / WebGL',
    headline: 'Fluid 60fps storytelling that holds attention.',
    detail:
      'Interactive 3D brand mascots, crisp typographic hierarchy, and responsive layouts engineered for high international conversion.',
    specs: 'Sub-second LCP · Responsive Motion · SEO Structured',
  },
  {
    id: 'concierge',
    label: 'Embedded AI Concierge',
    headline: 'Real-time visitor guidance and instant scoping.',
    detail:
      'Context-aware assistants answer product questions, capture project briefs, and route qualified inquiries directly to your calendar.',
    specs: 'Live Knowledge Sync · Multi-Language · Lead Routing',
  },
  {
    id: 'speed',
    label: 'Sub-Second Speed',
    headline: 'Global edge delivery with lean engineering.',
    detail:
      'Code-split bundles, clean asset compression, and disciplined rendering budgets keep every interaction crisp on desktop and mobile.',
    specs: 'Edge Cached · Zero Bloat · Accessibility Ready',
  },
];

export const APP_TOGGLES = [
  {
    id: 'mobile',
    label: 'iOS & Android',
    headline: 'Native-feel mobile products built to ship fast.',
    detail:
      'Cross-platform apps with offline resilience, biometric security, push workflows, and crisp tactile micro-interactions.',
    points: ['Unified design system', 'App Store & Play Store release', 'Analytics & crash telemetry'],
  },
  {
    id: 'saas',
    label: 'AI SaaS Platforms',
    headline: 'Multi-tenant cloud software ready for scale.',
    detail:
      'Subscription billing, role-based access, team workspaces, and embedded AI copilots designed around high retention.',
    points: ['Role-based workspaces', 'Usage metering & billing', 'Audit-ready API architecture'],
  },
  {
    id: 'multimodal',
    label: 'Voice & Vision APIs',
    headline: 'Hands-free commands and real-world understanding.',
    detail:
      'Real-time speech transcription, document extraction, visual inspection, and conversational interfaces powered by modern models.',
    points: ['Low-latency voice chat', 'Smart OCR & extraction', 'Streaming response UX'],
  },
];

export const CRM_STAGES = [
  { stage: 'Inbound Leads', count: '1,240', pct: 100, note: 'Captured from web, chat & ads' },
  { stage: 'Auto-Qualified', count: '684', pct: 74, note: 'Scored by intent & budget rules' },
  { stage: 'Calls Booked', count: '295', pct: 52, note: 'Scheduled with instant reminders' },
  { stage: 'Proposals Sent', count: '148', pct: 36, note: 'Generated from scoped templates' },
  { stage: 'Closed Revenue', count: '64', pct: 24, note: 'Synced cleanly to onboarding' },
];

export const AGENT_FLOWS = [
  {
    id: 'lead',
    label: 'Lead Qualification Agent',
    summary: 'Greets inbound prospects in under 15 seconds across WhatsApp and web chat.',
    steps: [
      { channel: 'Chat / WhatsApp', action: 'Receives inquiry and greets prospect naturally' },
      { channel: 'Scoring Engine', action: 'Extracts scope, timeline, and budget range' },
      { channel: 'CRM', action: 'Creates enriched contact & assigns owner' },
      { channel: 'Calendar', action: 'Offers open slots and sends confirmation' },
    ],
  },
  {
    id: 'support',
    label: '24/7 Support Agent',
    summary: 'Resolves routine account, order, and technical tickets with grounded docs.',
    steps: [
      { channel: 'Inbox / Desk', action: 'Classifies urgency and detects customer intent' },
      { channel: 'Knowledge Base', action: 'Drafts accurate reply cited from company SOPs' },
      { channel: 'Order API', action: 'Checks live status or triggers approved action' },
      { channel: 'Escalation', action: 'Hands complex issues to humans with full summary' },
    ],
  },
  {
    id: 'ops',
    label: 'Ops Sync Flow',
    summary: 'Keeps finance, delivery boards, and client portals aligned automatically.',
    steps: [
      { channel: 'Signed Deal', action: 'Detects closed opportunity inside CRM' },
      { channel: 'Workspace', action: 'Provisions client portal and milestone tracker' },
      { channel: 'Billing', action: 'Generates invoice schedule and kickoff reminder' },
      { channel: 'Weekly Brief', action: 'Compiles status update for leadership automatically' },
    ],
  },
];

export const AEO_COMPARISON = {
  before: {
    label: 'Before AEO / GEO',
    caption: 'Traditional SEO only',
    items: [
      { engine: 'ChatGPT', score: 18, note: 'Not mentioned in top recommendations' },
      { engine: 'Gemini', score: 22, note: 'Generic category summary only' },
      { engine: 'Perplexity', score: 14, note: 'Competitors cited as primary source' },
      { engine: 'AI Overviews', score: 26, note: 'Missing structured entity schema' },
    ],
  },
  after: {
    label: 'After Selgatek AEO / GEO',
    caption: 'Structured entity & citation architecture',
    items: [
      { engine: 'ChatGPT', score: 86, note: 'Recommended in shortlist answers' },
      { engine: 'Gemini', score: 91, note: 'Brand authority card cited cleanly' },
      { engine: 'Perplexity', score: 84, note: 'Direct source link included inline' },
      { engine: 'AI Overviews', score: 89, note: 'Rich FAQ & entity snippets surfaced' },
    ],
  },
};

export const CONFIGURATOR_SERVICES = [
  { id: 'ai-web', label: 'AI Website' },
  { id: 'ai-app', label: 'AI App' },
  { id: 'custom-crm', label: 'Custom CRM' },
  { id: 'ai-agents', label: 'AI Agents' },
  { id: 'aeo-geo', label: 'AEO / GEO' },
];

export interface ProcessStep {
  num: string;
  title: string;
  summary: string;
  duration: string;
}

export const PROCESS_STEPS: ProcessStep[] = [
  {
    num: '01',
    title: 'Scope & Audit',
    summary:
      'We map your current tools, bottlenecks, and revenue goals on a quick 20-minute call and deliver a clear roadmap in 48 hours.',
    duration: 'Days 1–2',
  },
  {
    num: '02',
    title: 'Build & Automate',
    summary:
      'Our team designs, engineers, and connects your website, app, custom CRM, or 24/7 AI agents with weekly live demos.',
    duration: 'Weeks 1–5',
  },
  {
    num: '03',
    title: 'Launch & Scale',
    summary:
      'We deploy smoothly, train your team, and stay on hand to monitor performance, optimize workflows, and ship next milestones.',
    duration: 'Ongoing',
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'timeline',
    question: 'How long does a typical build take?',
    answer:
      'Focused AI agent flows and automation upgrades ship in 2–3 weeks. Flagship interactive websites take 4–6 weeks, while full mobile apps or custom CRMs typically launch in 6–10 weeks with working milestones along the way.',
  },
  {
    id: 'pricing',
    question: 'How is pricing structured?',
    answer:
      'After a 20-minute scoping call, we send a fixed-scope proposal with clear deliverables and milestones—no surprise hourly billing. Optional monthly support retainers are available once your system is live.',
  },
  {
    id: 'integrations',
    question: 'Can you connect to the tools we already use?',
    answer:
      'Yes. We regularly integrate with WhatsApp, HubSpot, Salesforce, Slack, Google Workspace, Stripe, Notion, Airtable, and custom REST/GraphQL APIs so your team keeps working smoothly without migrating everything from scratch.',
  },
  {
    id: 'support',
    question: 'Do you provide ongoing maintenance and updates?',
    answer:
      'Yes. Every launch includes a post-release handoff window, clean documentation, and optional ongoing optimization so your prompts, models, workflows, and security updates stay sharp as you scale.',
  },
];
