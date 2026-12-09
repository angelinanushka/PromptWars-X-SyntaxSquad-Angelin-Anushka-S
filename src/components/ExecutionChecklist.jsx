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
    <section id="section-checklist" className="studio-section">
      <div className="section-header">
        <div>
          <div className="section-kicker">Section F • Operational Execution</div>
          <h2 className="section-title">Execution Checklist &amp; Crew Allocation</h2>
          <p className="section-subtitle">
            Interactive task tracking with assigned owners, dependencies, and required resources.
          </p>
        </div>
        <span className="badge gold">
          {completedCount} / {checklist.length} Completed ({pct}%)
        </span>
      </div>

      <div className="card" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <div className="checklist-controls">
          <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
            {phases.map((phase) => (
              <button
                key={phase}
                type="button"
                className={`btn btn-sm ${phaseFilter === phase ? "btn-primary" : "btn-secondary"}`}
                onClick={() => setPhaseFilter(phase)}
              >
                {phase}
              </button>
            ))}
          </div>
          <div className="font-mono" style={{ fontSize: "0.78rem", color: "var(--text-silver)" }}>
            Progress: {pct}%
          </div>
        </div>

        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
          {filtered.map((item) => {
            const done = completedTaskIds.includes(item.id);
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
                <div style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem" }}>
                  <span style={{ color: done ? "var(--emerald)" : "var(--gold)", marginTop: 2 }}>
                    {done ? <CheckSquare size={18} /> : <Square size={18} />}
                  </span>
                  <div>
                    <div
                      style={{
                        fontWeight: 600,
                        textDecoration: done ? "line-through" : "none",
                        color: "var(--text-primary)",
                      }}
                    >
                      {item.task}
                    </div>
                    <div style={{ fontSize: "0.77rem", color: "var(--text-muted)", marginTop: 3 }}>
                      Owner: <strong style={{ color: "var(--text-silver)" }}>{item.ownerRole}</strong> • Resource:{" "}
                      {item.resourceNeeded} • Due: {item.dueWindow}
                      {item.dependencies?.length ? ` • Deps: ${item.dependencies.join(", ")}` : ""}
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "0.35rem", flexShrink: 0, flexWrap: "wrap" }}>
                  <span className={`badge ${item.priority === "Critical" ? "burgundy" : item.priority === "High" ? "amber" : ""}`}>
                    {item.priority}
                  </span>
                  <span className="badge">{item.phase}</span>
                </div>
              </div>
            );
          })}
        </div>

        {resources.length > 0 && (
          <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: "0.95rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontSize: "0.82rem", fontWeight: 600, color: "var(--gold)", marginBottom: "0.6rem" }}>
              <Users size={14} />
              Crew &amp; Responsibility Matrix
            </div>
            <div className="risks-grid">
              {resources.map((res) => (
                <div
                  key={res.role}
                  style={{
                    background: "#0c0a0f",
                    border: "1px solid rgba(255,255,255,0.07)",
                    borderRadius: 9,
                    padding: "0.75rem 0.9rem",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <strong style={{ fontSize: "0.86rem" }}>{res.role}</strong>
                    <span className="badge violet">{res.headcount} staff</span>
                  </div>
                  <ul style={{ margin: "0.45rem 0 0", paddingLeft: "1.05rem", fontSize: "0.78rem", color: "var(--text-silver)" }}>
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
