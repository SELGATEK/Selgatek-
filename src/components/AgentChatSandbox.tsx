import React, { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { AGENT_FLOWS } from '../data/selgatekChapters';
import { playClickSound, playMessageSound } from '../utils/uiSound';

interface ChatMessage {
  sender: 'customer' | 'agent';
  text: string;
  tag?: string;
}

const CHAT_SCRIPTS: Record<string, ChatMessage[]> = {
  lead: [
    {
      sender: 'customer',
      text: 'Hi! We need a custom AI website + automated lead follow-up for our clinic.',
    },
    {
      sender: 'agent',
      text: 'Got it! Quick scope: ~4–6 weeks for site + 24/7 WhatsApp booking. Are you aiming to launch next month?',
      tag: 'Auto-qualified · 11s',
    },
    {
      sender: 'customer',
      text: 'Yes, ideally within 5 weeks.',
    },
    {
      sender: 'agent',
      text: 'Booked your 20-min call for Tue 10:30 AM and created your brief inside the CRM.',
      tag: 'Calendar + CRM synced',
    },
  ],
  support: [
    {
      sender: 'customer',
      text: 'Can I upgrade my team workspace from 5 seats to 12 seats today?',
    },
    {
      sender: 'agent',
      text: 'Checked your account—you’re on Pro Annual. I can add 7 seats prorated right now with zero downtime.',
      tag: 'SOP + API verified',
    },
    {
      sender: 'customer',
      text: 'Yes please, go ahead.',
    },
    {
      sender: 'agent',
      text: 'Done! All 12 seats are active and the updated invoice is in your billing inbox.',
      tag: 'Resolved in 18s',
    },
  ],
  ops: [
    {
      sender: 'customer',
      text: 'Client signed proposal #408 — Northstar Retail.',
    },
    {
      sender: 'agent',
      text: 'Provisioning client portal, milestone board, and Slack channel automatically…',
      tag: 'Workflow triggered',
    },
    {
      sender: 'agent',
      text: 'Invoice #408 scheduled, kickoff link sent to Northstar, and weekly brief enabled for leadership.',
      tag: '4 systems synced',
    },
  ],
};

interface AgentChatSandboxProps {
  reducedMotion: boolean;
}

export default function AgentChatSandbox({ reducedMotion }: AgentChatSandboxProps) {
  const [activeFlowId, setActiveFlowId] = useState<string>(AGENT_FLOWS[0].id);
  const [runId, setRunId] = useState(0);
  const [visibleCount, setVisibleCount] = useState(1);
  const [typing, setTyping] = useState(false);

  const flow = AGENT_FLOWS.find((f) => f.id === activeFlowId) || AGENT_FLOWS[0];
  const messages = CHAT_SCRIPTS[activeFlowId] || CHAT_SCRIPTS.lead;

  useEffect(() => {
    if (reducedMotion) {
      setVisibleCount(messages.length);
      setTyping(false);
      return;
    }

    setVisibleCount(1);
    setTyping(true);
    const timers: number[] = [];
    let elapsed = 0;

    messages.slice(1).forEach((_, i) => {
      const nextCount = i + 2;
      elapsed += 700;
      timers.push(
        window.setTimeout(() => {
          setTyping(false);
          setVisibleCount(nextCount);
          playMessageSound();
          if (nextCount < messages.length) {
            timers.push(window.setTimeout(() => setTyping(true), 260));
          }
        }, elapsed)
      );
      elapsed += 280;
    });

    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [activeFlowId, runId, reducedMotion, messages.length]);

  const handleSelectFlow = (id: string) => {
    playClickSound();
    setActiveFlowId(id);
    setRunId((r) => r + 1);
  };

  return (
    <div data-card-reveal className="sel-dark-card p-6 sm:p-7 space-y-5">
      {/* Flow selector tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Agent chat workflows">
          {AGENT_FLOWS.map((item) => {
            const active = activeFlowId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                data-cursor="CHAT"
                aria-selected={active}
                onClick={() => handleSelectFlow(item.id)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#e40a63] text-white'
                    : 'bg-white/8 text-white/76 hover:bg-white/14 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            playClickSound();
            setRunId((r) => r + 1);
          }}
          aria-label="Replay conversation"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/8 hover:bg-white/14 text-[11px] font-semibold text-white/78 cursor-pointer transition-colors"
        >
          <RotateCcw className="w-3 h-3" />
          Replay
        </button>
      </div>

      <p className="m-0 text-[13.5px] leading-relaxed text-white/72">{flow.summary}</p>

      {/* Live typing chat sandbox */}
      <div className="rounded-2xl bg-black/55 border border-white/10 p-4 sm:p-5 space-y-3 min-h-[250px]">
        {messages.slice(0, visibleCount).map((msg, idx) => (
          <div
            key={`${activeFlowId}-${runId}-${idx}`}
            className={`flex flex-col ${
              msg.sender === 'customer' ? 'items-start' : 'items-end'
            }`}
          >
            <div
              className={`max-w-[88%] px-4 py-2.5 rounded-2xl text-[13.5px] leading-snug ${
                msg.sender === 'customer'
                  ? 'bg-white/10 text-white/92 rounded-tl-sm'
                  : 'bg-[#e40a63] text-white rounded-tr-sm shadow-[0_8px_22px_rgba(228,10,99,0.28)]'
              }`}
            >
              {msg.text}
            </div>
            {msg.tag && (
              <span className="mt-1 text-[10.5px] font-semibold tracking-wide text-[#ff7ab0]">
                {msg.tag}
              </span>
            )}
          </div>
        ))}

        {typing && (
          <div className="flex items-end justify-end">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl rounded-tr-sm bg-[#e40a63]/28 border border-[#e40a63]/45">
              <span className="w-1.5 h-1.5 rounded-full bg-[#ff85b7] sel-typing-dot" />
              <span
                className="w-1.5 h-1.5 rounded-full bg-[#ff85b7] sel-typing-dot"
                style={{ animationDelay: '0.18s' }}
              />
              <span
                className="w-1.5 h-1.5 rounded-full bg-[#ff85b7] sel-typing-dot"
                style={{ animationDelay: '0.36s' }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
