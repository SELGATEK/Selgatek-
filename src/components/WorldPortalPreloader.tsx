import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const PRELOADER_SESSION_KEY = 'selgatek_portal_seen_v1';

interface WorldPortalPreloaderProps {
  reducedMotion: boolean;
  onComplete: () => void;
}

export default function WorldPortalPreloader({
  reducedMotion,
  onComplete,
}: WorldPortalPreloaderProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const completedRef = useRef(false);

  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      return !window.sessionStorage.getItem(PRELOADER_SESSION_KEY);
    } catch {
      return false;
    }
  });

  const finish = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    try {
      window.sessionStorage.setItem(PRELOADER_SESSION_KEY, '1');
    } catch {
      // Ignore storage restrictions.
    }
    setVisible(false);
    onComplete();
  };

  useEffect(() => {
    if (!visible) {
      onComplete();
      return;
    }
    if (reducedMotion) {
      finish();
      return;
    }

    const ctx = gsap.context(() => {
      const strokes = gsap.utils.toArray<SVGGeometryElement>('[data-laser-stroke]');
      strokes.forEach((el) => {
        const len = el.getTotalLength ? el.getTotalLength() : 280;
        gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
      });

      const tl = gsap.timeline({
        onComplete: finish,
      });

      // Fast ~0.48s laser trace
      tl.to(strokes, {
        strokeDashoffset: 0,
        duration: 0.46,
        stagger: 0.04,
        ease: 'power2.inOut',
      })
        .to(
          '[data-portal-badge]',
          {
            scale: 1.05,
            opacity: 0,
            duration: 0.22,
            ease: 'power2.in',
          },
          '+=0.08'
        )
        // Massive opposing typography split
        .to(
          '[data-portal-left-word]',
          { x: -120, opacity: 0, duration: 0.42, ease: 'power3.inOut' },
          '<'
        )
        .to(
          '[data-portal-right-word]',
          { x: 120, opacity: 0, duration: 0.42, ease: 'power3.inOut' },
          '<'
        )
        // Curtain split reveals the magenta world (~1.05s total)
        .to(
          '[data-curtain-top]',
          { yPercent: -102, duration: 0.46, ease: 'power3.inOut' },
          '-=0.3'
        )
        .to(
          '[data-curtain-bottom]',
          { yPercent: 102, duration: 0.46, ease: 'power3.inOut' },
          '<'
        );
    }, rootRef);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, reducedMotion]);

  if (!visible) return null;

  return (
    <div
      ref={rootRef}
      onClick={finish}
      role="status"
      aria-label="Loading Selgatek"
      className="fixed inset-0 z-[90] overflow-hidden cursor-pointer select-none"
    >
      {/* Top & bottom magenta curtains */}
      <div
        data-curtain-top
        className="absolute inset-x-0 top-0 h-1/2 bg-[#d20150] flex items-end justify-center pb-5 overflow-hidden"
      >
        <span
          data-portal-left-word
          className="font-display-ref uppercase text-white/16 text-[clamp(2.2rem,9vw,7.5rem)] leading-none tracking-[0.06em] whitespace-nowrap pointer-events-none"
        >
          Autonomous
        </span>
      </div>

      <div
        data-curtain-bottom
        className="absolute inset-x-0 bottom-0 h-1/2 bg-[#b50045] flex items-start justify-center pt-5 overflow-hidden"
      >
        <span
          data-portal-right-word
          className="font-display-ref uppercase text-white/16 text-[clamp(2.2rem,9vw,7.5rem)] leading-none tracking-[0.06em] whitespace-nowrap pointer-events-none"
        >
          Systems
        </span>
      </div>

      {/* Centered laser-traced geometric emblem + wordmark */}
      <div
        data-portal-badge
        className="absolute inset-0 flex flex-col items-center justify-center gap-4 pointer-events-none"
      >
        <svg viewBox="0 0 88 88" className="w-16 h-16 text-white" fill="none" aria-hidden="true">
          <circle
            data-laser-stroke
            cx="44"
            cy="44"
            r="36"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <path
            data-laser-stroke
            d="M25 56c0-11 9-20 19-24M63 32c0 11-9 20-19 24"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            data-laser-stroke
            d="M32 62c7.5 4 16.5 4 24 0"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </svg>
        <img
          src="/assets/aistudio/Type-Logo-white-768x95.png_48ac6b9e.webp"
          alt="SELGATEK"
          className="h-[22px] sm:h-[26px] w-auto object-contain"
        />
      </div>
    </div>
  );
}
