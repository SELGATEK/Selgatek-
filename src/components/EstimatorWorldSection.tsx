import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  CORE_SERVICES,
  AI_ADDONS,
  CHARACTERS,
} from '../data/servicesData';
import { Check, Copy, Send, CheckCircle2, RotateCcw } from 'lucide-react';

type ScaleTier = 'smb' | 'growth' | 'enterprise';
type SpeedTier = 'standard' | 'accelerated';

interface EstimatorWorldSectionProps {
  selectedServiceIds: string[];
  selectedAddonIds: string[];
  onToggleService: (id: string) => void;
  onToggleAddon: (id: string) => void;
  onResetAll: () => void;
}

const SCALE_CONFIG: Record<ScaleTier, { label: string; multiplier: number; hint: string }> = {
  smb: { label: 'Startup / SMB', multiplier: 1, hint: 'Single team or product launch' },
  growth: { label: 'Growth Team', multiplier: 1.25, hint: 'Multi-channel scale & integrations' },
  enterprise: { label: 'Enterprise', multiplier: 1.6, hint: 'Multi-tenant security & custom SLA' },
};

const SPEED_CONFIG: Record<SpeedTier, { label: string; priceMult: number; weekMult: number }> = {
  standard: { label: 'Standard Pace', priceMult: 1, weekMult: 1 },
  accelerated: { label: 'Priority Fast-Track', priceMult: 1.2, weekMult: 0.7 },
};

