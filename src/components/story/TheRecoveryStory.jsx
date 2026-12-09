import React from "react";
import { ShieldCheck, Flame, ArrowUp } from "lucide-react";
import PlanComparison from "../PlanComparison.jsx";

export default function TheRecoveryStory({
  chaosResult,
  activeView,
  onSelectView,
}) {
  return (
    <section id="story-recovery" className={`act-section${chaosResult ? "" : " no-print"}`}>
      <div className="act-header" data-reveal="up">
        <div>
          <div className="act-kicker">Act V · The Reconstruction</div>
          <h2 className="act-title">Original Blueprint vs. Resilient Adaptation</h2>
          <p className="act-lead">
            Mastermind restructures strategy, Workhorse rebalances capital within the revised constraints, and Devil&apos;s Advocate re-audits every dependency—preserving the original plan for complete side-by-side accountability.
          </p>
        </div>
        {chaosResult && (
          <span className="status-text verified">
            <ShieldCheck size={15} />
            <span>Reconstruction Complete</span>
          </span>
        )}
      </div>

      {chaosResult ? (
        <div data-reveal="up">
          <PlanComparison
            chaosResult={chaosResult}
            activeView={activeView}
            onSelectView={onSelectView}
          />
        </div>
      ) : (
        <div className="recovery-standby" data-reveal="up">
          <div className="status-text verified" style={{ justifyContent: "center" }}>
            <ShieldCheck size={15} />
            <span>Reconstruction Channel Standby</span>
          </div>
          <h3 className="font-display" style={{ fontSize: "1.85rem", fontWeight: 600, marginTop: "0.65rem", color: "var(--ivory)" }}>
            Trigger any Chaos Scenario in Act IV to Inspect the Plan Diff
          </h3>
          <p style={{ color: "var(--ivory-soft)", fontSize: "0.9rem", maxWidth: "60ch", margin: "0.6rem auto 1.4rem", lineHeight: 1.6 }}>
            Once a disruption drill runs, this ledger reveals exact category budget deltas, relocated schedule blocks, newly surfaced operational risks, and a live switch between Original and Revised blueprints.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: "0.85rem", flexWrap: "wrap" }}>
            <a href="#story-chaos" className="btn btn-chaos btn-sm">
              <Flame size={14} />
              <span>Select a Chaos Scenario</span>
              <ArrowUp size={14} />
            </a>
            <a href="#section-studio" className="btn btn-secondary btn-sm">
              <span>Return to Production Brief</span>
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
