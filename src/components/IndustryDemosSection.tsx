import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Building2,
  Calendar,
  Check,
  Clock,
  MapPin,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { BUNNY_POSES, MANDALA_BG_URL, type BunnyPoseId } from '../data/bunnyScenes';
import { playClickSound, playHopSound } from '../utils/uiSound';

type DemoCategory = 'all' | 'real-estate' | 'dental' | 'home-services';

interface BunnyMood {
  pose: BunnyPoseId;
  line: string;
  tag: string;
}

const DEMO_URLS = {
  realEstate: 'https://realstate-residences.ai.studio/',
  dental: 'https://dentia-futuristic-3d-dental-clinic.ai.studio/',
  homeServices: 'https://bayfix.ai.studio/',
} as const;

const BUNNY_MOODS: Record<DemoCategory, BunnyMood> = {
  all: {
    pose: 'happy_ai',
    tag: 'Live Sandbox',
    line: 'Tap or hover any industry to test a live preview.',
  },
  'real-estate': {
    pose: 'confident',
    tag: 'Real Estate',
    line: 'Instant inquiries & tour booking—zero missed leads.',
  },
  dental: {
    pose: 'wink',
    tag: 'Dental Clinic',
    line: '24/7 bookings built straight into your site.',
  },
  'home-services': {
    pose: 'point',
    tag: 'Home Services',
    line: 'Fast estimates turn clicks into booked jobs.',
  },
};

const FILTER_TABS: { id: DemoCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'real-estate', label: 'Real Estate' },
  { id: 'dental', label: 'Dental Clinic' },
  { id: 'home-services', label: 'Home Services' },
];

const REAL_ESTATE_LISTINGS = {
  buy: [
    { name: 'Skyline Glass Loft', area: 'Downtown', price: '$685,000', meta: '3 bd · 2 ba · 1,840 sq ft' },
    { name: 'Palm Courtyard Villa', area: 'Westside', price: '$1,120,000', meta: '4 bd · 3 ba · 2,610 sq ft' },
  ],
  rent: [
    { name: 'Marina Terrace Suite', area: 'Harborfront', price: '$3,450 / mo', meta: '2 bd · 2 ba · Furnished' },
    { name: 'Parkside Corner Flat', area: 'Midtown', price: '$2,780 / mo', meta: '2 bd · 1.5 ba · Balcony' },
  ],
} as const;

const DENTAL_TREATMENTS = [
  { id: 'checkup', label: 'Checkup', duration: '30 min', price: '$95' },
  { id: 'whitening', label: 'Whitening', duration: '45 min', price: '$240' },
  { id: 'aligners', label: 'Aligners', duration: '60 min', price: 'Free Scan' },
] as const;

const DENTAL_SLOTS = ['10:00 AM', '1:30 PM', '4:00 PM'] as const;

const HOME_TRADES = [
  { id: 'plumbing', label: 'Plumbing', base: 145, eta: '60 min' },
  { id: 'hvac', label: 'HVAC', base: 195, eta: '90 min' },
  { id: 'electrical', label: 'Electrical', base: 165, eta: '75 min' },
] as const;

interface IndustryDemosSectionProps {
  reducedMotion: boolean;
}

