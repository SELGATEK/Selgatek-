import React, { useEffect, useState } from 'react';
import { X, Check, ArrowUpRight } from 'lucide-react';
import { CONFIGURATOR_SERVICES } from '../data/selgatekChapters';

interface ProjectDrawerProps {
  open: boolean;
  selectedServices: string[];
  onToggleService: (id: string) => void;
  onClose: () => void;
}

export default function ProjectDrawer({
  open,
  selectedServices,
  onToggleService,
  onClose,
}: ProjectDrawerProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (open) setSubmitted(false);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const chosenLabels = CONFIGURATOR_SERVICES.filter((s) =>
    selectedServices.includes(s.id)
  ).map((s) => s.label);

  const mailtoHref = `mailto:selgatek0@gmail.com?subject=${encodeURIComponent(
    `Selgatek Project Scoping — ${chosenLabels.join(', ') || 'General Inquiry'}`
  )}&body=${encodeURIComponent(
    `Name: ${name}\nEmail: ${email}\nServices: ${chosenLabels.join(', ') || 'To discuss'}\n\n${notes}`
  )}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-drawer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full bg-[#0b0b0f] border-l border-white/12 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto text-white"
        onClick={(e) => e.stopPropagation()}
        data-lenis-prevent
      >
        <div>
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <p className="m-0 text-xs font-semibold uppercase tracking-[0.2em] text-[#ff4d94]">
                Project Scoping
              </p>
              <h2
                id="project-drawer-title"
                className="mt-1.5 mb-0 text-2xl font-semibold tracking-tight text-white"
              >
                Build With Selgatek
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project drawer"
              className="w-9 h-9 rounded-full flex items-center justify-center text-white/65 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <p className="m-0 mb-2.5 text-xs font-medium text-white/75">
                  Select services
                </p>
                <div className="flex flex-wrap gap-2">
                  {CONFIGURATOR_SERVICES.map((svc) => {
                    const active = selectedServices.includes(svc.id);
                    return (
                      <button
                        key={svc.id}
                        type="button"
                        onClick={() => onToggleService(svc.id)}
                        className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap border ${
                          active
                            ? 'bg-[#e40a63] text-white border-[#e40a63]'
                            : 'bg-white/5 text-white/80 border-white/14 hover:border-white/40'
                        }`}
                      >
                        {svc.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="scoping-name"
                  className="block text-xs font-medium text-white/75 mb-1.5"
                >
                  Your name
                </label>
                <input
                  id="scoping-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/14 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#ff4d94]"
                />
              </div>

              <div>
                <label
                  htmlFor="scoping-email"
                  className="block text-xs font-medium text-white/75 mb-1.5"
                >
                  Work email
                </label>
                <input
                  id="scoping-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@company.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/14 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#ff4d94]"
                />
              </div>

              <div>
                <label
                  htmlFor="scoping-notes"
                  className="block text-xs font-medium text-white/75 mb-1.5"
                >
                  Goals & timeline
                </label>
                <textarea
                  id="scoping-notes"
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Tell us what website, app, custom CRM, or AI automation flow you want built..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/14 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#ff4d94] resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-full bg-[#e40a63] hover:bg-[#f51c74] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Book Strategy Call
              </button>
            </form>
          ) : (
            <div className="py-10 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#e40a63] text-white mx-auto flex items-center justify-center">
                <Check className="w-6 h-6" />
              </div>
              <h3 className="m-0 text-xl font-semibold text-white">
                Brief ready for {name.trim()}
              </h3>
              <p className="m-0 text-sm text-white/70 leading-relaxed">
                Selected:{' '}
                <span className="text-white font-medium">
                  {chosenLabels.join(' · ') || 'Full AI Consultation'}
                </span>
                . Send directly to our team below.
              </p>
              <a
                href={mailtoHref}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#121216] text-sm font-semibold hover:bg-white/90 transition-colors"
              >
                Open Email Draft
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          )}
        </div>

        <div className="pt-6 mt-6 border-t border-white/10 flex items-center justify-between text-xs text-white/55">
          <span>selgatek0@gmail.com</span>
          <span>Response within 24h</span>
        </div>
      </div>
    </div>
  );
}
