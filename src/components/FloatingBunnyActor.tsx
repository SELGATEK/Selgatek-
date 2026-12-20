import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { BUNNY_POSES, type BunnyPoseId } from '../data/bunnyScenes';
import { playHopSound } from '../utils/uiSound';

type ViewportMode = 'mobile' | 'tablet' | 'desktop';

export interface ChapterActorTarget {
  pose: BunnyPoseId | 'bike';
  xVw: number;
  topCss: string;
  heightCss: string;
  rotateDeg: number;
  hiddenForBike: boolean;
}

/**
 * NOTE: Zero sprites are horizontally mirrored so the SELGATEK shirt logo
 * always faces forward and reads cleanly left-to-right on every chapter.
 */
export const CHAPTER_ACTOR_TARGETS_DESKTOP: Record<string, ChapterActorTarget> = {
  'ch-intro': {
    pose: 'happy_ai',
    xVw: 0,
    topCss: 'calc(50vh + 2vh)',
    heightCss: '62vh',
    rotateDeg: 0,
    hiddenForBike: false,
  },
  'ch-problem': {
    pose: 'think',
    xVw: -25,
    topCss: 'calc(50vh + 4vh)',
    heightCss: '72vh',
    rotateDeg: 1.5,
    hiddenForBike: false,
  },
  'ch-web': {
    pose: 'point',
    xVw: 25,
    topCss: 'calc(50vh + 4vh)',
    heightCss: '72vh',
    rotateDeg: 0,
    hiddenForBike: false,
  },
  'ch-apps': {
    pose: 'bike',
    xVw: -26,
    topCss: '58vh',
    heightCss: '70vh',
    rotateDeg: -2,
    hiddenForBike: true,
  },
  'ch-crm': {
    pose: 'confident',
    xVw: 25,
    topCss: 'calc(50vh + 4vh)',
    heightCss: '72vh',
    rotateDeg: -1,
    hiddenForBike: false,
  },
  'ch-agents': {
    pose: 'bike',
    xVw: -26,
    topCss: '58vh',
    heightCss: '70vh',
    rotateDeg: -2,
    hiddenForBike: true,
  },
  'ch-aeo': {
    pose: 'wink',
    xVw: 25,
    topCss: 'calc(50vh + 4vh)',
    heightCss: '72vh',
    rotateDeg: 1.5,
    hiddenForBike: false,
  },
  'ch-demos': {
    pose: 'confident',
    xVw: 0,
    topCss: '58vh',
    heightCss: '62vh',
    rotateDeg: 0,
    hiddenForBike: true,
  },
  'ch-process': {
    pose: 'celebrate',
    xVw: 0,
    topCss: '60vh',
    heightCss: '58vh',
    rotateDeg: 0,
    hiddenForBike: true,
  },
  'ch-launch': {
    pose: 'celebrate',
    xVw: 0,
    topCss: '31vh',
    heightCss: '44vh',
    rotateDeg: 0,
    hiddenForBike: false,
  },
};

export const CHAPTER_ACTOR_TARGETS_TABLET: Record<string, ChapterActorTarget> = {
  'ch-intro': {
    pose: 'happy_ai',
    xVw: 0,
    topCss: 'clamp(365px, 43vh, 455px)',
    heightCss: 'clamp(190px, 24vh, 250px)',
    rotateDeg: 0,
    hiddenForBike: false,
  },
  'ch-problem': {
    pose: 'think',
    xVw: -28,
    topCss: 'clamp(145px, 19vh, 195px)',
    heightCss: 'clamp(145px, 18vh, 185px)',
    rotateDeg: 1,
    hiddenForBike: false,
  },
  'ch-web': {
    pose: 'point',
    xVw: 28,
    topCss: 'clamp(145px, 19vh, 195px)',
    heightCss: 'clamp(145px, 18vh, 185px)',
    rotateDeg: 0,
    hiddenForBike: false,
  },
  'ch-apps': {
    pose: 'bike',
    xVw: -26,
    topCss: '18vh',
    heightCss: '18vh',
    rotateDeg: 0,
    hiddenForBike: true,
  },
  'ch-crm': {
    pose: 'confident',
    xVw: 28,
    topCss: 'clamp(145px, 19vh, 195px)',
    heightCss: 'clamp(145px, 18vh, 185px)',
    rotateDeg: -1,
    hiddenForBike: false,
  },
  'ch-agents': {
    pose: 'bike',
    xVw: -26,
    topCss: '18vh',
    heightCss: '18vh',
    rotateDeg: 0,
    hiddenForBike: true,
  },
  'ch-aeo': {
    pose: 'wink',
    xVw: 28,
    topCss: 'clamp(145px, 19vh, 195px)',
    heightCss: 'clamp(145px, 18vh, 185px)',
    rotateDeg: 1,
    hiddenForBike: false,
  },
  'ch-demos': {
    pose: 'confident',
    xVw: 0,
    topCss: '22vh',
    heightCss: '20vh',
    rotateDeg: 0,
    hiddenForBike: true,
  },
  'ch-process': {
    pose: 'celebrate',
    xVw: 0,
    topCss: '22vh',
    heightCss: '20vh',
    rotateDeg: 0,
    hiddenForBike: true,
  },
  'ch-launch': {
    pose: 'celebrate',
    xVw: 0,
    topCss: 'clamp(160px, 21vh, 210px)',
    heightCss: 'clamp(165px, 21vh, 215px)',
    rotateDeg: 0,
    hiddenForBike: false,
  },
};

