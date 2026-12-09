import React from "react";
import { ShieldAlert, AlertTriangle, CheckCircle2 } from "lucide-react";

function severityBadgeClass(sev) {
  const s = (sev || "").toLowerCase();
  if (s === "critical") return "burgundy";
  if (s === "high") return "amber";
  if (s === "medium") return "violet";
  return "emerald";
}

export default function RiskIntelligence({ blueprint }) {
  const { audit, deterministic } = blueprint;
  const risks = audit.risks || [];
  const detErrors = deterministic.errors || [];
  const detWarnings = deterministic.warnings || [];

  return (
    <section id="section-risks" className="studio-section">
      <div className="section-header">
        <div>
          <div className="section-kicker">Section G • Devil&apos;s Advocate Register</div>
          <h2 className="section-title">Risk Intelligence &amp; Mitigations</h2>
          <p className="section-subtitle">{audit.verdictSummary}</p>
        </div>
        <span className="badge burgundy">
          <ShieldAlert size={13} />
          {risks.length} Operational Risk{risks.length === 1 ? "" : "s"} Identified
        </span>
      </div>

      {detErrors.length > 0 && (
        <div className="banner error">
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Deterministic Verification Errors ({detErrors.length}):</strong>
            <ul style={{ margin: "0.35rem 0 0", paddingLeft: "1.1rem" }}>
              {detErrors.map((e, i) => (
                <li key={i}>{e.message}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {detWarnings.length > 0 && (
        <div className="banner warning">
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Deterministic Warnings ({detWarnings.length}):</strong>
            <ul style={{ margin: "0.35rem 0 0", paddingLeft: "1.1rem" }}>
              {detWarnings.map((w, i) => (
                <li key={i}>{w.message}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {detErrors.length === 0 && detWarnings.length === 0 && (
        <div className="banner verified">
          <CheckCircle2 size={18} />
          <span>All deterministic math, schedule dependency, and structural integrity checks passed cleanly.</span>
        </div>
      )}

      <div className="risks-grid">
        {risks.map((risk) => (
          <article key={risk.id || risk.title} className="card" style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.4rem", flexWrap: "wrap" }}>
              <span className={`badge ${severityBadgeClass(risk.severity)}`}>
                {(risk.severity || "medium").toUpperCase()}
              </span>
              <span className="badge">{risk.category} • {risk.probability} Prob.</span>
            </div>
            <h3 style={{ fontSize: "1.18rem", fontWeight: 700, color: "var(--text-primary)" }}>
              {risk.title}
            </h3>
            <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--text-silver)" }}>
              <strong style={{ color: "var(--text-primary)" }}>Impact:</strong> {risk.impact}
            </p>
            <div
              style={{
                marginTop: "auto",
                padding: "0.65rem 0.75rem",
                borderRadius: 8,
                background: "#0b090f",
                border: "1px solid rgba(214, 179, 106, 0.16)",
                fontSize: "0.81rem",
                color: "var(--gold-bright)",
              }}
            >
              <strong>Mitigation:</strong> {risk.mitigation}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
