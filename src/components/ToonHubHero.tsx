import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { ArrowLeft, ArrowRight, Sparkles, ArrowUpRight } from 'lucide-react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import { CORE_SERVICES, HERO_FIGURINES, CharacterId } from '../data/servicesData';
import { RealCharacterBlinkStage } from './RealCharacterBlinkStage';

type CarouselRole = 'center' | 'left' | 'right' | 'back';

const GRAIN_SVG_URI = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.08'/%3E%3C/svg%3E")`;

interface ToonHubHeroProps {
  onDiscoverClick: (targetSectionId: string) => void;
}

const CHARACTER_SECTION_TARGETS: Record<CharacterId, string> = {
  blitz: 'world-marketing',
  atlas: 'world-platforms-crm',
  pixel: 'world-websites',
  nova: 'world-apps',
};

const HERO_SERVICE_LABELS: Record<CharacterId, { short: string; fontSize: string }> = {
  blitz: { short: 'AEO & GEO', fontSize: 'clamp(64px, 16.5vw, 240px)' },
  atlas: { short: 'Platforms & CRM', fontSize: 'clamp(64px, 16.5vw, 240px)' },
  pixel: { short: 'AI Websites', fontSize: 'clamp(70px, 18.5vw, 270px)' },
  nova: { short: 'AI Apps', fontSize: 'clamp(88px, 23vw, 330px)' },
};

const AUTO_SCROLL_INTERVAL_MS = 3800;

