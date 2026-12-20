import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

interface MagneticCursorProps {
  reducedMotion: boolean;
}

export default function MagneticCursor({ reducedMotion }: MagneticCursorProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [hiddenOnInput, setHiddenOnInput] = useState(false);
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') {
      setEnabled(false);
      return;
    }
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [reducedMotion]);

  useEffect(() => {
    if (!enabled || !outerRef.current || !innerRef.current) return;

    const xOuter = gsap.quickTo(outerRef.current, 'x', { duration: 0.28, ease: 'power3.out' });
    const yOuter = gsap.quickTo(outerRef.current, 'y', { duration: 0.28, ease: 'power3.out' });
    const xInner = gsap.quickTo(innerRef.current, 'x', { duration: 0.08, ease: 'power2.out' });
    const yInner = gsap.quickTo(innerRef.current, 'y', { duration: 0.08, ease: 'power2.out' });

    const onMove = (e: PointerEvent) => {
      xOuter(e.clientX);
      yOuter(e.clientY);
      xInner(e.clientX);
      yInner(e.clientY);

      const target = e.target as HTMLElement | null;
      if (!target) return;

      const isInput = Boolean(target.closest('input, textarea, select'));
      setHiddenOnInput(isInput);

      const cursorEl = target.closest<HTMLElement>('[data-cursor]');
      setLabel(cursorEl?.dataset.cursor || null);
    };

    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    const onLeave = () => {
      setLabel(null);
      setHiddenOnInput(true);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  const isPill = Boolean(label) && !hiddenOnInput;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[80] hidden lg:block overflow-hidden"
    >
      {/* Trailing outer ring / morphing pill label */}
      <div
        ref={outerRef}
        className="fixed left-0 top-0 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full will-change-transform transition-[width,height,background-color,border-color,opacity,transform] duration-200 ease-out"
        style={{
          width: isPill ? 'auto' : pressed ? '28px' : '38px',
          minWidth: isPill ? '76px' : undefined,
          height: isPill ? '30px' : pressed ? '28px' : '38px',
          paddingInline: isPill ? '12px' : '0px',
          backgroundColor: isPill ? '#ffffff' : 'rgba(255,255,255,0.06)',
          border: isPill ? '1px solid #ffffff' : '1.5px solid rgba(255,255,255,0.72)',
          boxShadow: isPill ? '0 10px 24px rgba(0,0,0,0.28)' : 'none',
          opacity: hiddenOnInput ? 0 : 1,
        }}
      >
        {isPill && (
          <span className="text-[10px] font-extrabold tracking-[0.14em] uppercase text-[#e40a63] whitespace-nowrap">
            {label}
          </span>
        )}
      </div>

      {/* Crisp center dot */}
      <div
        ref={innerRef}
        className="fixed left-0 top-0 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-white will-change-transform transition-opacity duration-150"
        style={{ opacity: hiddenOnInput || isPill ? 0 : 1 }}
      />
    </div>
  );
}
