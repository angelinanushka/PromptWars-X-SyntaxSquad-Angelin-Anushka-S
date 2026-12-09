import React, { useState } from "react";
import { GitCommitHorizontal, Clock, IndianRupee, CheckSquare, ShieldCheck } from "lucide-react";

const ASSEMBLY_STEPS = [
  { id: "tasks", label: "Tasks & Dependencies", icon: GitCommitHorizontal },
  { id: "timeline", label: "Timeline Tracks", icon: Clock },
  { id: "budget", label: "Budget Conduits", icon: IndianRupee },
  { id: "checklist", label: "Checklist & Audit", icon: CheckSquare },
];

export default function ProductionInMotion({ blueprint }) {
  const [activeStage, setActiveStage] = useState("tasks");

  const schedule = blueprint?.mastermind?.schedule || [
    { id: "T1", title: "Venue Handover & Power Test", track: "Logistics & Safety", startTime: "08:00", endTime: "09:30", dependsOn: [] },
    { id: "T2", title: "Stage Rigging & Soundcheck", track: "Tech & AV", startTime: "09:30", endTime: "12:00", dependsOn: ["T1"] },
    { id: "T4", title: "Doors Open & QR Check-In", track: "Registration", startTime: "13:30", endTime: "15:00", dependsOn: ["T2"] },
    { id: "T5", title: "Opening Production Block", track: "Main Stage", startTime: "15:00", endTime: "17:30", dependsOn: ["T4"] },
  ];

  const categories = blueprint?.deterministic?.verifiedBudget?.categories || [
    { name: "Venue, Staging & Power", verifiedSubtotal: 11040 },
    { name: "Audio, Visual & Lighting", verifiedSubtotal: 12880 },
    { name: "Catering & Hydration", verifiedSubtotal: 11040 },
    { name: "Branding & Staffing", verifiedSubtotal: 11040 },
  ];
  const totalBudget =
    blueprint?.deterministic?.verifiedBudget?.availableBudget || 50000;

  const checklist = blueprint?.workhorse?.checklist || [
    { id: "C1", task: "Lock venue permit & fire clearance", ownerRole: "Site Ops Lead", priority: "Critical" },
    { id: "C2", task: "Confirm AV load & backup generator", ownerRole: "AV Director", priority: "Critical" },
    { id: "C3", task: "Confirm catering guarantee", ownerRole: "Hospitality Lead", priority: "High" },
    { id: "C4", task: "Print QR lane signage & badges", ownerRole: "Registration", priority: "High" },
  ];

  const isLiveData = Boolean(blueprint);

  return (
    <section id="story-motion" className="studio-subsection">
      <div className="subsection-header" data-reveal="up">
        <div>
          <div className="act-kicker">Blueprint Architecture Preview</div>
          <h3 className="subsection-title">Anatomy of a Verified Production</h3>
          <p className="subsection-subtitle">
            {isLiveData
              ? `Synchronized with active blueprint: ${blueprint.eventInput.eventName}.`
              : "Previewing the Neon Nexus schema structure before generating your custom production brief."}
          </p>
        </div>

        <div className="segmented-bar" role="tablist" aria-label="Blueprint anatomy views">
          {ASSEMBLY_STEPS.map((st) => {
            const Icon = st.icon;
            return (
              <button
                key={st.id}
                type="button"
                role="tab"
                aria-selected={activeStage === st.id}
                className={`segmented-btn ${activeStage === st.id ? "active" : ""}`}
                onClick={() => setActiveStage(st.id)}
              >
                <Icon size={14} />
                <span>{st.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="editorial-panel" data-reveal="up" style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
        {activeStage === "tasks" && (
          <div className="assembly-flow-grid">
            {schedule.slice(0, 4).map((task) => (
              <div key={task.id} className="assembly-node">
                <div className="meta-line" style={{ justifyContent: "space-between", width: "100%" }}>
                  <span className="font-mono" style={{ color: "var(--champagne-bright)", fontWeight: 600 }}>
                    {task.id}
                  </span>
                  <span className="font-mono" style={{ fontSize: "0.75rem", color: "var(--ivory-soft)" }}>
                    {task.startTime}–{task.endTime}
                  </span>
                </div>
                <div style={{ fontWeight: 600, fontSize: "0.92rem", color: "var(--ivory)" }}>{task.title}</div>
                <div className="meta-line" style={{ fontSize: "0.76rem" }}>
                  <span>{task.track}</span>
                  <span className="meta-sep">·</span>
                  <span>Deps: {task.dependsOn?.length ? task.dependsOn.join(", ") : "Root"}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeStage === "timeline" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.7rem" }}>
            {schedule.slice(0, 6).map((task, idx) => {
              const barPct = Math.min(88, 26 + ((idx * 12) % 58));
              return (
                <div key={task.id} className="timeline-kinetic-row">
                  <span className="font-mono" style={{ fontSize: "0.76rem", color: "var(--champagne-bright)" }}>
                    {task.startTime}
                  </span>
                  <div className="timeline-kinetic-track">
                    <div
                      className="timeline-kinetic-bar"
                      style={{ width: `${barPct}%`, marginLeft: `${idx * 5}%` }}
                    >
                      <span>{task.id}: {task.title}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeStage === "budget" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
            {categories.map((cat) => {
              const pct = totalBudget > 0 ? Math.min(100, Math.round((cat.verifiedSubtotal / totalBudget) * 100)) : 20;
              return (
                <div key={cat.name} style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.84rem" }}>
                    <span style={{ color: "var(--ivory)", fontWeight: 600 }}>{cat.name}</span>
                    <span className="font-mono" style={{ color: "var(--champagne-bright)" }}>
                      ₹{cat.verifiedSubtotal.toLocaleString("en-IN")} ({pct}%)
                    </span>
                  </div>
                  <div className="conduit-track">
                    <div className="conduit-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeStage === "checklist" && (
          <div className="assembly-flow-grid">
            {checklist.slice(0, 4).map((item) => (
              <div key={item.id} className="assembly-node">
                <div className="meta-line" style={{ justifyContent: "space-between", width: "100%" }}>
                  <span className="font-mono" style={{ color: "var(--champagne-bright)", fontWeight: 600 }}>
                    {item.id}
                  </span>
                  <span className={item.priority === "Critical" ? "status-text critical" : "status-text gold"}>
                    {item.priority}
                  </span>
                </div>
                <div style={{ fontWeight: 600, fontSize: "0.88rem", color: "var(--ivory)" }}>{item.task}</div>
                <div style={{ fontSize: "0.76rem", color: "var(--stone)" }}>
                  Owner: {item.ownerRole}
                </div>
              </div>
            ))}
          </div>
        )}

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "0.75rem",
            paddingTop: "0.9rem",
            borderTop: "1px solid var(--border-hairline)",
          }}
        >
          <span className="status-text verified">
            <ShieldCheck size={14} />
            Deterministic arithmetic &amp; dependency audit enabled
          </span>
          <span className="meta-line" style={{ fontSize: "0.78rem" }}>
            Submit your brief above to generate your complete production dossier.
          </span>
        </div>
      </div>
    </section>
  );
}
