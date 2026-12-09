import React from "react";
import { ShieldCheck, Sparkles, ArrowDown } from "lucide-react";
import PlanComparison from "../PlanComparison.jsx";

export default function TheRecoveryStory({
  chaosResult,
  activeView,
  onSelectView,
}) {
  return (
    <section id="story-recovery" className="story-chapter">
      <div className="story-header" data-reveal="up">
        <span className="section-kicker">SECTION 05 — THE RECOVERY</span>
        <h2 className="story-title">Resilient Adaptation Under Verification</h2>
        <p className="story-lead">
          Mastermind restructures strategy, Workhorse rebalances capital within the new constraints, and Devil&apos;s Advocate re-audits every dependency.
        </p>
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
        <div className="recovery-standby card" data-reveal="up">
          <div className="recovery-standby-inner">
            <span className="badge emerald">
              <ShieldCheck size={13} />
              RECOVERY CHANNEL STANDBY
            </span>
            <h3 style={{ fontSize: "1.65rem", marginTop: "0.6rem" }}>
              Trigger any Chaos Scenario above to watch the Triad repair the blueprint live.
            </h3>
            <p style={{ color: "var(--text-silver)", fontSize: "0.88rem", maxWidth: "60ch", margin: "0.45rem auto 1rem" }}>
              The comparison diff here will immediately display exact budget deltas, relocated schedule blocks, new risk mitigations, and recovery actions while keeping your original blueprint intact.
            </p>
            <div style={{ display: "flex", justifyContent: "center", gap: "0.75rem", flexWrap: "wrap" }}>
              <a href="#story-chaos" className="btn btn-chaos btn-sm">
                <Sparkles size={14} />
                Select a Chaos Scenario ↑
              </a>
              <a href="#section-studio" className="btn btn-secondary btn-sm">
                <ArrowDown size={14} />
                Proceed to Production Studio
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
