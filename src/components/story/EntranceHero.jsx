import React from "react";
import { ArrowDown, Sparkles, SlidersHorizontal } from "lucide-react";

const DUST_MOTES = [
  { left: "12%", top: "24%", size: 4, delay: "0s", tone: "gold" },
  { left: "24%", top: "68%", size: 3, delay: "1.4s", tone: "violet" },
  { left: "38%", top: "18%", size: 5, delay: "0.7s", tone: "gold" },
  { left: "58%", top: "74%", size: 4, delay: "2.1s", tone: "burgundy" },
  { left: "73%", top: "26%", size: 5, delay: "1.1s", tone: "violet" },
  { left: "86%", top: "62%", size: 3, delay: "0.4s", tone: "gold" },
  { left: "91%", top: "36%", size: 4, delay: "2.6s", tone: "gold" },
  { left: "18%", top: "82%", size: 3, delay: "1.9s", tone: "violet" },
];

export default function EntranceHero({ scrollY, reducedMotion, aiConfigured, model }) {
  const parallaxOffset = reducedMotion ? 0 : Math.min(90, scrollY * 0.14);
  const titleOffset = reducedMotion ? 0 : Math.min(50, scrollY * 0.08);

  return (
    <section id="story-entrance" className="entrance-hero">
      {/* Atmospheric Spotlights */}
      <div
        className="spotlight spotlight-left"
        style={{ transform: `translate3d(0, ${parallaxOffset * 0.6}px, 0)` }}
        aria-hidden="true"
      />
      <div
        className="spotlight spotlight-right"
        style={{ transform: `translate3d(0, ${-parallaxOffset * 0.4}px, 0)` }}
        aria-hidden="true"
      />
      <div className="stage-vignette" aria-hidden="true" />

      {/* Lightweight CSS Dust Motes */}
      {!reducedMotion && (
        <div className="motes-layer" aria-hidden="true">
          {DUST_MOTES.map((m, idx) => (
            <span
              key={idx}
              className={`mote mote-${m.tone}`}
              style={{
                left: m.left,
                top: m.top,
                width: m.size,
                height: m.size,
                animationDelay: m.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Z-Depth Backdrop Wordmark */}
      <div
        className="entrance-backdrop-word"
        style={{ transform: `translate3d(0, ${titleOffset}px, 0)` }}
        aria-hidden="true"
      >
        BACKSTAGE
      </div>

      <div className="entrance-inner">
        <div className="entrance-eyebrow" data-reveal="up">
          <Sparkles size={13} />
          <span>SECTION 01 — THE ENTRANCE • {aiConfigured ? `GEMINI (${model})` : "STUDIO READY"}</span>
        </div>

        {/* Centerpiece Geometric Triad Astrolabe SVG */}
        <div
          className="astrolabe-stage"
          style={{ transform: `translate3d(0, ${-parallaxOffset * 0.25}px, 0)` }}
        >
          <svg
            className="astrolabe-svg"
            viewBox="0 0 360 360"
            role="img"
            aria-label="Triad Production Core Emblem"
          >
            <defs>
              <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#d6b36a" stopOpacity="0.32" />
                <stop offset="55%" stopColor="#8b5cf6" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#070609" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="180" cy="180" r="165" fill="url(#coreGlow)" />
            <circle
              cx="180"
              cy="180"
              r="146"
              fill="none"
              stroke="rgba(214,179,106,0.22)"
              strokeWidth="1"
              strokeDasharray="6 8"
              className="astro-ring-slow"
            />
            <circle
              cx="180"
              cy="180"
              r="112"
              fill="none"
              stroke="rgba(139,92,246,0.34)"
              strokeWidth="1.2"
              strokeDasharray="44 14"
              className="astro-ring-reverse"
            />
            <circle
              cx="180"
              cy="180"
              r="76"
              fill="none"
              stroke="rgba(217,70,104,0.34)"
              strokeWidth="1"
            />
            {/* Triad Triangle */}
            <polygon
              points="180,58 286,242 74,242"
              fill="rgba(14, 11, 18, 0.52)"
              stroke="rgba(240, 215, 158, 0.45)"
              strokeWidth="1.25"
            />
            {/* 3 Agent Vertices: Mastermind (Violet), Workhorse (Gold), Devil's Advocate (Burgundy) */}
            <circle cx="180" cy="58" r="8" fill="#8b5cf6" stroke="#e9d8fd" strokeWidth="1.5" />
            <circle cx="286" cy="242" r="8" fill="#d6b36a" stroke="#fff3d1" strokeWidth="1.5" />
            <circle cx="74" cy="242" r="8" fill="#d94668" stroke="#ffd5df" strokeWidth="1.5" />
            <text x="180" y="38" textAnchor="middle" fill="#c4b5fd" fontSize="10" fontFamily="JetBrains Mono, monospace">
              01 MASTERMIND
            </text>
            <text x="296" y="266" textAnchor="middle" fill="#f0d79e" fontSize="10" fontFamily="JetBrains Mono, monospace">
              02 WORKHORSE
            </text>
            <text x="68" y="266" textAnchor="middle" fill="#fda4af" fontSize="10" fontFamily="JetBrains Mono, monospace">
              03 ADVOCATE
            </text>
          </svg>

          <div className="entrance-title-block">
            <h1 className="entrance-title">
              BACKSTAGE<span>: TRIAD</span>
            </h1>
            <p className="entrance-subtitle">
              TRIAD INTELLIGENCE STUDIO — A vision enters the system. Three specialized AI minds plan, finance, audit, and adapt every cue under pressure.
            </p>
          </div>
        </div>

        <div className="entrance-actions" data-reveal="up">
          <a href="#section-studio" className="btn btn-primary">
            <SlidersHorizontal size={15} />
            Enter the Production Studio
          </a>
          <a href="#story-triad" className="btn btn-secondary">
            Explore the Triad Story
          </a>
        </div>

        <a href="#story-triad" className="scroll-cue" aria-label="Scroll to Section 02">
          <span className="font-mono">SCROLL TO AWAKEN THE TRIAD</span>
          <ArrowDown size={16} className="scroll-cue-arrow" />
        </a>
      </div>
    </section>
  );
}
