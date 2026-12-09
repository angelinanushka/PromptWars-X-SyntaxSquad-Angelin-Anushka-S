import React, { useState } from "react";
import { Compass, Wrench, ShieldAlert, ArrowRight } from "lucide-react";

const TRIAD_AGENTS = [
  {
    id: "mastermind",
    code: "AGENT 01",
    name: "MASTERMIND",
    role: "Creative Director & Strategic Planner",
    identityLabel: "Violet Intelligence",
    cls: "agent-violet",
    badgeCls: "violet",
    icon: Compass,
    brief: "Transforms raw event ambitions into non-overlapping schedules, task dependencies, stage tracks, and production milestones.",
    sendsTo: "Transmits structured run-of-show & technical requirements → Workhorse",
  },
  {
    id: "workhorse",
    code: "AGENT 02",
    name: "WORKHORSE",
    role: "Production Manager & Execution Specialist",
    identityLabel: "Champagne-Gold Precision",
    cls: "agent-gold",
    badgeCls: "gold",
    icon: Wrench,
    brief: "Converts creative strategy into itemized ₹ allocations, contingency reserves, crew headcounts, and an actionable execution checklist.",
    sendsTo: "Submits itemized budget ledger & checklist → Devil's Advocate",
  },
  {
    id: "devilsAdvocate",
    code: "AGENT 03",
    name: "DEVIL'S ADVOCATE",
    role: "Independent Risk Auditor",
    identityLabel: "Burgundy Vigilance",
    cls: "agent-burgundy",
    badgeCls: "burgundy",
    icon: ShieldAlert,
    brief: "Adversarially audits every arithmetic line, track collision, weather vulnerability, and guest-capacity assumption — forcing up to 2 real correction cycles.",
    sendsTo: "Issues targeted correction directives ↺ Mastermind & Workhorse",
  },
];

export default function EnterTriadStory({ blueprint }) {
  const [focusedId, setFocusedId] = useState("mastermind");
  const activeAgent = TRIAD_AGENTS.find((a) => a.id === focusedId) || TRIAD_AGENTS[0];

  function getLiveStat(id) {
    if (!blueprint) return null;
    if (id === "mastermind") {
      return `${blueprint.mastermind.schedule?.length || 0} blocks • ${blueprint.mastermind.milestones?.length || 0} milestones`;
    }
    if (id === "workhorse") {
      return `₹${blueprint.deterministic.verifiedBudget.verifiedGrandTotal.toLocaleString("en-IN")} allocated • ${blueprint.workhorse.checklist?.length || 0} tasks`;
    }
    return `Audit ${blueprint.audit.auditScore}/100 • ${blueprint.correctionCyclesExecuted} correction cycle(s)`;
  }

  return (
    <section id="story-triad" className="story-chapter">
      <div className="story-header" data-reveal="up">
        <span className="section-kicker">SECTION 02 — ENTER THE TRIAD</span>
        <h2 className="story-title">Three Specialized Minds. One Auditable Signal Loop.</h2>
        <p className="story-lead">
          Instead of trusting a single hallucination-prone prompt, BACKSTAGE dispatches three adversarial collaborators connected by deterministic JavaScript verification.
        </p>
      </div>

      {/* Connected SVG Signal Bus */}
      <div className="triad-bus-card" data-reveal="up">
        <svg
          className="triad-bus-svg"
          viewBox="0 0 900 130"
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label="Agent collaboration signal diagram"
        >
          <path
            d="M 150 56 C 260 16, 340 16, 450 56"
            fill="none"
            stroke="rgba(139,92,246,0.55)"
            strokeWidth="2"
            strokeDasharray="6 6"
            className="signal-flow"
          />
          <path
            d="M 450 56 C 560 16, 640 16, 750 56"
            fill="none"
            stroke="rgba(214,179,106,0.55)"
            strokeWidth="2"
            strokeDasharray="6 6"
            className="signal-flow"
          />
          <path
            d="M 750 74 C 580 122, 320 122, 150 74"
            fill="none"
            stroke="rgba(217,70,104,0.5)"
            strokeWidth="1.75"
            strokeDasharray="5 7"
            className="signal-flow-reverse"
          />

          <circle cx="150" cy="64" r="14" fill="#171126" stroke="#8b5cf6" strokeWidth="2.5" />
          <text x="150" y="68" textAnchor="middle" fill="#ddd6fe" fontSize="10" fontFamily="JetBrains Mono, monospace">01</text>
          <text x="150" y="22" textAnchor="middle" fill="#c4b5fd" fontSize="11" fontFamily="JetBrains Mono, monospace">MASTERMIND</text>

          <circle cx="450" cy="64" r="14" fill="#1d1810" stroke="#d6b36a" strokeWidth="2.5" />
          <text x="450" y="68" textAnchor="middle" fill="#fef3c7" fontSize="10" fontFamily="JetBrains Mono, monospace">02</text>
          <text x="450" y="22" textAnchor="middle" fill="#f0d79e" fontSize="11" fontFamily="JetBrains Mono, monospace">WORKHORSE</text>

          <circle cx="750" cy="64" r="14" fill="#231018" stroke="#d94668" strokeWidth="2.5" />
          <text x="750" y="68" textAnchor="middle" fill="#ffe4e6" fontSize="10" fontFamily="JetBrains Mono, monospace">03</text>
          <text x="750" y="22" textAnchor="middle" fill="#fda4af" fontSize="11" fontFamily="JetBrains Mono, monospace">DEVIL&apos;S ADVOCATE</text>

          <text x="450" y="118" textAnchor="middle" fill="#fda4af" fontSize="10" fontFamily="JetBrains Mono, monospace">
            MAX 2 CORRECTION CYCLES + DETERMINISTIC JS ARITHMETIC &amp; CONFLICT AUDIT
          </text>
        </svg>
      </div>

      <div className="triad-story-grid">
        {TRIAD_AGENTS.map((agent, idx) => {
          const Icon = agent.icon;
          const isFocused = focusedId === agent.id;
          const liveStat = getLiveStat(agent.id);

          return (
            <button
              key={agent.id}
              type="button"
              data-reveal="up"
              style={{ transitionDelay: `${idx * 90}ms` }}
              className={`triad-story-card ${agent.cls} ${isFocused ? "focused" : ""}`}
              onClick={() => setFocusedId(agent.id)}
            >
              <div className="triad-card-top">
                <span className={`badge ${agent.badgeCls}`}>
                  <Icon size={12} />
                  {agent.code}
                </span>
                <span className="font-mono triad-identity-label">{agent.identityLabel}</span>
              </div>

              <h3 className="triad-card-name">{agent.name}</h3>
              <div className="triad-card-role">{agent.role}</div>
              <p className="triad-card-brief">{agent.brief}</p>

              <div className="triad-card-footer">
                <span className="font-mono">
                  {liveStat ? `LIVE: ${liveStat}` : agent.sendsTo}
                </span>
                <ArrowRight size={14} />
              </div>
            </button>
          );
        })}
      </div>

      <div className="triad-focus-bar" data-reveal="up">
        <span className={`badge ${activeAgent.badgeCls}`}>{activeAgent.name} SIGNAL CHANNEL</span>
        <span style={{ color: "var(--text-silver)", fontSize: "0.86rem" }}>
          {activeAgent.sendsTo}
        </span>
      </div>
    </section>
  );
}
