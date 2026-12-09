import React from "react";
import { ShieldCheck, Sparkles, AlertTriangle, CheckCircle2 } from "lucide-react";

export default function ProductionDashboard({ blueprint, completedTaskIds }) {
  const { eventInput, deterministic, audit, workhorse } = blueprint;
  const vb = deterministic.verifiedBudget;
  const totalChecklist = workhorse.checklist?.length || 0;
  const doneCount = workhorse.checklist?.filter((item) => completedTaskIds.includes(item.id)).length || 0;

  return (
    <section id="section-dashboard" className="studio-section">
      <div className="section-header">
        <div>
          <div className="section-kicker">Section B • Command Telemetry</div>
          <h2 className="section-title">Production Dashboard</h2>
          <p className="section-subtitle">
            {eventInput.eventName} • {eventInput.eventType} • {eventInput.eventDate} • {eventInput.guestCount} guests
          </p>
        </div>
        <span className={`badge ${vb.withinBudget && deterministic.passedCriticalChecks ? "emerald" : "burgundy"}`}>
          <ShieldCheck size={13} />
          {deterministic.passedCriticalChecks ? "Deterministic Checks: PASSED" : "Deterministic Checks: ATTENTION"}
        </span>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Verified Total Spend</div>
          <div className="kpi-value">₹{vb.verifiedGrandTotal.toLocaleString("en-IN")}</div>
          <div className="kpi-meta">
            Cap: ₹{vb.availableBudget.toLocaleString("en-IN")} ({vb.utilizationPercent}% utilized)
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">Schedule &amp; Milestones</div>
          <div className="kpi-value">
            {deterministic.metrics.taskCount} / {deterministic.metrics.milestoneCount}
          </div>
          <div className="kpi-meta">
            {deterministic.scheduleConflicts.length === 0
              ? "Zero track or dependency conflicts"
              : `${deterministic.scheduleConflicts.length} conflict(s) detected`}
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">Execution Readiness</div>
          <div className="kpi-value">
            {doneCount} / {totalChecklist}
          </div>
          <div className="kpi-meta">
            {deterministic.metrics.totalCrewHeadcount} assigned crew • ₹{deterministic.metrics.perGuestBudget}/guest
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">Devil&apos;s Advocate Audit</div>
          <div className="kpi-value">{audit.auditScore} / 100</div>
          <div className="kpi-meta">
            {audit.risks?.length || 0} identified risks • Reserve ₹{vb.contingencyReserve.toLocaleString("en-IN")}
          </div>
        </div>
      </div>

      <div className="provenance-grid">
        <div className="provenance-box ai">
          <div className="badge violet">
            <Sparkles size={12} />
            AI-Generated Suggestions
          </div>
          <ul>
            {deterministic.provenance.aiSuggestions.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="provenance-box verified">
          <div className="badge emerald">
            <CheckCircle2 size={12} />
            Deterministically Verified (JS)
          </div>
          <ul>
            {deterministic.provenance.deterministicallyVerified.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="provenance-box warnings">
          <div className="badge amber">
            <AlertTriangle size={12} />
            Unresolved Warnings ({deterministic.provenance.unresolvedWarnings.length})
          </div>
          {deterministic.provenance.unresolvedWarnings.length === 0 ? (
            <p style={{ margin: "0.55rem 0 0", fontSize: "0.82rem", color: "var(--text-silver)" }}>
              No unresolved deterministic or high-severity warnings remain.
            </p>
          ) : (
            <ul>
              {deterministic.provenance.unresolvedWarnings.slice(0, 4).map((w, idx) => (
                <li key={idx}>{w}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
