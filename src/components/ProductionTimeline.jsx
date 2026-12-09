import React from "react";
import { Flag, GitBranch, SunMedium, Building2, AlertOctagon } from "lucide-react";

export default function ProductionTimeline({ blueprint }) {
  const { mastermind, deterministic } = blueprint;
  const tasks = deterministic.verifiedSchedule || mastermind.schedule || [];
  const milestones = mastermind.milestones || [];

  return (
    <section id="section-timeline" className="studio-section">
      <div className="section-header">
        <div>
          <div className="section-kicker">Section D • Run of Show</div>
          <h2 className="section-title">Production Timeline &amp; Milestones</h2>
          <p className="section-subtitle">{mastermind.productionStrategy}</p>
        </div>
        <span className={`badge ${deterministic.scheduleConflicts.length === 0 ? "emerald" : "burgundy"}`}>
          {deterministic.scheduleConflicts.length === 0
            ? "Deterministic Dependency & Track Check: Clear"
            : `${deterministic.scheduleConflicts.length} Schedule Conflict(s)`}
        </span>
      </div>

      {milestones.length > 0 && (
        <div className="milestone-strip">
          {milestones.map((m) => (
            <div key={m.id} className="milestone-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <span className="badge gold">
                  <Flag size={11} />
                  {m.id}
                </span>
                <span className="font-mono" style={{ fontSize: "0.8rem", color: "var(--gold-bright)" }}>
                  {m.targetTime}
                </span>
              </div>
              <div style={{ fontWeight: 600, marginTop: "0.45rem", fontSize: "0.94rem" }}>{m.title}</div>
              <div style={{ fontSize: "0.79rem", color: "var(--text-silver)", marginTop: "0.25rem" }}>
                {m.criteria}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="card">
        <div className="timeline-list">
          {tasks.map((task) => (
            <div key={task.id} className={`timeline-item ${task.hasConflict ? "conflict" : ""}`}>
              <div className="timeline-time">
                <div style={{ fontSize: "0.95rem", fontWeight: 600, color: "var(--gold-bright)" }}>
                  {task.startTime} – {task.endTime}
                </div>
                <div style={{ fontSize: "0.74rem", color: "var(--text-muted)", marginTop: 2 }}>
                  {task.durationMinutes} min • {task.id}
                </div>
              </div>

              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.6rem", flexWrap: "wrap" }}>
                  <div style={{ fontWeight: 600, fontSize: "0.98rem" }}>{task.title}</div>
                  <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                    <span className="badge violet">{task.track}</span>
                    <span className="badge">{task.phase}</span>
                    <span className={`badge ${task.isOutdoor ? "amber" : ""}`}>
                      {task.isOutdoor ? <SunMedium size={11} /> : <Building2 size={11} />}
                      {task.isOutdoor ? "Outdoor" : "Indoor"}
                    </span>
                  </div>
                </div>

                <p style={{ margin: "0.4rem 0 0.55rem", fontSize: "0.84rem", color: "var(--text-silver)" }}>
                  {task.description}
                </p>

                <div style={{ display: "flex", alignItems: "center", gap: "0.85rem", flexWrap: "wrap", fontSize: "0.76rem", color: "var(--text-muted)" }}>
                  <span>Lead: <strong style={{ color: "var(--text-primary)" }}>{task.leadRole}</strong></span>
                  <span>
                    <GitBranch size={11} style={{ verticalAlign: "middle", marginRight: 3 }} />
                    Depends on: {task.dependsOn?.length ? task.dependsOn.join(", ") : "None (Start Block)"}
                  </span>
                </div>

                {task.hasConflict && task.conflictReasons?.length > 0 && (
                  <div className="banner error" style={{ marginTop: "0.6rem", padding: "0.5rem 0.75rem" }}>
                    <AlertOctagon size={14} />
                    <span>{task.conflictReasons.join(" • ")}</span>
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
