import React from "react";
import { GitCompare, ArrowRight, AlertTriangle, ShieldCheck, ArrowUpRight } from "lucide-react";

export default function PlanComparison({
  chaosResult,
  activeView,
  onSelectView,
}) {
  if (!chaosResult) return null;

  const { comparison, originalBlueprint, revisedBlueprint, scenarioMeta } = chaosResult;
  const { budgetImpact, scheduleImpact } = comparison;

  return (
    <div id="section-compare" className="studio-subsection">
      <div className="subsection-header">
        <div>
          <div className="act-kicker">Original vs. Revised Ledger · {scenarioMeta.code}</div>
          <h3 className="subsection-title">
            <GitCompare size={20} color="#D8BE90" />
            <span>Reconstruction Diff — {scenarioMeta.title}</span>
          </h3>
          <p className="subsection-subtitle">{comparison.hypotheticalNotice}</p>
        </div>

        <div className="no-print" style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
          <div className="segmented-bar" role="group" aria-label="Select blueprint version to inspect">
            <button
              type="button"
              className={`segmented-btn ${activeView === "original" ? "active" : ""}`}
              onClick={() => onSelectView("original")}
            >
              Inspect Original Plan
            </button>
            <button
              type="button"
              className={`segmented-btn ${activeView === "revised" ? "active-chaos" : ""}`}
              onClick={() => onSelectView("revised")}
            >
              Inspect Revised Plan
            </button>
          </div>
          <a href="#section-dashboard" className="btn btn-secondary btn-sm">
            <span>View Full Dossier</span>
            <ArrowUpRight size={14} />
          </a>
        </div>
      </div>

      <div className="compare-ledger-grid">
        <div className="compare-ledger-col">
          <div className="act-kicker" style={{ color: "var(--stone)", marginBottom: 0 }}>
            01 · Original Baseline Plan
          </div>
          <h4 className="font-display" style={{ fontSize: "1.55rem", fontWeight: 600, color: "var(--ivory)" }}>
            {originalBlueprint.eventInput.eventName}
          </h4>
          <div className="meta-line font-mono" style={{ fontSize: "0.8rem" }}>
            <span>Cap ₹{budgetImpact.originalCap.toLocaleString("en-IN")}</span>
            <span className="meta-sep">·</span>
            <span>Spend ₹{budgetImpact.originalAllocated.toLocaleString("en-IN")}</span>
            <span className="meta-sep">·</span>
            <span>{originalBlueprint.eventInput.guestCount} guests</span>
            <span className="meta-sep">·</span>
            <span>Audit {originalBlueprint.audit?.auditScore ?? "-"}/100</span>
          </div>
          <p style={{ fontSize: "0.85rem", color: "var(--ivory-soft)", margin: "0.25rem 0 0", lineHeight: 1.58 }}>
            {originalBlueprint.mastermind.venueRecommendation}
          </p>
        </div>

        <div className="compare-ledger-col revised">
          <div className="act-kicker" style={{ color: "var(--oxblood-bright)", marginBottom: 0 }}>
            02 · Revised Recovery Plan ({scenarioMeta.code})
          </div>
          <h4 className="font-display" style={{ fontSize: "1.55rem", fontWeight: 600, color: "var(--ivory)" }}>
            {revisedBlueprint.eventInput.eventName}
          </h4>
          <div className="meta-line font-mono" style={{ fontSize: "0.8rem", color: "var(--champagne-bright)" }}>
            <span>Cap ₹{budgetImpact.revisedCap.toLocaleString("en-IN")}</span>
            <span className="meta-sep">·</span>
            <span>Spend ₹{budgetImpact.revisedAllocated.toLocaleString("en-IN")}</span>
            <span className="meta-sep">·</span>
            <span>{revisedBlueprint.eventInput.guestCount} guests</span>
            <span className="meta-sep">·</span>
            <span>Audit {revisedBlueprint.audit?.auditScore ?? "-"}/100</span>
          </div>
          <p style={{ fontSize: "0.85rem", color: "var(--ivory-soft)", margin: "0.25rem 0 0", lineHeight: 1.58 }}>
            {revisedBlueprint.mastermind.venueRecommendation}
          </p>
        </div>
      </div>

      <div className="compare-grid">
        <div className="editorial-panel">
          <div className="act-kicker">Causal Summary</div>
          <h4 className="font-display" style={{ fontSize: "1.4rem", color: "var(--champagne-bright)", marginBottom: "0.65rem" }}>
            What Changed &amp; Why
          </h4>
          <p style={{ margin: "0 0 0.75rem", fontSize: "0.85rem", color: "var(--ivory-soft)" }}>
            <strong style={{ color: "var(--ivory)" }}>Trigger:</strong> {comparison.whyItChanged}
          </p>
          <ul style={{ margin: 0, paddingLeft: "1.1rem", fontSize: "0.84rem", color: "var(--ivory)" }}>
            {comparison.whatChanged.map((item, idx) => (
              <li key={idx} style={{ marginBottom: "0.35rem" }}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="editorial-panel">
          <div className="act-kicker">Triad Response</div>
          <h4 className="font-display" style={{ fontSize: "1.4rem", color: "var(--champagne-bright)", marginBottom: "0.65rem" }}>
            Recovery Actions Executed
          </h4>
          <ul style={{ margin: 0, paddingLeft: "1.1rem", fontSize: "0.84rem", color: "var(--ivory-soft)" }}>
            {comparison.recoveryActions.map((act, idx) => (
              <li key={idx} style={{ marginBottom: "0.4rem" }}>{act}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="compare-grid">
        <div className="editorial-panel">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.65rem", gap: "0.5rem" }}>
            <h4 className="font-display" style={{ fontSize: "1.4rem", color: "var(--ivory)" }}>
              Budget Impact
            </h4>
            <span className={`status-text ${budgetImpact.withinNewCap ? "verified" : "critical"}`}>
              <ShieldCheck size={14} />
              <span>{budgetImpact.withinNewCap ? "Within Revised Cap" : "Cap Exceeded"}</span>
            </span>
          </div>
          <div className="font-mono" style={{ fontSize: "0.81rem", color: "var(--ivory-soft)", marginBottom: "0.8rem" }}>
            Delta: {budgetImpact.allocationDelta >= 0 ? "+" : ""}₹{budgetImpact.allocationDelta.toLocaleString("en-IN")} · Reserve: ₹{budgetImpact.originalReserve.toLocaleString("en-IN")} <ArrowRight size={11} style={{ verticalAlign: "middle" }} /> ₹{budgetImpact.revisedReserve.toLocaleString("en-IN")}
          </div>
          {budgetImpact.categoryDeltas.length > 0 ? (
            <ul style={{ margin: 0, paddingLeft: "1.1rem", fontSize: "0.82rem", color: "var(--ivory-soft)" }}>
              {budgetImpact.categoryDeltas.map((d) => (
                <li key={d.category} style={{ marginBottom: "0.35rem" }}>
                  <strong style={{ color: "var(--ivory)" }}>{d.category}:</strong>{" "}
                  <span className="tabular-nums">
                    ₹{d.originalAmount.toLocaleString("en-IN")} → ₹{d.revisedAmount.toLocaleString("en-IN")} (
                    <span style={{ color: d.delta <= 0 ? "var(--champagne-bright)" : "var(--oxblood-bright)" }}>
                      {d.delta >= 0 ? "+" : ""}₹{d.delta.toLocaleString("en-IN")}
                    </span>
                    )
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--stone)" }}>
              Category subtotals unchanged.
            </p>
          )}
        </div>

        <div className="editorial-panel">
          <h4 className="font-display" style={{ fontSize: "1.4rem", color: "var(--ivory)", marginBottom: "0.65rem" }}>
            Schedule Impact
          </h4>
          <div className="font-mono" style={{ fontSize: "0.81rem", color: "var(--ivory-soft)", marginBottom: "0.75rem" }}>
            Production Blocks: {scheduleImpact.originalCount} → {scheduleImpact.revisedCount}
          </div>
          <ul style={{ margin: 0, paddingLeft: "1.1rem", fontSize: "0.82rem", color: "var(--ivory-soft)" }}>
            {scheduleImpact.changes.map((c, idx) => (
              <li key={idx} style={{ marginBottom: "0.35rem" }}>{c}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="compare-grid">
        <div className="editorial-panel">
          <h4 className="font-display" style={{ fontSize: "1.35rem", color: "var(--oxblood-bright)", marginBottom: "0.65rem" }}>
            New Risks Introduced
          </h4>
          {comparison.newRisks.map((r, idx) => (
            <div key={idx} style={{ marginBottom: "0.75rem", fontSize: "0.83rem", paddingBottom: "0.65rem", borderBottom: idx < comparison.newRisks.length - 1 ? "1px solid var(--border-hairline)" : "none" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "0.5rem" }}>
                <strong style={{ color: "var(--ivory)" }}>{r.title}</strong>
                <span className="status-text critical" style={{ fontSize: "0.72rem" }}>
                  {(r.severity || "high").toUpperCase()}
                </span>
              </div>
              <div style={{ color: "var(--ivory-soft)", marginTop: 4 }}>{r.mitigation}</div>
            </div>
          ))}
        </div>

        <div className="editorial-panel">
          <h4 className="font-display" style={{ fontSize: "1.35rem", color: "var(--ochre)", marginBottom: "0.65rem" }}>
            Remaining Advisories
          </h4>
          {comparison.remainingWarnings.length === 0 ? (
            <p style={{ margin: 0, fontSize: "0.83rem", color: "var(--ivory-soft)" }}>
              No remaining critical warnings after the recovery cycle.
            </p>
          ) : (
            <ul style={{ margin: 0, paddingLeft: "1.1rem", fontSize: "0.82rem", color: "var(--ivory-soft)" }}>
              {comparison.remainingWarnings.map((w, idx) => (
                <li key={idx} style={{ marginBottom: "0.35rem" }}>
                  <AlertTriangle size={12} color="#D19A4E" style={{ marginRight: 6, verticalAlign: "middle" }} />
                  {w}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
