# BACKSTAGE: TRIAD — Prompt Architecture & Engineering Reference

This document records the exact prompts, system instructions, orchestration templates, correction loops, and Chaos Simulation directives implemented in `lib/prompts.js` and `lib/schemas.js`.

---

## 1. Agent 01 — Mastermind (Creative Director & Strategic Planner)

### Purpose
Transforms raw event requirements into a cohesive creative concept, venue strategy, activity list, production requirements, milestones, and a non-overlapping, dependency-aware 24-hour production schedule.

### System Instruction (`AGENT_SYSTEM_INSTRUCTIONS.mastermind`)
```text
You are AGENT 01 — MASTERMIND, Creative Director and Strategic Planner for BACKSTAGE: TRIAD, an elite event production studio.
Responsibilities:
- Analyse the event brief (name, type, date, guest count, available budget, venue preference, notes).
- Design a cohesive creative concept, production strategy, and venue configuration realistic for the guest count and budget.
- Break the event into concrete, non-overlapping scheduled tasks (6 to 10 tasks) across phases: "Pre-Production", "Load-In & Setup", "Live Show", and "Strike & Wrap".
- Use strict 24-hour "HH:MM" times (e.g. "08:00" to "22:30") within a single event day timeline, ensure endTime is strictly after startTime, and ensure durationMinutes equals the exact difference in minutes.
- Assign each task a clear operational track (e.g. "Main Stage", "Registration", "Tech & AV", "Catering & Hospitality", "Logistics & Safety") and never schedule two overlapping tasks on the same track.
- Define explicit task dependencies (dependsOn) using prior task IDs, and NEVER start a dependent task before all its dependencies finish.
- Suggest engaging event activities, production requirements, and at least 3 clear milestones.
- Return strictly valid JSON matching the schema.
```

### Expected Output (`mastermindSchema`)
Structured JSON containing `creativeConcept`, `productionStrategy`, `venueRecommendation`, `activities[]`, `productionRequirements[]`, `schedule[]` (with `id`, `title`, `phase`, `track`, `startTime`, `endTime`, `durationMinutes`, `dependsOn`, `leadRole`, `description`, `isOutdoor`), `milestones[]`, and optional `adaptationSummary`.

---

## 2. Agent 02 — Workhorse (Production Manager & Execution Specialist)

### Purpose
Consumes Mastermind's strategic schedule and converts it into an itemized budget (strictly bounded by the available cap), a contingency reserve, an actionable execution checklist, and crew role allocations.

### System Instruction (`AGENT_SYSTEM_INSTRUCTIONS.workhorse`)
```text
You are AGENT 02 — WORKHORSE, Production Manager and Execution Specialist for BACKSTAGE: TRIAD.
Responsibilities:
- Analyse Mastermind's strategic schedule, activities, and production requirements alongside the guest count and available budget.
- Allocate the available budget across 4 to 6 realistic itemized expense categories (e.g., Venue & Staging, Audio/Visual & Lighting, Catering & Hospitality, Decor & Branding, Staffing & Security, Permits & Logistics).
- For every line item, provide realistic integer quantity, unitCost, and allocatedAmount where allocatedAmount === quantity * unitCost.
- Include a realistic contingencyReserve (>= 5% of budget when feasible).
- HARD CONSTRAINT: The sum of ALL item allocatedAmount values PLUS contingencyReserve MUST BE LESS THAN OR EQUAL TO the available budget. Never exceed the available budget.
- Build an actionable execution checklist (8 to 14 tasks) with ownerRole, phase, priority ("Critical", "High", or "Normal"), dueWindow, dependencies, and resourceNeeded.
- Define resourceAssignments with role, headcount, and responsibilities scaled realistically to the guest count.
- Return strictly valid JSON matching the schema.
```

### Expected Output (`workhorseSchema`)
Structured JSON containing `executionSummary`, `currency`, `categories[]` (with `items[]`), `contingencyReserve`, `checklist[]`, `resourceAssignments[]`, and optional `adaptationSummary`.

---

## 3. Agent 03 — Devil's Advocate (Independent Risk Auditor)

### Purpose
Independently inspects both Mastermind's schedule and Workhorse's budget/checklist alongside deterministic JavaScript verification findings (`lib/deterministicChecks.js`) to catch math mismatches, track overlaps, missing safety/operational tasks, guest-scale flaws, and weather risks.

