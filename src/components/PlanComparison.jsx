import React from "react";
import { GitCompare, ArrowRight, AlertTriangle, ShieldCheck } from "lucide-react";

export default function PlanComparison({
  chaosResult,
  activeView,
  onSelectView,
}) {
  if (!chaosResult) return null;

  const { comparison, originalBlueprint, revisedBlueprint, scenarioMeta } = chaosResult;
  const { budgetImpact, scheduleImpact } = comparison;

  return (
    <section id="section-compare" className="studio-section">
      <div className="section-header">
        <div>
          <div className="section-kicker">Section I • Original vs. Revised Blueprint</div>
          <h2 className="section-title">
            <GitCompare size={22} color="#d6b36a" />
            Chaos Recovery Comparison — {scenarioMeta.code}: {scenarioMeta.title}
          </h2>
          <p className="section-subtitle">{comparison.hypotheticalNotice}</p>
        </div>

        <div className="no-print" style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
          <button
            type="button"
            className={`btn btn-sm ${activeView === "original" ? "btn-primary" : "btn-secondary"}`}
            onClick={() => onSelectView("original")}
          >
            Inspect Original Plan
          </button>
          <button
            type="button"
            className={`btn btn-sm ${activeView === "revised" ? "btn-primary" : "btn-secondary"}`}
            onClick={() => onSelectView("revised")}
          >
            Inspect Revised Plan
          </button>
        </div>
      </div>

      <div className="compare-grid">
        <div className="card">
          <div className="badge" style={{ marginBottom: "0.6rem" }}>ORIGINAL BASELINE</div>
          <h3 style={{ fontSize: "1.35rem", marginBottom: "0.4rem" }}>
            {originalBlueprint.eventInput.eventName}
          </h3>
          <div className="font-mono" style={{ fontSize: "0.82rem", color: "var(--text-silver)" }}>
            Cap: ₹{budgetImpact.originalCap.toLocaleString("en-IN")} • Spend: ₹{budgetImpact.originalAllocated.toLocaleString("en-IN")} • Guests: {originalBlueprint.eventInput.guestCount}
          </div>
          <p style={{ fontSize: "0.83rem", color: "var(--text-silver)", marginTop: "0.6rem" }}>
            {originalBlueprint.mastermind.venueRecommendation}
          </p>
        </div>

        <div className="card" style={{ borderColor: "rgba(217, 70, 104, 0.45)" }}>
          <div className="badge burgundy" style={{ marginBottom: "0.6rem" }}>REVISED RECOVERY PLAN</div>
          <h3 style={{ fontSize: "1.35rem", marginBottom: "0.4rem" }}>
            {revisedBlueprint.eventInput.eventName}
          </h3>
          <div className="font-mono" style={{ fontSize: "0.82rem", color: "var(--gold-bright)" }}>
            Cap: ₹{budgetImpact.revisedCap.toLocaleString("en-IN")} • Spend: ₹{budgetImpact.revisedAllocated.toLocaleString("en-IN")} • Guests: {revisedBlueprint.eventInput.guestCount}
          </div>
          <p style={{ fontSize: "0.83rem", color: "var(--text-silver)", marginTop: "0.6rem" }}>
            {revisedBlueprint.mastermind.venueRecommendation}
          </p>
        </div>
      </div>

      <div className="compare-grid">
        <div className="card">
          <h3 style={{ fontSize: "1.2rem", color: "var(--gold-bright)", marginBottom: "0.55rem" }}>
            What Changed &amp; Why
          </h3>
          <p style={{ margin: "0 0 0.6rem", fontSize: "0.84rem", color: "var(--text-silver)" }}>
            <strong>Trigger:</strong> {comparison.whyItChanged}
          </p>
          <ul style={{ margin: 0, paddingLeft: "1.1rem", fontSize: "0.83rem", color: "var(--text-primary)" }}>
            {comparison.whatChanged.map((item, idx) => (
              <li key={idx} style={{ marginBottom: "0.3rem" }}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="card">
          <h3 style={{ fontSize: "1.2rem", color: "var(--gold-bright)", marginBottom: "0.55rem" }}>
            Recovery Actions Executed
          </h3>
          <ul style={{ margin: 0, paddingLeft: "1.1rem", fontSize: "0.83rem", color: "var(--text-silver)" }}>
            {comparison.recoveryActions.map((act, idx) => (
              <li key={idx} style={{ marginBottom: "0.35rem" }}>{act}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="compare-grid">
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.6rem" }}>
            <h3 style={{ fontSize: "1.2rem" }}>Budget Impact</h3>
            <span className={`badge ${budgetImpact.withinNewCap ? "emerald" : "burgundy"}`}>
              <ShieldCheck size={12} />
              {budgetImpact.withinNewCap ? "Within Revised Cap" : "Cap Exceeded"}
            </span>
          </div>
          <div className="font-mono" style={{ fontSize: "0.82rem", color: "var(--text-silver)", marginBottom: "0.65rem" }}>
            Allocation Delta: {budgetImpact.allocationDelta >= 0 ? "+" : ""}₹{budgetImpact.allocationDelta.toLocaleString("en-IN")} • Reserve: ₹{budgetImpact.originalReserve.toLocaleString("en-IN")} <ArrowRight size={11} style={{ verticalAlign: "middle" }} /> ₹{budgetImpact.revisedReserve.toLocaleString("en-IN")}
          </div>
          {budgetImpact.categoryDeltas.length > 0 ? (
            <ul style={{ margin: 0, paddingLeft: "1.1rem", fontSize: "0.81rem", color: "var(--text-silver)" }}>
              {budgetImpact.categoryDeltas.map((d) => (
                <li key={d.category}>
                  <strong>{d.category}:</strong> ₹{d.originalAmount.toLocaleString("en-IN")} → ₹{d.revisedAmount.toLocaleString("en-IN")} ({d.delta >= 0 ? "+" : ""}₹{d.delta.toLocaleString("en-IN")})
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ margin: 0, fontSize: "0.81rem", color: "var(--text-muted)" }}>
              Category subtotals unchanged.
            </p>
          )}
        </div>

        <div className="card">
          <h3 style={{ fontSize: "1.2rem", marginBottom: "0.55rem" }}>Schedule Impact</h3>
          <div className="font-mono" style={{ fontSize: "0.82rem", color: "var(--text-silver)", marginBottom: "0.55rem" }}>
            Blocks: {scheduleImpact.originalCount} → {scheduleImpact.revisedCount}
          </div>
          <ul style={{ margin: 0, paddingLeft: "1.1rem", fontSize: "0.81rem", color: "var(--text-silver)" }}>
            {scheduleImpact.changes.map((c, idx) => (
              <li key={idx} style={{ marginBottom: "0.3rem" }}>{c}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="compare-grid">
        <div className="card">
          <h3 style={{ fontSize: "1.18rem", color: "#ffb3c4", marginBottom: "0.55rem" }}>
            New Risks Introduced
          </h3>
          {comparison.newRisks.map((r, idx) => (
            <div key={idx} style={{ marginBottom: "0.55rem", fontSize: "0.82rem" }}>
              <strong style={{ color: "var(--text-primary)" }}>{r.title}</strong>{" "}
              <span className="badge burgundy">{r.severity}</span>
              <div style={{ color: "var(--text-silver)", marginTop: 2 }}>{r.mitigation}</div>
            </div>
          ))}
        </div>

        <div className="card">
          <h3 style={{ fontSize: "1.18rem", color: "#f7cf86", marginBottom: "0.55rem" }}>
            Remaining Warnings
          </h3>
          {comparison.remainingWarnings.length === 0 ? (
            <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--text-silver)" }}>
              No remaining critical warnings after recovery cycle.
            </p>
          ) : (
            <ul style={{ margin: 0, paddingLeft: "1.1rem", fontSize: "0.81rem", color: "var(--text-silver)" }}>
              {comparison.remainingWarnings.map((w, idx) => (
                <li key={idx} style={{ marginBottom: "0.3rem" }}>
                  <AlertTriangle size={11} color="#f7cf86" style={{ marginRight: 5, verticalAlign: "middle" }} />
                  {w}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
