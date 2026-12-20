import React, { useEffect, useState } from 'react';
import { playFlipSound } from '../utils/uiSound';

interface ChaosItem {
  id: string;
  beforeTitle: string;
  beforeText: string;
  afterTitle: string;
  afterText: string;
  chaosTransform: string;
}

const CHAOS_ITEMS: ChaosItem[] = [
  {
    id: 'silos',
    beforeTitle: 'Legacy Silos',
    beforeText: 'Disconnected spreadsheets, CRMs, and inboxes leak context.',
    afterTitle: 'Unified Data Lake',
    afterText: 'Every lead, deal, and message synced live in one AI-native graph.',
    chaosTransform: 'rotate(-2.8deg) translate(-6px, 4px)',
  },
  {
    id: 'followups',
    beforeTitle: 'Manual Follow-Ups',
    beforeText: 'Leads cool off while teams copy-paste replies by hand.',
    afterTitle: '15-Sec AI Lead Router',
    afterText: 'Instant qualification and calendar booking running 24/7.',
    chaosTransform: 'rotate(2.4deg) translate(7px, -5px)',
  },
  {
    id: 'static',
    beforeTitle: 'Static Websites',
    beforeText: 'Brochure pages look dated and fail to guide buyer intent.',
    afterTitle: 'Interactive 3D Web',
    afterText: 'Fast storytelling platforms tailored to every visitor session.',
    chaosTransform: 'rotate(1.9deg) translate(-4px, 6px)',
  },
  {
    id: 'search',
    beforeTitle: 'AI Search Invisibility',
    beforeText: 'Missing citations inside ChatGPT, Gemini, and Perplexity.',
    afterTitle: '#1 AI Citation Engine',
    afterText: 'Structured AEO/GEO entity architecture earning top answers.',
    chaosTransform: 'rotate(-2.2deg) translate(6px, -4px)',
  },
];

interface ChaosOrderGridProps {
  mode: 'problem' | 'resolved';
  reducedMotion: boolean;
}

export default function ChaosOrderGrid({ mode, reducedMotion }: ChaosOrderGridProps) {
  const [flippedMap, setFlippedMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const resolved = mode === 'resolved';
    setFlippedMap({
      silos: resolved,
      followups: resolved,
      static: resolved,
      search: resolved,
    });
  }, [mode]);

  const toggleSingle = (id: string) => {
    playFlipSound();
    setFlippedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="grid sm:grid-cols-2 gap-4">
      {CHAOS_ITEMS.map((item, idx) => {
        const flipped = Boolean(flippedMap[item.id]);
        return (
          <div
            key={item.id}
            data-card-reveal
            className="sel-flip-scene h-[168px] transition-transform duration-500 ease-[cubic-bezier(0.22,1.18,0.36,1)]"
            style={{
              transform:
                !flipped && !reducedMotion
                  ? item.chaosTransform
                  : 'rotate(0deg) translate(0px, 0px)',
              transitionDelay: `${idx * 35}ms`,
            }}
          >
            <button
              type="button"
              data-cursor="FLIP"
              onClick={() => toggleSingle(item.id)}
              aria-pressed={flipped}
              aria-label={`${item.beforeTitle} — click to flip solution`}
              className="sel-flip-inner w-full h-full text-left cursor-pointer bg-transparent border-0 p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-[22px]"
              data-flipped={flipped ? 'true' : 'false'}
              style={{ transitionDelay: `${idx * 45}ms` }}
            >
              {/* FRONT: Before / Chaos (muted charcoal) */}
              <div className="sel-flip-face absolute inset-0 rounded-[22px] bg-[#1a1317]/92 border border-white/14 p-5 flex flex-col justify-between shadow-[0_18px_42px_rgba(48,0,18,0.3)]">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="m-0 text-[15px] font-bold text-white/95">
                    {item.beforeTitle}
                  </h3>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/10 text-white/65">
                    Before
                  </span>
                </div>
                <p className="m-0 text-[13.5px] leading-[1.46] text-white/70">
                  {item.beforeText}
                </p>
              </div>

              {/* BACK: After / Order (crisp white + hot-magenta) */}
              <div className="sel-flip-face sel-flip-back absolute inset-0 rounded-[22px] bg-white border border-white p-5 flex flex-col justify-between shadow-[0_24px_56px_rgba(96,0,38,0.32)]">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="m-0 text-[15px] font-bold text-[#121216]">
                    {item.afterTitle}
                  </h3>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#e40a63] text-white">
                    Resolved
                  </span>
                </div>
                <p className="m-0 text-[13.5px] leading-[1.46] text-[#121216]/76">
                  {item.afterText}
                </p>
              </div>
            </button>
          </div>
        );
      })}
    </div>
  );
}
