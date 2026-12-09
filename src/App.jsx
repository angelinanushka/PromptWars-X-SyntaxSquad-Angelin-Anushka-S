import React, { useEffect, useState } from "react";
import { AlertTriangle, ArrowRight } from "lucide-react";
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
    const text = await response.text();
    let data = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = {};
    }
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
        document.getElementById("section-dashboard")?.scrollIntoView({ behavior: "smooth" });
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
      const text = await response.text();
      let data = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        data = {};
      }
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
      {/* 3-Zone Editorial Top Bar Contract */}
      <header className="topbar no-print">
        <div className="topbar-inner">
          <a href="#story-entrance" className="brand-wordmark">
            BACKSTAGE<span>: TRIAD</span>
          </a>

          <nav className="topbar-nav" aria-label="Production Acts">
            {STORY_CHAPTERS.map((ch) => (
              <a
                key={ch.id}
                href={`#${ch.id}`}
                className={`topbar-link ${activeChapter === ch.id ? "active" : ""}`}
              >
                {ch.code}. {ch.label}
              </a>
            ))}
          </nav>

          <div className="topbar-action">
            <a href="#section-create" className="btn btn-primary btn-sm">
              <span>{blueprint ? "Edit Brief" : "Open Studio"}</span>
              <ArrowRight size={14} />
            </a>
          </div>
        </div>

        <div className="reading-progress-track" aria-hidden="true">
          <div
            className="reading-progress-fill"
            style={{ width: `${Math.round(pageProgress * 100)}%` }}
          />
        </div>
      </header>

      <CinematicHUD activeChapter={activeChapter} />

      {/* ACT I — THE BRIEF */}
      <EntranceHero
        scrollY={scrollY}
        reducedMotion={reducedMotion}
        aiConfigured={health.aiConfigured}
        model={health.model}
      />

      <main className="editorial-flow">
        {/* ACT II — THE THREE MINDS */}
        <EnterTriadStory blueprint={displayedBlueprint} />

        {/* ACT III — THE PRODUCTION */}
        <section id="section-studio" className="act-section">
          <div className="act-header" data-reveal="up">
            <div>
              <div className="act-kicker">Act III · The Production</div>
              <h2 className="act-title">Command Studio &amp; Audited Blueprint</h2>
              <p className="act-lead">
                Configure your production constraints below, dispatch the three-agent orchestration loop, and inspect every verified schedule block, itemized expense, checklist task, and risk mitigation.
              </p>
            </div>
            <div className="meta-line" aria-live="polite">
              {displayedBlueprint ? (
                <span className={displayedBlueprint.isDemo ? "status-text warning" : "status-text verified"}>
                  {displayedBlueprint.isDemo
                    ? "Demo Mode · Deterministic Sample"
                    : `Live Gemini · ${displayedBlueprint.model}`}
                </span>
              ) : (
                <span className={health.aiConfigured ? "status-text verified" : "status-text gold"}>
                  {!health.checked
                    ? "Checking engine..."
                    : health.aiConfigured
                    ? `Engine Ready · ${health.model}`
                    : "Demo Mode Ready"}
                </span>
              )}
            </div>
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

          {!displayedBlueprint && <ProductionInMotion blueprint={null} />}

          {displayedBlueprint && (
            <>
              <div className="workspace-jump-strip no-print">
                <nav className="workspace-jump-links" aria-label="Production blueprint sections">
                  <a className="workspace-jump-link" href="#section-dashboard">Dashboard</a>
                  <a className="workspace-jump-link" href="#section-triad">Three Agents</a>
                  <a className="workspace-jump-link" href="#section-timeline">Timeline</a>
                  <a className="workspace-jump-link" href="#section-budget">Budget</a>
                  <a className="workspace-jump-link" href="#section-checklist">Checklist</a>
                  <a className="workspace-jump-link" href="#section-risks">Risks</a>
                  <a className="workspace-jump-link" href="#section-export">Export</a>
                </nav>

                {chaosResult && (
                  <div className="segmented-bar" role="group" aria-label="Switch between Original and Revised blueprint">
                    <button
                      type="button"
                      className={`segmented-btn ${activeView === "original" ? "active" : ""}`}
                      onClick={() => setActiveView("original")}
                    >
                      Original Plan
                    </button>
                    <button
                      type="button"
                      className={`segmented-btn ${activeView === "revised" ? "active-chaos" : ""}`}
                      onClick={() => setActiveView("revised")}
                    >
                      Revised ({chaosResult.scenarioMeta.code})
                    </button>
                  </div>
                )}
              </div>

              {displayedBlueprint.isDemo && (
                <div className="banner warning">
                  <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>
                    <strong>Demo Mode Active:</strong> Displaying deterministic sample data because Demo Mode was selected or <code>GEMINI_API_KEY</code> is unavailable on the server. All budget arithmetic and schedule conflict checks still execute deterministically in JavaScript.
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
            </>
          )}
        </section>

        {/* ACT IV — THE CHAOS */}
        <CinematicChaosStage
          hasBlueprint={Boolean(blueprint)}
          onTriggerChaos={handleTriggerChaos}
          chaosLoading={chaosLoading}
          activeScenario={activeScenario}
          chaosError={chaosError}
        />

        {/* ACT V — THE RECONSTRUCTION */}
        <TheRecoveryStory
          chaosResult={chaosResult}
          activeView={activeView}
          onSelectView={setActiveView}
        />

        {/* DELIVERABLES EXPORT */}
        {displayedBlueprint && (
          <ExportPanel blueprint={displayedBlueprint} chaosResult={chaosResult} />
        )}
      </main>

      <footer className="studio-footer no-print">
        <div className="studio-footer-inner">
          <span className="font-display" style={{ fontSize: "1.05rem", color: "var(--ivory)" }}>
            BACKSTAGE: TRIAD — The Art of Production
          </span>
          <div className="meta-line">
            <span>Mastermind · Workhorse · Devil&apos;s Advocate</span>
            <span className="meta-sep" aria-hidden="true">·</span>
            <span>Deterministic Verification Engine</span>
            <span className="meta-sep" aria-hidden="true">·</span>
            <span>
              Created by{" "}
              <span className="meta-highlight" style={{ letterSpacing: "0.06em" }}>
                ANGELIN ANUSHKA
              </span>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
