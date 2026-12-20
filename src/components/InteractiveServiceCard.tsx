import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight } from 'lucide-react';
import type { HeroServiceCardSpec } from '../data/bunnyScenes';
import { playClickSound } from '../utils/uiSound';

interface InteractiveServiceCardProps {
  card: HeroServiceCardSpec;
  active: boolean;
  reducedMotion: boolean;
  onHoverStart: (card: HeroServiceCardSpec) => void;
  onHoverEnd: () => void;
  onSelect: (card: HeroServiceCardSpec) => void;
}

export default function InteractiveServiceCard({
  card,
  active,
  reducedMotion,
  onHoverStart,
  onHoverEnd,
  onSelect,
}: InteractiveServiceCardProps) {
  const cardRef = useRef<HTMLButtonElement>(null);
  const sheenRef = useRef<HTMLSpanElement>(null);
  const quickRef = useRef<{
    rx: gsap.QuickToFunc;
    ry: gsap.QuickToFunc;
    y: gsap.QuickToFunc;
  } | null>(null);
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    if (reducedMotion || !cardRef.current) return;
    gsap.set(cardRef.current, { transformPerspective: 820 });
    quickRef.current = {
      rx: gsap.quickTo(cardRef.current, 'rotationX', { duration: 0.25, ease: 'power3.out' }),
      ry: gsap.quickTo(cardRef.current, 'rotationY', { duration: 0.25, ease: 'power3.out' }),
      y: gsap.quickTo(cardRef.current, 'y', { duration: 0.25, ease: 'power3.out' }),
    };
    return () => {
      quickRef.current = null;
    };
  }, [reducedMotion]);

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (reducedMotion || !cardRef.current || !quickRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    quickRef.current.rx((0.5 - py) * 10);
    quickRef.current.ry((px - 0.5) * 12);
    quickRef.current.y(-3);

    if (sheenRef.current) {
      sheenRef.current.style.background = `radial-gradient(240px circle at ${px * 100}% ${py * 100}%, rgba(228, 10, 99, 0.14), transparent 68%)`;
    }
  };

  const handleEnter = () => {
    setHovering(true);
    onHoverStart(card);
    if (!reducedMotion && quickRef.current) {
      quickRef.current.y(-3);
    }
  };

  const handleLeave = () => {
    setHovering(false);
    onHoverEnd();
    if (!reducedMotion && quickRef.current) {
      quickRef.current.rx(0);
      quickRef.current.ry(0);
      quickRef.current.y(0);
    }
  };

  const isHighlighted = active || hovering;

  return (
    <button
      ref={cardRef}
      type="button"
      data-active={active ? 'true' : 'false'}
      data-cursor="EXPLORE"
      onClick={() => {
        playClickSound();
        onSelect(card);
      }}
      onMouseEnter={handleEnter}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onFocus={() => onHoverStart(card)}
      onBlur={handleLeave}
      className="sel-hero-card w-full text-left p-4 sm:px-5 sm:py-4 cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-white will-change-transform"
    >
      {/* Zero-rerender specular cursor-following sheen */}
      {!reducedMotion && (
        <span
          ref={sheenRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[20px] transition-opacity duration-200"
          style={{ opacity: hovering ? 1 : 0 }}
        />
      )}

      <div className="relative z-10 flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className={`text-[11px] font-bold tabular-nums px-2 py-0.5 rounded-full transition-colors ${
                isHighlighted
                  ? 'bg-[#e40a63] text-white'
                  : 'bg-[#121216]/7 text-[#121216]/60'
              }`}
            >
              {card.num}
            </span>
            <span className="text-[15px] font-bold tracking-[-0.015em] text-[#121216]">
              {card.title}
            </span>
          </div>
          <ArrowRight
            className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
              isHighlighted
                ? 'text-[#e40a63] translate-x-0.5'
                : 'text-[#121216]/40'
            }`}
          />
        </div>

        <p className="m-0 text-[12.5px] leading-[1.42] text-[#121216]/72">
          {card.note}
        </p>

        <div
          className="grid transition-[grid-template-rows,opacity] duration-250 ease-out"
          style={{
            gridTemplateRows: isHighlighted ? '1fr' : '0fr',
            opacity: isHighlighted ? 1 : 0,
          }}
        >
          <div className="overflow-hidden">
            <div className="pt-2 mt-1.5 border-t border-[#121216]/8 flex items-center justify-between gap-2">
              <span className="text-[11.5px] font-semibold text-[#c90655]">
                {card.outcome}
              </span>
              <span className="text-[11px] font-semibold text-[#121216]/55 whitespace-nowrap">
                Explore
              </span>
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}
