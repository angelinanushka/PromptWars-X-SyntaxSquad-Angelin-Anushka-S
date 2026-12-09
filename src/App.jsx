import React, { useEffect, useState } from "react";
import { Layers, AlertTriangle, SlidersHorizontal } from "lucide-react";
import { useScrollProgress } from "./hooks/useScrollStory.js";
import CinematicHUD, { STORY_CHAPTERS } from "./components/CinematicHUD.jsx";
import EntranceHero from "./components/story/EntranceHero.jsx";
import EnterTriadStory from "./components/story/EnterTriadStory.jsx";
import ProductionInMotion from "./components/story/ProductionInMotion.jsx";
import CinematicChaosStage from "./components/story/CinematicChaosStage.jsx";
import TheRecoveryStory from "./components/story/TheRecoveryStory.jsx";
import EventIntake, { NEON_NEXUS_PRESET } from "./components/EventIntake.jsx";
import ProductionDashboard from "./components/ProductionDashboard.jsx";
import AgentTriadPanel from "./components/AgentTriadPanel.jsx";
import ProductionTimeline from "./components/ProductionTimeline.jsx";
import BudgetIntelligence from "./components/BudgetIntelligence.jsx";
import ExecutionChecklist from "./components/ExecutionChecklist.jsx";
import RiskIntelligence from "./components/RiskIntelligence.jsx";
import ExportPanel from "./components/ExportPanel.jsx";

const CHAPTER_IDS = STORY_CHAPTERS.map((c) => c.id);

