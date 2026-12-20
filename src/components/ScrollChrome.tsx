import React, { useState, useEffect } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { WORLD_NAV_ITEMS } from '../data/servicesData';

interface ScrollChromeProps {
  selectedCount: number;
  onNavigate: (worldId: string) => void;
}

export const ScrollChrome: React.FC<ScrollChromeProps> = ({
  selectedCount,
  onNavigate,
}) => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [activeWorldId, setActiveWorldId] = useState('world-hero');

  useEffect(() => {
    const handleScroll = () => {
      setScrolledPastHero(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.45) {
            setActiveWorldId(entry.target.id);
          }
        });
      },
      { threshold: [0.45, 0.7] }
    );

    WORLD_NAV_ITEMS.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* Global Top Scroll Progress Indicator Bar */}
      <div
        className="fixed top-0 left-0 right-0 h-[3px] z-[80] bg-white/15 pointer-events-none"
        aria-hidden="true"
      >
        <motion.div
          className="h-full bg-white origin-left shadow-[0_0_10px_rgba(255,255,255,0.65)]"
          style={{ scaleX }}
        />
      </div>

      {/* 3-Zone Top Bar Navigation */}
      <header
        className={`fixed top-[3px] left-0 right-0 z-[70] transition-colors duration-200 ${
          scrolledPastHero
            ? 'bg-[#111216]/95 border-b border-white/15 shadow-lg'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-14 flex items-center justify-between gap-8">
          {/* Zone 1: Single Brand Wordmark */}
          <a
            href="#world-hero"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('world-hero');
            }}
            className="text-xs font-semibold uppercase text-white whitespace-nowrap shrink-0 hover:opacity-80 transition-opacity"
            style={{ letterSpacing: '0.18em' }}
          >
            TOONHUB
          </a>

          {/* Zone 2: Concise Single-Line Nav Links */}
          <nav
            aria-label="Primary sections"
            className="hidden md:flex items-center gap-6 text-xs font-medium text-white/85"
          >
            <a
              href="#world-marketing"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('world-marketing');
              }}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              AEO &amp; GEO
            </a>
            <a
              href="#world-websites"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('world-websites');
              }}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              AI Websites
            </a>
            <a
              href="#world-platforms-crm"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('world-platforms-crm');
              }}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Platforms &amp; CRM
            </a>
            <a
              href="#world-apps"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('world-apps');
              }}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              AI Apps
            </a>
            <a
              href="#world-addons"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('world-addons');
              }}
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              AI Add-Ons
            </a>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('world-estimator')}
              className="px-4 py-2 rounded-lg bg-white text-[#111216] text-xs font-semibold hover:bg-white/90 transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
            >
              {selectedCount > 0 ? `Estimate Project (${selectedCount})` : 'Estimate Project'}
            </button>
          </div>
        </div>
      </header>

      {/* Right-Edge World Snap Navigator (Desktop) */}
      <nav
        aria-label="Scroll worlds"
        className="hidden xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-[65] flex-col items-end gap-2.5"
      >
        {WORLD_NAV_ITEMS.map((item) => {
          const active = activeWorldId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className="group flex items-center gap-2.5 cursor-pointer py-0.5 focus-visible:outline-2 focus-visible:outline-white rounded"
              aria-label={`Jump to ${item.label}`}
            >
              <span
                className={`text-[11px] font-medium transition-opacity duration-150 px-2 py-0.5 rounded bg-[#111216]/90 text-white ${
                  active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                }`}
              >
                {item.label}
              </span>
              <span
                className={`w-2.5 h-2.5 rounded-full border transition-transform duration-150 ${
                  active
                    ? 'bg-white border-white scale-125 shadow-sm'
                    : 'bg-transparent border-white/60 group-hover:border-white group-hover:scale-110'
                }`}
              />
            </button>
          );
        })}
      </nav>
    </>
  );
};