export const CHAPTER_ACTOR_TARGETS_MOBILE: Record<string, ChapterActorTarget> = {
  'ch-intro': {
    pose: 'happy_ai',
    xVw: 0,
    topCss: 'clamp(345px, 44vh, 410px)',
    heightCss: 'clamp(165px, 22vh, 205px)',
    rotateDeg: 0,
    hiddenForBike: false,
  },
  'ch-problem': {
    pose: 'think',
    xVw: -27,
    topCss: '132px',
    heightCss: '118px',
    rotateDeg: 1,
    hiddenForBike: false,
  },
  'ch-web': {
    pose: 'point',
    xVw: 27,
    topCss: '132px',
    heightCss: '118px',
    rotateDeg: 0,
    hiddenForBike: false,
  },
  'ch-apps': {
    pose: 'bike',
    xVw: -25,
    topCss: '132px',
    heightCss: '118px',
    rotateDeg: 0,
    hiddenForBike: true,
  },
  'ch-crm': {
    pose: 'confident',
    xVw: 27,
    topCss: '132px',
    heightCss: '118px',
    rotateDeg: -1,
    hiddenForBike: false,
  },
  'ch-agents': {
    pose: 'bike',
    xVw: -25,
    topCss: '132px',
    heightCss: '118px',
    rotateDeg: 0,
    hiddenForBike: true,
  },
  'ch-aeo': {
    pose: 'wink',
    xVw: 27,
    topCss: '132px',
    heightCss: '118px',
    rotateDeg: 1,
    hiddenForBike: false,
  },
  'ch-demos': {
    pose: 'confident',
    xVw: 0,
    topCss: '140px',
    heightCss: '125px',
    rotateDeg: 0,
    hiddenForBike: true,
  },
  'ch-process': {
    pose: 'celebrate',
    xVw: 0,
    topCss: '140px',
    heightCss: '125px',
    rotateDeg: 0,
    hiddenForBike: true,
  },
  'ch-launch': {
    pose: 'celebrate',
    xVw: 0,
    topCss: '146px',
    heightCss: '142px',
    rotateDeg: 0,
    hiddenForBike: false,
  },
};

export const CHAPTER_ACTOR_TARGETS = CHAPTER_ACTOR_TARGETS_DESKTOP;

function getViewportMode(): ViewportMode {
  if (typeof window === 'undefined') return 'desktop';
  if (window.innerWidth < 768) return 'mobile';
  if (window.innerWidth < 1024) return 'tablet';
  return 'desktop';
}

const ALL_POSE_IDS: BunnyPoseId[] = [
  'happy_ai',
  'jump',
  'think',
  'point',
  'confident',
  'wink',
  'celebrate',
];

export interface BunnyReaction {
  pose: BunnyPoseId;
  leanX: number;
  tiltDeg: number;
}

interface FloatingBunnyActorProps {
  activeChapterId: string;
  reducedMotion: boolean;
  portalDone?: boolean;
  reaction?: BunnyReaction | null;
  onBunnyClick?: () => void;
}

