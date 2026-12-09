import React from "react";
import { Compass, Wrench, ShieldAlert, CheckCircle2, AlertTriangle, Clock, ArrowRight } from "lucide-react";

const AGENT_META = {
  mastermind: {
    code: "01 · Mastermind",
    name: "Mastermind",
    role: "Strategy, Planning & Coordination",
    cls: "mastermind",
    statusCls: "gold",
    icon: Compass,
  },
  workhorse: {
    code: "02 · Workhorse",
    name: "Workhorse",
    role: "Execution, Budgets & Checklists",
    cls: "workhorse",
    statusCls: "gold",
    icon: Wrench,
  },
  devilsAdvocate: {
    code: "03 · Devil's Advocate",
    name: "Devil's Advocate",
    role: "Risk Detection & Audit",
    cls: "advocate",
    statusCls: "critical",
    icon: ShieldAlert,
  },
};

export default function AgentTriadPanel({ blueprint }) {
  const { mastermind, workhorse, audit, deterministic, collaborationTrace = [], correctionCyclesExecuted } =
    blueprint;

  const agentSummaries = {
    mastermind: {
      headline: mastermind.creativeConcept,
      stat: `${mastermind.schedule?.length || 0} blocks · ${mastermind.milestones?.length || 0} milestones`,
      extra: mastermind.venueRecommendation,
      contribution: "Authored run-of-show, stage tracks, dependencies, and milestone checkpoints.",
    },
    workhorse: {
      headline: workhorse.executionSummary,
      stat: `₹${deterministic.verifiedBudget.verifiedGrandTotal.toLocaleString("en-IN")} / ₹${deterministic.verifiedBudget.availableBudget.toLocaleString("en-IN")}`,
      extra: `${workhorse.categories?.length || 0} expense categories · ${workhorse.checklist?.length || 0} tasks`,
      contribution: "Built itemized INR budget ledger, contingency buffer, crew matrix, and task list.",
    },
    devilsAdvocate: {
      headline: audit.verdictSummary,
      stat: `Score ${audit.auditScore}/100 · ${audit.approved ? "Approved" : "Issues Flagged"}`,
      extra: `${audit.risks?.length || 0} risks catalogued · ${correctionCyclesExecuted} correction cycle(s)`,
      contribution: "Inspected both plans against deterministic checks and catalogued operational mitigations.",
    },
  };

  return (
    <section id="section-triad" className="studio-subsection">
      <div className="subsection-header">
        <div>
          <div className="act-kicker">Three-Agent Architecture · Collaboration</div>
          <h3 className="subsection-title">The Triad Collaboration</h3>
          <p className="subsection-subtitle">
            Sequential backend orchestration, deterministic verification, and real audit correction cycles.
          </p>
        </div>
        <span className={`status-text ${audit.approved && deterministic.passedCriticalChecks ? "verified" : "warning"}`}>
          {audit.approved && deterministic.passedCriticalChecks ? (
            <>
              <CheckCircle2 size={15} />
              <span>Blueprint Audited ({correctionCyclesExecuted} correction cycle{correctionCyclesExecuted === 1 ? "" : "s"})</span>
            </>
          ) : (
            <>
              <AlertTriangle size={15} />
              <span>Completed with Remaining Advisories</span>
            </>
          )}
        </span>
      </div>

      {/* How the three outputs converge into one unified production plan */}
      <div className="triad-synthesis-bar">
        <div className="synthesis-step">
          <div className="act-kicker" style={{ marginBottom: "0.2rem" }}>Step 01 · Mastermind Output</div>
          <div style={{ fontSize: "0.86rem", color: "var(--ivory)", fontWeight: 600 }}>
            {mastermind.schedule?.length || 0} Scheduled Blocks &amp; {mastermind.milestones?.length || 0} Milestones
          </div>
          <div style={{ fontSize: "0.78rem", color: "var(--stone)" }}>
            Feeds technical &amp; timing requirements forward <ArrowRight size={11} style={{ verticalAlign: "middle" }} />
          </div>
        </div>
        <div className="synthesis-step">
          <div className="act-kicker" style={{ marginBottom: "0.2rem" }}>Step 02 · Workhorse Output</div>
          <div style={{ fontSize: "0.86rem", color: "var(--ivory)", fontWeight: 600 }}>
            ₹{deterministic.verifiedBudget.verifiedGrandTotal.toLocaleString("en-IN")} Ledger &amp; {workhorse.checklist?.length || 0} Tasks
          </div>
          <div style={{ fontSize: "0.78rem", color: "var(--stone)" }}>
            Submits costed plan to JS math &amp; conflict verifier <ArrowRight size={11} style={{ verticalAlign: "middle" }} />
          </div>
        </div>
        <div className="synthesis-step">
          <div className="act-kicker" style={{ marginBottom: "0.2rem" }}>Step 03 · Devil&apos;s Advocate Verdict</div>
          <div style={{ fontSize: "0.86rem", color: "var(--ivory)", fontWeight: 600 }}>
            Audit {audit.auditScore}/100 · {audit.risks?.length || 0} Mitigated Risks
          </div>
          <div style={{ fontSize: "0.78rem", color: "var(--stone)" }}>
            Executed {correctionCyclesExecuted} revision cycle{correctionCyclesExecuted === 1 ? "" : "s"} prior to sign-off
          </div>
        </div>
      </div>

      <div className="agents-grid">
        {Object.entries(AGENT_META).map(([key, meta]) => {
          const Icon = meta.icon;
          const summary = agentSummaries[key];
          const agentRuns = collaborationTrace.filter((t) => t.agent === key);
          const totalMs = agentRuns.reduce((sum, r) => sum + (r.durationMs || 0), 0);

          return (
            <article key={key} className={`agent-dossier ${meta.cls}`}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.75rem" }}>
                <div>
                  <div className="act-kicker" style={{ marginBottom: "0.2rem" }}>{meta.code}</div>
                  <h4 className="font-display" style={{ fontSize: "1.6rem", fontWeight: 600, color: "var(--ivory)" }}>
                    {meta.name}
                  </h4>
                  <div style={{ fontSize: "0.79rem", color: "var(--stone)" }}>{meta.role}</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", color: "var(--champagne-bright)" }}>
                  <Icon size={16} />
                  <span className="font-mono" style={{ fontSize: "0.74rem" }}>
                    {agentRuns.length} run{agentRuns.length === 1 ? "" : "s"}
                  </span>
                </div>
              </div>

              <div style={{ fontSize: "0.82rem", color: "var(--champagne-bright)" }}>
                {summary.contribution}
              </div>

              <div className="agent-dossier-quote">
                {summary.headline}
              </div>

              <div className="meta-line" style={{ justifyContent: "space-between", marginTop: "auto" }}>
                <span className="font-mono" style={{ fontSize: "0.76rem", color: "var(--ivory)" }}>
                  {summary.stat}
                </span>
                <span className="font-mono" style={{ fontSize: "0.73rem", color: "var(--stone)", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                  <Clock size={11} />
                  <span>{totalMs} ms</span>
                </span>
              </div>

              <div style={{ fontSize: "0.79rem", color: "var(--stone)", paddingTop: "0.55rem", borderTop: "1px solid var(--border-hairline)" }}>
                {summary.extra}
              </div>
            </article>
          );
        })}
      </div>

      <div className="editorial-panel">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.85rem", flexWrap: "wrap", gap: "0.5rem" }}>
          <div>
            <div className="act-kicker" style={{ marginBottom: "0.15rem" }}>Backend Audit Trail</div>
            <strong style={{ fontSize: "0.95rem", color: "var(--ivory)" }}>
              Verified Execution Trace ({collaborationTrace.length} Sequential Steps)
            </strong>
          </div>
          <span className="font-mono" style={{ fontSize: "0.75rem", color: "var(--stone)" }}>
            Engine: {blueprint.model}
          </span>
        </div>

        <div className="trace-list">
          {collaborationTrace.map((entry) => {
            const meta = AGENT_META[entry.agent] || AGENT_META.mastermind;
            const statusClass =
              entry.status === "approved" || entry.status === "completed"
                ? "verified"
                : entry.status === "flagged"
                ? "critical"
                : "warning";

            return (
              <div key={`${entry.step}-${entry.agent}`} className="trace-row">
                <span className="font-mono" style={{ fontSize: "0.76rem", color: "var(--stone)" }}>
                  #{entry.step} · Cycle {entry.cycle}
                </span>
                <span style={{ fontWeight: 600, color: entry.agent === "devilsAdvocate" ? "var(--oxblood-bright)" : "var(--champagne-bright)" }}>
                  {meta.name}
                </span>
                <div>
                  <div style={{ fontWeight: 600, color: "var(--ivory)" }}>{entry.action}</div>
                  <div style={{ fontSize: "0.81rem", color: "var(--ivory-soft)" }}>{entry.summary}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div className={`status-text ${statusClass}`} style={{ justifyContent: "flex-end" }}>
                    {entry.status}
                  </div>
                  <div className="font-mono" style={{ fontSize: "0.71rem", color: "var(--stone)", marginTop: 2 }}>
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
