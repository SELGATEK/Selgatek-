import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CharacterId, CharacterMood, CharacterPersona } from '../data/servicesData';
import { Sparkles, Hand } from 'lucide-react';

interface CharacterHandCalibration {
  handLeftAnchor: { left: string; top: string };
  handRightAnchor: { left: string; top: string };
}

// Calibrated on the exact 2160x2880 (3:4) PNG assets for hand-side service callouts
const HAND_ANCHORS: Record<CharacterId, CharacterHandCalibration> = {
  blitz: {
    handLeftAnchor: { left: '16%', top: '52%' },
    handRightAnchor: { left: '78%', top: '52%' },
  },
  atlas: {
    handLeftAnchor: { left: '8%', top: '6%' },
    handRightAnchor: { left: '84%', top: '6%' },
  },
  pixel: {
    handLeftAnchor: { left: '18%', top: '4%' },
    handRightAnchor: { left: '76%', top: '4%' },
  },
  nova: {
    handLeftAnchor: { left: '14%', top: '21%' },
    handRightAnchor: { left: '72%', top: '42%' },
  },
};

interface RealCharacterBlinkStageProps {
  character: CharacterPersona;
  fitMode?: 'width' | 'height';
  enableBlink?: boolean;
  showHandServiceBadge?: boolean;
  serviceLabel?: string;
  mood?: CharacterMood;
  className?: string;
  onImgError?: () => void;
}

export const RealCharacterBlinkStage: React.FC<RealCharacterBlinkStageProps> = ({
  character,
  fitMode = 'height',
  showHandServiceBadge = false,
  serviceLabel,
  mood = 'solution',
  className = '',
  onImgError,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const cal = HAND_ANCHORS[character.id];

  const wrapperClass =
    fitMode === 'width'
      ? 'absolute bottom-0 inset-x-0 aspect-[3/4]'
      : 'relative h-full aspect-[3/4] max-w-full mx-auto';

  return (
    <div className={`${wrapperClass} select-none ${className}`}>
      {!imgFailed ? (
        <img
          src={character.src}
          alt={`${character.name} — ${character.specialty}`}
          draggable={false}
          referrerPolicy="no-referrer"
          onError={() => {
            setImgFailed(true);
            onImgError?.();
          }}
          className="w-full h-full object-contain object-bottom transition-[filter] duration-300"
          style={{
            filter:
              mood === 'problem'
                ? 'saturate(0.84) brightness(0.94) drop-shadow(0 24px 36px rgba(0,0,0,0.34))'
                : mood === 'celebrating'
                ? 'saturate(1.1) brightness(1.05) drop-shadow(0 26px 40px rgba(0,0,0,0.35))'
                : 'drop-shadow(0 24px 36px rgba(0,0,0,0.32))',
          }}
        />
      ) : (
        <div className="w-full h-full rounded-2xl border border-white/30 bg-white/15 flex flex-col items-center justify-center text-white p-6 text-center">
          <Sparkles className="w-8 h-8 mb-2" />
          <div className="font-bold text-lg">{character.name}</div>
          <div className="text-xs text-white/80">{character.specialty}</div>
        </div>
      )}

      {/* Hand-Anchored Service Presentation Motion */}
      {showHandServiceBadge && !imgFailed && (
        <motion.div
          aria-hidden="true"
          animate={
            mood === 'celebrating'
              ? {
                  y: [0, -14, 0, -9, 0],
                  rotate: [-6, 8, -5, 6, 0],
                  scale: [1, 1.12, 1],
                }
              : mood === 'problem'
              ? {
                  y: [0, 4, 0],
                  rotate: [-5, -2, -5],
                  scale: 0.96,
                }
              : {
                  y: [0, -8, 0],
                  rotate: [-3, 3, -3],
                  scale: [1, 1.04, 1],
                }
          }
          transition={{
            duration: mood === 'celebrating' ? 0.8 : 2.5,
            repeat: mood === 'celebrating' ? 0 : Infinity,
            ease: 'easeInOut',
          }}
          className="hidden sm:flex absolute z-30 items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white text-[#111216] shadow-xl border border-white/80 pointer-events-none"
          style={{
            left: character.id === 'nova' ? cal.handLeftAnchor.left : cal.handRightAnchor.left,
            top: character.id === 'nova' ? cal.handLeftAnchor.top : cal.handRightAnchor.top,
            transform: 'translate(-50%, -50%)',
          }}
        >
          <motion.span
            animate={{ rotate: [0, 18, -10, 15, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="inline-flex"
          >
            <Hand className="w-3.5 h-3.5 text-[#111216]" />
          </motion.span>
          <span className="text-[10px] font-bold uppercase tracking-wider whitespace-nowrap">
            {serviceLabel || character.heroDisplayTitle}
          </span>
        </motion.div>
      )}
    </div>
  );
};
