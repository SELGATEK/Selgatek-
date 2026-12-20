import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight, RotateCcw, Sparkles } from 'lucide-react';
import { CRM_STAGES } from '../data/selgatekChapters';
import { playClickSound, playLeadPingSound } from '../utils/uiSound';

const BASE_COUNTS = [1240, 684, 295, 148, 64];
const DELTA_PER_100 = [100, 62, 29, 15, 7];

interface CrmSimulatorCardProps {
  reducedMotion: boolean;
  onScopeCrm: () => void;
}

export default function CrmSimulatorCard({
  reducedMotion,
  onScopeCrm,
}: CrmSimulatorCardProps) {
  const numberRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const countsRef = useRef<number[]>([...BASE_COUNTS]);

  const [addedBatches, setAddedBatches] = useState(0);
  const [pulseKey, setPulseKey] = useState(0);
  const [pcts, setPcts] = useState<number[]>(CRM_STAGES.map((s) => s.pct));

  const simulateBatch = () => {
    playLeadPingSound();
    const nextBatches = addedBatches + 1;
    setAddedBatches(nextBatches);
    setPulseKey((k) => k + 1);

    const targets = BASE_COUNTS.map((base, i) => base + nextBatches * DELTA_PER_100[i]);
    const maxVal = targets[0];
    setPcts(targets.map((v) => Math.max(18, Math.round((v / maxVal) * 100))));

    targets.forEach((targetVal, idx) => {
      const el = numberRefs.current[idx];
      if (!el) return;
      if (reducedMotion) {
        el.innerText = targetVal.toLocaleString();
        countsRef.current[idx] = targetVal;
        return;
      }
      const proxy = { val: countsRef.current[idx] };
      gsap.to(proxy, {
        val: targetVal,
        duration: 0.72 + idx * 0.08,
        ease: 'power2.out',
        snap: { val: 1 },
        onUpdate: () => {
          countsRef.current[idx] = proxy.val;
          el.innerText = Math.round(proxy.val).toLocaleString();
        },
      });
    });
  };

  const resetSim = () => {
    playClickSound();
    setAddedBatches(0);
    setPcts(CRM_STAGES.map((s) => s.pct));
    BASE_COUNTS.forEach((val, idx) => {
      countsRef.current[idx] = val;
      const el = numberRefs.current[idx];
      if (el) el.innerText = val.toLocaleString();
    });
  };

  return (
    <div data-card-reveal className="sel-white-card p-6 sm:p-7 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="m-0 text-base font-bold text-[#121216]">
            Live Pipeline Sandbox
          </h3>
          <p className="m-0 mt-0.5 text-[11.5px] font-medium text-[#121216]/58">
            {addedBatches > 0
              ? `Simulated +${addedBatches * 100} incoming leads`
              : 'Click to simulate automated lead routing'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {addedBatches > 0 && (
            <button
              type="button"
              onClick={resetSim}
              aria-label="Reset simulator"
              className="w-8 h-8 rounded-full bg-[#121216]/7 hover:bg-[#121216]/14 text-[#121216]/70 flex items-center justify-center transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            data-cursor="SIMULATE"
            onClick={simulateBatch}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#e40a63] hover:bg-[#c90655] text-white text-xs font-bold transition-colors cursor-pointer shadow-[0_8px_20px_rgba(228,10,99,0.26)]"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Simulate +100 Leads
          </button>
        </div>
      </div>

      <div className="space-y-3.5">
        {CRM_STAGES.map((item, idx) => (
          <div key={item.stage} className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[13.5px] font-bold text-[#121216]">
                {item.stage}
              </span>
              <span
                ref={(el) => {
                  numberRefs.current[idx] = el;
                }}
                className="text-[13.5px] font-bold text-[#c90655] tabular-nums"
              >
                {BASE_COUNTS[idx].toLocaleString()}
              </span>
            </div>

            <div className="relative w-full h-2.5 rounded-full bg-[#121216]/8 overflow-hidden">
              <div
                className="relative h-full rounded-full bg-[#e40a63] transition-all duration-700 overflow-hidden"
                style={{ width: `${pcts[idx]}%` }}
              >
                {pulseKey > 0 && !reducedMotion && (
                  <span
                    key={`${pulseKey}-${idx}`}
                    aria-hidden="true"
                    className="sel-funnel-pulse absolute inset-y-0 w-10 rounded-full bg-gradient-to-r from-transparent via-white/95 to-transparent"
                    style={{ animationDelay: `${idx * 100}ms` }}
                  />
                )}
              </div>
            </div>
            <p className="m-0 text-[12px] text-[#121216]/62">{item.note}</p>
          </div>
        ))}
      </div>

      <div className="pt-3 border-t border-[#121216]/10 flex items-center justify-between gap-4">
        <span className="text-xs font-medium text-[#121216]/60">
          Bespoke roles &amp; forecasting
        </span>
        <button
          type="button"
          data-cursor="EXPLORE"
          onClick={() => {
            playClickSound();
            onScopeCrm();
          }}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#e40a63] hover:text-[#b5054d] cursor-pointer"
        >
          Design Custom CRM
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