export const EstimatorWorldSection: React.FC<EstimatorWorldSectionProps> = ({
  selectedServiceIds,
  selectedAddonIds,
  onToggleService,
  onToggleAddon,
  onResetAll,
}) => {
  const [scale, setScale] = useState<ScaleTier>('growth');
  const [speed, setSpeed] = useState<SpeedTier>('standard');

  // Form state
  const [fullName, setFullName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<{ fullName?: string; workEmail?: string; scope?: string }>(
    {}
  );
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const selectedServices = useMemo(
    () => CORE_SERVICES.filter((s) => selectedServiceIds.includes(s.id)),
    [selectedServiceIds]
  );
  const selectedAddons = useMemo(
    () => AI_ADDONS.filter((a) => selectedAddonIds.includes(a.id)),
    [selectedAddonIds]
  );

  // Live pricing & timeline calculations
  const estimate = useMemo(() => {
    const scaleMult = SCALE_CONFIG[scale].multiplier;
    const speedPriceMult = SPEED_CONFIG[speed].priceMult;
    const speedWeekMult = SPEED_CONFIG[speed].weekMult;

    const coreMin = selectedServices.reduce((sum, s) => sum + s.basePriceMin, 0);
    const coreMax = selectedServices.reduce((sum, s) => sum + s.basePriceMax, 0);
    const addonTotal = selectedAddons.reduce((sum, a) => sum + a.priceAdd, 0);

    const totalMin = Math.round((coreMin * scaleMult + addonTotal) * speedPriceMult);
    const totalMax = Math.round((coreMax * scaleMult + addonTotal * 1.15) * speedPriceMult);

    const rawWeeksMin =
      selectedServices.reduce((maxW, s) => Math.max(maxW, s.weeksMin), 0) +
      selectedAddons.reduce((sum, a) => sum + a.weeksAdd, 0);
    const rawWeeksMax =
      selectedServices.reduce((maxW, s) => Math.max(maxW, s.weeksMax), 0) +
      selectedAddons.reduce((sum, a) => sum + a.weeksAdd, 0);

    const weeksMin = Math.max(1, Math.round(rawWeeksMin * speedWeekMult));
    const weeksMax = Math.max(weeksMin + 1, Math.round(rawWeeksMax * speedWeekMult));

    const deliverables = Array.from(
      new Set([
        ...selectedServices.flatMap((s) => s.deliverables),
        ...selectedAddons.flatMap((a) => a.deliverables),
      ])
    );

    const activeCharacters = Array.from(
      new Set([
        ...selectedServices.map((s) => s.characterId),
        ...selectedAddons.map((a) => a.characterId),
      ])
    ).map((id) => CHARACTERS[id]);

    return {
      hasSelection: selectedServices.length > 0 || selectedAddons.length > 0,
      totalMin,
      totalMax,
      weeksMin,
      weeksMax,
      deliverables,
      activeCharacters,
    };
  }, [selectedServices, selectedAddons, scale, speed]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { fullName?: string; workEmail?: string; scope?: string } = {};

    if (!fullName.trim()) {
      nextErrors.fullName = 'Please enter your name.';
    }
    if (!workEmail.trim()) {
      nextErrors.workEmail = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail.trim())) {
      nextErrors.workEmail = 'Please enter a valid email address.';
    }
    if (!estimate.hasSelection) {
      nextErrors.scope = 'Select at least one service or AI add-on on the left.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitted(true);
  };

  const buildBriefText = () => {
    const coreNames = selectedServices.map((s) => s.title).join(', ') || 'None';
    const addonNames = selectedAddons.map((a) => a.title).join(', ') || 'None';
    return `TOONHUB IT & AI PROJECT BRIEF
Name: ${fullName}
Email: ${workEmail}
Company: ${companyName || 'Not specified'}
Scale Tier: ${SCALE_CONFIG[scale].label}
Delivery Speed: ${SPEED_CONFIG[speed].label}
Core Services: ${coreNames}
AI Add-Ons: ${addonNames}
Estimated Investment: $${estimate.totalMin.toLocaleString()} - $${estimate.totalMax.toLocaleString()}
Estimated Timeline: ${estimate.weeksMin} - ${estimate.weeksMax} weeks
Notes: ${notes || 'None'}`;
  };

  const handleCopyBrief = () => {
    navigator.clipboard.writeText(buildBriefText());
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <section
      id="world-estimator"
      className="snap-world relative w-full min-h-screen flex items-center py-20 lg:py-16 bg-[#111216] text-white border-t border-white/10"
    >
      <div className="relative z-20 w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 space-y-8">
        {/* Section Header + Co-Pilot Stage Anchor */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Live Pricing &amp; Timeline Estimator · Direct Project Brief
            </div>
            <h2
              className="text-white uppercase leading-[0.95] tracking-tight text-balance"
              style={{
                fontFamily: "'Anton', sans-serif",
                fontSize: 'clamp(2.25rem, 4.4vw, 3.5rem)',
              }}
            >
              Configure Your Build
            </h2>
          </div>

          <button
            type="button"
            onClick={onResetAll}
            className="self-start md:self-end text-xs font-medium text-neutral-400 hover:text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Selection</span>
          </button>
        </div>

        {/* 2-Column Workspace: Left Estimator Controls (7 cols) | Right Form (5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Live Interactive Pricing Matrix */}
          <div className="lg:col-span-7 space-y-6 rounded-2xl bg-[#18191F] border border-white/10 p-5 sm:p-7">
            {/* Core 5 Services Selection */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-neutral-400">
                <span>01. Core IT &amp; AI Services</span>
                <span className="text-white tabular-nums">{selectedServices.length} Selected</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {CORE_SERVICES.map((srv) => {
                  const active = selectedServiceIds.includes(srv.id);
                  const char = CHARACTERS[srv.characterId];
                  return (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={() => onToggleService(srv.id)}
                      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-start justify-between gap-3 ${
                        active
                          ? 'bg-white text-[#111216] border-white shadow-md'
                          : 'bg-[#111216] text-neutral-300 border-white/10 hover:border-white/30'
                      }`}
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div
                          className={`text-[11px] font-medium ${
                            active ? 'text-neutral-600' : 'text-neutral-400'
                          }`}
                        >
                          {srv.number} · {char.name}
                        </div>
                        <div className="text-xs sm:text-sm font-bold truncate">{srv.shortTitle}</div>
                        <div
                          className={`text-[11px] tabular-nums ${
                            active ? 'text-neutral-700' : 'text-neutral-400'
                          }`}
                        >
                          ${srv.basePriceMin.toLocaleString()}–${srv.basePriceMax.toLocaleString()}
                        </div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                          active ? 'bg-[#111216] text-white' : 'border border-white/25'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3 AI Add-Ons Selection */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-neutral-400">
                <span>02. Companion AI Add-Ons</span>
                <span className="text-white tabular-nums">{selectedAddons.length} Selected</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {AI_ADDONS.map((addon) => {
                  const active = selectedAddonIds.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => onToggleAddon(addon.id)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                        active
                          ? 'bg-emerald-400 text-[#111216] border-emerald-300 shadow-md'
                          : 'bg-[#111216] text-neutral-300 border-white/10 hover:border-white/30'
                      }`}
                    >
                      <div className="text-xs font-bold leading-snug">{addon.title}</div>
                      <div className="flex items-center justify-between text-[11px] font-semibold tabular-nums">
                        <span>+${addon.priceAdd.toLocaleString()}</span>
                        <span>{active ? 'Included' : '+ Add'}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scale & Delivery Speed Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10">
              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  03. Business Scale
                </div>
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#111216] border border-white/10">
                  {(Object.keys(SCALE_CONFIG) as ScaleTier[]).map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setScale(tier)}
                      className={`py-2 px-2 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        scale === tier
                          ? 'bg-white text-[#111216]'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {tier === 'smb' ? 'SMB' : tier === 'growth' ? 'Growth' : 'Enterprise'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  04. Launch Timeline
                </div>
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#111216] border border-white/10">
                  {(Object.keys(SPEED_CONFIG) as SpeedTier[]).map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setSpeed(tier)}
                      className={`py-2 px-2 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        speed === tier
                          ? 'bg-white text-[#111216]'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {tier === 'standard' ? 'Standard' : 'Fast-Track'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Output Telemetry Summary */}
            <div className="rounded-xl bg-[#111216] border border-white/15 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="space-y-1">
                <div className="text-xs font-medium text-neutral-400">
                  Estimated Investment Range
                </div>
                <div className="text-2xl sm:text-3xl font-bold text-white tabular-nums">
                  {estimate.hasSelection
                    ? `$${estimate.totalMin.toLocaleString()} – $${estimate.totalMax.toLocaleString()}`
                    : '$0 (Select a service)'}
                </div>
                <div className="text-xs text-emerald-400 font-medium tabular-nums">
                  {estimate.hasSelection
                    ? `Estimated Launch: ${estimate.weeksMin}–${estimate.weeksMax} Weeks · ${SCALE_CONFIG[scale].label}`
                    : 'Choose one or more services above to compute scope'}
                </div>
              </div>

              {/* Active Assigned 3D Crew Avatars */}
              {estimate.activeCharacters.length > 0 && (
                <div className="flex items-center -space-x-2 shrink-0">
                  {estimate.activeCharacters.map((char) => (
                    <motion.div
                      key={char.id}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="w-11 h-11 rounded-full border-2 border-[#111216] overflow-hidden flex items-end justify-center shadow-md"
                      style={{ backgroundColor: char.bg }}
                      title={`${char.name} (${char.specialty})`}
                    >
                      <img
                        src={char.src}
                        alt={char.name}
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className="w-10 h-10 object-contain object-bottom"
                      />
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Validated Project Brief Form */}
          <div className="lg:col-span-5 rounded-2xl bg-[#18191F] border border-white/10 p-5 sm:p-7">
            {submitted ? (
              <div className="space-y-5 text-center py-4">
                <div className="w-12 h-12 rounded-full bg-emerald-400/15 border border-emerald-400/40 text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-xl font-bold text-white">Brief Ready, {fullName}</h3>
                  <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                    Your custom estimate (${estimate.totalMin.toLocaleString()}–$
                    {estimate.totalMax.toLocaleString()}) is packaged below. Copy your brief or send it directly to <span className="text-white font-medium">selgatek0@gmail.com</span>.
                  </p>
                </div>

                <div className="rounded-xl bg-[#111216] border border-white/10 p-4 text-left text-xs text-neutral-300 space-y-1.5 tabular-nums">
                  <div>
                    <span className="text-neutral-500">Email:</span> {workEmail}
                  </div>
                  <div>
                    <span className="text-neutral-500">Scope:</span>{' '}
                    {selectedServices.map((s) => s.shortTitle).join(', ') || 'Add-ons only'}
                  </div>
                  <div>
                    <span className="text-neutral-500">Timeline:</span> {estimate.weeksMin}–
                    {estimate.weeksMax} weeks
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={handleCopyBrief}
                    className="flex-1 py-3 px-4 rounded-xl bg-white text-[#111216] text-xs font-semibold hover:bg-neutral-200 transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? 'Copied Brief' : 'Copy Brief'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="py-3 px-4 rounded-xl border border-white/20 text-white text-xs font-semibold hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    Edit Scope
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-white">Request Architecture Proposal</h3>
                  <p className="text-xs text-neutral-400">
                    Your selected services &amp; pricing estimate attach automatically.
                  </p>
                </div>

                {errors.scope && (
                  <div className="rounded-lg bg-amber-500/15 border border-amber-400/40 px-3 py-2 text-xs text-amber-300">
                    {errors.scope}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="est-name"
                    className="block text-xs font-medium text-neutral-300 mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="est-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full rounded-xl bg-[#111216] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white"
                  />
                  {errors.fullName && (
                    <p className="text-xs text-amber-300 mt-1">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="est-email"
                    className="block text-xs font-medium text-neutral-300 mb-1.5"
                  >
                    Work Email
                  </label>
                  <input
                    id="est-email"
                    type="email"
                    value={workEmail}
                    onChange={(e) => setWorkEmail(e.target.value)}
                    placeholder="alex@company.com"
                    className="w-full rounded-xl bg-[#111216] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white"
                  />
                  {errors.workEmail && (
                    <p className="text-xs text-amber-300 mt-1">{errors.workEmail}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="est-company"
                    className="block text-xs font-medium text-neutral-300 mb-1.5"
                  >
                    Company / Website (Optional)
                  </label>
                  <input
                    id="est-company"
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Acme Software"
                    className="w-full rounded-xl bg-[#111216] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="est-notes"
                    className="block text-xs font-medium text-neutral-300 mb-1.5"
                  >
                    Project Goals &amp; Current Stack
                  </label>
                  <textarea
                    id="est-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Tell us what you want to automate, rank in AI search, or launch..."
                    className="w-full rounded-xl bg-[#111216] border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 px-5 rounded-xl bg-white text-[#111216] text-xs font-bold uppercase tracking-wider hover:bg-neutral-200 transition-colors cursor-pointer inline-flex items-center justify-center gap-2 shadow-lg"
                >
                  <span>Generate Custom Proposal Brief</span>
                  <Send className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Quiet Minimal Footer Strip */}
        <footer className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-neutral-400">
          <div>© {new Date().getFullYear()} TOONHUB IT &amp; AI Studio · selgatek0@gmail.com</div>
          <div className="flex items-center gap-5">
            <a href="#world-hero" className="hover:text-white transition-colors">
              Back to Top
            </a>
            <a href="#world-marketing" className="hover:text-white transition-colors">
              Services
            </a>
            <a href="#world-addons" className="hover:text-white transition-colors">
              AI Add-Ons
            </a>
          </div>
        </footer>
      </div>
    </section>
  );
};
