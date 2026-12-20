import React, { useEffect, useState } from 'react';
import { X, ArrowUpRight, Check } from 'lucide-react';
import { SERVICES } from '../data/bunnyScenes';

interface ContactModalProps {
  open: boolean;
  initialServiceId: string | null;
  onClose: () => void;
}

export default function ContactModal({
  open,
  initialServiceId,
  onClose,
}: ContactModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [serviceId, setServiceId] = useState<string>(initialServiceId || SERVICES[0].id);
  const [brief, setBrief] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (open) {
      setServiceId(initialServiceId || SERVICES[0].id);
      setSubmitted(false);
    }
  }, [open, initialServiceId]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const selectedService = SERVICES.find((s) => s.id === serviceId) ?? SERVICES[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-[#0e0f14] border border-white/12 p-6 sm:p-8 text-white shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close inquiry dialog"
          className="absolute top-5 right-5 w-9 h-9 rounded-full flex items-center justify-center text-white/65 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {!submitted ? (
          <>
            <p className="m-0 text-xs font-semibold tracking-[0.2em] uppercase text-[#f44a8e]">
              Start a Project
            </p>
            <h2
              id="contact-modal-title"
              className="mt-2 mb-1 text-2xl sm:text-3xl font-semibold tracking-tight text-white"
            >
              Tell us what you&apos;re building
            </h2>
            <p className="m-0 mb-6 text-sm text-white/65">
              We respond within one business day with scope options and timeline.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-white/75 mb-2">
                  Focus area
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {SERVICES.map((svc) => {
                    const active = svc.id === serviceId;
                    const shortLabel =
                      svc.id === 'mascots'
                        ? '3D Mascot'
                        : svc.id === 'automation'
                          ? 'Automation'
                          : 'Web Flagship';
                    return (
                      <button
                        key={svc.id}
                        type="button"
                        onClick={() => setServiceId(svc.id)}
                        className={`px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap border ${
                          active
                            ? 'bg-white text-[#121216] border-white'
                            : 'bg-white/5 text-white/80 border-white/10 hover:border-white/25'
                        }`}
                      >
                        {shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="inquiry-name"
                    className="block text-xs font-medium text-white/75 mb-1.5"
                  >
                    Name
                  </label>
                  <input
                    id="inquiry-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white/5 border border-white/12 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#f44a8e]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="inquiry-email"
                    className="block text-xs font-medium text-white/75 mb-1.5"
                  >
                    Work email
                  </label>
                  <input
                    id="inquiry-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@company.com"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white/5 border border-white/12 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#f44a8e]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="inquiry-brief"
                  className="block text-xs font-medium text-white/75 mb-1.5"
                >
                  Project notes
                </label>
                <textarea
                  id="inquiry-brief"
                  rows={3}
                  value={brief}
                  onChange={(e) => setBrief(e.target.value)}
                  placeholder={`Share goals, target launch window, or ideas for ${selectedService.title.toLowerCase()}...`}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white/5 border border-white/12 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#f44a8e] resize-none"
                />
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <a
                  href={`mailto:selgatek0@gmail.com?subject=${encodeURIComponent(
                    `Selgatek Inquiry — ${selectedService.title}`
                  )}`}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-white/65 hover:text-white transition-colors"
                >
                  Email directly
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#e40a63] hover:bg-[#f21671] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  Send Inquiry
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="py-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-white text-[#121216] mx-auto flex items-center justify-center">
              <Check className="w-6 h-6" />
            </div>
            <h3 className="m-0 text-2xl font-semibold text-white">
              Inquiry prepared for {name.trim()}
            </h3>
            <p className="m-0 text-sm text-white/70 max-w-sm mx-auto leading-relaxed">
              Your brief for <span className="text-white font-medium">{selectedService.title}</span> is
              ready. Send it straight to{' '}
              <a
                href={`mailto:selgatek0@gmail.com?subject=${encodeURIComponent(
                  `Project Inquiry: ${selectedService.title}`
                )}&body=${encodeURIComponent(
                  `Name: ${name}\nEmail: ${email}\nService: ${selectedService.title}\n\n${brief}`
                )}`}
                className="text-[#f44a8e] underline underline-offset-4"
              >
                selgatek0@gmail.com
              </a>
              .
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 rounded-full bg-white text-[#121216] text-sm font-semibold hover:bg-white/90 transition-colors cursor-pointer"
              >
                Back to Showcase
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