export const ToonHubHero: React.FC<ToonHubHeroProps> = ({ onDiscoverClick }) => {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const lockTimerRef = useRef<number | null>(null);

  // Multi-layer cursor 3D parallax springs
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { damping: 24, stiffness: 150, mass: 0.7 });
  const smoothY = useSpring(mouseY, { damping: 24, stiffness: 150, mass: 0.7 });

  // Depth Layer 1: Giant background title
  const titleOffsetX = useTransform(smoothX, [-0.5, 0.5], [22, -22]);
  const titleOffsetY = useTransform(smoothY, [-0.5, 0.5], [14, -14]);

  // Depth Layer 2: Background & side characters
  const backOffsetX = useTransform(smoothX, [-0.5, 0.5], [10, -10]);
  const backOffsetY = useTransform(smoothY, [-0.5, 0.5], [6, -6]);
  const sideOffsetX = useTransform(smoothX, [-0.5, 0.5], [-18, 18]);
  const sideOffsetY = useTransform(smoothY, [-0.5, 0.5], [-10, 10]);

  // Depth Layer 3: Center hero figurine & tilt
  const centerOffsetX = useTransform(smoothX, [-0.5, 0.5], [-32, 32]);
  const centerOffsetY = useTransform(smoothY, [-0.5, 0.5], [-14, 14]);
  const centerRotateY = useTransform(smoothX, [-0.5, 0.5], [-9, 9]);
  const centerRotateX = useTransform(smoothY, [-0.5, 0.5], [6, -6]);

  // Depth Layer 4: Floating service proof cards
  const cardLeftX = useTransform(smoothX, [-0.5, 0.5], [-44, 44]);
  const cardLeftY = useTransform(smoothY, [-0.5, 0.5], [-20, 20]);
  const cardRightX = useTransform(smoothX, [-0.5, 0.5], [38, -38]);
  const cardRightY = useTransform(smoothY, [-0.5, 0.5], [18, -18]);

  useEffect(() => {
    HERO_FIGURINES.forEach((item) => {
      const img = new Image();
      img.src = item.src;
    });
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    return () => {
      if (lockTimerRef.current !== null) {
        window.clearTimeout(lockTimerRef.current);
      }
    };
  }, []);

  const triggerLock = useCallback(() => {
    setIsAnimating(true);
    if (lockTimerRef.current !== null) {
      window.clearTimeout(lockTimerRef.current);
    }
    lockTimerRef.current = window.setTimeout(() => {
      setIsAnimating(false);
    }, 650);
  }, []);

  const navigate = useCallback(
    (direction: 'next' | 'prev') => {
      if (isAnimating) return;
      triggerLock();
      setActiveIndex((prev) =>
        direction === 'next' ? (prev + 1) % 4 : (prev + 3) % 4
      );
    },
    [isAnimating, triggerLock]
  );

  const navigateToIndex = useCallback(
    (idx: number) => {
      if (isAnimating || idx === activeIndex) return;
      triggerLock();
      setActiveIndex(idx);
    },
    [isAnimating, activeIndex, triggerLock]
  );

  // Auto-scroll through all 4 real characters & core service worlds
  useEffect(() => {
    if (isPaused) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % 4);
    }, AUTO_SCROLL_INTERVAL_MS);

    return () => window.clearInterval(id);
  }, [isPaused, activeIndex]);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setIsPaused(false);
  };

  const centerIndex = activeIndex;
  const leftIndex = (activeIndex + 3) % 4;
  const rightIndex = (activeIndex + 1) % 4;

  const getRole = (index: number): CarouselRole => {
    if (index === centerIndex) return 'center';
    if (index === leftIndex) return 'left';
    if (index === rightIndex) return 'right';
    return 'back';
  };

  const getRoleStyle = (role: CarouselRole): React.CSSProperties => {
    const baseTransition =
      'transform 650ms cubic-bezier(0.4,0,0.2,1), filter 650ms cubic-bezier(0.4,0,0.2,1), opacity 650ms cubic-bezier(0.4,0,0.2,1), left 650ms cubic-bezier(0.4,0,0.2,1), height 650ms cubic-bezier(0.4,0,0.2,1), bottom 650ms cubic-bezier(0.4,0,0.2,1)';

    const common: React.CSSProperties = {
      position: 'absolute',
      aspectRatio: '0.6 / 1',
      transition: baseTransition,
      willChange: 'transform, filter, opacity',
    };

    switch (role) {
      case 'center':
        return {
          ...common,
          transform: `translateX(-50%) scale(${isMobile ? 1.25 : 1.66})`,
          filter: 'blur(0px)',
          opacity: 1,
          zIndex: 20,
          left: '50%',
          height: isMobile ? '58%' : '90%',
          bottom: isMobile ? '22%' : 0,
        };
      case 'left':
        return {
          ...common,
          transform: 'translateX(-50%) scale(1)',
          filter: 'blur(2px)',
          opacity: 0.85,
          zIndex: 10,
          left: isMobile ? '18%' : '29%',
          height: isMobile ? '16%' : '28%',
          bottom: isMobile ? '32%' : '14%',
        };
      case 'right':
        return {
          ...common,
          transform: 'translateX(-50%) scale(1)',
          filter: 'blur(2px)',
          opacity: 0.85,
          zIndex: 10,
          left: isMobile ? '82%' : '71%',
          height: isMobile ? '16%' : '28%',
          bottom: isMobile ? '32%' : '14%',
        };
      case 'back':
        return {
          ...common,
          transform: 'translateX(-50%) scale(1)',
          filter: 'blur(4px)',
          opacity: 0.9,
          zIndex: 5,
          left: '50%',
          height: isMobile ? '13%' : '22%',
          bottom: isMobile ? '32%' : '14%',
        };
    }
  };

  const activeCharacter = HERO_FIGURINES[activeIndex];
  const targetWorld = CHARACTER_SECTION_TARGETS[activeCharacter.id] || 'world-marketing';
  const labelSpec = HERO_SERVICE_LABELS[activeCharacter.id];

  const activeService = useMemo(
    () =>
      CORE_SERVICES.find((s) => s.characterId === activeCharacter.id) ||
      CORE_SERVICES[0],
    [activeCharacter.id]
  );

  return (
    <section
      id="world-hero"
      onMouseEnter={() => setIsPaused(true)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="snap-world relative w-full overflow-hidden"
      style={{
        backgroundColor: activeCharacter.bg,
        transition: 'background-color 650ms cubic-bezier(0.4,0,0.2,1)',
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <div
        className="relative w-full"
        style={{ height: '100vh', overflow: 'hidden', perspective: '1200px' }}
      >
        {/* Grain overlay */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            zIndex: 50,
            backgroundImage: GRAIN_SVG_URI,
            backgroundSize: '200px 200px',
            backgroundRepeat: 'repeat',
            opacity: 0.36,
          }}
        />

        {/* Depth Layer 0: Studio Radial Spotlight Halo + Floor Grounding Shadow */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none flex items-center justify-center"
          style={{ zIndex: 1 }}
        >
          <div
            className="w-[75vw] h-[75vw] max-w-[780px] max-h-[780px] rounded-full blur-3xl transition-colors duration-700"
            style={{
              background: `radial-gradient(circle, rgba(255,255,255,0.42) 0%, ${activeCharacter.panel} 38%, transparent 72%)`,
              transform: 'translateY(-4%)',
            }}
          />
          <div
            className="absolute left-1/2 -translate-x-1/2 w-[320px] sm:w-[460px] h-10 rounded-full blur-xl opacity-35"
            style={{
              bottom: isMobile ? '20%' : '1.5%',
              background: 'radial-gradient(ellipse at center, rgba(10,12,18,0.75) 0%, transparent 75%)',
            }}
          />
        </div>

        {/* Depth Layer 1: Giant Architectural Service Title with Parallax */}
        <motion.div
          className="absolute inset-x-0 flex items-center justify-center pointer-events-none select-none px-4"
          style={{
            zIndex: 2,
            top: isMobile ? '18%' : '15%',
            x: titleOffsetX,
            y: titleOffsetY,
          }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCharacter.id}
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -24, scale: 0.96 }}
              transition={{ duration: 0.42, ease: [0.4, 0, 0.2, 1] }}
              style={{
                fontFamily: "'Anton', sans-serif",
                fontSize: labelSpec.fontSize,
                fontWeight: 900,
                color: '#FFFFFF',
                lineHeight: 0.92,
                textTransform: 'uppercase',
                letterSpacing: '-0.02em',
                whiteSpace: 'nowrap',
                textShadow: '0 24px 60px rgba(0, 0, 0, 0.14)',
              }}
            >
              {activeCharacter.heroDisplayTitle}
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Depth Layer 2 & 3: Multi-Plane Parallax Real 4-Figurine Carousel */}
        <div className="absolute inset-0" style={{ zIndex: 3 }}>
          {HERO_FIGURINES.map((item, idx) => {
            const role = getRole(idx);
            const isCenter = role === 'center';
            const isBack = role === 'back';

            const parallaxStyle = isCenter
              ? {
                  x: centerOffsetX,
                  y: centerOffsetY,
                  rotateY: centerRotateY,
                  rotateX: centerRotateX,
                  transformStyle: 'preserve-3d' as const,
                }
              : isBack
              ? { x: backOffsetX, y: backOffsetY }
              : { x: sideOffsetX, y: sideOffsetY };

            return (
              <div
                key={item.src}
                style={getRoleStyle(role)}
                onClick={
                  role === 'left'
                    ? () => navigate('prev')
                    : role === 'right'
                    ? () => navigate('next')
                    : isCenter
                    ? () => onDiscoverClick(targetWorld)
                    : undefined
                }
                title={
                  isCenter
                    ? `Explore ${activeCharacter.heroDisplayTitle} with ${activeCharacter.name}`
                    : undefined
                }
                className="cursor-pointer"
              >
                <motion.div
                  style={parallaxStyle}
                  animate={
                    isCenter
                      ? {
                          y: [0, -7, 0],
                          rotateZ: [-0.5, 0.6, -0.5],
                        }
                      : { y: 0, rotateZ: 0 }
                  }
                  transition={{
                    duration: 3.4,
                    repeat: isCenter ? Infinity : 0,
                    ease: 'easeInOut',
                  }}
                  className="relative w-full h-full"
                >
                  <RealCharacterBlinkStage
                    character={item}
                    fitMode="width"
                    enableBlink={false}
                    showHandServiceBadge={false}
                    mood="solution"
                  />
                </motion.div>
              </div>
            );
          })}
        </div>

        {/* Depth Layer 4: Flanking 3D Floating Service Proof Cards (Desktop) */}
        <div
          className="hidden md:block absolute inset-0 pointer-events-none"
          style={{ zIndex: 35 }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={`proof-left-${activeCharacter.id}`}
              style={{ x: cardLeftX, y: cardLeftY }}
              initial={{ opacity: 0, x: -24, scale: 0.94 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -16, scale: 0.94 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="absolute left-[8%] lg:left-[12%] top-[36%] rounded-2xl bg-[#111216]/85 border border-white/25 px-4 py-3 text-white shadow-2xl max-w-[210px]"
            >
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/65 mb-1">
                <Sparkles className="w-3.5 h-3.5 text-white" />
                <span>Featured Outcome</span>
              </div>
              <div className="text-lg font-bold text-white tabular-nums leading-tight">
                {activeService.metrics[0]?.value}{' '}
                <span className="text-xs font-medium text-white/80">
                  {activeService.metrics[0]?.label}
                </span>
              </div>
            </motion.div>

            <motion.div
              key={`proof-right-${activeCharacter.id}`}
              style={{ x: cardRightX, y: cardRightY }}
              initial={{ opacity: 0, x: 24, scale: 0.94 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 16, scale: 0.94 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="absolute right-[8%] lg:right-[11%] top-[28%] rounded-2xl bg-white text-[#111216] px-4 py-3 shadow-2xl max-w-[220px]"
            >
              <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
                <span>{activeCharacter.name} · Specialist</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#111216]" />
              </div>
              <div className="text-xs font-bold leading-snug">
                {activeService.deliverables[0]}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom-left text + nav buttons */}
        <div
          className="absolute bottom-6 left-4 sm:bottom-12 sm:left-12 xl:left-16"
          style={{ zIndex: 60, maxWidth: '300px' }}
        >
          <div className="text-xs font-semibold text-white/90 mb-1 tracking-wide tabular-nums">
            0{activeIndex + 1} / 04 · {activeCharacter.name}
          </div>
          <p
            className="font-bold uppercase tracking-widest mb-2 text-base sm:text-[22px] text-white"
            style={{
              opacity: 0.96,
              letterSpacing: '0.02em',
            }}
          >
            {activeCharacter.heroDisplayTitle}
          </p>
          <p
            className="hidden sm:block text-xs sm:text-sm text-white mb-4"
            style={{
              opacity: 0.88,
              lineHeight: 1.55,
            }}
          >
            {activeCharacter.idleQuote}
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('prev')}
              aria-label="Previous specialist character"
              className="w-11 h-11 sm:w-14 sm:h-14 rounded-full border-2 border-white bg-transparent text-white flex items-center justify-center cursor-pointer transition-[transform,background-color] duration-150 hover:scale-[1.08] hover:bg-white/[0.14] focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
            >
              <ArrowLeft size={22} strokeWidth={2.25} />
            </button>
            <button
              type="button"
              onClick={() => navigate('next')}
              aria-label="Next specialist character"
              className="w-11 h-11 sm:w-14 sm:h-14 rounded-full border-2 border-white bg-transparent text-white flex items-center justify-center cursor-pointer transition-[transform,background-color] duration-150 hover:scale-[1.08] hover:bg-white/[0.14] focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
            >
              <ArrowRight size={22} strokeWidth={2.25} />
            </button>
          </div>

          {/* Compact Service Progress Indicators on screens < 1280px */}
          <div className="flex xl:hidden items-center gap-2 mt-3.5">
            {HERO_FIGURINES.map((char, idx) => (
              <button
                key={char.id}
                type="button"
                onClick={() => navigateToIndex(idx)}
                aria-label={`View ${char.heroDisplayTitle}`}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === activeIndex ? 'w-8 bg-white' : 'w-3 bg-white/40 hover:bg-white/70'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Bottom-Center Interactive 4-Service Auto-Scroll Selector Bar (Wide Desktop xl+) */}
        <div
          className="hidden xl:flex items-center gap-1.5 absolute bottom-10 left-1/2 -translate-x-1/2 rounded-2xl bg-[#111216]/80 border border-white/20 p-1.5 shadow-2xl"
          style={{ zIndex: 60 }}
        >
          {HERO_FIGURINES.map((char, idx) => {
            const isActive = idx === activeIndex;
            const meta = HERO_SERVICE_LABELS[char.id];
            return (
              <button
                key={char.id}
                type="button"
                onClick={() => navigateToIndex(idx)}
                className={`relative px-3.5 py-2 rounded-xl text-left transition-colors cursor-pointer overflow-hidden whitespace-nowrap ${
                  isActive
                    ? 'bg-white text-[#111216]'
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
              >
                <div className="text-[10px] font-bold uppercase tracking-wider tabular-nums opacity-70">
                  0{idx + 1} · {char.name}
                </div>
                <div className="text-xs font-bold">{meta.short}</div>

                {/* Live Auto-Scroll Progress Line inside Active Tab */}
                {isActive && !isPaused && (
                  <motion.div
                    key={`progress-${activeIndex}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{
                      duration: AUTO_SCROLL_INTERVAL_MS / 1000,
                      ease: 'linear',
                    }}
                    className="absolute bottom-0 left-0 right-0 h-[3px] origin-left"
                    style={{ backgroundColor: char.bg }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom-right link "DISCOVER IT" */}
        <a
          href={`#${targetWorld}`}
          onClick={(e) => {
            e.preventDefault();
            onDiscoverClick(targetWorld);
          }}
          className="absolute bottom-6 right-4 sm:bottom-14 sm:right-10 flex items-center gap-2 sm:gap-3 text-white uppercase no-underline opacity-95 hover:opacity-100 transition-opacity duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4"
          style={{
            zIndex: 60,
            fontFamily: "'Anton', sans-serif",
            fontSize: 'clamp(20px, 3.6vw, 50px)',
            fontWeight: 400,
            letterSpacing: '-0.02em',
            lineHeight: 1,
          }}
        >
          <span>DISCOVER IT</span>
          <ArrowRight className="w-5 h-5 sm:w-8 sm:h-8" strokeWidth={2.25} />
        </a>
      </div>
    </section>
  );
};
