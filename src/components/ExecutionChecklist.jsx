import React, { useState } from "react";
import { CheckSquare, Square, Users } from "lucide-react";

export default function ExecutionChecklist({ blueprint, completedTaskIds, onToggleTask }) {
  const [phaseFilter, setPhaseFilter] = useState("ALL");
  const checklist = blueprint.workhorse.checklist || [];
  const resources = blueprint.workhorse.resourceAssignments || [];

  const phases = ["ALL", ...new Set(checklist.map((item) => item.phase).filter(Boolean))];
  const filtered =
    phaseFilter === "ALL" ? checklist : checklist.filter((item) => item.phase === phaseFilter);

  const completedCount = checklist.filter((item) => completedTaskIds.includes(item.id)).length;
  const pct = checklist.length > 0 ? Math.round((completedCount / checklist.length) * 100) : 0;

  return (
    <section id="section-checklist" className="studio-subsection">
      <div className="subsection-header">
        <div>
          <div className="act-kicker">Prepared by Workhorse · Operations</div>
          <h3 className="subsection-title">Execution Checklist &amp; Crew Allocation</h3>
          <p className="subsection-subtitle">
            Interactive task tracking with assigned owners, dependencies, and required crew staffing.
          </p>
        </div>
        <span className="status-text gold tabular-nums">
          {completedCount} / {checklist.length} Completed ({pct}%)
        </span>
      </div>

      <div className="editorial-panel" style={{ display: "flex", flexDirection: "column", gap: "1.15rem" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.85rem", flexWrap: "wrap" }}>
          <div className="segmented-bar" role="tablist" aria-label="Filter checklist by production phase">
            {phases.map((phase) => (
              <button
                key={phase}
                type="button"
                role="tab"
                aria-selected={phaseFilter === phase}
                className={`segmented-btn ${phaseFilter === phase ? "active" : ""}`}
                onClick={() => setPhaseFilter(phase)}
              >
                {phase === "ALL" ? "All Phases" : phase}
              </button>
            ))}
          </div>
          <div className="font-mono" style={{ fontSize: "0.78rem", color: "var(--ivory-soft)" }}>
            Readiness: {pct}%
          </div>
        </div>

        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
          {filtered.map((item) => {
            const done = completedTaskIds.includes(item.id);
            const prioClass =
              item.priority === "Critical" ? "critical" : item.priority === "High" ? "warning" : "muted";

            return (
              <div
                key={item.id}
                role="checkbox"
                aria-checked={done}
                tabIndex={0}
                className={`checklist-row ${done ? "done" : ""}`}
                onClick={() => onToggleTask(item.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onToggleTask(item.id);
                  }
                }}
              >
                <div style={{ display: "flex", alignItems: "flex-start", gap: "0.85rem" }}>
                  <span style={{ color: done ? "var(--sage)" : "var(--champagne)", marginTop: 2 }}>
                    {done ? <CheckSquare size={18} /> : <Square size={18} />}
                  </span>
                  <div>
                    <div
                      style={{
                        fontWeight: 600,
                        textDecoration: done ? "line-through" : "none",
                        color: "var(--ivory)",
                      }}
                    >
                      {item.task}
                    </div>
                    <div className="meta-line" style={{ marginTop: 4, fontSize: "0.78rem" }}>
                      <span>
                        Owner: <strong style={{ color: "var(--ivory-soft)" }}>{item.ownerRole}</strong>
                      </span>
                      <span className="meta-sep">·</span>
                      <span>Resource: {item.resourceNeeded}</span>
                      <span className="meta-sep">·</span>
                      <span>Due: {item.dueWindow}</span>
                      {item.dependencies?.length ? (
                        <>
                          <span className="meta-sep">·</span>
                          <span>Deps: {item.dependencies.join(", ")}</span>
                        </>
                      ) : null}
                    </div>
                  </div>
                </div>
                <div className="meta-line" style={{ flexShrink: 0, fontSize: "0.76rem" }}>
                  <span className={`status-text ${prioClass}`}>{item.priority}</span>
                  <span className="meta-sep">·</span>
                  <span>{item.phase}</span>
                </div>
              </div>
            );
          })}
        </div>

        {resources.length > 0 && (
          <div style={{ borderTop: "1px solid var(--border-hairline)", paddingTop: "1.15rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.84rem", fontWeight: 600, color: "var(--champagne-bright)", marginBottom: "0.75rem" }}>
              <Users size={15} />
              <span>Crew &amp; Responsibility Matrix</span>
            </div>
            <div className="risks-grid">
              {resources.map((res) => (
                <div
                  key={res.role}
                  style={{
                    background: "var(--espresso-inset)",
                    border: "1px solid var(--border-hairline)",
                    borderRadius: "var(--radius-sm)",
                    padding: "0.95rem 1.05rem",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                    <strong style={{ fontSize: "0.88rem", color: "var(--ivory)" }}>{res.role}</strong>
                    <span className="font-mono" style={{ fontSize: "0.76rem", color: "var(--champagne-bright)" }}>
                      {res.headcount} staff
                    </span>
                  </div>
                  <ul style={{ margin: "0.5rem 0 0", paddingLeft: "1.05rem", fontSize: "0.8rem", color: "var(--ivory-soft)" }}>
                    {res.responsibilities?.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
