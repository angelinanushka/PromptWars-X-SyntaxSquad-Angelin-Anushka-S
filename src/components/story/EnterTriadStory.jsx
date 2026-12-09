import React, { useState } from "react";
import { Compass, Wrench, ShieldAlert, ArrowRight } from "lucide-react";
import ATELIER_IMAGE from "../../assets/images/triad_atelier_study_1796801339761.jpg";

const TRIAD_AGENTS = [
  {
    id: "mastermind",
    index: "01",
    name: "Mastermind",
    role: "Strategy, Planning & Coordination",
    icon: Compass,
    brief:
      "Interprets the production brief into a cohesive concept, venue configuration, non-overlapping HH:MM run-of-show, task dependencies, and milestone checkpoints.",
    receives: "Event name, type, date, budget cap, guest capacity, venue setting, and production notes.",
    produces: "Creative concept, production strategy, venue layout guidance, timed schedule blocks, and milestones.",
    handoff: "Passes structured run-of-show and technical requirements sequentially to Workhorse.",
  },
  {
    id: "workhorse",
    index: "02",
    name: "Workhorse",
    role: "Execution, Logistics, Budgets & Timelines",
    icon: Wrench,
    brief:
      "Translates creative ambition into itemized INR expenditure categories (quantity × unit cost), contingency reserves, crew headcounts, and an owner-assigned checklist.",
    receives: "The event constraints plus Mastermind's complete run-of-show and technical requirements.",
    produces: "Itemized category ledger, contingency reserve buffer, crew matrix, and phased execution checklist.",
    handoff: "Submits complete schedule and financial ledger to Devil's Advocate and deterministic JS verification.",
  },
  {
    id: "devilsAdvocate",
    index: "03",
    name: "Devil's Advocate",
    role: "Risk Detection, Critical Thinking & Contingency",
    icon: ShieldAlert,
    brief:
      "Independently audits both plans alongside deterministic math and schedule conflict reports—flagging operational vulnerabilities and triggering up to two real backend correction cycles.",
    receives: "Mastermind's schedule, Workhorse's budget & checklist, and deterministic JS verification findings.",
    produces: "Audit score (0–100), approval verdict, severity-rated risk register, and targeted correction instructions.",
    handoff: "If errors or critical flags exist, dispatches targeted revisions back to Mastermind and Workhorse.",
  },
];

