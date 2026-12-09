import React from "react";
import { Compass, Wrench, ShieldAlert, CheckCircle2, AlertTriangle, Clock } from "lucide-react";

const AGENT_META = {
  mastermind: {
    code: "AGENT 01",
    name: "Mastermind",
    role: "Creative Director & Strategic Planner",
    cls: "workhorse",
    badgeCls: "violet",
    icon: Compass,
  },
  workhorse: {
    code: "AGENT 02",
    name: "Workhorse",
    role: "Production Manager & Execution Specialist",
    cls: "mastermind",
    badgeCls: "gold",
    icon: Wrench,
  },
  devilsAdvocate: {
    code: "AGENT 03",
    name: "Devil's Advocate",
    role: "Independent Risk Auditor",
    cls: "advocate",
    badgeCls: "burgundy",
    icon: ShieldAlert,
  },
};

export default function AgentTriadPanel({ blueprint }) {
  const { mastermind, workhorse, audit, deterministic, collaborationTrace = [], correctionCyclesExecuted } =
    blueprint;

  const agentSummaries = {
    mastermind: {
      headline: mastermind.creativeConcept,
      stat: `${mastermind.schedule?.length || 0} blocks • ${mastermind.milestones?.length || 0} milestones`,
      extra: mastermind.venueRecommendation,
    },
    workhorse: {
      headline: workhorse.executionSummary,
      stat: `₹${deterministic.verifiedBudget.verifiedGrandTotal.toLocaleString("en-IN")} / ₹${deterministic.verifiedBudget.availableBudget.toLocaleString("en-IN")}`,
      extra: `${workhorse.categories?.length || 0} expense categories • ${workhorse.checklist?.length || 0} tasks`,
    },
    devilsAdvocate: {
      headline: audit.verdictSummary,
      stat: `Score ${audit.auditScore}/100 • ${audit.approved ? "Approved" : "Issues Flagged"}`,
      extra: `${audit.risks?.length || 0} risks catalogued • ${correctionCyclesExecuted} correction cycle(s)`,
    },
  };

  return (
    <section id="section-triad" className="studio-section">
      <div className="section-header">
        <div>
          <div className="section-kicker">Section C • Sequential Backend Orchestration</div>
          <h2 className="section-title">The Triad Collaboration</h2>
          <p className="section-subtitle">
            Actual sequential executions, deterministic checks, and audit correction cycles (max 2 cycles).
          </p>
        </div>
        <span className={`badge ${audit.approved && deterministic.passedCriticalChecks ? "emerald" : "amber"}`}>
          {audit.approved && deterministic.passedCriticalChecks ? (
            <>
              <CheckCircle2 size={13} />
              Blueprint Audited ({correctionCyclesExecuted} correction cycle{correctionCyclesExecuted === 1 ? "" : "s"})
            </>
          ) : (
            <>
              <AlertTriangle size={13} />
              Completed with Remaining Advisories
            </>
          )}
        </span>
      </div>

      <div className="agents-grid">
        {Object.entries(AGENT_META).map(([key, meta]) => {
          const Icon = meta.icon;
          const summary = agentSummaries[key];
          const agentRuns = collaborationTrace.filter((t) => t.agent === key);
          const totalMs = agentRuns.reduce((sum, r) => sum + (r.durationMs || 0), 0);

          return (
            <article key={key} className={`agent-card ${meta.cls}`}>
              <div className="agent-head">
                <div>
                  <div className="agent-tag">{meta.code}</div>
                  <h3 className="agent-name">{meta.name}</h3>
                  <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>{meta.role}</div>
                </div>
                <span className={`badge ${meta.badgeCls}`}>
                  <Icon size={12} />
                  {agentRuns.length} run{agentRuns.length === 1 ? "" : "s"}
                </span>
              </div>

              <div
                style={{
                  fontSize: "0.84rem",
                  color: "var(--text-silver)",
                  background: "#0c0a0f",
                  padding: "0.75rem",
                  borderRadius: 8,
                  border: "1px solid rgba(255,255,255,0.05)",
                }}
              >
                {summary.headline}
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                <span className="font-mono" style={{ fontSize: "0.76rem", color: "var(--gold-bright)" }}>
                  {summary.stat}
                </span>
                <span className="font-mono" style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                  <Clock size={11} style={{ verticalAlign: "middle", marginRight: 3 }} />
                  {totalMs} ms
                </span>
              </div>

              <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>{summary.extra}</div>
            </article>
          );
        })}
      </div>

      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
          <strong style={{ fontSize: "0.86rem", letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--gold)" }}>
            Verified Execution Trace ({collaborationTrace.length} Backend Steps)
          </strong>
          <span className="font-mono" style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
            Model: {blueprint.model}
          </span>
        </div>

        <div className="trace-list">
          {collaborationTrace.map((entry) => {
            const meta = AGENT_META[entry.agent] || AGENT_META.mastermind;
            return (
              <div key={`${entry.step}-${entry.agent}`} className="trace-row">
                <span className="badge">{`#${entry.step} • C${entry.cycle}`}</span>
                <span className={`badge ${meta.badgeCls}`}>{meta.name}</span>
                <div>
                  <div style={{ fontWeight: 600, color: "var(--text-primary)" }}>{entry.action}</div>
                  <div style={{ fontSize: "0.79rem", color: "var(--text-silver)" }}>{entry.summary}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <span
                    className={`badge ${
                      entry.status === "approved" || entry.status === "completed"
                        ? "emerald"
                        : entry.status === "flagged"
                        ? "burgundy"
                        : "amber"
                    }`}
                  >
                    {entry.status}
                  </span>
                  <div className="font-mono" style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginTop: 3 }}>
                    {entry.durationMs} ms
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
