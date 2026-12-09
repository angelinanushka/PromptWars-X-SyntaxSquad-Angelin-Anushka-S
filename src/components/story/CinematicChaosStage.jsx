import React from "react";
import { Flame, Building2, TrendingDown, Users, CloudRain, Loader2, ShieldAlert, AlertOctagon } from "lucide-react";

const SCENARIO_CARDS = [
  {
    id: "VENUE_COLLAPSE",
    code: "SCENARIO A",
    title: "Venue Cancellation",
    detail: "Primary venue abruptly condemned; force emergency relocation, vendor rerouting & schedule adaptation.",
    impactTag: "LOGISTICS + TIMELINE",
    icon: Building2,
  },
  {
    id: "BUDGET_SHOCK",
    code: "SCENARIO B",
    title: "Budget Reduction (-30%)",
    detail: "Headline sponsor pulls funding; slash 30% of budget while protecting life-safety and core show.",
    impactTag: "CAPITAL REALLOCATION",
    icon: TrendingDown,
  },
  {
    id: "GUEST_SURGE",
    code: "SCENARIO C",
    title: "Guest Increase (+50%)",
    detail: "Viral RSVPs push attendance up 50%; expand check-in lanes, F&B units & steward coverage.",
    impactTag: "CAPACITY + THROUGHPUT",
    icon: Users,
  },
  {
    id: "WEATHER_CRISIS",
    code: "SCENARIO D",
    title: "Unexpected Rain",
    detail: "Heavy storm forecast across show window; relocate outdoor tasks indoors & waterproof power.",
    impactTag: "WEATHER CONTINGENCY",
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
  return (
    <section id="story-chaos" className="story-chapter chaos-cinematic-wrap">
      <div className="chaos-cinematic-stage" data-reveal="up">
        <div className="chaos-scanlines" aria-hidden="true" />

        <div className="chaos-top-bar">
          <span className="badge burgundy chaos-pulse-badge">
            <AlertOctagon size={12} />
            SECTION 04 — CHAOS SIMULATION • DISRUPTION PROTOCOL
          </span>
          <span className="font-mono" style={{ fontSize: "0.74rem", color: "#fda4af" }}>
            {hasBlueprint
              ? "BASELINE BLUEPRINT ARMED — SELECT DISRUPTION VECTOR"
              : "AUTO-ARMS BASELINE BRIEF BEFORE RUNNING DISRUPTION"}
          </span>
        </div>

        <div className="chaos-headline-block">
          <h2 className="chaos-cinematic-title">
            <Flame size={28} color="#f43f5e" />
            When Reality Strikes, Static Plans Shatter.
          </h2>
          <p className="story-lead" style={{ maxWidth: "68ch", marginTop: "0.55rem" }}>
            Inject any unexpected crisis below. Your original plan is preserved untouched while Mastermind, Workhorse, and Devil&apos;s Advocate execute a full live recovery cycle.
          </p>
        </div>

        <div className="banner chaos-notice" style={{ marginTop: "1rem" }}>
          <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            <strong>Hypothetical Stress-Test:</strong> Selecting a scenario runs the real backend Chaos Simulation engine against your event brief (never representing a real-world emergency).
          </span>
        </div>

        {chaosError && (
          <div className="banner error" style={{ marginTop: "0.85rem" }}>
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
                    <Icon size={17} color="#fda4af" />
                  )}
                </div>

                <div style={{ fontFamily: "var(--font-display)", fontSize: "1.34rem", fontWeight: 700, color: "var(--text-primary)" }}>
                  {sc.title}
                </div>

                <div style={{ fontSize: "0.79rem", color: "var(--text-silver)", lineHeight: 1.45 }}>
                  {sc.detail}
                </div>

                <div style={{ marginTop: "auto", paddingTop: "0.45rem", display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                  <span className="font-mono" style={{ fontSize: "0.68rem", color: "var(--text-muted)" }}>
                    {sc.impactTag}
                  </span>
                  <span className="font-mono" style={{ fontSize: "0.74rem", color: "#fda4af" }}>
                    {isRunningThis ? "Adapting..." : "Trigger →"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
