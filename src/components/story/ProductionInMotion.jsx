import React, { useState } from "react";
import { GitCommitHorizontal, Clock, IndianRupee, CheckSquare, ShieldCheck } from "lucide-react";

const ASSEMBLY_STEPS = [
  { id: "tasks", label: "01. Tasks & Dependencies", icon: GitCommitHorizontal },
  { id: "timeline", label: "02. Timeline Tracks", icon: Clock },
  { id: "budget", label: "03. Budget Conduits", icon: IndianRupee },
  { id: "checklist", label: "04. Checklist & Audit", icon: CheckSquare },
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
    <section id="story-motion" className="story-chapter">
      <div className="story-header" data-reveal="up">
        <span className="section-kicker">SECTION 03 — PRODUCTION IN MOTION</span>
        <h2 className="story-title">Precision Assembly: From Concept to Verified Blueprint</h2>
        <p className="story-lead">
          Watch how tasks link by dependency, time tracks align, capital routes into categories, and every line is deterministically checked.{" "}
          <span className="badge" style={{ marginLeft: 4 }}>
            {isLiveData ? `Connected to Live Plan: ${blueprint.eventInput.eventName}` : "Previewing Neon Nexus Schema"}
          </span>
        </p>
      </div>

      <div className="assembly-tabs" data-reveal="up">
        {ASSEMBLY_STEPS.map((st) => {
          const Icon = st.icon;
          return (
            <button
              key={st.id}
              type="button"
              className={`assembly-tab ${activeStage === st.id ? "active" : ""}`}
              onClick={() => setActiveStage(st.id)}
            >
              <Icon size={14} />
              <span>{st.label}</span>
            </button>
          );
        })}
      </div>

      <div className="assembly-stage card" data-reveal="up">
        {activeStage === "tasks" && (
          <div className="assembly-flow-grid">
            {schedule.slice(0, 4).map((task, idx) => (
              <div key={task.id} className="assembly-node" style={{ animationDelay: `${idx * 80}ms` }}>
                <div className="assembly-node-head">
                  <span className="badge violet">{task.id}</span>
                  <span className="font-mono" style={{ fontSize: "0.72rem", color: "var(--gold-bright)" }}>
                    {task.startTime}–{task.endTime}
                  </span>
                </div>
                <div style={{ fontWeight: 600, fontSize: "0.92rem", marginTop: "0.45rem" }}>{task.title}</div>
                <div style={{ fontSize: "0.76rem", color: "var(--text-muted)", marginTop: "0.3rem" }}>
                  Track: {task.track} • Deps: {task.dependsOn?.length ? task.dependsOn.join(", ") : "Root"}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeStage === "timeline" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.7rem" }}>
            {schedule.slice(0, 6).map((task, idx) => {
              const barPct = Math.min(92, 24 + ((idx * 13) % 62));
              return (
                <div key={task.id} className="timeline-kinetic-row">
                  <span className="font-mono" style={{ fontSize: "0.76rem", color: "var(--gold-bright)" }}>
                    {task.startTime}
                  </span>
                  <div className="timeline-kinetic-track">
                    <div
                      className="timeline-kinetic-bar"
                      style={{ width: `${barPct}%`, marginLeft: `${idx * 6}%` }}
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
          <div style={{ display: "flex", flexDirection: "column", gap: "0.8rem" }}>
            {categories.map((cat) => {
              const pct = totalBudget > 0 ? Math.min(100, Math.round((cat.verifiedSubtotal / totalBudget) * 100)) : 20;
              return (
                <div key={cat.name} className="conduit-row">
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.84rem" }}>
                    <span style={{ color: "var(--text-primary)", fontWeight: 600 }}>{cat.name}</span>
                    <span className="font-mono" style={{ color: "var(--gold-bright)" }}>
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
                <div className="assembly-node-head">
                  <span className="badge gold">{item.id}</span>
                  <span className={`badge ${item.priority === "Critical" ? "burgundy" : ""}`}>{item.priority}</span>
                </div>
                <div style={{ fontWeight: 600, fontSize: "0.88rem", marginTop: "0.45rem" }}>{item.task}</div>
                <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.3rem" }}>
                  Owner: {item.ownerRole}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="assembly-footer">
          <span className="badge emerald">
            <ShieldCheck size={12} />
            Deterministic JS Verification Ready
          </span>
          <a href="#section-studio" className="btn btn-secondary btn-sm">
            Inspect Full Specs in Studio ↓
          </a>
        </div>
      </div>
    </section>
  );
}
