import React from "react";

export const STORY_CHAPTERS = [
  { id: "story-entrance", code: "01", label: "Entrance" },
  { id: "story-triad", code: "02", label: "The Triad" },
  { id: "story-motion", code: "03", label: "Assembly" },
  { id: "story-chaos", code: "04", label: "Chaos" },
  { id: "story-recovery", code: "05", label: "Recovery" },
  { id: "section-studio", code: "06", label: "Studio" },
];

export default function CinematicHUD({
  pageProgress,
  activeChapter,
  hasBlueprint,
  hasChaos,
  isDemo,
}) {
  const activeMeta =
    STORY_CHAPTERS.find((c) => c.id === activeChapter) || STORY_CHAPTERS[0];
  const pct = Math.round(pageProgress * 100);

  return (
    <>
      {/* Right Vertical Scrubber (Desktop) */}
      <aside className="hud-rail no-print" aria-label="Story Chapters">
        {STORY_CHAPTERS.map((ch) => {
          const isActive = ch.id === activeChapter;
          return (
            <a
              key={ch.id}
              href={`#${ch.id}`}
              className={`hud-node ${isActive ? "active" : ""}`}
              title={`${ch.code} — ${ch.label}`}
            >
              <span className="hud-node-label">
                {ch.code} {ch.label}
              </span>
              <span className="hud-node-dot" />
            </a>
          );
        })}
      </aside>

      {/* Bottom Precision Telemetry Bar */}
      <div className="hud-bottom no-print" role="status" aria-live="polite">
        <div className="hud-bottom-inner">
          <div className="hud-telemetry-left">
            <span className="font-mono hud-tag">
              STAGE {activeMeta.code} / 06 • {activeMeta.label.toUpperCase()}
            </span>
            <span className="hud-sep">•</span>
            <span className="font-mono hud-sub">
              {hasChaos
                ? "RECOVERY PROTOCOL ACTIVE"
                : hasBlueprint
                ? isDemo
                  ? "BLUEPRINT ARMED (DEMO)"
                  : "BLUEPRINT ARMED (GEMINI)"
                : "AWAITING PRODUCTION BRIEF"}
            </span>
          </div>

          <div className="hud-progress-wrap">
            <div className="hud-progress-track">
              <div
                className="hud-progress-fill"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="font-mono hud-pct">{pct}%</span>
          </div>
        </div>
      </div>
    </>
  );
}
