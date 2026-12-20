import idlePlate from '../assets/images/bunny_scene_idle_1797673245845.jpg';
import walkPlate from '../assets/images/bunny_scene_walk_1797673247422.jpg';
import pointPlate from '../assets/images/bunny_scene_point_mid_1797673247379.jpg';
import bikePlate from '../assets/images/bunny_scene_bike_a_1797673245484.jpg';
import mandalaClean from '../assets/images/magenta_mandala_clean_1797702111231.jpg';

export type BunnyPoseId =
  | 'happy_ai'
  | 'jump'
  | 'think'
  | 'point'
  | 'confident'
  | 'wink'
  | 'celebrate';

export interface BunnyPoseAsset {
  id: BunnyPoseId;
  src: string;
  label: string;
  alt: string;
}

export const MANDALA_BG_URL = mandalaClean;
export const ACTION_VIDEO_URL = '/assets/videos/bunny_action.mp4';
export const BIKE_VIDEO_URL = '/assets/videos/bunny_bike.mp4';

export const BUNNY_POSES: Record<BunnyPoseId, BunnyPoseAsset> = {
  happy_ai: {
    id: 'happy_ai',
    src: '/assets/bunny/happy_ai.webp?v=sel2',
    label: 'Welcome',
    alt: 'Happy dark charcoal bunny in a SELGATEK black tee and clear-lens aviator glasses, waving hello and holding a glowing code holo tablet',
  },
  jump: {
    id: 'jump',
    src: '/assets/bunny/jump.webp?v=sel2',
    label: 'Leaping',
    alt: 'Excited dark charcoal bunny in a SELGATEK black tee leaping cheerfully between sections',
  },
  think: {
    id: 'think',
    src: '/assets/bunny/think.webp?v=sel2',
    label: 'Diagnosing',
    alt: 'Curious dark charcoal bunny in a SELGATEK tee resting paw on chin behind transparent aviator lenses',
  },
  point: {
    id: 'point',
    src: '/assets/bunny/point.webp?v=sel2',
    label: 'Showcasing',
    alt: 'Smiling dark charcoal bunny in a SELGATEK tee pointing left at the interactive service card',
  },
  confident: {
    id: 'confident',
    src: '/assets/bunny/confident.webp?v=sel2',
    label: 'Delivering',
    alt: 'Confident smiling dark charcoal bunny in a SELGATEK tee giving a friendly thumbs-up behind clear-lens aviator glasses',
  },
  wink: {
    id: 'wink',
    src: '/assets/bunny/wink.webp?v=sel2',
    label: 'Optimizing',
    alt: 'Playful dark charcoal bunny in a SELGATEK tee winking and pointing upward-left behind clear aviator glasses',
  },
  celebrate: {
    id: 'celebrate',
    src: '/assets/bunny/celebrate.webp?v=sel2',
    label: 'Launching',
    alt: 'Joyful dark charcoal bunny in a SELGATEK tee raising both arms in celebration behind clear aviator glasses',
  },
};

export interface HeroServiceCardSpec {
  id: string;
  num: string;
  target: string;
  title: string;
  note: string;
  outcome: string;
  reactionPose: BunnyPoseId;
  side: 'left' | 'right';
}

export const HERO_SERVICE_CARDS: HeroServiceCardSpec[] = [
  {
    id: 'ai-web',
    num: '01',
    target: 'ch-web',
    title: 'AI Websites',
    note: 'Smart search, interactive motion & live concierges.',
    outcome: 'Built to convert in under 1s',
    reactionPose: 'point',
    side: 'left',
  },
  {
    id: 'ai-app',
    num: '02',
    target: 'ch-apps',
    title: 'AI Apps',
    note: 'Mobile & SaaS products with voice, vision & copilots.',
    outcome: 'iOS, Android & multi-tenant cloud',
    reactionPose: 'celebrate',
    side: 'left',
  },
  {
    id: 'custom-crm',
    num: '03',
    target: 'ch-crm',
    title: 'Custom CRMs',
    note: 'Pipelines, lead scoring & automated follow-ups.',
    outcome: 'Zero dropped deals or manual chasing',
    reactionPose: 'confident',
    side: 'left',
  },
  {
    id: 'ai-agents',
    num: '04',
    target: 'ch-agents',
    title: 'AI Agents',
    note: '24/7 workflows across WhatsApp, email & ops.',
    outcome: 'Replies in under 15 seconds',
    reactionPose: 'think',
    side: 'right',
  },
  {
    id: 'aeo-geo',
    num: '05',
    target: 'ch-aeo',
    title: 'AEO / GEO',
    note: 'Rank inside ChatGPT, Gemini & Perplexity answers.',
    outcome: 'Top brand citations in AI search',
    reactionPose: 'wink',
    side: 'right',
  },
];

export interface SceneMediaSlot {
  id: 'idle' | 'walk' | 'point' | 'bike';
  image: string;
  alt: string;
  videoUrl?: string;
}

export const SCENE_MEDIA: Record<SceneMediaSlot['id'], SceneMediaSlot> = {
  idle: {
    id: 'idle',
    image: idlePlate,
    videoUrl: ACTION_VIDEO_URL,
    alt: 'Dark charcoal bunny mascot wearing aviator sunglasses, black skull tee, and blush shorts standing centered against a vivid magenta calligraphy backdrop',
  },
  walk: {
    id: 'walk',
    image: walkPlate,
    alt: 'Dark charcoal bunny mascot turning into right side profile and stepping across the magenta studio stage with hands in pockets',
  },
  point: {
    id: 'point',
    image: pointPlate,
    alt: 'Dark charcoal bunny mascot standing on the right side pointing left toward the interactive service cards',
  },
  bike: {
    id: 'bike',
    image: bikePlate,
    videoUrl: BIKE_VIDEO_URL,
    alt: 'Dark charcoal bunny mascot seated on a matte-black studio spin bike against an obsidian black backdrop',
  },
};

export interface ServiceItem {
  id: string;
  title: string;
  summary: string;
  deliverables: string;
  timeline: string;
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'mascots',
    title: 'Signature 3D Mascots & Motion',
    summary:
      'Original brand characters crafted for cinematic launches, interactive hero stages, and cross-section storytelling that sets your brand apart globally.',
    deliverables: 'Character Direction · Multi-Angle Plates · Motion Choreography',
    timeline: '3–4 Weeks',
  },
  {
    id: 'automation',
    title: 'Full Workflow Automation',
    summary:
      'End-to-end systems connecting client intake, content pipelines, CRM routing, and reporting so your team stays focused on high-leverage creative work.',
    deliverables: 'System Architecture · API Integrations · Ongoing Optimization',
    timeline: '2–5 Weeks',
  },
  {
    id: 'flagship',
    title: 'Flagship Interactive Websites',
    summary:
      'Luxury, responsive digital experiences built with crisp scroll choreography, zero clutter, and fast load performance across desktop and mobile.',
    deliverables: 'UX Strategy · Editorial UI · Production Engineering',
    timeline: '4–6 Weeks',
  },
];
