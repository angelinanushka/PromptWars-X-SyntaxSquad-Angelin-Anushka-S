import React from "react";
import { ShieldAlert, AlertTriangle, CheckCircle2 } from "lucide-react";

function severityClass(sev) {
  const s = (sev || "").toLowerCase();
  if (s === "critical") return "critical";
  if (s === "high") return "warning";
  if (s === "medium") return "gold";
  return "verified";
}

export default function RiskIntelligence({ blueprint }) {
  const { audit, deterministic } = blueprint;
  const risks = audit.risks || [];
  const detErrors = deterministic.errors || [];
  const detWarnings = deterministic.warnings || [];

  return (
    <section id="section-risks" className="studio-subsection">
      <div className="subsection-header">
        <div>
          <div className="act-kicker">Prepared by Devil&apos;s Advocate · Risk Register</div>
          <h3 className="subsection-title">Risk Intelligence &amp; Mitigations</h3>
          <p className="subsection-subtitle">{audit.verdictSummary}</p>
        </div>
        <span className="status-text critical">
          <ShieldAlert size={15} />
          <span>{risks.length} Operational Risk{risks.length === 1 ? "" : "s"} Catalogued</span>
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
          <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
          <span>All deterministic math, schedule dependency, and structural integrity checks passed cleanly.</span>
        </div>
      )}

      <div className="risks-grid">
        {risks.map((risk) => (
          <article key={risk.id || risk.title} className="editorial-panel" style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <div className="meta-line" style={{ justifyContent: "space-between", width: "100%" }}>
              <span className={`status-text ${severityClass(risk.severity)}`}>
                {(risk.severity || "medium").toUpperCase()} SEVERITY
              </span>
              <span style={{ fontSize: "0.76rem", color: "var(--stone)" }}>
                {risk.category} · {risk.probability} Prob.
              </span>
            </div>

            <h4 className="font-display" style={{ fontSize: "1.35rem", fontWeight: 600, color: "var(--ivory)" }}>
              {risk.title}
            </h4>

            <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--ivory-soft)", lineHeight: 1.55 }}>
              <strong style={{ color: "var(--ivory)" }}>Impact:</strong> {risk.impact}
            </p>

            <div
              style={{
                marginTop: "auto",
                paddingTop: "0.75rem",
                borderTop: "1px solid var(--border-hairline)",
                fontSize: "0.83rem",
                color: "var(--champagne-bright)",
                lineHeight: 1.55,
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
