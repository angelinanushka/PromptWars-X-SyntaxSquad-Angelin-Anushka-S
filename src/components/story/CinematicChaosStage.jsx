import React, { useState } from "react";
import { Flame, Building2, TrendingDown, Users, CloudRain, Loader2, ShieldAlert } from "lucide-react";
import CHAOS_IMAGE from "../../assets/images/chaos_contingency_stage_1796801339393.jpg";

const SCENARIO_CARDS = [
  {
    id: "VENUE_COLLAPSE",
    code: "Scenario A",
    title: "Venue Cancellation",
    detail: "Primary venue abruptly condemned; force emergency relocation, vendor rerouting, and schedule adaptation.",
    impactTag: "Relocate & Reroute",
    icon: Building2,
  },
  {
    id: "BUDGET_SHOCK",
    code: "Scenario B",
    title: "Budget Reduction (-30%)",
    detail: "Headline sponsor withdraws funding; slash 30% of available capital while safeguarding life-safety and core show.",
    impactTag: "-30% Capital Cap",
    icon: TrendingDown,
  },
  {
    id: "GUEST_SURGE",
    code: "Scenario C",
    title: "Unexpected Guest Surge (+50%)",
    detail: "Viral RSVPs push attendance up 50%; scale catering quantities, check-in throughput, and steward coverage.",
    impactTag: "+50% Attendance",
    icon: Users,
  },
  {
    id: "WEATHER_CRISIS",
    code: "Scenario D",
    title: "Unexpected Rain",
    detail: "Heavy storm forecast across show window; relocate outdoor blocks indoors and add electrical waterproofing.",
    impactTag: "Indoor Shift",
    icon: CloudRain,
  },
];

export default function CinematicChaosStage({
  hasBlueprint,
  onTriggerChaos,
  chaosLoading,
  activeScenario,
  chaosError,
}) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section id="story-chaos" className="act-section">
      <div className="act-header" data-reveal="up">
        <div>
          <div className="act-kicker">Act IV · The Chaos</div>
          <h2 className="act-title">When Reality Strikes, Static Plans Shatter.</h2>
          <p className="act-lead">
            Select a hypothetical disruption below. Your original baseline blueprint remains untouched while Mastermind, Workhorse, and Devil&apos;s Advocate execute a full live recovery cycle.
          </p>
        </div>
        <span className="status-text critical">
          <Flame size={15} />
          <span>
            {hasBlueprint
              ? "Baseline Blueprint Armed"
              : "Auto-Arms Baseline Brief on Trigger"}
          </span>
        </span>
      </div>

      <div className="chaos-stage-frame" data-reveal="up">
        <div className="chaos-visual-header">
          {!imgFailed && (
            <img
              src={CHAOS_IMAGE}
              alt="Indoor stone and glass conservatory gala hall during an evening rainstorm"
              className="chaos-visual-bg"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
            />
          )}
          <div className="chaos-visual-scrim" aria-hidden="true" />
          <div className="chaos-visual-content">
            <div className="act-kicker" style={{ color: "var(--oxblood-bright)", marginBottom: 0 }}>
              Disruption Stress-Test Engine
            </div>
            <h3 className="font-display" style={{ fontSize: "clamp(1.65rem, 2.8vw, 2.3rem)", fontWeight: 600, color: "var(--ivory)" }}>
              Inject a Production Crisis to Test Resilience
            </h3>
            <p style={{ margin: 0, maxWidth: "62ch", fontSize: "0.9rem", color: "var(--ivory-soft)" }}>
              Each simulation recalculates schedule dependencies, itemized budget limits, crew ratios, and risk mitigations in real time.
            </p>
          </div>
        </div>

        <div className="chaos-body">
          <div className="banner chaos-notice">
            <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: 2, color: "var(--oxblood-bright)" }} />
            <span>
              <strong>Hypothetical Stress-Test Drill:</strong> Scenarios below execute controlled contingency simulations against your event brief and never represent real-world incidents.
            </span>
          </div>

          {chaosError && (
            <div className="banner error" role="alert">
              <span>{chaosError}</span>
            </div>
          )}

          <div className="chaos-grid">
            {SCENARIO_CARDS.map((sc) => {
              const Icon = sc.icon;
              const isSelected = activeScenario === sc.id;
              const isRunningThis = chaosLoading && isSelected;

              return (
                <button
                  key={sc.id}
                  type="button"
                  className={`chaos-card ${isSelected ? "active" : ""}`}
                  disabled={chaosLoading}
                  onClick={() => onTriggerChaos(sc.id)}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                    <span className="font-mono" style={{ fontSize: "0.72rem", letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--oxblood-bright)" }}>
                      {sc.code}
                    </span>
                    {isRunningThis ? (
                      <Loader2 size={16} className="spin" color="#D8BE90" />
                    ) : (
                      <Icon size={17} color="#D8BE90" />
                    )}
                  </div>

                  <div className="font-display" style={{ fontSize: "1.42rem", fontWeight: 600, color: "var(--ivory)", lineHeight: 1.15 }}>
                    {sc.title}
                  </div>

                  <div style={{ fontSize: "0.81rem", color: "var(--ivory-soft)", lineHeight: 1.5 }}>
                    {sc.detail}
                  </div>

                  <div style={{ marginTop: "auto", paddingTop: "0.65rem", borderTop: "1px solid var(--border-hairline)", display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                    <span className="font-mono" style={{ fontSize: "0.7rem", color: "var(--stone)" }}>
                      {sc.impactTag}
                    </span>
                    <span className="font-mono" style={{ fontSize: "0.74rem", color: "var(--champagne-bright)" }}>
                      {isRunningThis ? "Adapting..." : "Simulate →"}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
