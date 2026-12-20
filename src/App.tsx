import React, { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  Menu,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import AgentChatSandbox from './components/AgentChatSandbox';
import ChaosOrderGrid from './components/ChaosOrderGrid';
import CrmSimulatorCard from './components/CrmSimulatorCard';
import FloatingBunnyActor, { type BunnyReaction } from './components/FloatingBunnyActor';
import IndustryDemosSection from './components/IndustryDemosSection';
import InteractiveServiceCard from './components/InteractiveServiceCard';
import MagneticCursor from './components/MagneticCursor';
import ProcessFaqSection from './components/ProcessFaqSection';
import ProjectDrawer from './components/ProjectDrawer';
import WorldPortalPreloader from './components/WorldPortalPreloader';
import {
  BIKE_VIDEO_URL,
  HERO_SERVICE_CARDS,
  MANDALA_BG_URL,
  SCENE_MEDIA,
  type HeroServiceCardSpec,
} from './data/bunnyScenes';
import {
  AEO_COMPARISON,
  APP_TOGGLES,
  CHAPTERS,
  CONFIGURATOR_SERVICES,
  WEB_TABS,
} from './data/selgatekChapters';
import { playClickSound, playFlipSound, setSoundEnabled } from './utils/uiSound';

gsap.registerPlugin(ScrollTrigger);

const DARK_CHAPTER_IDS = new Set(['ch-apps', 'ch-agents', 'ch-process']);

const NAV_LINKS = [
  { label: 'Services', target: 'ch-web' },
  { label: 'Solutions', target: 'ch-crm' },
  { label: 'Demos', target: 'ch-demos' },
  { label: 'Process', target: 'ch-process' },
  { label: 'Launch', target: 'ch-launch' },
];

export default function App() {
  const rootRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const bikeAppsVideoRef = useRef<HTMLVideoElement>(null);
  const bikeAgentsVideoRef = useRef<HTMLVideoElement>(null);
  const heroMandalaRef = useRef<HTMLDivElement>(null);
  const bikePlayingRef = useRef(true);
  const manualProblemToggleRef = useRef(false);

  const [activeChapterId, setActiveChapterId] = useState<string>('ch-intro');
  const [headerScrolled, setHeaderScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [bikePlaying, setBikePlaying] = useState(true);
  const [portalDone, setPortalDone] = useState(false);
  const [soundOn, setSoundOn] = useState(false);

  // Interactive chapter states
  const [problemMode, setProblemMode] = useState<'problem' | 'resolved'>('problem');
  const [activeWebTab, setActiveWebTab] = useState<string>(WEB_TABS[0].id);
  const [activeAppToggle, setActiveAppToggle] = useState<string>(APP_TOGGLES[0].id);
  const [aeoView, setAeoView] = useState<'after' | 'before'>('after');

  // Project drawer & configurator
  const [selectedServices, setSelectedServices] = useState<string[]>(['ai-web', 'ai-agents']);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Live hero card hover state driving bunny facial reaction + lean
  const [hoveredCard, setHoveredCard] = useState<HeroServiceCardSpec | null>(null);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
    if (next) playClickSound();
  };

  // 60fps GSAP quickTo opposite parallax on hero background mandala (-15px)
  useEffect(() => {
    if (reducedMotion || !heroMandalaRef.current) return;
    const xTo = gsap.quickTo(heroMandalaRef.current, 'x', { duration: 0.65, ease: 'power3.out' });
    const yTo = gsap.quickTo(heroMandalaRef.current, 'y', { duration: 0.65, ease: 'power3.out' });
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      xTo(nx * -15);
      yTo(ny * -10);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reducedMotion]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    bikePlayingRef.current = bikePlaying;
    [bikeAppsVideoRef.current, bikeAgentsVideoRef.current].forEach((vid) => {
      if (!vid) return;
      if (bikePlaying && !reducedMotion) {
        vid.play().catch(() => {});
      } else {
        vid.pause();
      }
    });
  }, [bikePlaying, reducedMotion]);

  // Lenis + GSAP ScrollTrigger choreography
  useEffect(() => {
    if (reducedMotion) {
      const onScrollFallback = () => {
        const y = window.scrollY;
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        setHeaderScrolled(y > 40);
        setScrollProgress(Math.min(1, Math.max(0, y / max)));
      };
      window.addEventListener('scroll', onScrollFallback, { passive: true });
      return () => window.removeEventListener('scroll', onScrollFallback);
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let velocityBoost = 0;
    let boostDecayRaf = 0;

    const applyPlaybackRate = () => {
      const rate = 1 + Math.min(1.15, Math.abs(velocityBoost) * 0.045);
      [bikeAppsVideoRef.current, bikeAgentsVideoRef.current].forEach((vid) => {
        if (vid && bikePlayingRef.current && !vid.paused) {
          vid.playbackRate = rate;
        }
      });
    };

    const decayRate = () => {
      velocityBoost *= 0.9;
      if (Math.abs(velocityBoost) < 0.05) velocityBoost = 0;
      applyPlaybackRate();
      boostDecayRaf = requestAnimationFrame(decayRate);
    };
    boostDecayRaf = requestAnimationFrame(decayRate);

    lenis.on('scroll', (e: { scroll: number; velocity: number; progress: number }) => {
      ScrollTrigger.update();
      setHeaderScrolled(e.scroll > 48);
      setScrollProgress(e.progress);
      velocityBoost = e.velocity;
    });

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      const trackedIds = [...CHAPTERS.map((c) => c.id), 'ch-demos', 'ch-process'];
      trackedIds.forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 52%',
          end: 'bottom 48%',
          onEnter: () => setActiveChapterId(id),
          onEnterBack: () => setActiveChapterId(id),
        });
      });

      // Automatically flip Diagnostic card halfway through Chapter 2
      ScrollTrigger.create({
        trigger: '#ch-problem',
        start: 'top 55%',
        end: 'bottom 45%',
        onUpdate: (self) => {
          if (manualProblemToggleRef.current) return;
          setProblemMode(self.progress > 0.5 ? 'resolved' : 'problem');
        },
      });

      // Soft entrance lift for editorial cards
      gsap.utils.toArray<HTMLElement>('[data-card-reveal]').forEach((card) => {
        gsap.from(card, {
          y: 24,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: card,
            start: 'top 88%',
            once: true,
          },
        });
      });
    }, rootRef);

    return () => {
      cancelAnimationFrame(boostDecayRaf);
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  const scrollToChapter = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { duration: 1.05 });
    } else {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  const handleToggleService = (id: string) => {
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const isDarkSurface = DARK_CHAPTER_IDS.has(activeChapterId);
  const currentWebTab = WEB_TABS.find((t) => t.id === activeWebTab) || WEB_TABS[0];
  const currentAppToggle = APP_TOGGLES.find((t) => t.id === activeAppToggle) || APP_TOGGLES[0];
  const currentAeo = AEO_COMPARISON[aeoView];

  const leftHeroServices = HERO_SERVICE_CARDS.slice(0, 3);
  const rightHeroServices = HERO_SERVICE_CARDS.slice(3, 5);

  const heroReaction: BunnyReaction | null = hoveredCard
    ? {
        pose: hoveredCard.reactionPose,
        leanX: hoveredCard.side === 'left' ? -24 : 24,
        tiltDeg: hoveredCard.side === 'left' ? -3.2 : 3.2,
      }
    : null;

  return (
    <div ref={rootRef} className="relative w-full min-h-screen bg-[#d20150] text-white">
      {/* KINETIC ONCE-PER-SESSION WORLD-PORTAL PRELOADER */}
      <WorldPortalPreloader
        reducedMotion={reducedMotion}
        onComplete={() => setPortalDone(true)}
      />

      {/* DESKTOP DUAL-RING MAGNETIC CURSOR */}
      <MagneticCursor reducedMotion={reducedMotion} />

      {/* PERSISTENT DESKTOP SCROLL-JUMPING BUNNY (CLEAR-LENS EXPRESSIONS) */}
      <FloatingBunnyActor
        activeChapterId={activeChapterId}
        reducedMotion={reducedMotion}
        portalDone={portalDone}
        reaction={heroReaction}
      />

      {/* FIXED 3-ZONE HEADER */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 ${
          headerScrolled
            ? isDarkSurface
              ? 'bg-black/90 border-b border-white/10'
              : 'bg-[#d80153]/90 border-b border-white/15'
            : 'bg-transparent'
        }`}
      >
        <div className="w-full max-w-[1440px] mx-auto px-5 sm:px-9 h-[72px] flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => scrollToChapter('ch-intro')}
            className="flex items-center text-left cursor-pointer group shrink-0"
            aria-label="Selgatek home"
          >
            <img
              src="/assets/aistudio/Type-Logo-white-768x95.png_48ac6b9e.webp"
              alt="SELGATEK"
              className="h-[19px] sm:h-[22px] w-auto object-contain transition-opacity duration-200 group-hover:opacity-85"
            />
          </button>

          <nav className="hidden md:flex items-center gap-8" aria-label="Primary navigation">
            {NAV_LINKS.map((link) => {
              const active = activeChapterId === link.target;
              return (
                <button
                  key={link.target}
                  type="button"
                  onClick={() => scrollToChapter(link.target)}
                  className={`relative py-1 text-[13px] font-semibold tracking-wide transition-opacity cursor-pointer whitespace-nowrap ${
                    active
                      ? 'text-white opacity-100'
                      : 'text-white/82 hover:text-white hover:opacity-100'
                  }`}
                >
                  {link.label}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-white transition-transform duration-200 origin-left ${
                      active ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundOn ? 'Mute UI sounds' : 'Enable subtle UI sounds'}
              title={soundOn ? 'Mute UI sounds' : 'Enable subtle UI sounds'}
              className="w-9 h-9 rounded-full bg-white/14 hover:bg-white/24 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 opacity-80" />}
            </button>
            <button
              type="button"
              data-cursor="LAUNCH"
              onClick={() => {
                playClickSound();
                setDrawerOpen(true);
              }}
              className="hidden sm:inline-flex items-center px-5 py-2.5 rounded-full bg-white text-[#121216] text-[13px] font-semibold hover:bg-white/92 transition-colors cursor-pointer whitespace-nowrap shadow-[0_8px_22px_rgba(0,0,0,0.16)]"
            >
              Start a Project
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              className="md:hidden w-10 h-10 rounded-full bg-white/16 text-white flex items-center justify-center hover:bg-white/24 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Whisper-thin scroll progress line */}
        <div
          aria-hidden="true"
          className="absolute left-0 right-0 bottom-0 h-[2px] bg-white/10 pointer-events-none"
        >
          <div
            className="h-full bg-white/90 transition-[width] duration-100 ease-out"
            style={{ width: `${Math.round(scrollProgress * 1000) / 10}%` }}
          />
        </div>

        {mobileMenuOpen && (
          <div
            className={`md:hidden px-5 pb-5 pt-2 space-y-2 border-t ${
              isDarkSurface
                ? 'bg-black/95 border-white/12'
                : 'bg-[#d80153]/96 border-white/16'
            }`}
          >
            {NAV_LINKS.map((link) => (
              <button
                key={link.target}
                type="button"
                onClick={() => scrollToChapter(link.target)}
                className="block w-full text-left py-2.5 text-sm font-semibold text-white/92 hover:text-white cursor-pointer"
              >
                {link.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setDrawerOpen(true);
              }}
              className="mt-2 w-full py-2.5 rounded-full bg-white text-[#121216] text-sm font-semibold cursor-pointer"
            >
              Start a Project
            </button>
          </div>
        )}
      </header>

      {/* RIGHT-EDGE MINIMAL CHAPTER RAIL */}
      <aside
        className="hidden xl:flex fixed right-6 top-1/2 -translate-y-1/2 z-30 flex-col gap-2.5 items-end"
        aria-label="Chapter progress"
      >
        {CHAPTERS.map((chapter) => {
          const active = activeChapterId === chapter.id;
          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => scrollToChapter(chapter.id)}
              className="group flex items-center gap-2.5 cursor-pointer py-0.5"
              aria-label={`Jump to ${chapter.hudLabel}`}
            >
              <span
                className={`text-[11px] font-semibold tracking-wider uppercase transition-all duration-200 ${
                  active
                    ? 'text-white opacity-100 translate-x-0'
                    : 'text-white/60 opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0'
                }`}
              >
                {chapter.hudLabel}
              </span>
              <span
                className={`block h-[2px] rounded-full transition-all duration-300 ${
                  active
                    ? 'w-7 bg-white'
                    : 'w-3 bg-white/40 group-hover:w-5 group-hover:bg-white/80'
                }`}
              />
            </button>
          );
        })}
      </aside>

      <main>
        {/* ================================================================
            CHAPTER 01 — CLASSY WELCOME HERO (OPTION B HEADLINE + 3D TILT CARDS)
           ================================================================ */}
        <section
          id="ch-intro"
          className="relative w-full min-h-screen sel-bg-magenta overflow-hidden flex flex-col justify-between pt-20 sm:pt-24"
        >
          {/* Clean magenta brush-calligraphy mandala stage + opposite quickTo parallax + soft halo */}
          <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
            <div ref={heroMandalaRef} className="w-full h-full will-change-transform scale-[1.06]">
              <img
                src={MANDALA_BG_URL}
                alt=""
                aria-hidden="true"
                className={`w-full h-full object-cover object-center ${
                  reducedMotion ? '' : 'sel-mandala-drift'
                }`}
              />
            </div>
            {/* Soft studio pink halo backlight behind the centered happy AI bunny */}
            <div className="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 w-[56vw] max-w-[760px] aspect-square rounded-full sel-bunny-halo blur-[22px]" />
            <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#cf0150]/78 via-[#cf0150]/24 to-transparent" />
          </div>

          {/* Top Editorial Headline Lockup (Centered, SEO-Strong, Clean, Easy to Read) */}
          <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-9 pt-2 sm:pt-4">
            <div className="max-w-[680px] mx-auto text-center space-y-2.5">
              <p className="m-0 text-[11.5px] font-bold uppercase tracking-[0.22em] text-white/88">
                Selgatek · AI Engineering Studio
              </p>
              <h1 className="m-0 font-display-heading text-[clamp(1.9rem,3.6vw,3.15rem)] font-extrabold leading-[1.06] text-white drop-shadow-[0_4px_20px_rgba(88,0,34,0.22)]">
                AI Websites, Apps &amp; Agents
                <br />
                Built to Grow Revenue.
              </h1>
              <p className="m-0 pt-0.5 mx-auto max-w-[560px] text-[14px] sm:text-[15.5px] leading-relaxed text-white/92 font-medium">
                Selgatek engineers custom software, CRMs, and Google/AI search visibility—with fixed scope in 48 hours.
              </p>
              <p className="m-0 pt-1 text-[11px] sm:text-[12px] font-semibold tracking-[0.06em] text-white/82">
                Fixed Scope in 48h &nbsp;&middot;&nbsp; 100% Code Ownership &nbsp;&middot;&nbsp; Launches in Weeks
              </p>
            </div>
          </div>

          {/* 3-Column Breathing Layout: Staggered 3D Service Cards flanking the Happy AI Bunny */}
          <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-9 flex-1 grid lg:grid-cols-[minmax(255px,310px)_1fr_minmax(255px,310px)] items-center gap-5 py-6">
            {/* Left column: 01–03 */}
            <div className="flex flex-col gap-3 order-2 lg:order-1">
              {leftHeroServices.map((svc) => (
                <InteractiveServiceCard
                  key={svc.id}
                  card={svc}
                  active={hoveredCard?.id === svc.id}
                  reducedMotion={reducedMotion}
                  onHoverStart={setHoveredCard}
                  onHoverEnd={() => setHoveredCard(null)}
                  onSelect={(card) => scrollToChapter(card.target)}
                />
              ))}
            </div>

            {/* Center stage: Dedicated responsive open window for unified FloatingBunnyActor */}
            <div className="order-1 lg:order-2 flex flex-col items-center justify-center">
              <div className="h-[225px] sm:h-[265px] lg:h-[50vh] w-full" aria-hidden="true" />
            </div>

            {/* Right column: 04–05 */}
            <div className="flex flex-col gap-3 order-3">
              {rightHeroServices.map((svc) => (
                <InteractiveServiceCard
                  key={svc.id}
                  card={svc}
                  active={hoveredCard?.id === svc.id}
                  reducedMotion={reducedMotion}
                  onHoverStart={setHoveredCard}
                  onHoverEnd={() => setHoveredCard(null)}
                  onSelect={(card) => scrollToChapter(card.target)}
                />
              ))}
            </div>
          </div>

          {/* Minimal clean bottom bar */}
          <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-9 pb-5 sm:pb-6 flex items-center justify-end text-[11px] sm:text-[12px] font-semibold tracking-[0.14em] uppercase text-white/90">
            <button
              type="button"
              onClick={() => scrollToChapter('ch-problem')}
              className="inline-flex items-center gap-1.5 text-white hover:opacity-85 cursor-pointer sel-scroll-cue"
            >
              <span>Scroll</span>
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* ================================================================
            CHAPTER 02 — PROBLEM (THINKING EXPRESSION + WHITE DIAGNOSTIC CARDS)
           ================================================================ */}
        <section
          id="ch-problem"
          className="relative w-full min-h-[115vh] sel-bg-magenta overflow-hidden flex items-center pt-56 pb-20 md:pt-72 lg:py-32"
        >
          <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
            <img
              src={MANDALA_BG_URL}
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover object-center opacity-34"
            />
          </div>

          <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-9">
            <div className="max-w-[560px] mx-auto lg:mr-0 lg:ml-auto space-y-6 text-center">
              <div data-card-reveal className="space-y-3">
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <span className="text-[11px] font-bold tabular-nums tracking-[0.16em] text-white/75">
                    02 / 08
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] px-2.5 py-1 rounded-full bg-white/18 text-white">
                    {CHAPTERS[1].resultBadge}
                  </span>
                </div>
                <p className="m-0 text-xs font-bold uppercase tracking-[0.2em] text-white/86">
                  {CHAPTERS[1].kicker}
                </p>
                <h2 className="m-0 font-display-heading text-[clamp(1.9rem,4vw,3.2rem)] font-bold leading-[1.06] text-white">
                  {CHAPTERS[1].title}
                </h2>
                <p className="m-0 mx-auto max-w-[500px] text-[15px] leading-relaxed text-white/92">
                  {CHAPTERS[1].subtitle}
                </p>
              </div>

              <div
                data-card-reveal
                className="inline-flex p-1 rounded-full bg-black/22 border border-white/22"
                role="tablist"
                aria-label="Diagnostic view"
              >
                <button
                  type="button"
                  role="tab"
                  data-cursor="FLIP"
                  aria-selected={problemMode === 'problem'}
                  onClick={() => {
                    playFlipSound();
                    manualProblemToggleRef.current = true;
                    setProblemMode('problem');
                  }}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    problemMode === 'problem'
                      ? 'bg-white text-[#121216]'
                      : 'text-white/88 hover:text-white'
                  }`}
                >
                  Bottlenecks
                </button>
                <button
                  type="button"
                  role="tab"
                  data-cursor="FLIP"
                  aria-selected={problemMode === 'resolved'}
                  onClick={() => {
                    playFlipSound();
                    manualProblemToggleRef.current = true;
                    setProblemMode('resolved');
                  }}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    problemMode === 'resolved'
                      ? 'bg-white text-[#121216]'
                      : 'text-white/88 hover:text-white'
                  }`}
                >
                  Resolved
                </button>
              </div>

              <ChaosOrderGrid mode={problemMode} reducedMotion={reducedMotion} />
            </div>
          </div>
        </section>

        {/* ================================================================
            CHAPTER 03 — AI WEB (POINTING EXPRESSION RIGHT + WHITE CARD LEFT)
           ================================================================ */}
        <section
          id="ch-web"
          className="relative w-full min-h-[110vh] sel-bg-magenta overflow-hidden flex items-center pt-56 pb-20 md:pt-72 lg:py-32"
        >
          <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
            <img
              src={MANDALA_BG_URL}
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover object-center opacity-32"
            />
          </div>

          <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-9">
            <div className="max-w-[540px] mx-auto lg:mx-0 space-y-6">
              <div data-card-reveal className="space-y-2.5 text-center">
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <span className="text-[11px] font-bold tabular-nums tracking-[0.16em] text-white/75">
                    03 / 08
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] px-2.5 py-1 rounded-full bg-white/18 text-white">
                    {CHAPTERS[2].resultBadge}
                  </span>
                </div>
                <p className="m-0 text-xs font-bold uppercase tracking-[0.2em] text-white/86">
                  {CHAPTERS[2].kicker}
                </p>
                <h2 className="m-0 font-display-heading text-[clamp(1.9rem,3.6vw,3rem)] font-bold leading-[1.08] text-white">
                  {CHAPTERS[2].title}
                </h2>
              </div>

              <div data-card-reveal className="sel-white-card p-6 sm:p-7 space-y-5">
                <div className="flex flex-wrap gap-2" role="tablist" aria-label="AI Web capabilities">
                  {WEB_TABS.map((tab) => {
                    const active = activeWebTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveWebTab(tab.id)}
                        className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#e40a63] text-white'
                            : 'bg-[#121216]/6 text-[#121216]/76 hover:bg-[#121216]/12'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-2.5 pt-1">
                  <h3 className="m-0 text-xl font-bold text-[#121216] tracking-tight">
                    {currentWebTab.headline}
                  </h3>
                  <p className="m-0 text-[14.5px] leading-relaxed text-[#121216]/75">
                    {currentWebTab.detail}
                  </p>
                  <p className="m-0 pt-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#c90655]">
                    {currentWebTab.specs}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#121216]/10 flex items-center justify-between gap-4">
                  <span className="text-xs font-medium text-[#121216]/60">
                    Tailored build · 4–6 weeks
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (!selectedServices.includes('ai-web')) {
                        setSelectedServices((p) => [...p, 'ai-web']);
                      }
                      setDrawerOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#e40a63] hover:text-[#b5054d] cursor-pointer"
                  >
                    Explore Web Builds
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            CHAPTER 04 — AI APPS (PURE BLACK + CYCLE BUNNY LEFT / CARD RIGHT)
           ================================================================ */}
        <section
          id="ch-apps"
          className="relative w-full min-h-[110vh] bg-black overflow-hidden flex items-center py-24 sm:py-32"
        >
          <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
            {reducedMotion ? (
              <img
                src={SCENE_MEDIA.bike.image}
                alt={SCENE_MEDIA.bike.alt}
                className="w-full h-full object-cover object-left scale-x-[-1]"
              />
            ) : (
              <div className="absolute inset-y-0 left-0 w-full md:w-[62%] lg:w-[54%] flex items-end justify-start">
                <video
                  ref={bikeAppsVideoRef}
                  src={BIKE_VIDEO_URL}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="auto"
                  className="h-[82%] sm:h-[94%] w-auto max-w-none object-contain sel-bike-video-left opacity-95"
                />
              </div>
            )}
            <div className="absolute inset-0 sel-bike-scrim-right" />
            <div aria-hidden="true" className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#cf0150]/42 to-transparent" />
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#cf0150]/42 to-transparent" />
          </div>

          <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-9">
            <div className="max-w-[540px] mx-auto lg:mr-0 lg:ml-auto space-y-6">
              <div data-card-reveal className="space-y-2.5 text-center">
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="text-[11px] font-bold tabular-nums tracking-[0.16em] text-white/55">
                      04 / 08
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-[0.12em] px-2.5 py-1 rounded-full bg-[#e40a63]/20 text-[#ff4d94]">
                      {CHAPTERS[3].resultBadge}
                    </span>
                  </div>
                  {!reducedMotion && (
                    <button
                      type="button"
                      onClick={() => setBikePlaying((p) => !p)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-white/18 text-[11px] font-semibold text-white/85 transition-colors cursor-pointer"
                    >
                      {bikePlaying ? (
                        <>
                          <Pause className="w-3 h-3" /> Pause Bike
                        </>
                      ) : (
                        <>
                          <Play className="w-3 h-3" /> Play Bike
                        </>
                      )}
                    </button>
                  )}
                </div>
                <p className="m-0 text-xs font-bold uppercase tracking-[0.2em] text-[#ff4d94]">
                  {CHAPTERS[3].kicker}
                </p>
                <h2 className="m-0 font-display-heading text-[clamp(1.9rem,3.6vw,3rem)] font-bold leading-[1.08] text-white">
                  {CHAPTERS[3].title}
                </h2>
              </div>

              <div data-card-reveal className="sel-dark-card p-6 sm:p-7 space-y-5">
                <div className="flex flex-wrap gap-2" role="tablist" aria-label="AI App options">
                  {APP_TOGGLES.map((toggle) => {
                    const active = activeAppToggle === toggle.id;
                    return (
                      <button
                        key={toggle.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveAppToggle(toggle.id)}
                        className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#e40a63] text-white'
                            : 'bg-white/8 text-white/76 hover:bg-white/14 hover:text-white'
                        }`}
                      >
                        {toggle.label}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-3">
                  <h3 className="m-0 text-xl font-bold text-white tracking-tight">
                    {currentAppToggle.headline}
                  </h3>
                  <p className="m-0 text-[14.5px] leading-relaxed text-white/74">
                    {currentAppToggle.detail}
                  </p>
                  <ul className="m-0 pt-1 p-0 list-none space-y-2">
                    {currentAppToggle.points.map((pt) => (
                      <li
                        key={pt}
                        className="flex items-center gap-2.5 text-[13.5px] text-white/88"
                      >
                        <span className="w-5 h-5 rounded-full bg-[#e40a63]/20 text-[#ff4d94] flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3" />
                        </span>
                        {pt}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-4">
                  <span className="text-xs text-white/55">iOS · Android · Cloud SaaS</span>
                  <button
                    type="button"
                    onClick={() => {
                      if (!selectedServices.includes('ai-app')) {
                        setSelectedServices((p) => [...p, 'ai-app']);
                      }
                      setDrawerOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#ff4d94] hover:text-white transition-colors cursor-pointer"
                  >
                    Scope an App
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            CHAPTER 05 — AI CRM (CONFIDENT THUMBS-UP + WHITE PIPELINE CARD)
           ================================================================ */}
        <section
          id="ch-crm"
          className="relative w-full min-h-[110vh] sel-bg-magenta overflow-hidden flex items-center pt-56 pb-20 md:pt-72 lg:py-32"
        >
          <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
            <img
              src={MANDALA_BG_URL}
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover object-center opacity-32"
            />
          </div>

          <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-9">
            <div className="max-w-[540px] mx-auto lg:mx-0 space-y-6">
              <div data-card-reveal className="space-y-2.5 text-center">
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <span className="text-[11px] font-bold tabular-nums tracking-[0.16em] text-white/75">
                    05 / 08
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] px-2.5 py-1 rounded-full bg-white/18 text-white">
                    {CHAPTERS[4].resultBadge}
                  </span>
                </div>
                <p className="m-0 text-xs font-bold uppercase tracking-[0.2em] text-white/86">
                  {CHAPTERS[4].kicker}
                </p>
                <h2 className="m-0 font-display-heading text-[clamp(1.9rem,3.6vw,3rem)] font-bold leading-[1.08] text-white">
                  {CHAPTERS[4].title}
                </h2>
              </div>

              <CrmSimulatorCard
                reducedMotion={reducedMotion}
                onScopeCrm={() => {
                  if (!selectedServices.includes('custom-crm')) {
                    setSelectedServices((p) => [...p, 'custom-crm']);
                  }
                  setDrawerOpen(true);
                }}
              />
            </div>
          </div>
        </section>

        {/* ================================================================
            CHAPTER 06 — AI AGENTS (PURE BLACK + CYCLE BUNNY LEFT / CARD RIGHT)
           ================================================================ */}
        <section
          id="ch-agents"
          className="relative w-full min-h-[110vh] bg-black overflow-hidden flex items-center py-24 sm:py-32"
        >
          <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
            {reducedMotion ? (
              <img
                src={SCENE_MEDIA.bike.image}
                alt={SCENE_MEDIA.bike.alt}
                className="w-full h-full object-cover object-left scale-x-[-1]"
              />
            ) : (
              <div className="absolute inset-y-0 left-0 w-full md:w-[62%] lg:w-[54%] flex items-end justify-start">
                <video
                  ref={bikeAgentsVideoRef}
                  src={BIKE_VIDEO_URL}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="auto"
                  className="h-[82%] sm:h-[94%] w-auto max-w-none object-contain sel-bike-video-left opacity-95"
                />
              </div>
            )}
            <div className="absolute inset-0 sel-bike-scrim-right" />
            <div aria-hidden="true" className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#cf0150]/42 to-transparent" />
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#cf0150]/42 to-transparent" />
          </div>

          <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-9">
            <div className="max-w-[560px] mx-auto lg:mr-0 lg:ml-auto space-y-6">
              <div data-card-reveal className="space-y-2.5 text-center">
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <span className="text-[11px] font-bold tabular-nums tracking-[0.16em] text-white/55">
                    06 / 08
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] px-2.5 py-1 rounded-full bg-[#e40a63]/20 text-[#ff4d94]">
                    {CHAPTERS[5].resultBadge}
                  </span>
                </div>
                <p className="m-0 text-xs font-bold uppercase tracking-[0.2em] text-[#ff4d94]">
                  {CHAPTERS[5].kicker}
                </p>
                <h2 className="m-0 font-display-heading text-[clamp(1.9rem,3.6vw,3rem)] font-bold leading-[1.08] text-white">
                  {CHAPTERS[5].title}
                </h2>
              </div>

              <AgentChatSandbox reducedMotion={reducedMotion} />
            </div>
          </div>
        </section>

        {/* ================================================================
            CHAPTER 07 — AEO / GEO (WINKING EXPRESSION + BEFORE/AFTER CARD)
           ================================================================ */}
        <section
          id="ch-aeo"
          className="relative w-full min-h-[110vh] sel-bg-magenta overflow-hidden flex items-center pt-56 pb-20 md:pt-72 lg:py-32"
        >
          <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
            <img
              src={MANDALA_BG_URL}
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover object-center opacity-32"
            />
          </div>

          <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-9">
            <div className="max-w-[540px] mx-auto lg:mx-0 space-y-6">
              <div data-card-reveal className="space-y-2.5 text-center">
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <span className="text-[11px] font-bold tabular-nums tracking-[0.16em] text-white/75">
                    07 / 08
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] px-2.5 py-1 rounded-full bg-white/18 text-white">
                    {CHAPTERS[6].resultBadge}
                  </span>
                </div>
                <p className="m-0 text-xs font-bold uppercase tracking-[0.2em] text-white/86">
                  {CHAPTERS[6].kicker}
                </p>
                <h2 className="m-0 font-display-heading text-[clamp(1.9rem,3.6vw,3rem)] font-bold leading-[1.08] text-white">
                  {CHAPTERS[6].title}
                </h2>
              </div>

              <div data-card-reveal className="sel-white-card p-6 sm:p-7 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex p-1 rounded-full bg-[#121216]/7">
                    <button
                      type="button"
                      onClick={() => setAeoView('before')}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                        aeoView === 'before'
                          ? 'bg-white text-[#121216] shadow-sm'
                          : 'text-[#121216]/65 hover:text-[#121216]'
                      }`}
                    >
                      Before
                    </button>
                    <button
                      type="button"
                      onClick={() => setAeoView('after')}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                        aeoView === 'after'
                          ? 'bg-[#e40a63] text-white shadow-sm'
                          : 'text-[#121216]/65 hover:text-[#121216]'
                      }`}
                    >
                      After AEO / GEO
                    </button>
                  </div>
                  <span className="text-[11px] font-semibold text-[#121216]/58">
                    {currentAeo.caption}
                  </span>
                </div>

                <div className="space-y-3.5">
                  {currentAeo.items.map((row) => (
                    <div key={row.engine} className="space-y-1.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[14px] font-bold text-[#121216]">
                          {row.engine}
                        </span>
                        <span
                          className={`text-[13.5px] font-bold tabular-nums ${
                            aeoView === 'after' ? 'text-[#c90655]' : 'text-[#121216]/55'
                          }`}
                        >
                          {row.score}%
                        </span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-[#121216]/8 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ${
                            aeoView === 'after' ? 'bg-[#e40a63]' : 'bg-[#121216]/32'
                          }`}
                          style={{ width: `${row.score}%` }}
                        />
                      </div>
                      <p className="m-0 text-[12px] text-[#121216]/64">{row.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            LIVE INDUSTRY DEMOS (INTERACTIVE BUNNY-LED SHOWCASE)
           ================================================================ */}
        <IndustryDemosSection reducedMotion={reducedMotion} />

        {/* ================================================================
            PROCESS & FAQ (3-STEP HOW WE WORK + 4-QUESTION ACCORDION)
           ================================================================ */}
        <ProcessFaqSection />

        {/* ================================================================
            CHAPTER 08 — LAUNCHPAD (CELEBRATING BUNNY ABOVE WHITE CONFIGURATOR)
           ================================================================ */}
        <section
          id="ch-launch"
          className="relative w-full min-h-screen sel-bg-magenta overflow-hidden flex flex-col justify-end pt-60 pb-16 md:pt-72 lg:py-20"
        >
          <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
            <img
              src={MANDALA_BG_URL}
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover object-center opacity-75"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
          </div>

          <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-9 flex flex-col items-center">
            <div
              data-card-reveal
              className="w-full max-w-[680px] sel-white-card p-7 sm:p-10 text-center space-y-6"
            >
              <div className="space-y-2.5">
                <p className="m-0 text-xs font-bold uppercase tracking-[0.2em] text-[#c90655]">
                  {CHAPTERS[7].kicker}
                </p>
                <h2 className="m-0 font-display-heading text-[clamp(1.9rem,3.8vw,3rem)] font-semibold leading-[1.06] tracking-[-0.02em] text-[#121216]">
                  {CHAPTERS[7].title}
                </h2>
                <p className="m-0 mx-auto max-w-[500px] text-[15px] leading-relaxed text-[#121216]/72">
                  {CHAPTERS[7].subtitle}
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-2">
                {CONFIGURATOR_SERVICES.map((svc) => {
                  const active = selectedServices.includes(svc.id);
                  return (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => handleToggleService(svc.id)}
                      className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer border ${
                        active
                          ? 'bg-[#e40a63] text-white border-[#e40a63]'
                          : 'bg-[#121216]/4 text-[#121216]/80 border-[#121216]/14 hover:border-[#e40a63]/50'
                      }`}
                    >
                      {svc.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  data-cursor="LAUNCH"
                  onClick={() => {
                    playClickSound();
                    setDrawerOpen(true);
                  }}
                  className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-[#e40a63] hover:bg-[#c90655] text-white text-sm font-semibold transition-colors cursor-pointer shadow-[0_10px_24px_rgba(228,10,99,0.28)]"
                >
                  Book Strategy Call
                </button>
                <a
                  href="mailto:selgatek0@gmail.com"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-6 py-3.5 rounded-full bg-[#121216]/6 hover:bg-[#121216]/12 text-[#121216] text-sm font-semibold transition-colors"
                >
                  selgatek0@gmail.com
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* REFINED 3-COLUMN PURE-BLACK FOOTER */}
      <footer className="w-full bg-black text-white border-t border-white/10">
        <div className="w-full max-w-[1280px] mx-auto px-5 sm:px-9 py-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-10">
          <div className="space-y-3.5">
            <img
              src="/assets/aistudio/Type-Logo-white-768x95.png_48ac6b9e.webp"
              alt="SELGATEK"
              className="h-[18px] w-auto object-contain"
            />
            <p className="m-0 max-w-[290px] text-[13.5px] leading-relaxed text-white/62">
              Full-stack AI engineering studio building websites, apps, custom CRMs, and 24/7 autonomous workflows.
            </p>
          </div>

          <div className="space-y-3">
            <p className="m-0 text-[11px] font-bold uppercase tracking-[0.2em] text-white/48">
              Explore
            </p>
            <div className="grid grid-cols-2 gap-2 text-[13.5px] text-white/74">
              {HERO_SERVICE_CARDS.map((svc) => (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => scrollToChapter(svc.target)}
                  className="text-left hover:text-white transition-colors cursor-pointer"
                >
                  {svc.title}
                </button>
              ))}
              <button
                type="button"
                onClick={() => scrollToChapter('ch-demos')}
                className="text-left hover:text-white transition-colors cursor-pointer"
              >
                Industry Demos
              </button>
              <button
                type="button"
                onClick={() => scrollToChapter('ch-process')}
                className="text-left hover:text-white transition-colors cursor-pointer"
              >
                How We Work
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <p className="m-0 text-[11px] font-bold uppercase tracking-[0.2em] text-white/48">
              Start a Conversation
            </p>
            <a
              href="mailto:selgatek0@gmail.com"
              className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-white hover:text-[#ff4d94] transition-colors"
            >
              selgatek0@gmail.com
              <ArrowUpRight className="w-4 h-4" />
            </a>
            <p className="m-0 text-[12.5px] text-white/52">
              Replies within 24 hours · Fixed-scope roadmaps
            </p>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="w-full max-w-[1280px] mx-auto px-5 sm:px-9 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/48">
            <p className="m-0">&copy; 2026 Selgatek. All rights reserved.</p>
            <button
              type="button"
              onClick={() => scrollToChapter('ch-intro')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Back to top
            </button>
          </div>
        </div>
      </footer>

      <ProjectDrawer
        open={drawerOpen}
        selectedServices={selectedServices}
        onToggleService={handleToggleService}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}
