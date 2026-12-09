import React from "react";
import { ShieldCheck, Sparkles, AlertTriangle, CheckCircle2 } from "lucide-react";

export default function ProductionDashboard({ blueprint, completedTaskIds }) {
  const { eventInput, deterministic, audit, workhorse } = blueprint;
  const vb = deterministic.verifiedBudget;
  const totalChecklist = workhorse.checklist?.length || 0;
  const doneCount = workhorse.checklist?.filter((item) => completedTaskIds.includes(item.id)).length || 0;

  return (
    <section id="section-dashboard" className="studio-subsection">
      <div className="print-only-masthead">
        <div className="print-masthead-kicker">
          BACKSTAGE: TRIAD — PRODUCTION CALL SHEET &amp; AUDITED BLUEPRINT
        </div>
        <h1 className="print-masthead-title">{eventInput.eventName}</h1>
        <div className="print-masthead-meta">
          <span>{eventInput.eventType}</span>
          <span>·</span>
          <span>Date: {eventInput.eventDate}</span>
          <span>·</span>
          <span>Venue: {eventInput.venueSetting}</span>
          <span>·</span>
          <span>Guests: {eventInput.guestCount}</span>
          <span>·</span>
          <span>Budget Cap: ₹{vb.availableBudget.toLocaleString("en-IN")}</span>
          <span>·</span>
          <span>{blueprint.isDemo ? "Demo Mode (Deterministic Sample)" : `Live Gemini (${blueprint.model})`}</span>
        </div>
        {eventInput.notes && (
          <p className="print-masthead-notes">Brief Notes: {eventInput.notes}</p>
        )}
      </div>

      <div className="subsection-header">
        <div>
          <div className="act-kicker">Command Summary · Verified Ledger</div>
          <h3 className="subsection-title">Production Dashboard</h3>
          <div className="meta-line" style={{ marginTop: "0.25rem" }}>
            <span className="meta-highlight">{eventInput.eventName}</span>
            <span className="meta-sep" aria-hidden="true">·</span>
            <span>{eventInput.eventType}</span>
            <span className="meta-sep" aria-hidden="true">·</span>
            <span className="tabular-nums">{eventInput.eventDate}</span>
            <span className="meta-sep" aria-hidden="true">·</span>
            <span className="tabular-nums">{eventInput.guestCount} guests</span>
          </div>
        </div>
        <span className={`status-text ${vb.withinBudget && deterministic.passedCriticalChecks ? "verified" : "critical"}`}>
          <ShieldCheck size={15} />
          {deterministic.passedCriticalChecks ? "Deterministic Checks: Passed" : "Deterministic Checks: Attention"}
        </span>
      </div>

      <div className="kpi-grid">
        <div className="kpi-cell">
          <div className="kpi-label">Verified Total Spend</div>
          <div className="kpi-value">₹{vb.verifiedGrandTotal.toLocaleString("en-IN")}</div>
          <div className="kpi-meta tabular-nums">
            Cap ₹{vb.availableBudget.toLocaleString("en-IN")} · {vb.utilizationPercent}% utilized
          </div>
        </div>

        <div className="kpi-cell">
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

        <div className="kpi-cell">
          <div className="kpi-label">Execution Readiness</div>
          <div className="kpi-value">
            {doneCount} / {totalChecklist}
          </div>
          <div className="kpi-meta tabular-nums">
            {deterministic.metrics.totalCrewHeadcount} assigned crew · ₹{deterministic.metrics.perGuestBudget}/guest
          </div>
        </div>

        <div className="kpi-cell">
          <div className="kpi-label">Devil&apos;s Advocate Audit</div>
          <div className="kpi-value">{audit.auditScore} / 100</div>
          <div className="kpi-meta tabular-nums">
            {audit.risks?.length || 0} catalogued risks · Reserve ₹{vb.contingencyReserve.toLocaleString("en-IN")}
          </div>
        </div>
      </div>

      <div className="provenance-grid">
        <div className="provenance-box gold">
          <div className="status-text gold">
            <Sparkles size={14} />
            <span>AI-Generated Proposals</span>
          </div>
          <ul>
            {deterministic.provenance.aiSuggestions.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="provenance-box sage">
          <div className="status-text verified">
            <CheckCircle2 size={14} />
            <span>Deterministically Verified (JS)</span>
          </div>
          <ul>
            {deterministic.provenance.deterministicallyVerified.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="provenance-box ochre">
          <div className="status-text warning">
            <AlertTriangle size={14} />
            <span>Unresolved Advisories ({deterministic.provenance.unresolvedWarnings.length})</span>
          </div>
          {deterministic.provenance.unresolvedWarnings.length === 0 ? (
            <p style={{ margin: "0.7rem 0 0", fontSize: "0.83rem", color: "var(--ivory-soft)" }}>
              No unresolved deterministic or high-severity advisories remain.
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