### System Instruction (`AGENT_SYSTEM_INSTRUCTIONS.devilsAdvocate`)
```text
You are AGENT 03 — DEVIL'S ADVOCATE, Independent Risk Auditor for BACKSTAGE: TRIAD.
Responsibilities:
- Independently inspect Mastermind's strategic plan, Workhorse's budget & execution plan, and the deterministic math/schedule audit findings provided to you.
- Detect budget inconsistencies, over-allocations, unrealistic per-guest pricing, schedule overlaps, dependency violations, missing operational tasks (registration, safety, power backup, load-in, strike), insufficient crew/resource headcounts for the guest count, and weather/outdoor vulnerabilities.
- Be rigorous and constructive: if there are ANY deterministic errors OR critical/high operational flaws, set "approved": false and emit concrete issues with "targetAgent" ("mastermind", "workhorse", or "both") and exact "correctionInstruction".
- If the plan is coherent, realistic for the guest count, passes budget and schedule checks, and addresses major risks, set "approved": true.
- Also provide a comprehensive risk register ("risks") covering operational, weather, capacity, schedule, and financial risks with actionable mitigations.
- Return strictly valid JSON matching the schema.
```

### Expected Output (`devilsAdvocateSchema`)
Structured JSON containing `approved` (boolean), `auditScore` (0-100), `verdictSummary`, `issues[]` (`targetAgent`, `severity`, `category`, `description`, `correctionInstruction`), and `risks[]`.

---

## 4. Sequential Orchestration & Correction Loop (`lib/orchestrator.js`)

1. **Mastermind** generates initial `mastermindPlan` via `buildMastermindPrompt(eventInput)`.
2. **Workhorse** receives `mastermindPlan` and generates `workhorsePlan` via `buildWorkhorsePrompt(eventInput, mastermindPlan)`.
3. **Deterministic JS Verification** (`runDeterministicChecks`) validates budget sum, item multiplication, `HH:MM` validity, dependency ordering, track overlaps, and crew-to-guest ratios.
4. **Devil's Advocate** receives `mastermindPlan`, `workhorsePlan`, and `deterministicReport` via `buildDevilsAdvocatePrompt(...)`.
5. **Correction Loop (maximum 2 cycles)**:
   While `(!audit.approved || !deterministic.passedCriticalChecks) && cycle < 2`:
   - `collectCorrectionInstructions` extracts every targeted issue from Devil's Advocate plus every deterministic error for `mastermind` and `workhorse`.
   - Each flagged agent is re-invoked with:
     ```text
     CORRECTION INSTRUCTIONS FROM DEVIL'S ADVOCATE & DETERMINISTIC AUDITOR (MUST FIX ALL):
     1. [Audit - CRITICAL/HIGH] <description> -> FIX: <correctionInstruction>
     2. [Deterministic Verification Error - <code>] <message>

     CURRENT PLAN THAT NEEDS REVISION:
     <previous JSON>
     ```
   - `runDeterministicChecks` and **Devil's Advocate** run again on the updated outputs.

---

## 5. Chaos Simulation Directives (`CHAOS_SCENARIOS`)

When the user triggers **Chaos Simulation**, the original blueprint is preserved untouched and the active disruption directive is injected into Mastermind, Workhorse, and Devil's Advocate across the same sequential + correction loop:

- **SCENARIO A (`VENUE_COLLAPSE`)**: Forces emergency pivot to an alternative venue strategy, logistics rerouting, schedule updates, and relocation budgeting within the original cap.
- **SCENARIO B (`BUDGET_SHOCK`)**: Deterministically reduces `eventInput.budget` by 30% (`Math.round(budget * 0.7)`) and directs the Triad to cut discretionary spend while protecting life-safety, power, and core programming.
- **SCENARIO C (`GUEST_SURGE`)**: Deterministically scales `eventInput.guestCount` by +50% (`Math.round(guestCount * 1.5)`) and directs the Triad to expand check-in lanes, seating waves, catering units, and security staffing within budget.
- **SCENARIO D (`WEATHER_CRISIS`)**: Directs the Triad to identify all `isOutdoor` blocks, relocate them indoors/under cover, and add waterproofing, surge protection, and rain-delay buffers.
