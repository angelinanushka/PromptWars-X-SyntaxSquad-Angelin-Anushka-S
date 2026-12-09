import React from "react";

export const STORY_CHAPTERS = [
  { id: "story-entrance", code: "I", label: "The Brief" },
  { id: "story-triad", code: "II", label: "Three Minds" },
  { id: "section-studio", code: "III", label: "Production" },
  { id: "story-chaos", code: "IV", label: "The Chaos" },
  { id: "story-recovery", code: "V", label: "Reconstruction" },
];

export default function CinematicHUD({ activeChapter }) {
  return (
    <aside className="hud-rail no-print" aria-label="Production Story Acts">
      {STORY_CHAPTERS.map((ch) => {
        const isActive = ch.id === activeChapter;
        return (
          <a
            key={ch.id}
            href={`#${ch.id}`}
            className={`hud-node ${isActive ? "active" : ""}`}
            title={`Act ${ch.code} — ${ch.label}`}
          >
            <span className="hud-node-label">
              Act {ch.code} · {ch.label}
            </span>
            <span className="hud-node-tick" />
          </a>
        );
      })}
    </aside>
  );
}
