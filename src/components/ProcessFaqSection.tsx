import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS, PROCESS_STEPS } from '../data/selgatekChapters';

export default function ProcessFaqSection() {
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0].id);

  return (
    <section
      id="ch-process"
      className="relative w-full bg-black text-white overflow-hidden py-24 sm:py-32"
    >
      {/* Subtle magenta gradient entry & exit so chapter transitions feel cinematic */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#cf0150]/38 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#cf0150]/38 to-transparent"
      />

      <div className="relative z-10 w-full max-w-[1280px] mx-auto px-5 sm:px-9 space-y-24">
        {/* 3-Step Process Strip */}
        <div className="space-y-10">
          <div data-card-reveal className="max-w-[620px] mx-auto text-center space-y-2.5">
            <p className="m-0 text-xs font-bold uppercase tracking-[0.2em] text-[#ff4d94]">
              How We Work
            </p>
            <h2 className="m-0 font-display-heading text-[clamp(1.9rem,3.6vw,3rem)] font-bold leading-[1.08] text-white">
              From First Call to Live System.
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {PROCESS_STEPS.map((step) => (
              <article
                key={step.num}
                data-card-reveal
                className="sel-dark-card p-6 sm:p-7 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold tabular-nums px-2.5 py-1 rounded-full bg-[#e40a63]/18 text-[#ff4d94]">
                      {step.num}
                    </span>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-white/50">
                      {step.duration}
                    </span>
                  </div>
                  <h3 className="m-0 text-xl font-bold text-white tracking-tight">
                    {step.title}
                  </h3>
                  <p className="m-0 text-[14.5px] leading-relaxed text-white/72">
                    {step.summary}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* 4-Question Interactive FAQ Accordion */}
        <div className="grid lg:grid-cols-[minmax(280px,380px)_1fr] gap-10 lg:gap-16 items-start">
          <div data-card-reveal className="space-y-3 text-center lg:text-left">
            <p className="m-0 text-xs font-bold uppercase tracking-[0.2em] text-[#ff4d94]">
              Common Questions
            </p>
            <h2 className="m-0 font-display-heading text-[clamp(1.8rem,3.2vw,2.6rem)] font-bold leading-[1.1] text-white">
              Everything You Need to Know.
            </h2>
            <p className="m-0 mx-auto lg:mx-0 max-w-[420px] text-[14.5px] leading-relaxed text-white/68">
              Clear timelines, fixed proposals, and direct answers before we kick off your project.
            </p>
          </div>

          <div data-card-reveal className="divide-y divide-white/12 border-y border-white/12">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer group"
                  >
                    <span className="text-[16px] sm:text-[17px] font-semibold text-white group-hover:text-[#ff4d94] transition-colors">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 text-white/55 transition-transform duration-250 ${
                        isOpen ? 'rotate-180 text-[#ff4d94]' : ''
                      }`}
                    />
                  </button>
                  <div
                    className="grid transition-[grid-template-rows,opacity] duration-250 ease-out"
                    style={{
                      gridTemplateRows: isOpen ? '1fr' : '0fr',
                      opacity: isOpen ? 1 : 0,
                    }}
                  >
                    <div className="overflow-hidden">
                      <p className="m-0 pb-5 pr-8 text-[14.5px] leading-relaxed text-white/74">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