export default function App() {
  const [eventInput, setEventInput] = useState({ ...NEON_NEXUS_PRESET });
  const [health, setHealth] = useState({ aiConfigured: false, model: "gemini-2.5-flash", checked: false });
  const [executionMode, setExecutionMode] = useState("demo");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [blueprint, setBlueprint] = useState(null);

  const [chaosLoading, setChaosLoading] = useState(false);
  const [chaosError, setChaosError] = useState("");
  const [activeScenario, setActiveScenario] = useState(null);
  const [chaosResult, setChaosResult] = useState(null);
  const [activeView, setActiveView] = useState("revised");

  const [completedTaskIds, setCompletedTaskIds] = useState([]);

  const { pageProgress, activeChapter, scrollY, reducedMotion } = useScrollProgress(CHAPTER_IDS);

  useEffect(() => {
    let active = true;
    fetch("/api/health")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        const aiConfigured = Boolean(data?.aiConfigured);
        setHealth({
          aiConfigured,
          model: data?.model || "gemini-2.5-flash",
          checked: true,
        });
        setExecutionMode(aiConfigured ? "live" : "demo");
      })
      .catch(() => {
        if (!active) return;
        setHealth({ aiConfigured: false, model: "gemini-2.5-flash", checked: true });
        setExecutionMode("demo");
      });
    return () => {
      active = false;
    };
  }, []);

  async function requestOrchestration() {
    const response = await fetch("/api/orchestrate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventInput,
        mode: executionMode,
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.error || "Failed to generate production blueprint.");
    }
    return data;
  }

  async function handleGenerate() {
    setLoading(true);
    setErrorMsg("");
    setChaosResult(null);
    setActiveScenario(null);
    setChaosError("");

    try {
      const data = await requestOrchestration();
      setBlueprint(data);
      setCompletedTaskIds([]);
      setActiveView("original");
      setTimeout(() => {
        document.getElementById("section-triad")?.scrollIntoView({ behavior: "smooth" });
      }, 120);
    } catch (err) {
      setErrorMsg(err.message || "Orchestration request failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleTriggerChaos(scenarioId) {
    setChaosLoading(true);
    setActiveScenario(scenarioId);
    setChaosError("");

    try {
      let baseBlueprint = blueprint;
      if (!baseBlueprint) {
        baseBlueprint = await requestOrchestration();
        setBlueprint(baseBlueprint);
        setCompletedTaskIds([]);
      }

      const response = await fetch("/api/chaos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalBlueprint: baseBlueprint,
          eventInput,
          scenario: scenarioId,
          mode: baseBlueprint.isDemo ? "demo" : executionMode,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Chaos simulation failed.");
      }
      setChaosResult(data);
      setActiveView("revised");
      setTimeout(() => {
        document.getElementById("story-recovery")?.scrollIntoView({ behavior: "smooth" });
      }, 140);
    } catch (err) {
      setChaosError(err.message || "Chaos simulation failed.");
    } finally {
      setChaosLoading(false);
    }
  }

  function handleToggleTask(taskId) {
    setCompletedTaskIds((prev) =>
      prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId]
    );
  }

  const displayedBlueprint =
    chaosResult && activeView === "revised"
      ? chaosResult.revisedBlueprint
      : chaosResult && activeView === "original"
      ? chaosResult.originalBlueprint
      : blueprint;

  return (
    <div className="studio-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-crest">
              <Layers size={20} />
            </div>
            <div>
              <div className="brand-title">BACKSTAGE: TRIAD</div>
              <div className="brand-sub">AI Event Production &amp; Intelligence Studio</div>
            </div>
          </div>

          <div className="topbar-controls">
            {displayedBlueprint ? (
              <span className={`status-pill ${displayedBlueprint.isDemo ? "demo" : "live"}`}>
                <span className="status-dot" />
                {displayedBlueprint.isDemo
                  ? "DEMO MODE — DETERMINISTIC SAMPLE"
                  : `LIVE GEMINI • ${displayedBlueprint.model}`}
              </span>
            ) : (
              <span className={`status-pill ${health.aiConfigured ? "live" : "demo"}`}>
                <span className="status-dot" />
                {!health.checked
                  ? "CHECKING ENGINE..."
                  : health.aiConfigured
                  ? `READY • ${health.model}`
                  : "DEMO MODE READY (NO API KEY)"}
              </span>
            )}

            {chaosResult && (
              <div style={{ display: "flex", gap: "0.35rem" }}>
                <button
                  type="button"
                  className={`btn btn-sm ${activeView === "original" ? "btn-primary" : "btn-secondary"}`}
                  onClick={() => setActiveView("original")}
                >
                  Original
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${activeView === "revised" ? "btn-chaos" : "btn-secondary"}`}
                  onClick={() => setActiveView("revised")}
                >
                  Revised ({chaosResult.scenarioMeta.code})
                </button>
              </div>
            )}

            <a href="#section-studio" className="btn btn-secondary btn-sm no-print">
              <SlidersHorizontal size={13} />
              Studio
            </a>
          </div>
        </div>

        <nav className="section-rail no-print" aria-label="Story & Studio Navigation">
          <div className="section-rail-inner">
            <a className="rail-link" href="#story-entrance">01 Entrance</a>
            <a className="rail-link" href="#story-triad">02 Triad</a>
            <a className="rail-link" href="#story-motion">03 Motion</a>
            <a className="rail-link" href="#story-chaos">04 Chaos</a>
            <a className="rail-link" href="#story-recovery">05 Recovery</a>
            <a className="rail-link" href="#section-studio">06 Studio</a>
            {displayedBlueprint && (
              <>
                <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", padding: "0 0.25rem" }}>|</span>
                <a className="rail-link" href="#section-dashboard">Dashboard</a>
                <a className="rail-link" href="#section-triad">Agents</a>
                <a className="rail-link" href="#section-timeline">Timeline</a>
                <a className="rail-link" href="#section-budget">Budget</a>
                <a className="rail-link" href="#section-checklist">Checklist</a>
                <a className="rail-link" href="#section-risks">Risks</a>
                <a className="rail-link" href="#section-export">Export</a>
              </>
            )}
          </div>
        </nav>
      </header>

      <CinematicHUD
        pageProgress={pageProgress}
        activeChapter={activeChapter}
        hasBlueprint={Boolean(displayedBlueprint)}
        hasChaos={Boolean(chaosResult)}
        isDemo={Boolean(displayedBlueprint?.isDemo ?? !health.aiConfigured)}
      />

      {/* CINEMATIC SCROLLYTELLING CHAPTERS 01–05 */}
      <EntranceHero
        scrollY={scrollY}
        reducedMotion={reducedMotion}
        aiConfigured={health.aiConfigured}
        model={health.model}
      />

      <div className="story-container">
        <EnterTriadStory blueprint={displayedBlueprint} />
        <ProductionInMotion blueprint={displayedBlueprint} />
        <CinematicChaosStage
          hasBlueprint={Boolean(blueprint)}
          onTriggerChaos={handleTriggerChaos}
          chaosLoading={chaosLoading}
          activeScenario={activeScenario}
          chaosError={chaosError}
        />
        <TheRecoveryStory
          chaosResult={chaosResult}
          activeView={activeView}
          onSelectView={setActiveView}
        />
      </div>

      {/* SECTION 06 — ENTER THE PRODUCTION STUDIO */}
      <main id="section-studio" className="studio-main">
        <div className="studio-portal-header" data-reveal="up">
          <div className="section-kicker">SECTION 06 — ENTER THE PRODUCTION STUDIO</div>
          <h2 className="studio-portal-title">Live Command Centre &amp; Blueprint Workspace</h2>
          <p className="section-subtitle">
            Configure your event parameters, run Gemini Triad orchestration, inspect deterministic checks, and export your production call sheet.
          </p>
        </div>

        <EventIntake
          eventInput={eventInput}
          onChange={setEventInput}
          onGenerate={handleGenerate}
          loading={loading}
          aiConfigured={health.aiConfigured}
          executionMode={executionMode}
          onModeChange={setExecutionMode}
          validationError={errorMsg}
        />

        {displayedBlueprint && (
          <>
            {displayedBlueprint.isDemo && (
              <div className="banner warning">
                <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>
                  <strong>DEMO MODE ACTIVE:</strong> Displaying deterministic sample data because live Gemini execution was not selected or <code>GEMINI_API_KEY</code> is not configured on the server. All budget arithmetic and schedule conflict checks are still executed deterministically in JavaScript.
                </span>
              </div>
            )}

            <ProductionDashboard
              blueprint={displayedBlueprint}
              completedTaskIds={completedTaskIds}
            />
            <AgentTriadPanel blueprint={displayedBlueprint} />
            <ProductionTimeline blueprint={displayedBlueprint} />
            <BudgetIntelligence blueprint={displayedBlueprint} />
            <ExecutionChecklist
              blueprint={displayedBlueprint}
              completedTaskIds={completedTaskIds}
              onToggleTask={handleToggleTask}
            />
            <RiskIntelligence blueprint={displayedBlueprint} />
            <ExportPanel blueprint={displayedBlueprint} chaosResult={chaosResult} />
          </>
        )}
      </main>
    </div>
  );
}