export default function EnterTriadStory({ blueprint }) {
  const [focusedId, setFocusedId] = useState("mastermind");
  const [imgFailed, setImgFailed] = useState(false);
  const activeAgent = TRIAD_AGENTS.find((a) => a.id === focusedId) || TRIAD_AGENTS[0];

  function getLiveStat(id) {
    if (!blueprint) return null;
    if (id === "mastermind") {
      return `${blueprint.mastermind.schedule?.length || 0} blocks · ${blueprint.mastermind.milestones?.length || 0} milestones`;
    }
    if (id === "workhorse") {
      return `₹${blueprint.deterministic.verifiedBudget.verifiedGrandTotal.toLocaleString("en-IN")} allocated · ${blueprint.workhorse.checklist?.length || 0} tasks`;
    }
    return `Score ${blueprint.audit.auditScore}/100 · ${blueprint.correctionCyclesExecuted} correction cycle(s)`;
  }

  return (
    <section id="story-triad" className="act-section">
      <div className="act-header" data-reveal="up">
        <div>
          <div className="act-kicker">Act II · The Three Minds</div>
          <h2 className="act-title">Three Specialists. One Audited Signal Loop.</h2>
          <p className="act-lead">
            Every production brief moves through a strict sequential discipline. Creative vision is balanced by itemized accounting, challenged by adversarial auditing, and locked by deterministic JavaScript checks.
          </p>
        </div>
        <a href="#section-studio" className="btn btn-secondary btn-sm">
          <span>Dispatch the Triad</span>
          <ArrowRight size={14} />
        </a>
      </div>

      <div className="triad-overview-grid" data-reveal="up">
        <div className="triad-bus-panel">
          <div>
            <div className="act-kicker" style={{ marginBottom: "0.25rem" }}>
              Sequential Backend Pipeline
            </div>
            <div style={{ fontSize: "0.88rem", color: "var(--ivory-soft)" }}>
              Real multi-agent orchestration executed step by step with deterministic verification between handoffs.
            </div>
          </div>

          <svg
            className="triad-bus-svg"
            viewBox="0 0 760 155"
            preserveAspectRatio="xMidYMid meet"
            role="img"
            aria-label="Mastermind, Workhorse, and Devil's Advocate sequential orchestration flow"
          >
            <path
              d="M 120 62 C 210 24, 290 24, 380 62"
              fill="none"
              stroke="rgba(240, 231, 216, 0.42)"
              strokeWidth="1.5"
              strokeDasharray="5 5"
              className="signal-flow"
            />
            <path
              d="M 380 62 C 470 24, 550 24, 640 62"
              fill="none"
              stroke="rgba(182, 154, 105, 0.65)"
              strokeWidth="1.5"
              strokeDasharray="5 5"
              className="signal-flow"
            />
            <path
              d="M 640 82 C 500 132, 260 132, 120 82"
              fill="none"
              stroke="rgba(196, 91, 106, 0.58)"
              strokeWidth="1.4"
              strokeDasharray="4 6"
              className="signal-flow-reverse"
            />

            <circle cx="120" cy="68" r="16" fill="#211D1B" stroke="#F0E7D8" strokeWidth="1.8" />
            <text x="120" y="72" textAnchor="middle" fill="#F0E7D8" fontSize="10" fontFamily="JetBrains Mono, monospace">01</text>
            <text x="120" y="24" textAnchor="middle" fill="#F0E7D8" fontSize="11" fontFamily="JetBrains Mono, monospace">MASTERMIND</text>

            <circle cx="380" cy="68" r="16" fill="#211D1B" stroke="#B69A69" strokeWidth="1.8" />
            <text x="380" y="72" textAnchor="middle" fill="#D8BE90" fontSize="10" fontFamily="JetBrains Mono, monospace">02</text>
            <text x="380" y="24" textAnchor="middle" fill="#D8BE90" fontSize="11" fontFamily="JetBrains Mono, monospace">WORKHORSE</text>

            <circle cx="640" cy="68" r="16" fill="#291C1E" stroke="#C45B6A" strokeWidth="1.8" />
            <text x="640" y="72" textAnchor="middle" fill="#F0E7D8" fontSize="10" fontFamily="JetBrains Mono, monospace">03</text>
            <text x="640" y="24" textAnchor="middle" fill="#C45B6A" fontSize="11" fontFamily="JetBrains Mono, monospace">DEVIL&apos;S ADVOCATE</text>

            <text x="380" y="138" textAnchor="middle" fill="#8B8176" fontSize="10" fontFamily="JetBrains Mono, monospace">
              CORRECTION LOOP (UP TO 2 CYCLES) + DETERMINISTIC JS ARITHMETIC &amp; TRACK AUDIT
            </text>
          </svg>

          <div className="meta-line">
            <span>Step 1: Strategy</span>
            <span className="meta-sep">→</span>
            <span>Step 2: Budget &amp; Checklist</span>
            <span className="meta-sep">→</span>
            <span>Step 3: JS Verification</span>
            <span className="meta-sep">→</span>
            <span>Step 4: Risk Audit</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <div className="editorial-image-frame" style={{ minHeight: 220 }}>
            {!imgFailed ? (
              <img
                src={ATELIER_IMAGE}
                alt="Editorial overhead study of venue floorplans, brass calipers, and leather production ledger"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
              />
            ) : (
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  minHeight: 220,
                  display: "grid",
                  placeItems: "center",
                  background: "linear-gradient(135deg, #282320, #171412)",
                  color: "var(--champagne)",
                }}
              >
                <Wrench size={28} />
              </div>
            )}
            <div className="editorial-image-scrim" aria-hidden="true" />
          </div>
          <div className="figure-caption">
            Plate 02 — Production ledger, spatial floorplan, and calibration tools.
          </div>
        </div>
      </div>

      <div className="triad-triptych">
        {TRIAD_AGENTS.map((agent, idx) => {
          const Icon = agent.icon;
          const isFocused = focusedId === agent.id;
          const liveStat = getLiveStat(agent.id);
          const focusCls = isFocused
            ? agent.id === "devilsAdvocate"
              ? "focused-oxblood"
              : "focused"
            : "";

          return (
            <button
              key={agent.id}
              type="button"
              data-reveal="up"
              style={{ transitionDelay: `${idx * 70}ms` }}
              className={`mind-card ${focusCls}`}
              onClick={() => setFocusedId(agent.id)}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                <span className="mind-index">Specialist {agent.index}</span>
                <Icon
                  size={17}
                  color={agent.id === "devilsAdvocate" ? "#C45B6A" : agent.id === "workhorse" ? "#D8BE90" : "#F0E7D8"}
                />
              </div>

              <h3 className="mind-title">{agent.name}</h3>
              <div className="mind-role">{agent.role}</div>
              <p className="mind-prose">{agent.brief}</p>

              <div className="mind-footer">
                <span className="font-mono" style={{ color: liveStat ? "var(--champagne-bright)" : "var(--stone)" }}>
                  {liveStat || "Select to inspect contract"}
                </span>
                <ArrowRight size={14} />
              </div>
            </button>
          );
        })}
      </div>

      <div className="mind-contract-drawer" data-reveal="up" role="region" aria-label={`${activeAgent.name} contract details`}>
        <div>
          <div className="contract-col-label">{activeAgent.name} · Input Context</div>
          <p className="contract-col-text">{activeAgent.receives}</p>
        </div>
        <div>
          <div className="contract-col-label">Structured Output</div>
          <p className="contract-col-text">{activeAgent.produces}</p>
        </div>
        <div>
          <div className="contract-col-label">Sequential Handoff</div>
          <p className="contract-col-text">{activeAgent.handoff}</p>
        </div>
      </div>
    </section>
  );
}
