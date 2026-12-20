import React, { useState, useRef } from 'react';
import {
  motion,
  MotionValue,
  useMotionValue,
  useSpring,
  useTransform,
  AnimatePresence,
} from 'framer-motion';
import { CharacterMood, CharacterPersona } from '../data/servicesData';
import { RealCharacterBlinkStage } from './RealCharacterBlinkStage';
import {
  AlertCircle,
  CheckCircle2,
  Sparkles,
  Hand,
  ArrowRight,
  Cpu,
  MessageCircle,
} from 'lucide-react';

interface InteractiveCharacterRigProps {
  character: CharacterPersona;
  mood: CharacterMood;
  characterSide?: 'left' | 'right';
  sectionScrollProgress?: MotionValue<number>;
  activeMetricLabel?: string;
  activeMetricValue?: string;
  serviceBadgeLabel?: string;
  onCharacterClick?: () => void;
}

export const InteractiveCharacterRig: React.FC<InteractiveCharacterRigProps> = ({
  character,
  mood,
  characterSide = 'left',
  sectionScrollProgress,
  activeMetricLabel,
  activeMetricValue,
  serviceBadgeLabel,
  onCharacterClick,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [clickBurst, setClickBurst] = useState(0);

  // Fallback constant motion value if sectionScrollProgress isn't provided
  const fallbackProgress = useMotionValue(0.5);
  const progress = sectionScrollProgress ?? fallbackProgress;
  const smoothProgress = useSpring(progress, {
    stiffness: 110,
    damping: 22,
    mass: 0.55,
  });

  // Scroll-driven 3D swoop from previous section's opposite side -> center -> next section's opposite side
  const dir = characterSide === 'left' ? 1 : -1;
  const travelX = useTransform(
    smoothProgress,
    [0, 0.36, 0.64, 1],
    [dir * 130, 0, 0, dir * 150]
  );
  const travelY = useTransform(
    smoothProgress,
    [0, 0.36, 0.64, 1],
    [-48, 0, 0, 72]
  );
  const travelRotateY = useTransform(
    smoothProgress,
    [0, 0.36, 0.64, 1],
    [dir * 24, 0, 0, -dir * 26]
  );
  const travelScale = useTransform(
    smoothProgress,
    [0, 0.36, 0.64, 1],
    [0.82, 1, 1, 0.84]
  );

  // Cursor-tracking 3D tilt springs
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 22, stiffness: 180, mass: 0.6 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const cursorRotateY = useTransform(smoothX, [-0.5, 0.5], [-14, 14]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [10, -10]);
  const propOffsetX = useTransform(smoothX, [-0.5, 0.5], [-20, 20]);
  const propOffsetY = useTransform(smoothY, [-0.5, 0.5], [-14, 14]);
  const rightPropOffsetX = useTransform(propOffsetX, (v) => v * -0.8);
  const rightPropOffsetY = useTransform(propOffsetY, (v) => v * -0.8);

  const combinedRotateY = useTransform(
    [cursorRotateY, travelRotateY],
    ([c, t]: number[]) => c + t
  );

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const handleFigurineTap = () => {
    setClickBurst((c) => c + 1);
    onCharacterClick?.();
  };

  const quote =
    mood === 'problem'
      ? character.problemQuote
      : mood === 'celebrating'
      ? character.celebratingQuote
      : mood === 'solution'
      ? character.solutionQuote
      : character.idleQuote;

  // Mood-driven body posture & hand-presentation lean keyframes
  const getPostureAnimation = () => {
    if (mood === 'celebrating') {
      return {
        y: [0, -24, 0, -12, 0],
        scaleX: [1, 0.94, 1.05, 0.97, 1],
        scaleY: [1, 1.07, 0.94, 1.04, 1],
        rotateZ: [0, -4, 4, -2, 0],
      };
    }
    if (mood === 'problem') {
      return {
        y: [4, 8, 4],
        scaleX: 0.97,
        scaleY: 0.97,
        rotateZ: [-4.5, -3, -4.5],
      };
    }
    if (mood === 'solution') {
      return {
        y: [-3, -11, -3],
        scaleX: 1.01,
        scaleY: 1.03,
        rotateZ: [1.5, 3, 1.5],
      };
    }
    return {
      y: [0, -10, 0],
      scaleX: 1,
      scaleY: 1,
      rotateZ: [-0.8, 0.8, -0.8],
    };
  };

  const getPostureTransition = () => {
    if (mood === 'celebrating') {
      return {
        duration: 0.85,
        ease: [0.22, 1, 0.36, 1] as const,
      };
    }
    return {
      duration: mood === 'problem' ? 3.8 : 3.1,
      repeat: Infinity,
      ease: 'easeInOut' as const,
    };
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative w-full h-full min-h-[380px] sm:min-h-[470px] lg:min-h-[540px] flex flex-col items-center justify-center select-none"
      style={{ perspective: '1200px' }}
    >
      {/* Ambient Radial Aura Behind Character */}
      <motion.div
        animate={{
          scale: mood === 'celebrating' ? 1.24 : mood === 'solution' ? 1.1 : 0.92,
          opacity: mood === 'problem' ? 0.25 : mood === 'celebrating' ? 0.72 : 0.48,
        }}
        transition={{ duration: 0.45 }}
        className="absolute w-64 h-64 sm:w-80 sm:h-80 rounded-full pointer-events-none blur-3xl"
        style={{
          background:
            mood === 'problem'
              ? 'radial-gradient(circle, rgba(20,20,28,0.45) 0%, transparent 70%)'
              : 'radial-gradient(circle, rgba(255,255,255,0.45) 0%, transparent 70%)',
        }}
      />

      {/* Character Speech Reaction Bubble */}
      <div className="relative z-30 w-full max-w-sm mb-2 sm:mb-3 px-2">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${character.id}-${mood}-${clickBurst}`}
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-2xl px-4 py-3 border text-left shadow-lg"
            style={{
              backgroundColor:
                mood === 'problem' ? 'rgba(17, 18, 22, 0.85)' : 'rgba(17, 18, 22, 0.45)',
              borderColor:
                mood === 'problem' ? 'rgba(251, 191, 36, 0.45)' : 'rgba(255, 255, 255, 0.32)',
            }}
          >
            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-white/85 mb-1">
              <span>
                {character.name} · {character.role}
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-white">
                {mood === 'problem' && (
                  <>
                    <AlertCircle className="w-3.5 h-3.5 text-amber-300" />
                    <span className="text-amber-300">Concerned</span>
                  </>
                )}
                {mood === 'solution' && (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                    <span>Presenting</span>
                  </>
                )}
                {mood === 'celebrating' && (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                    <span>Excited</span>
                  </>
                )}
                {mood === 'idle' && (
                  <>
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Ready</span>
                  </>
                )}
              </span>
            </div>
            <p className="text-xs sm:text-sm font-medium text-white leading-snug">{quote}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Scroll-Traveling 3D Character Stage (Real Figurine + Eye Blink + Hand Motion) */}
      <motion.div
        style={{
          x: travelX,
          y: travelY,
          scale: travelScale,
          rotateX,
          rotateY: combinedRotateY,
          transformStyle: 'preserve-3d',
        }}
        className="relative z-20 flex items-center justify-center w-[250px] sm:w-[310px] lg:w-[350px] h-[310px] sm:h-[370px] lg:h-[420px]"
      >
        {/* Orbiting Left System Prop */}
        <motion.div
          style={{ x: propOffsetX, y: propOffsetY }}
          animate={{
            y: mood === 'problem' ? [0, 6, 0] : [0, -8, 0],
            rotate: mood === 'problem' ? -5 : 3,
          }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          className="hidden sm:flex absolute -left-8 top-12 z-30 items-center gap-2 rounded-xl px-3 py-2 bg-[#111216]/75 border border-white/25 text-white shadow-md pointer-events-none"
        >
          <Cpu className="w-4 h-4 shrink-0 text-white" />
          <div className="text-left leading-tight">
            <div className="text-[10px] uppercase tracking-wider text-white/75">Specialty</div>
            <div className="text-xs font-semibold whitespace-nowrap">{character.specialty}</div>
          </div>
        </motion.div>

        {/* Orbiting Right Hand Pointer & Metric Prop */}
        {activeMetricLabel && activeMetricValue && (
          <motion.div
            style={{
              x: rightPropOffsetX,
              y: rightPropOffsetY,
            }}
            animate={{
              x: mood === 'solution' || mood === 'celebrating' ? [0, 8, 0] : 0,
              scale: mood === 'celebrating' ? [1, 1.08, 1] : 1,
            }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            className="hidden sm:flex absolute -right-10 bottom-14 z-30 items-center gap-2.5 rounded-xl px-3.5 py-2.5 bg-white text-[#111216] shadow-xl pointer-events-none"
          >
            <Hand className="w-4 h-4 shrink-0 rotate-12" />
            <div className="text-left leading-tight">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                {activeMetricLabel}
              </div>
              <div className="text-sm font-bold tabular-nums">{activeMetricValue}</div>
            </div>
            <ArrowRight className="w-3.5 h-3.5 shrink-0 text-neutral-700" />
          </motion.div>
        )}

        {/* Clickable Real Character Figurine with Eye Blink & Hand Motion */}
        <motion.button
          type="button"
          onClick={handleFigurineTap}
          aria-label={`Interact with ${character.name} (${character.specialty})`}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.94, rotateZ: -3 }}
          animate={getPostureAnimation()}
          transition={getPostureTransition()}
          className="relative w-full h-full flex items-end justify-center cursor-pointer bg-transparent border-0 p-0 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-4 rounded-2xl"
        >
          {mood === 'celebrating' && (
            <motion.span
              key={`burst-${clickBurst}`}
              initial={{ scale: 0.6, opacity: 0.7 }}
              animate={{ scale: 1.45, opacity: 0 }}
              transition={{ duration: 0.75, ease: 'easeOut' }}
              className="absolute inset-8 rounded-full border-2 border-white pointer-events-none"
            />
          )}

          <RealCharacterBlinkStage
            character={character}
            fitMode="height"
            enableBlink={true}
            showHandServiceBadge={true}
            serviceLabel={serviceBadgeLabel}
            mood={mood}
          />
        </motion.button>
      </motion.div>

      {/* Subtle Ground Shadow Scaling with Jump Height */}
      <motion.div
        animate={{
          scaleX: mood === 'celebrating' ? [1, 0.72, 1.05, 0.85, 1] : mood === 'problem' ? 1.08 : 0.95,
          opacity: mood === 'problem' ? 0.32 : 0.22,
        }}
        transition={{ duration: 0.85 }}
        className="w-40 sm:w-52 h-4 rounded-full bg-black/40 blur-md -mt-2 pointer-events-none"
      />

      <div className="mt-2.5 text-[11px] font-medium text-white/80 tracking-wide text-center">
        Click {character.name} to celebrate · Scroll for 3D cross-section motion
      </div>
    </div>
  );
};