export default function IndustryDemosSection({ reducedMotion }: IndustryDemosSectionProps) {
  const [filter, setFilter] = useState<DemoCategory>('all');
  const [hoveredIndustry, setHoveredIndustry] = useState<DemoCategory | null>(null);
  const [isHopping, setIsHopping] = useState(false);
  const hopTimerRef = useRef<number | null>(null);

  // Interactive Demo 1: Real Estate
  const [listingMode, setListingMode] = useState<'buy' | 'rent'>('buy');
  const [tourBooked, setTourBooked] = useState<string | null>(null);

  // Interactive Demo 2: Dental Clinic
  const [treatmentId, setTreatmentId] = useState<string>(DENTAL_TREATMENTS[0].id);
  const [selectedSlot, setSelectedSlot] = useState<string>(DENTAL_SLOTS[0]);
  const [dentalConfirmed, setDentalConfirmed] = useState(false);

  // Interactive Demo 3: Home Services
  const [tradeId, setTradeId] = useState<string>(HOME_TRADES[0].id);
  const [urgency, setUrgency] = useState<'standard' | 'same-day'>('standard');
  const [quoteSent, setQuoteSent] = useState(false);

  useEffect(() => {
    return () => {
      if (hopTimerRef.current) window.clearTimeout(hopTimerRef.current);
    };
  }, []);

  const activeMoodKey: DemoCategory = hoveredIndustry ?? filter;
  const activeMood = BUNNY_MOODS[activeMoodKey];

  const triggerHop = (withSound: boolean) => {
    if (withSound) playHopSound();
    if (reducedMotion) return;
    if (hopTimerRef.current) window.clearTimeout(hopTimerRef.current);
    setIsHopping(true);
    hopTimerRef.current = window.setTimeout(() => setIsHopping(false), 380);
  };

  const handleFilterChange = (cat: DemoCategory) => {
    if (cat !== filter) {
      setFilter(cat);
      triggerHop(true);
    }
  };

  const handleCardHover = (cat: DemoCategory) => {
    if (hoveredIndustry === cat) return;
    setHoveredIndustry(cat);
    triggerHop(false);
  };

  const currentTreatment =
    DENTAL_TREATMENTS.find((t) => t.id === treatmentId) || DENTAL_TREATMENTS[0];
  const currentTrade = HOME_TRADES.find((t) => t.id === tradeId) || HOME_TRADES[0];
  const estimatedPrice = urgency === 'same-day' ? currentTrade.base + 75 : currentTrade.base;
  const listings = REAL_ESTATE_LISTINGS[listingMode];

  const showCard = (cat: Exclude<DemoCategory, 'all'>) => filter === 'all' || filter === cat;

  return (
    <section
      id="ch-demos"
      className="relative w-full min-h-screen sel-bg-magenta overflow-hidden py-24 sm:py-28 flex items-center"
    >
      {/* Subtle mandala wash */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <img
          src={MANDALA_BG_URL}
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover object-center opacity-28"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/32 to-transparent"
        />
      </div>

      <div className="relative z-10 w-full max-w-[1340px] mx-auto px-5 sm:px-9 space-y-10">
        {/* Centered Header + Filter Pills */}
        <div className="max-w-[700px] mx-auto text-center space-y-4">
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <span className="text-[11px] font-bold tabular-nums tracking-[0.16em] text-white/75">
              08 / 08
            </span>
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] px-2.5 py-1 rounded-full bg-white/18 text-white">
              Interactive Previews
            </span>
          </div>
          <p className="m-0 text-xs font-bold uppercase tracking-[0.2em] text-white/86">
            Live Industry Demos
          </p>
          <h2 className="m-0 font-display-heading text-[clamp(2rem,4vw,3.25rem)] font-bold leading-[1.06] text-white">
            See What We Build
            <br />
            For Your Industry.
          </h2>
          <p className="m-0 mx-auto max-w-[560px] text-[15px] leading-relaxed text-white/90">
            Test real interactive flows below, then open the full live demo experience for each industry.
          </p>

          {/* Centered Filter Pills */}
          <div
            className="pt-2 flex flex-wrap items-center justify-center gap-2"
            role="tablist"
            aria-label="Filter industry demos"
          >
            {FILTER_TABS.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  data-cursor="EXPLORE"
                  aria-selected={active}
                  onClick={() => handleFilterChange(tab.id)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer ${
                    active
                      ? 'bg-white text-[#121216] shadow-[0_10px_22px_rgba(48,0,18,0.22)]'
                      : 'bg-black/22 text-white/90 border border-white/20 hover:bg-black/32'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Centered Reactive Bunny Stage */}
        <div className="relative flex flex-col sm:flex-row items-center justify-center gap-4 min-h-[190px]">
          {/* Crisp White Speech Pill */}
          <div className="relative bg-white text-[#121216] rounded-[20px] px-5 py-4 max-w-[280px] text-center sm:text-left shadow-[0_18px_40px_rgba(52,0,20,0.26)] border border-white/80">
            <div className="flex items-center justify-center sm:justify-start gap-1.5 mb-1">
              <Sparkles className="w-3.5 h-3.5 text-[#e40a63]" />
              <span className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#c90655]">
                {activeMood.tag}
              </span>
            </div>
            <p className="m-0 text-[13.5px] font-semibold leading-snug text-[#121216]">
              {activeMood.line}
            </p>
            <span
              aria-hidden="true"
              className="hidden sm:block absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rotate-45 rounded-[2px]"
            />
          </div>

          {/* Reactive Bunny Mascot (Never Mirrored — SELGATEK Always Readable) */}
          <button
            type="button"
            data-cursor="HOP"
            onClick={() => triggerHop(true)}
            aria-label={`Interactive Selgatek bunny — ${activeMood.tag}`}
            className="relative w-[155px] sm:w-[180px] md:w-[195px] aspect-[3/4] shrink-0 bg-transparent border-0 p-0 cursor-pointer focus:outline-none"
          >
            <span
              aria-hidden="true"
              className="absolute left-1/2 bottom-1 -translate-x-1/2 h-4 rounded-full bg-[#4a001e]/38 blur-[7px] pointer-events-none transition-all duration-300"
              style={{
                width: isHopping ? '46%' : '68%',
                opacity: isHopping ? 0.28 : 0.72,
              }}
            />
            <div
              className="relative w-full h-full will-change-transform transition-transform duration-300 ease-out"
              style={{
                transform: isHopping
                  ? 'translate3d(0, -18px, 0) scale(0.97, 1.05)'
                  : 'translate3d(0, 0, 0) scale(1, 1)',
                transformOrigin: '50% 90%',
              }}
            >
              {(['happy_ai', 'confident', 'wink', 'point'] as BunnyPoseId[]).map((poseId) => {
                const active = activeMood.pose === poseId;
                return (
                  <img
                    key={poseId}
                    src={BUNNY_POSES[poseId].src}
                    alt={active ? BUNNY_POSES[poseId].alt : ''}
                    aria-hidden={!active}
                    draggable={false}
                    className="absolute inset-0 w-full h-full object-contain object-bottom select-none transition-all duration-200"
                    style={{
                      opacity: active ? 1 : 0,
                      transform: active ? 'scale(1)' : 'scale(0.94)',
                      filter: 'drop-shadow(0 14px 24px rgba(56,0,22,0.28))',
                    }}
                  />
                );
              })}
            </div>
          </button>
        </div>

        {/* Interactive Demo Cards Grid (Single "Explore Demo" Button per Card) */}
        <div
          className={`grid gap-5 mx-auto ${
            filter === 'all' ? 'md:grid-cols-2 lg:grid-cols-3' : 'max-w-[480px]'
          }`}
        >
          {/* DEMO 1 — REAL ESTATE */}
          {showCard('real-estate') && (
            <article
              onMouseEnter={() => handleCardHover('real-estate')}
              onMouseLeave={() => setHoveredIndustry(null)}
              onFocus={() => handleCardHover('real-estate')}
              className={`sel-white-card p-6 flex flex-col justify-between gap-5 transition-all duration-300 ${
                activeMoodKey === 'real-estate'
                  ? 'ring-2 ring-white shadow-[0_26px_60px_rgba(68,0,26,0.34)] -translate-y-1'
                  : 'hover:-translate-y-1'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-full bg-[#e40a63]/10 text-[#e40a63] flex items-center justify-center shrink-0">
                      <Building2 className="w-4 h-4" />
                    </span>
                    <div>
                      <h3 className="m-0 text-[16px] font-bold text-[#121216] leading-tight">
                        Real Estate Platform
                      </h3>
                      <p className="m-0 text-[11.5px] font-medium text-[#121216]/58">
                        Listings &amp; instant tour booking
                      </p>
                    </div>
                  </div>
                  <div className="inline-flex p-0.5 rounded-full bg-[#121216]/8 shrink-0">
                    {(['buy', 'rent'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => {
                          playClickSound();
                          setListingMode(mode);
                          setTourBooked(null);
                        }}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold capitalize transition-colors cursor-pointer ${
                          listingMode === mode
                            ? 'bg-[#e40a63] text-white'
                            : 'text-[#121216]/68 hover:text-[#121216]'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5">
                  {listings.map((item) => {
                    const booked = tourBooked === item.name;
                    return (
                      <div
                        key={item.name}
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          playClickSound();
                          setTourBooked(booked ? null : item.name);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            playClickSound();
                            setTourBooked(booked ? null : item.name);
                          }
                        }}
                        className={`rounded-[14px] border p-3.5 transition-colors cursor-pointer ${
                          booked
                            ? 'border-[#e40a63]/45 bg-[#e40a63]/[0.05]'
                            : 'border-[#121216]/10 bg-[#121216]/[0.025] hover:border-[#e40a63]/35'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="m-0 text-[13.5px] font-bold text-[#121216]">
                              {item.name}
                            </p>
                            <p className="m-0 text-[11.5px] text-[#121216]/60 flex items-center gap-1 mt-0.5">
                              <MapPin className="w-3 h-3 text-[#e40a63] shrink-0" />
                              {item.area} · {item.meta}
                            </p>
                          </div>
                          <span className="text-[13px] font-bold text-[#c90655] tabular-nums whitespace-nowrap">
                            {item.price}
                          </span>
                        </div>
                        {booked && (
                          <p className="m-0 mt-2 text-[11px] font-semibold text-[#c90655] flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" />
                            Tour held — agent notified in 12s
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-[#121216]/10">
                <a
                  href={DEMO_URLS.realEstate}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="LAUNCH"
                  onClick={() => playClickSound()}
                  className="w-full py-2.5 px-5 rounded-full bg-[#e40a63] hover:bg-[#c90655] text-white text-[13px] font-bold transition-colors flex items-center justify-center gap-1.5 shadow-[0_10px_22px_rgba(228,10,99,0.22)]"
                >
                  Explore Demo
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </article>
          )}

          {/* DEMO 2 — DENTAL CLINIC */}
          {showCard('dental') && (
            <article
              onMouseEnter={() => handleCardHover('dental')}
              onMouseLeave={() => setHoveredIndustry(null)}
              onFocus={() => handleCardHover('dental')}
              className={`sel-white-card p-6 flex flex-col justify-between gap-5 transition-all duration-300 ${
                activeMoodKey === 'dental'
                  ? 'ring-2 ring-white shadow-[0_26px_60px_rgba(68,0,26,0.34)] -translate-y-1'
                  : 'hover:-translate-y-1'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-full bg-[#e40a63]/10 text-[#e40a63] flex items-center justify-center shrink-0">
                    <Calendar className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="m-0 text-[16px] font-bold text-[#121216] leading-tight">
                      Dental Clinic Website
                    </h3>
                    <p className="m-0 text-[11.5px] font-medium text-[#121216]/58">
                      24/7 patient self-booking
                    </p>
                  </div>
                </div>

                {/* Treatment Picker */}
                <div className="space-y-1.5">
                  <p className="m-0 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#121216]/55">
                    1. Choose treatment
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {DENTAL_TREATMENTS.map((item) => {
                      const active = item.id === treatmentId;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            playClickSound();
                            setTreatmentId(item.id);
                            setDentalConfirmed(false);
                          }}
                          className={`rounded-[12px] py-2 px-2 text-center border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#e40a63] text-white border-[#e40a63]'
                              : 'bg-[#121216]/[0.03] text-[#121216]/82 border-[#121216]/10 hover:border-[#e40a63]/45'
                          }`}
                        >
                          <span className="block text-[11.5px] font-bold leading-tight">
                            {item.label}
                          </span>
                          <span
                            className={`block text-[10px] mt-0.5 tabular-nums ${
                              active ? 'text-white/88' : 'text-[#121216]/55'
                            }`}
                          >
                            {item.price}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Slot Picker */}
                <div className="space-y-1.5">
                  <p className="m-0 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#121216]/55">
                    2. Pick today&apos;s slot ({currentTreatment.duration})
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {DENTAL_SLOTS.map((slot) => {
                      const active = selectedSlot === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => {
                            playClickSound();
                            setSelectedSlot(slot);
                            setDentalConfirmed(true);
                          }}
                          className={`py-2 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                            active
                              ? 'bg-[#121216] text-white border-[#121216]'
                              : 'bg-white text-[#121216]/78 border-[#121216]/12 hover:border-[#121216]/40'
                          }`}
                        >
                          <Clock className="w-3 h-3 shrink-0" />
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-[12px] bg-[#121216]/[0.04] px-3.5 py-2.5 flex items-center justify-between gap-2 text-[11.5px]">
                  <span className="font-semibold text-[#121216]/78">
                    {dentalConfirmed ? (
                      <span className="inline-flex items-center gap-1 text-[#c90655]">
                        <Check className="w-3.5 h-3.5" />
                        {currentTreatment.label} slot selected
                      </span>
                    ) : (
                      `${currentTreatment.label} · ${currentTreatment.duration}`
                    )}
                  </span>
                  <span className="font-bold text-[#121216] tabular-nums">{selectedSlot}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-[#121216]/10">
                <a
                  href={DEMO_URLS.dental}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="LAUNCH"
                  onClick={() => playClickSound()}
                  className="w-full py-2.5 px-5 rounded-full bg-[#e40a63] hover:bg-[#c90655] text-white text-[13px] font-bold transition-colors flex items-center justify-center gap-1.5 shadow-[0_10px_22px_rgba(228,10,99,0.22)]"
                >
                  Explore Demo
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </article>
          )}

          {/* DEMO 3 — HOME SERVICES */}
          {showCard('home-services') && (
            <article
              onMouseEnter={() => handleCardHover('home-services')}
              onMouseLeave={() => setHoveredIndustry(null)}
              onFocus={() => handleCardHover('home-services')}
              className={`sel-white-card p-6 flex flex-col justify-between gap-5 transition-all duration-300 ${
                activeMoodKey === 'home-services'
                  ? 'ring-2 ring-white shadow-[0_26px_60px_rgba(68,0,26,0.34)] -translate-y-1'
                  : 'hover:-translate-y-1'
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-full bg-[#e40a63]/10 text-[#e40a63] flex items-center justify-center shrink-0">
                    <Wrench className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="m-0 text-[16px] font-bold text-[#121216] leading-tight">
                      Home Maintenance Services
                    </h3>
                    <p className="m-0 text-[11.5px] font-medium text-[#121216]/58">
                      Instant quote &amp; dispatch flow
                    </p>
                  </div>
                </div>

                {/* Service Picker */}
                <div className="grid grid-cols-3 gap-1.5">
                  {HOME_TRADES.map((trade) => {
                    const active = trade.id === tradeId;
                    return (
                      <button
                        key={trade.id}
                        type="button"
                        onClick={() => {
                          playClickSound();
                          setTradeId(trade.id);
                          setQuoteSent(true);
                        }}
                        className={`py-2 rounded-[12px] text-[11.5px] font-bold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#e40a63] text-white border-[#e40a63]'
                            : 'bg-[#121216]/[0.03] text-[#121216]/82 border-[#121216]/10 hover:border-[#e40a63]/45'
                        }`}
                      >
                        {trade.label}
                      </button>
                    );
                  })}
                </div>

                {/* Urgency Switch */}
                <div className="inline-flex w-full p-1 rounded-full bg-[#121216]/7">
                  {(['standard', 'same-day'] as const).map((level) => {
                    const active = urgency === level;
                    return (
                      <button
                        key={level}
                        type="button"
                        onClick={() => {
                          playClickSound();
                          setUrgency(level);
                          setQuoteSent(true);
                        }}
                        className={`flex-1 py-1.5 rounded-full text-[11.5px] font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-white text-[#121216] shadow-sm'
                            : 'text-[#121216]/65 hover:text-[#121216]'
                        }`}
                      >
                        {level === 'standard' ? 'Standard Visit' : 'Same-Day Express'}
                      </button>
                    );
                  })}
                </div>

                {/* Live Estimate Box */}
                <div className="rounded-[14px] bg-[#121216] text-white p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="m-0 text-[10.5px] font-bold uppercase tracking-[0.14em] text-white/60">
                      {quoteSent ? 'Live Estimate Updated' : 'Estimated Dispatch'}
                    </p>
                    <p className="m-0 text-[13px] font-semibold text-white/92 mt-0.5">
                      {urgency === 'same-day' ? `Tech in ~${currentTrade.eta}` : 'Next-day morning'}
                    </p>
                  </div>
                  <span className="text-[26px] font-extrabold tabular-nums text-[#ff4d94] leading-none">
                    ${estimatedPrice}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-[#121216]/10">
                <a
                  href={DEMO_URLS.homeServices}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="LAUNCH"
                  onClick={() => playClickSound()}
                  className="w-full py-2.5 px-5 rounded-full bg-[#e40a63] hover:bg-[#c90655] text-white text-[13px] font-bold transition-colors flex items-center justify-center gap-1.5 shadow-[0_10px_22px_rgba(228,10,99,0.22)]"
                >
                  Explore Demo
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </article>
          )}
        </div>
      </div>
    </section>
  );
}
