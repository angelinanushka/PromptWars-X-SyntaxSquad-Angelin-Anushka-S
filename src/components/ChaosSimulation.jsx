import React from "react";
import { Flame, Building2, TrendingDown, Users, CloudRain, Loader2, ShieldAlert } from "lucide-react";

const SCENARIO_CARDS = [
  {
    id: "VENUE_COLLAPSE",
    code: "SCENARIO A",
    title: "Venue Collapse",
    summary: "Primary venue unavailable; force emergency relocation, vendor rerouting & schedule adaptation.",
    icon: Building2,
  },
  {
    id: "BUDGET_SHOCK",
    code: "SCENARIO B",
    title: "Budget Shock (-30%)",
    summary: "Available budget slashed by 30%; re-prioritise essentials and re-verify arithmetic.",
    icon: TrendingDown,
  },
  {
    id: "GUEST_SURGE",
    code: "SCENARIO C",
    title: "Guest Surge (+50%)",
    summary: "Attendance jumps 50%; scale catering, check-in throughput, seating & crowd safety.",
    icon: Users,
  },
  {
    id: "WEATHER_CRISIS",
    code: "SCENARIO D",
    title: "Weather Crisis",
    summary: "Heavy rain threatens outdoor blocks; relocate indoors, add waterproofing & delay buffers.",
    icon: CloudRain,
  },
];

export default function ChaosSimulation({
  onTriggerChaos,
  chaosLoading,
  activeScenario,
  chaosError,
}) {
  return (
    <section id="section-chaos" className="studio-section">
      <div className="section-header">
        <div>
          <div className="section-kicker">Section H • Signature Stress-Test Feature</div>
          <h2 className="section-title">
            <Flame size={22} color="#d94668" />
            CHAOS SIMULATION — The Unexpected Event Engine
          </h2>
          <p className="section-subtitle">
            Inject an operational disruption. Your original blueprint is preserved while Mastermind, Workhorse, and Devil&apos;s Advocate execute a full recovery cycle.
          </p>
        </div>
      </div>

      <div className="chaos-stage">
        <div className="banner chaos-notice" style={{ marginBottom: "1rem" }}>
          <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            <strong>Hypothetical Simulation Notice:</strong> Scenarios below trigger controlled disaster drills against your plan and never represent real-world incidents.
          </span>
        </div>

        {chaosError && (
          <div className="banner error" style={{ marginBottom: "1rem" }}>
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
                  <span className="badge burgundy">{sc.code}</span>
                  {isRunningThis ? (
                    <Loader2 size={16} className="spin" color="#f0d79e" />
                  ) : (
                    <Icon size={17} color="#f0d79e" />
                  )}
                </div>
                <div style={{ fontFamily: "var(--font-display)", fontSize: "1.3rem", fontWeight: 700, color: "var(--text-primary)" }}>
                  {sc.title}
                </div>
                <div style={{ fontSize: "0.79rem", color: "var(--text-silver)", lineHeight: 1.45 }}>
                  {sc.summary}
                </div>
                <div style={{ marginTop: "auto", paddingTop: "0.35rem", fontSize: "0.75rem", fontFamily: "var(--font-mono)", color: "#ffb3c4" }}>
                  {isRunningThis ? "Triad adapting..." : "Simulate Disruption →"}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