export default function FloatingBunnyActor({
  activeChapterId,
  reducedMotion,
  portalDone = true,
  reaction = null,
  onBunnyClick,
}: FloatingBunnyActorProps) {
  const [viewportMode, setViewportMode] = useState<ViewportMode>(getViewportMode);

  useEffect(() => {
    const onResize = () => setViewportMode(getViewportMode());
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const targetMap =
    viewportMode === 'mobile'
      ? CHAPTER_ACTOR_TARGETS_MOBILE
      : viewportMode === 'tablet'
        ? CHAPTER_ACTOR_TARGETS_TABLET
        : CHAPTER_ACTOR_TARGETS_DESKTOP;

  const target = targetMap[activeChapterId] || targetMap['ch-intro'];
  const prevChapterRef = useRef(activeChapterId);
  const jumpTimerRef = useRef<number | null>(null);
  const hopTimerRef = useRef<number | null>(null);
  const parallaxLayerRef = useRef<HTMLDivElement>(null);
  const dropLayerRef = useRef<HTMLDivElement>(null);
  const droppedRef = useRef(false);

  const [displayPose, setDisplayPose] = useState<BunnyPoseId>(
    target.pose === 'bike' ? 'jump' : target.pose
  );
  const [isJumping, setIsJumping] = useState(false);
  const [isLanding, setIsLanding] = useState(false);
  const [jumpArcDir, setJumpArcDir] = useState<1 | -1>(1);
  const [clickHop, setClickHop] = useState(false);

  // Preload all 7 transparent bunny WebPs for instant expression switching
  useEffect(() => {
    ALL_POSE_IDS.forEach((id) => {
      const img = new Image();
      img.src = BUNNY_POSES[id].src;
    });
  }, []);

  // Elastic spring drop-in once the World-Portal preloader reveals the hero
  useEffect(() => {
    if (!portalDone || droppedRef.current || !dropLayerRef.current) return;
    droppedRef.current = true;
    if (reducedMotion) return;

    gsap.fromTo(
      dropLayerRef.current,
      { y: viewportMode === 'mobile' ? -45 : -90, scale: 0.9, opacity: 0.2 },
      {
        y: 0,
        scale: 1,
        opacity: 1,
        duration: 0.95,
        ease: 'elastic.out(1, 0.6)',
      }
    );
  }, [portalDone, reducedMotion, viewportMode]);

  // 60fps GSAP quickTo parallax depth (desktop fine pointers only — avoids mobile jitter)
  useEffect(() => {
    if (
      reducedMotion ||
      viewportMode !== 'desktop' ||
      !parallaxLayerRef.current ||
      !window.matchMedia('(pointer: fine)').matches
    ) {
      if (parallaxLayerRef.current) {
        gsap.set(parallaxLayerRef.current, { x: 0, y: 0, rotationY: 0 });
      }
      return;
    }

    const el = parallaxLayerRef.current;
    gsap.set(el, { transformPerspective: 900 });

    const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' });
    const rYTo = gsap.quickTo(el, 'rotationY', { duration: 0.45, ease: 'power3.out' });

    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      xTo(nx * 12);
      yTo(ny * 7);
      rYTo(nx * 6);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reducedMotion, viewportMode]);

  // Trigger dramatic mid-air jump arc & expression change identically on every screen size
  useEffect(() => {
    const prevId = prevChapterRef.current;
    if (prevId === activeChapterId) return;
    prevChapterRef.current = activeChapterId;

    if (jumpTimerRef.current) window.clearTimeout(jumpTimerRef.current);

    const order = Object.keys(CHAPTER_ACTOR_TARGETS_DESKTOP);
    const goingDown = order.indexOf(activeChapterId) >= order.indexOf(prevId);
    setJumpArcDir(goingDown ? 1 : -1);

    const nextPose: BunnyPoseId = target.pose === 'bike' ? 'jump' : target.pose;

    if (reducedMotion) {
      setDisplayPose(nextPose);
      setIsJumping(false);
      setIsLanding(false);
      return;
    }

    setDisplayPose('jump');
    setIsJumping(true);
    setIsLanding(false);

    jumpTimerRef.current = window.setTimeout(() => {
      setDisplayPose(nextPose);
      setIsJumping(false);
      setIsLanding(true);
      jumpTimerRef.current = window.setTimeout(() => {
        setIsLanding(false);
      }, 360);
    }, 430);

    return () => {
      if (jumpTimerRef.current) window.clearTimeout(jumpTimerRef.current);
    };
  }, [activeChapterId, target.pose, reducedMotion]);

  const handleClick = () => {
    if (reducedMotion || target.hiddenForBike) return;
    if (hopTimerRef.current) window.clearTimeout(hopTimerRef.current);
    playHopSound();
    const prev = displayPose;
    setClickHop(true);
    setDisplayPose(prev === 'wink' ? 'celebrate' : 'wink');
    onBunnyClick?.();
    hopTimerRef.current = window.setTimeout(() => {
      setClickHop(false);
      setDisplayPose(target.pose === 'bike' ? 'happy_ai' : target.pose);
    }, 760);
  };

  const isReacting = Boolean(reaction && activeChapterId === 'ch-intro' && !isJumping && !clickHop);
  const activeDisplayPose: BunnyPoseId = isReacting && reaction ? reaction.pose : displayPose;
  const reactionLeanX =
    isReacting && reaction && !reducedMotion
      ? viewportMode === 'desktop'
        ? reaction.leanX
        : reaction.leanX * 0.45
      : 0;
  const reactionTilt = isReacting && reaction && !reducedMotion ? reaction.tiltDeg : 0;

  const jumpHeight = viewportMode === 'mobile' ? -36 : viewportMode === 'tablet' ? -56 : -86;
  const hopHeight = viewportMode === 'mobile' ? -20 : -34;
  const jumpOffsetPx = isJumping ? jumpHeight : clickHop ? hopHeight : isReacting ? -10 : 0;
  const jumpTiltDeg = isJumping ? jumpArcDir * 9 : clickHop ? -4 : reactionTilt;

  // Never horizontally flip — guarantees SELGATEK wordmark reads correctly left-to-right
  const scaleX = isJumping ? 0.96 : isLanding ? 1.07 : clickHop ? 1.02 : 1;
  const scaleY = isJumping ? 1.05 : isLanding ? 0.93 : clickHop ? 1.02 : 1;

  return (
    <div
      className="fixed inset-0 z-20 pointer-events-none overflow-hidden"
      aria-hidden={target.hiddenForBike}
    >
      {/* Unified positioning wrapper smoothly traveling left ↔ right on ALL screens */}
      <div
        className="absolute left-1/2 will-change-transform"
        style={{
          top: target.topCss,
          transform: `translate3d(calc(-50% + ${target.xVw}vw + ${reactionLeanX}px), -50%, 0)`,
          opacity: target.hiddenForBike ? 0 : 1,
          transition: reducedMotion
            ? 'opacity 250ms ease'
            : 'top 560ms cubic-bezier(0.22, 1.18, 0.36, 1), transform 560ms cubic-bezier(0.22, 1.18, 0.36, 1), opacity 340ms ease',
        }}
      >
        <div ref={parallaxLayerRef} className="relative will-change-transform">
          <div ref={dropLayerRef} className="relative will-change-transform">
            {/* Ground contact shadow shrinks and softens while airborne */}
            <div
              className="absolute left-1/2 -bottom-1.5 -translate-x-1/2 rounded-full bg-[#4a001e]/38 blur-[8px] pointer-events-none"
              style={{
                width: isJumping ? '44%' : '62%',
                height: viewportMode === 'mobile' ? '14px' : '24px',
                opacity: isJumping ? 0.25 : 0.72,
                transition: 'width 420ms ease, opacity 420ms ease',
              }}
            />

            {/* Jump / squash-stretch / tilt wrapper */}
            <button
              type="button"
              data-cursor="HOP"
              onClick={handleClick}
              tabIndex={target.hiddenForBike ? -1 : 0}
              aria-label={`Selgatek bunny mascot — ${BUNNY_POSES[activeDisplayPose].label}`}
              className={`relative block bg-transparent border-0 p-0 focus:outline-none ${
                target.hiddenForBike ? 'pointer-events-none' : 'pointer-events-auto cursor-pointer'
              }`}
              style={{
                height: target.heightCss,
                width: `calc(${target.heightCss} * 0.75)`,
                transform: `translate3d(0, ${jumpOffsetPx}px, 0) rotate(${target.rotateDeg + jumpTiltDeg}deg) scale(${scaleX}, ${scaleY})`,
                transformOrigin: '50% 88%',
                transition: reducedMotion
                  ? 'none'
                  : 'height 560ms cubic-bezier(0.22, 1, 0.36, 1), width 560ms cubic-bezier(0.22, 1, 0.36, 1), transform 340ms cubic-bezier(0.22, 1.32, 0.36, 1)',
              }}
            >
              <div
                className={`relative w-full h-full ${
                  !reducedMotion && !isJumping && !isLanding ? 'sel-bunny-idle' : ''
                }`}
              >
                {ALL_POSE_IDS.map((poseId) => {
                  const active = activeDisplayPose === poseId;
                  return (
                    <img
                      key={poseId}
                      src={BUNNY_POSES[poseId].src}
                      alt={active ? BUNNY_POSES[poseId].alt : ''}
                      aria-hidden={!active}
                      draggable={false}
                      className="absolute inset-0 w-full h-full object-contain object-bottom select-none will-change-transform"
                      style={{
                        opacity: active ? 1 : 0,
                        transform: active ? 'scale(1)' : 'scale(0.96)',
                        transition: reducedMotion
                          ? 'none'
                          : 'opacity 180ms ease, transform 240ms cubic-bezier(0.16, 1, 0.3, 1)',
                        filter: 'drop-shadow(0 16px 28px rgba(56, 0, 22, 0.26))',
                      }}
                    />
                  );
                })}
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
