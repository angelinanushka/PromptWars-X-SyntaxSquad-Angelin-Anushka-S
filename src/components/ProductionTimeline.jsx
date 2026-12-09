import React from "react";
import { Flag, GitBranch, SunMedium, Building2, AlertOctagon, CheckCircle2 } from "lucide-react";

export default function ProductionTimeline({ blueprint }) {
  const { mastermind, deterministic } = blueprint;
  const tasks = deterministic.verifiedSchedule || mastermind.schedule || [];
  const milestones = mastermind.milestones || [];

  return (
    <section id="section-timeline" className="studio-subsection">
      <div className="subsection-header">
        <div>
          <div className="act-kicker">Prepared by Mastermind · Run of Show</div>
          <h3 className="subsection-title">Production Timeline &amp; Milestones</h3>
          <p className="subsection-subtitle">{mastermind.productionStrategy}</p>
        </div>
        <span className={`status-text ${deterministic.scheduleConflicts.length === 0 ? "verified" : "critical"}`}>
          {deterministic.scheduleConflicts.length === 0 ? (
            <>
              <CheckCircle2 size={14} />
              <span>Dependency &amp; Track Check: Clear</span>
            </>
          ) : (
            <>
              <AlertOctagon size={14} />
              <span>{deterministic.scheduleConflicts.length} Schedule Conflict(s)</span>
            </>
          )}
        </span>
      </div>

      {milestones.length > 0 && (
        <div className="milestone-strip">
          {milestones.map((m) => (
            <div key={m.id} className="milestone-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <span className="status-text gold">
                  <Flag size={12} />
                  <span>{m.id}</span>
                </span>
                <span className="font-mono" style={{ fontSize: "0.82rem", color: "var(--champagne-bright)" }}>
                  {m.targetTime}
                </span>
              </div>
              <div style={{ fontWeight: 600, marginTop: "0.45rem", fontSize: "0.96rem", color: "var(--ivory)" }}>
                {m.title}
              </div>
              <div style={{ fontSize: "0.81rem", color: "var(--ivory-soft)", marginTop: "0.25rem" }}>
                {m.criteria}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="editorial-panel">
        <div className="timeline-list">
          {tasks.map((task) => (
            <div key={task.id} className={`timeline-item ${task.hasConflict ? "conflict" : ""}`}>
              <div className="timeline-time">
                <div style={{ fontSize: "0.96rem", fontWeight: 600, color: "var(--champagne-bright)" }}>
                  {task.startTime} – {task.endTime}
                </div>
                <div style={{ fontSize: "0.75rem", color: "var(--stone)", marginTop: 3 }}>
                  {task.durationMinutes} min · {task.id}
                </div>
              </div>

              <div>
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "0.75rem", flexWrap: "wrap" }}>
                  <div style={{ fontWeight: 600, fontSize: "1rem", color: "var(--ivory)" }}>{task.title}</div>
                  <div className="meta-line" style={{ fontSize: "0.77rem" }}>
                    <span className="meta-highlight">{task.track}</span>
                    <span className="meta-sep">·</span>
                    <span>{task.phase}</span>
                    <span className="meta-sep">·</span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "0.28rem", color: task.isOutdoor ? "var(--ochre)" : "var(--ivory-soft)" }}>
                      {task.isOutdoor ? <SunMedium size={12} /> : <Building2 size={12} />}
                      {task.isOutdoor ? "Outdoor" : "Indoor"}
                    </span>
                  </div>
                </div>

                <p style={{ margin: "0.45rem 0 0.6rem", fontSize: "0.86rem", color: "var(--ivory-soft)" }}>
                  {task.description}
                </p>

                <div className="meta-line" style={{ fontSize: "0.77rem" }}>
                  <span>
                    Lead: <strong style={{ color: "var(--ivory)" }}>{task.leadRole}</strong>
                  </span>
                  <span className="meta-sep">·</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                    <GitBranch size={11} />
                    Depends on: {task.dependsOn?.length ? task.dependsOn.join(", ") : "None (Start Block)"}
                  </span>
                </div>

                {task.hasConflict && task.conflictReasons?.length > 0 && (
                  <div className="banner error" style={{ marginTop: "0.65rem", padding: "0.55rem 0.85rem" }}>
                    <AlertOctagon size={14} />
                    <span>{task.conflictReasons.join(" · ")}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
