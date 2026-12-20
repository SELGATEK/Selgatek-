import React, { useState, useRef } from 'react';
import { motion, useScroll } from 'framer-motion';
import { AI_ADDONS, CHARACTERS, CharacterId, CharacterMood } from '../data/servicesData';
import { InteractiveCharacterRig } from './InteractiveCharacterRig';
import { Check, Plus, ArrowDown, Bot, Workflow, BarChart3 } from 'lucide-react';

const GRAIN_SVG_URI = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.08'/%3E%3C/svg%3E")`;

interface AddonsWorldSectionProps {
  selectedAddonIds: string[];
  onToggleAddon: (addonId: string) => void;
  onJumpToEstimator: () => void;
}

export const AddonsWorldSection: React.FC<AddonsWorldSectionProps> = ({
  selectedAddonIds,
  onToggleAddon,
  onJumpToEstimator,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const [activeCharId, setActiveCharId] = useState<CharacterId>('nova');
  const [recentBurstId, setRecentBurstId] = useState<string | null>(null);

  const activeCharacter = CHARACTERS[activeCharId];
  const activeAddon = AI_ADDONS.find((a) => a.characterId === activeCharId) || AI_ADDONS[0];
  const rigMood: CharacterMood = recentBurstId ? 'celebrating' : 'solution';

  const getAddonIcon = (id: string) => {
    if (id === 'addon-voice-agents') return <Bot className="w-5 h-5 text-white" />;
    if (id === 'addon-workflow-automation') return <Workflow className="w-5 h-5 text-white" />;
    return <BarChart3 className="w-5 h-5 text-white" />;
  };

  const handleSelect = (id: string, charId: CharacterId) => {
    setActiveCharId(charId);
    onToggleAddon(id);
    setRecentBurstId(id);
    window.setTimeout(() => setRecentBurstId(null), 950);
  };

  return (
    <section
      ref={sectionRef}
      id="world-addons"
      className="snap-world relative w-full min-h-screen flex items-center py-20 lg:py-16 overflow-hidden transition-colors duration-500"
      style={{ backgroundColor: activeCharacter.bg }}
    >
      {/* Grain texture */}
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

      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* LEFT COLUMN (5 cols): Real Animated Character Picture reacting to AI Add-Ons */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <InteractiveCharacterRig
              character={activeCharacter}
              mood={rigMood}
              characterSide="left"
              sectionScrollProgress={scrollYProgress}
              activeMetricLabel="Impact"
              activeMetricValue={activeAddon.impactMetric}
              serviceBadgeLabel="3 AI Add-Ons"
              onCharacterClick={() => {
                setRecentBurstId(activeAddon.id);
                window.setTimeout(() => setRecentBurstId(null), 950);
              }}
            />
          </div>

          {/* RIGHT COLUMN (7 cols): Header + 3 Autonomous AI Add-On Selectors */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2 max-w-xl">
                <div className="text-xs font-semibold uppercase tracking-wider text-white/85">
                  Optional High-Impact Multipliers · Services 06–08
                </div>
                <h2
                  className="text-white uppercase leading-[0.95] tracking-tight text-balance"
                  style={{
                    fontFamily: "'Anton', sans-serif",
                    fontSize: 'clamp(2.25rem, 4.3vw, 3.5rem)',
                  }}
                >
                  3 Autonomous AI Add-Ons
                </h2>
                <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                  Plug any modular AI engine into your core build—watch the specialist crew react and update your live pricing estimate.
                </p>
              </div>

              <button
                type="button"
                onClick={onJumpToEstimator}
                className="self-start sm:self-end px-5 py-2.5 rounded-xl bg-[#111216] text-white text-xs font-semibold hover:bg-black transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-2 shadow-lg"
              >
                <span>Open Estimator</span>
                <ArrowDown className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              {AI_ADDONS.map((addon) => {
                const char = CHARACTERS[addon.characterId];
                const isSelected = selectedAddonIds.includes(addon.id);
                const isBursting = recentBurstId === addon.id;

                return (
                  <motion.div
                    key={addon.id}
                    onMouseEnter={() => setActiveCharId(addon.characterId)}
                    whileHover={{ y: -3 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className={`rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border transition-colors shadow-xl ${
                      isSelected
                        ? 'bg-[#111216] text-white border-white'
                        : 'bg-[#111216]/90 text-white border-white/20 hover:border-white/50'
                    }`}
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div
                        className="w-12 h-12 rounded-xl overflow-hidden flex items-end justify-center shrink-0 border border-white/20"
                        style={{ backgroundColor: char.bg }}
                      >
                        <motion.img
                          src={char.src}
                          alt={char.name}
                          referrerPolicy="no-referrer"
                          draggable={false}
                          animate={
                            isBursting
                              ? { y: [0, -8, 0, -4, 0], scale: [1, 1.1, 1] }
                              : isSelected
                              ? { y: [0, -2, 0] }
                              : { y: 0 }
                          }
                          transition={{
                            duration: isBursting ? 0.65 : 2.6,
                            repeat: isSelected && !isBursting ? Infinity : 0,
                          }}
                          className="w-11 h-11 object-contain object-bottom"
                        />
                      </div>

                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-white/70 tabular-nums">
                          <span>
                            {addon.number} · {char.name}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-300 font-semibold">
                            +${addon.priceAdd.toLocaleString()} · +{addon.weeksAdd} wk
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{addon.impactMetric}</span>
                        </div>
                        <h3 className="text-base font-bold text-white leading-snug flex items-center gap-2">
                          {getAddonIcon(addon.id)}
                          <span>{addon.title}</span>
                        </h3>
                        <p className="text-xs text-white/80 leading-relaxed">{addon.summary}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSelect(addon.id, addon.characterId)}
                      className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2 ${
                        isSelected
                          ? 'bg-emerald-400 text-[#111216] hover:bg-emerald-300'
                          : 'bg-white text-[#111216] hover:bg-white/90'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Included</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4" />
                          <span>Add to Estimate</span>
                        </>
                      )}
                    </button>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
