import React, { useState } from "react";
import { ArrowDown, ArrowRight, Compass } from "lucide-react";
import HERO_STAGE_IMAGE from "../../assets/images/hero_production_stage_1796801339566.jpg";

export default function EntranceHero({ scrollY, reducedMotion, aiConfigured, model }) {
  const [imgFailed, setImgFailed] = useState(false);
  const subtleLift = reducedMotion ? 0 : Math.min(28, scrollY * 0.05);

  return (
    <section id="story-entrance" className="act-brief-hero">
      <div className="hero-frame">
        <div className="hero-editorial-col">
          <div className="act-kicker">
            Act I · The Brief — Intelligent Event Production
          </div>

          <h1 className="hero-display-title">
            The Art of Production, <em>Orchestrated</em> Under Pressure.
          </h1>

          <p className="hero-deck">
            BACKSTAGE: TRIAD is an editorial command center for live event production. Rather than trusting a single-prompt planner, it dispatches three specialized AI minds—backed by deterministic arithmetic and conflict verification—to take your brief from concept to audited call sheet.
          </p>

          <div className="meta-line" aria-label="Engine configuration">
            <span className={aiConfigured ? "status-text verified" : "status-text gold"}>
              {aiConfigured ? `Live Gemini Engine (${model})` : "Demo Mode Ready (Deterministic Sample)"}
            </span>
            <span className="meta-sep" aria-hidden="true">·</span>
            <span>Client-to-Call-Sheet Orchestration</span>
          </div>

          <div className="hero-cta-row">
            <a href="#section-studio" className="btn btn-primary">
              <span>Enter Production Studio</span>
              <ArrowRight size={15} />
            </a>
            <a href="#story-triad" className="hero-text-link">
              <span>Meet the Three Minds</span>
              <ArrowDown size={14} />
            </a>
          </div>
        </div>

        <div className="hero-plate-col">
          <div
            className="editorial-image-frame"
            style={{
              transform: reducedMotion ? "none" : `translate3d(0, ${-subtleLift * 0.35}px, 0)`,
            }}
          >
            {!imgFailed ? (
              <img
                src={HERO_STAGE_IMAGE}
                alt="Architectural theater backstage wings with oxblood drapery and brass stage spotlights"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
              />
            ) : (
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  minHeight: 360,
                  display: "grid",
                  placeItems: "center",
                  padding: "2rem",
                  background:
                    "radial-gradient(circle at 60% 35%, rgba(182,154,105,0.18), rgba(103,31,43,0.22) 55%, #171412 100%)",
                }}
              >
                <div style={{ textAlign: "center", color: "var(--ivory-soft)" }}>
                  <Compass size={32} color="#b69a69" />
                  <div className="font-display" style={{ fontSize: "1.4rem", marginTop: "0.5rem" }}>
                    Backstage Command Stage
                  </div>
                </div>
              </div>
            )}
            <div className="editorial-image-scrim" aria-hidden="true" />
            <div className="editorial-image-overlay">
              <div>
                <div className="act-kicker" style={{ marginBottom: "0.2rem" }}>
                  Plate 01 · Stage &amp; Rigging Architecture
                </div>
                <div style={{ fontSize: "0.84rem", color: "var(--ivory)" }}>
                  Mastermind Strategy · Workhorse Accounting · Devil&apos;s Advocate Audit
                </div>
              </div>
            </div>
          </div>
          <div className="figure-caption">
            Fig. 01 — Every cue, line item, and contingency verified prior to doors open.
          </div>
        </div>
      </div>

      <div className="hero-ledger-strip">
        <div className="hero-ledger-inner">
          <div className="hero-ledger-cell">
            <span className="hero-ledger-num tabular-nums">03</span>
            <span className="hero-ledger-label">Specialized AI agents in sequential collaboration</span>
          </div>
          <div className="hero-ledger-cell">
            <span className="hero-ledger-num tabular-nums">100%</span>
            <span className="hero-ledger-label">Deterministic JS math &amp; conflict verification</span>
          </div>
          <div className="hero-ledger-cell">
            <span className="hero-ledger-num tabular-nums">02 Cycles</span>
            <span className="hero-ledger-label">Automated audit-driven backend revision loops</span>
          </div>
          <div className="hero-ledger-cell">
            <span className="hero-ledger-num tabular-nums">04 Drills</span>
            <span className="hero-ledger-label">Live chaos disruption &amp; reconstruction scenarios</span>
          </div>
        </div>
      </div>
    </section>
  );
}
