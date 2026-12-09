# BACKSTAGE: TRIAD

**The AI Event Production & Intelligence Studio**  
*Three intelligent agents. One unified production system. Zero unnecessary chaos.*

---

## Problem Statement

Event production fails when creative schedules, vendor budgets, and operational risk checks live in disconnected spreadsheets. Single-prompt AI planners frequently hallucinate budgets that exceed caps, schedule overlapping tasks on the same stage, or collapse when unexpected real-world disruptions hit.

**BACKSTAGE: TRIAD** solves this by coordinating three specialized Gemini agents through a real sequential backend orchestration loop—backed by deterministic JavaScript math and schedule conflict verification—plus a live **Chaos Simulation** disaster-recovery engine.

---

## Product Overview

Built for college festivals, fashion shows, workshops, conferences, birthday celebrations, corporate events, and cultural programmes, BACKSTAGE: TRIAD provides:

- **Event Intake & Validation**: Structured event brief with an instant **Neon Nexus College Fest (`₹50,000`, `300 guests`)** preset.
- **Three-Agent Collaboration & Correction Loop**: Mastermind → Workhorse → Devil's Advocate, executing up to 2 real backend correction cycles whenever audit issues or deterministic math/schedule errors are found.
- **Deterministic JavaScript Guardrails**: Independent JS verification of itemized sums, `quantity × unitCost`, budget cap compliance, `HH:MM` intervals, dependency ordering, and same-track overlaps—explicitly separating **AI-Generated Suggestions**, **Deterministically Verified Results**, and **Unresolved Warnings**.
- **Chaos Simulation (The Unexpected Event Engine)**: Stress-tests an existing blueprint against four disruptions (**Venue Collapse**, **Budget Shock -30%**, **Guest Surge +50%**, **Weather Crisis**) while preserving the original plan and generating a detailed **Original vs. Revised** comparison diff.
- **Printable & Portable Export**: Print-ready PDF call sheet (`window.print()`) plus Markdown and JSON downloads.

---

## The Three Agents

| Agent | Role | Core Responsibilities |
| :--- | :--- | :--- |
| **01 — Mastermind** | Creative Director & Strategic Planner | Analyses brief, creates concept & venue configuration, builds non-overlapping `HH:MM` schedule with dependencies (`dependsOn`) and milestones. |
| **02 — Workhorse** | Production Manager & Execution Specialist | Allocates budget across itemized categories (`quantity × unitCost`), enforces contingency reserve, generates owner-assigned execution checklist and crew matrix. |
| **03 — Devil's Advocate** | Independent Risk Auditor | Inspects Mastermind + Workhorse + deterministic audit findings; flags budget, schedule, capacity, weather, and operational gaps with targeted correction instructions. |

---

## Agent Orchestration Workflow

```text
User Brief ──▶ [1] Mastermind (Strategy & Schedule)
                    │
                    ▼
               [2] Workhorse (Budget & Checklist)
                    │
                    ▼
        [3] Deterministic JS Checks (Math, Conflicts, Required Fields)
                    │
                    ▼
        [4] Devil's Advocate (Independent Risk & Viability Audit)
                    │
         ┌──────────┴──────────┐
   Issues Found           Approved & Verified
  (Cycle < 2)                  │
         │                     ▼
         ▼              Final Audited Blueprint
Re-run flagged agent(s)
with correction instructions
```

---

## Chaos Simulation

After generating a blueprint, users can inject any of four hypothetical disaster scenarios:
1. **Scenario A — Venue Collapse**: Primary venue unavailable; forces venue relocation, transport rerouting, and load-in compression.
2. **Scenario B — Budget Shock (-30%)**: Available budget drops by 30%; forces reallocation toward essential safety, power, and core programming.
3. **Scenario C — Guest Surge (+50%)**: Expected attendance rises by 50%; scales registration throughput, catering quantities, and steward ratios.
4. **Scenario D — Weather Crisis**: Heavy rain threatens outdoor activities; relocates outdoor blocks indoors and adds waterproofing/surge safeguards.

---

## Architecture & Tech Stack

- **Frontend**: React 19, Vite 6, custom Dark Academia × Gothic Luxury CSS (`src/styles/studio.css`), Lucide icons, lightweight custom SVG Donut Chart.
- **AI SDK**: Official Google `@google/genai` JavaScript SDK using structured JSON schemas (`responseMimeType: "application/json"`, `responseJsonSchema`).
- **Backend / Serverless**: Vercel-compatible Node serverless endpoints (`api/health.js`, `api/orchestrate.js`, `api/chaos.js`) sharing orchestration logic in `lib/`, seamlessly bridged into Vite dev server via `vite.config.js`.
- **Fallback Safety**: When `GEMINI_API_KEY` is absent, the studio runs in a clearly labelled **DEMO MODE** using deterministic sample generation—never misrepresented as live AI.

---

## Installation & Environment Setup

```bash
git clone <your-repo-url>
cd PromptWars-X-SyntaxSquad-Angelin-Anushka-S
npm install
```

Create a local `.env` file from `.env.example` (never commit `.env`):

```env
GEMINI_API_KEY=your_google_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
```

Run locally:

```bash
npm run dev
```

Run deterministic verification tests:

```bash
npm run check
```

Build for production:

```bash
npm run build
```

---

## Deployment (Vercel)

1. Push the repository to GitHub (ensure `.env` and `node_modules` remain excluded).
2. Import the repository into Vercel (Vite framework preset is auto-detected; `vercel.json` sets `maxDuration: 60` for `api/*.js`).
3. Add `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`) in Vercel Project Settings → Environment Variables.
4. Deploy.
