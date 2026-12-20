import React, { useState, useRef } from 'react';
import { motion, AnimatePresence, useScroll } from 'framer-motion';
import {
  CHARACTERS,
  CharacterMood,
  ServiceOffering,
} from '../data/servicesData';
import { InteractiveCharacterRig } from './InteractiveCharacterRig';
import {
  AlertTriangle,
  CheckCircle2,
  Plus,
  Check,
  ArrowDown,
  Layers,
  Sparkles,
} from 'lucide-react';

const GRAIN_SVG_URI = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.08'/%3E%3C/svg%3E")`;

interface ServiceWorldSectionProps {
  worldId: string;
  services: ServiceOffering[];
  selectedServiceIds: string[];
  characterSide: 'left' | 'right';
  onToggleService: (serviceId: string) => void;
  onJumpToEstimator: () => void;
}

export const ServiceWorldSection: React.FC<ServiceWorldSectionProps> = ({
  worldId,
  services,
  selectedServiceIds,
  characterSide,
  onToggleService,
  onJumpToEstimator,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const [activeSubIndex, setActiveSubIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'problem' | 'solution'>('solution');
  const [celebrating, setCelebrating] = useState(false);
  const celebrateTimerRef = useRef<number | null>(null);

  const activeService = services[activeSubIndex] || services[0];
  const character = CHARACTERS[activeService.characterId];
  const isSelectedInEstimate = selectedServiceIds.includes(activeService.id);

  const mood: CharacterMood = celebrating
    ? 'celebrating'
    : viewMode === 'problem'
    ? 'problem'
    : 'solution';

  const triggerCelebration = () => {
    setCelebrating(true);
    if (celebrateTimerRef.current !== null) {
      window.clearTimeout(celebrateTimerRef.current);
    }
    celebrateTimerRef.current = window.setTimeout(() => {
      setCelebrating(false);
    }, 1100);
  };

  const handleToggleEstimate = () => {
    const adding = !isSelectedInEstimate;
    onToggleService(activeService.id);
    if (adding) {
      triggerCelebration();
    }
  };

  const handleCharacterInteract = () => {
    if (viewMode === 'problem') {
      setViewMode('solution');
    } else {
      triggerCelebration();
    }
  };

  const isCharLeft = characterSide === 'left';

  return (
    <section
      ref={sectionRef}
      id={worldId}
      className="snap-world relative w-full min-h-screen flex items-center py-20 lg:py-16 overflow-hidden"
      style={{
        backgroundColor: character.bg,
      }}
    >
      {/* Subtle Paper/Studio Grain */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          zIndex: 1,
          backgroundImage: GRAIN_SVG_URI,
          backgroundSize: '200px 200px',
          backgroundRepeat: 'repeat',
          opacity: 0.35,
        }}
      />

      {/* Secondary Soft Chromatic Panel Glow balanced to opposite side */}
      <div
        className={`absolute top-1/4 w-[520px] h-[520px] rounded-full pointer-events-none blur-3xl opacity-45 ${
          isCharLeft ? '-right-32' : '-left-32'
        }`}
        style={{ backgroundColor: character.panel, zIndex: 1 }}
      />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* CHARACTER PICTURE COLUMN (5 cols — alternates Left / Right below Hero) */}
          <div
            className={`lg:col-span-5 flex flex-col items-center ${
              isCharLeft ? 'lg:order-1' : 'lg:order-2'
            }`}
          >
            <InteractiveCharacterRig
              character={character}
              mood={mood}
              characterSide={characterSide}
              sectionScrollProgress={scrollYProgress}
              activeMetricLabel={activeService.metrics[0]?.label}
              activeMetricValue={activeService.metrics[0]?.value}
              serviceBadgeLabel={activeService.shortTitle}
              onCharacterClick={handleCharacterInteract}
            />
          </div>

          {/* INTERACTIVE SERVICE CONSOLE COLUMN (7 cols — alternates Right / Left) */}
          <div
            className={`lg:col-span-7 space-y-5 ${
              isCharLeft ? 'lg:order-2' : 'lg:order-1'
            }`}
          >
            {/* Multi-Service Tab Switcher (e.g., AI Platforms vs CRM Development) */}
            {services.length > 1 && (
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-black/25 border border-white/25 backdrop-blur-md">
                {services.map((srv, idx) => {
                  const active = idx === activeSubIndex;
                  return (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={() => {
                        setActiveSubIndex(idx);
                        triggerCelebration();
                      }}
                      className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-2 ${
                        active
                          ? 'bg-white text-[#111216] shadow-sm'
                          : 'text-white/85 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>
                        {srv.number}. {srv.shortTitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Clean Unboxed Metadata Line */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/85">
              <span>Service {activeService.number}</span>
              <span aria-hidden="true">·</span>
              <span>Lead: {character.name}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                Est. ${activeService.basePriceMin.toLocaleString()}–$
                {activeService.basePriceMax.toLocaleString()}
              </span>
            </div>

            {/* Service Headline */}
            <div className="space-y-2">
              <h2
                className="text-white uppercase leading-[0.95] tracking-tight text-balance"
                style={{
                  fontFamily: "'Anton', sans-serif",
                  fontSize: 'clamp(2.25rem, 4.4vw, 3.75rem)',
                }}
              >
                {activeService.title}
              </h2>
              <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-2xl">
                {activeService.description}
              </p>
            </div>

            {/* Interactive Problem vs Solution Switcher Card */}
            <div className="rounded-2xl bg-[#111216]/90 border border-white/20 p-5 sm:p-6 shadow-2xl space-y-5 text-white">
              {/* Segmented Problem / Solution Switch */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="inline-flex items-center p-1 rounded-xl bg-white/10 self-start">
                  <button
                    type="button"
                    onClick={() => setViewMode('problem')}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                      viewMode === 'problem'
                        ? 'bg-amber-400 text-[#111216] shadow-sm'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Current Problem</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode('solution');
                      triggerCelebration();
                    }}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                      viewMode === 'solution'
                        ? 'bg-white text-[#111216] shadow-sm'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Our AI Solution</span>
                  </button>
                </div>

                <div className="text-xs font-medium text-white/70 tabular-nums">
                  Typical launch: {activeService.weeksMin}–{activeService.weeksMax} weeks
                </div>
              </div>

              {/* Animated Content Body */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeService.id}-${viewMode}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="grid grid-cols-1 md:grid-cols-12 gap-5"
                >
                  {/* Left: Points List */}
                  <div className="md:col-span-7 space-y-3">
                    <h3 className="text-base font-bold text-white">
                      {viewMode === 'problem'
                        ? activeService.problemTitle
                        : activeService.solutionTitle}
                    </h3>

                    <ul className="space-y-2 text-xs sm:text-sm text-white/85 leading-relaxed">
                      {(viewMode === 'problem'
                        ? activeService.problemPoints
                        : activeService.solutionPoints
                      ).map((point) => (
                        <li key={point} className="flex items-start gap-2.5">
                          {viewMode === 'problem' ? (
                            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          )}
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>

                    {viewMode === 'problem' ? (
                      <div className="pt-2 text-xs text-amber-300 font-medium">
                        Business Cost: {activeService.problemCost}
                      </div>
                    ) : (
                      <div className="pt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/70">
                        <span className="font-semibold text-white">Included:</span>
                        {activeService.deliverables.map((del, dIdx) => (
                          <React.Fragment key={del}>
                            <span>{del}</span>
                            {dIdx < activeService.deliverables.length - 1 && (
                              <span aria-hidden="true">·</span>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Right: Live Before / After Comparison Table */}
                  <div className="md:col-span-5 rounded-xl bg-white/[0.05] border border-white/10 p-4 space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-white/65">
                      <span>{activeService.interactiveDemoTitle}</span>
                      <Sparkles className="w-3.5 h-3.5 text-white/70" />
                    </div>
                    <div className="space-y-2">
                      {activeService.interactiveDemoRows.map((row) => (
                        <div
                          key={row.label}
                          className="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-white/10 last:border-b-0"
                        >
                          <span className="text-white/75 truncate">{row.label}</span>
                          <span
                            className={`font-semibold tabular-nums whitespace-nowrap ${
                              viewMode === 'problem' ? 'text-amber-300' : 'text-emerald-300'
                            }`}
                          >
                            {viewMode === 'problem' ? row.before : row.after}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Bottom Metrics + Estimate Action */}
              <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="grid grid-cols-3 gap-4 sm:gap-6">
                  {activeService.metrics.map((metric) => (
                    <div key={metric.label}>
                      <div className="text-[11px] text-white/60">{metric.label}</div>
                      <div className="text-base sm:text-lg font-bold text-white tabular-nums">
                        {metric.value}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleToggleEstimate}
                    className={`px-5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-2 ${
                      isSelectedInEstimate
                        ? 'bg-emerald-400 text-[#111216] hover:bg-emerald-300'
                        : 'bg-white text-[#111216] hover:bg-white/90'
                    }`}
                  >
                    {isSelectedInEstimate ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Added to Estimate</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        <span>Add to Estimate</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={onJumpToEstimator}
                    aria-label="Go to pricing estimator"
                    className="p-2.5 rounded-xl border border-white/25 text-white hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
