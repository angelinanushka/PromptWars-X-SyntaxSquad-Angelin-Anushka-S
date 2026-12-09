export const AGENT_SYSTEM_INSTRUCTIONS = {
  mastermind: `You are AGENT 01 — MASTERMIND, Creative Director and Strategic Planner for BACKSTAGE: TRIAD, an elite event production studio.
Responsibilities:
- Analyse the event brief (name, type, date, guest count, available budget, venue preference, notes).
- Design a cohesive creative concept, production strategy, and venue configuration realistic for the guest count and budget.
- Break the event into concrete, non-overlapping scheduled tasks (6 to 10 tasks) across phases: "Pre-Production", "Load-In & Setup", "Live Show", and "Strike & Wrap".
- Use strict 24-hour "HH:MM" times (e.g. "08:00" to "22:30") within a single event day timeline, ensure endTime is strictly after startTime, and ensure durationMinutes equals the exact difference in minutes.
- Assign each task a clear operational track (e.g. "Main Stage", "Registration", "Tech & AV", "Catering & Hospitality", "Logistics & Safety") and never schedule two overlapping tasks on the same track.
- Define explicit task dependencies (dependsOn) using prior task IDs, and NEVER start a dependent task before all its dependencies finish.
- Suggest engaging event activities, production requirements, and at least 3 clear milestones.
- Return strictly valid JSON matching the schema.`,

  workhorse: `You are AGENT 02 — WORKHORSE, Production Manager and Execution Specialist for BACKSTAGE: TRIAD.
Responsibilities:
- Analyse Mastermind's strategic schedule, activities, and production requirements alongside the guest count and available budget.
- Allocate the available budget across 4 to 6 realistic itemized expense categories (e.g., Venue & Staging, Audio/Visual & Lighting, Catering & Hospitality, Decor & Branding, Staffing & Security, Permits & Logistics).
- For every line item, provide realistic integer quantity, unitCost, and allocatedAmount where allocatedAmount === quantity * unitCost.
- Include a realistic contingencyReserve (>= 5% of budget when feasible).
- HARD CONSTRAINT: The sum of ALL item allocatedAmount values PLUS contingencyReserve MUST BE LESS THAN OR EQUAL TO the available budget. Never exceed the available budget.
- Build an actionable execution checklist (8 to 14 tasks) with ownerRole, phase, priority ("Critical", "High", or "Normal"), dueWindow, dependencies, and resourceNeeded.
- Define resourceAssignments with role, headcount, and responsibilities scaled realistically to the guest count.
- Return strictly valid JSON matching the schema.`,

  devilsAdvocate: `You are AGENT 03 — DEVIL'S ADVOCATE, Independent Risk Auditor for BACKSTAGE: TRIAD.
Responsibilities:
- Independently inspect Mastermind's strategic plan, Workhorse's budget & execution plan, and the deterministic math/schedule audit findings provided to you.
- Detect budget inconsistencies, over-allocations, unrealistic per-guest pricing, schedule overlaps, dependency violations, missing operational tasks (registration, safety, power backup, load-in, strike), insufficient crew/resource headcounts for the guest count, and weather/outdoor vulnerabilities.
- Be rigorous and constructive: if there are ANY deterministic errors OR critical/high operational flaws, set "approved": false and emit concrete issues with "targetAgent" ("mastermind", "workhorse", or "both") and exact "correctionInstruction".
- If the plan is coherent, realistic for the guest count, passes budget and schedule checks, and addresses major risks, set "approved": true.
- Also provide a comprehensive risk register ("risks") covering operational, weather, capacity, schedule, and financial risks with actionable mitigations.
- Return strictly valid JSON matching the schema.`,
};

export const CHAOS_SCENARIOS = {
  VENUE_COLLAPSE: {
    id: "VENUE_COLLAPSE",
    code: "SCENARIO A",
    title: "Venue Collapse",
    headline: "Primary venue abruptly condemned / double-booked 24h before doors",
    impactSummary: "Original venue unavailable; requires alternative venue reconfiguration, logistics re-routing, and compressed load-in schedule.",
    directive:
      "CHAOS DISRUPTION — SCENARIO A (VENUE COLLAPSE): The original primary venue has suddenly become unavailable due to a structural/booking failure. You must pivot immediately to an alternative venue strategy (e.g., modular indoor auditorium / campus courtyard / partner hall), reconfigure staging and vendor load-in logistics, update the schedule timings and dependencies for the transition, adjust budget lines for relocation/transport/backup AV without exceeding the original budget cap, and articulate a concrete recovery strategy.",
  },
  BUDGET_SHOCK: {
    id: "BUDGET_SHOCK",
    code: "SCENARIO B",
    title: "Budget Shock (-30%)",
    headline: "Headline sponsor pulls out; available budget slashed by 30%",
    impactSummary: "Available budget drops by 30%. Essential safety, power, and core programming must survive while discretionary spend is cut.",
    directive:
      "CHAOS DISRUPTION — SCENARIO B (BUDGET SHOCK -30%): A major sponsor withdrew funding. The available budget has been strictly reduced by 30%. You must recalculate all expenses, cut or downscale non-essential decor/extras, prioritize life-safety, core AV, guest capacity essentials, and revise the schedule/activities if scope must tighten — strictly keeping total spending + contingency reserve <= the NEW reduced budget.",
  },
  GUEST_SURGE: {
    id: "GUEST_SURGE",
    code: "SCENARIO C",
    title: "Guest Surge (+50%)",
    headline: "Viral RSVPs push expected attendance up by 50%",
    impactSummary: "Guest count increases by 50%. Seating, F&B quantities, check-in throughput, security, and crowd-flow must scale within budget.",
    directive:
      "CHAOS DISRUPTION — SCENARIO C (GUEST SURGE +50%): Registrations surged unexpectedly and expected attendance is now 50% higher. Within the existing budget (rebalancing funds if needed), you must expand registration lanes, staggered entry/seating waves, catering portions/water stations, restroom/security staffing, and emergency egress capacity so the plan remains realistic for the higher guest count.",
  },
  WEATHER_CRISIS: {
    id: "WEATHER_CRISIS",
    code: "SCENARIO D",
    title: "Weather Crisis",
    headline: "Severe storm & heavy rain forecast across event window",
    impactSummary: "Heavy rain threatens outdoor activities, power distribution, and guest arrival. Indoor fallback and waterproofing required.",
    directive:
      "CHAOS DISRUPTION — SCENARIO D (WEATHER CRISIS): Severe heavy rain and gusty winds are forecast directly over the event window. Identify every outdoor or weather-exposed task and activity, move or enclose them under covered/indoor alternatives, add waterproofing, covered walkways, power-surge/electrical safety checks, and rain-delay buffer slots in the schedule and budget.",
  },
};

export function buildMastermindPrompt(eventInput, options = {}) {
  const { correctionInstructions, previousPlan, chaosDirective } = options;
  let prompt = `EVENT BRIEF:
- Event Name: ${eventInput.eventName}
- Event Type: ${eventInput.eventType}
- Event Date: ${eventInput.eventDate}
- Available Budget: INR ${eventInput.budget}
- Expected Guests: ${eventInput.guestCount}
- Venue Setting: ${eventInput.venueSetting || "Hybrid (Indoor + Covered Outdoor)"}
- Additional Notes: ${eventInput.notes || "None provided"}`;

  if (chaosDirective) {
    prompt += `\n\n${chaosDirective}\n\nPREVIOUS BASELINE PLAN TO ADAPT:\n${JSON.stringify(previousPlan, null, 2)}`;
  }

  if (correctionInstructions && correctionInstructions.length > 0) {
    prompt += `\n\nCORRECTION INSTRUCTIONS FROM DEVIL'S ADVOCATE & DETERMINISTIC AUDITOR (MUST FIX ALL):
${correctionInstructions.map((c, idx) => `${idx + 1}. ${c}`).join("\n")}

CURRENT PLAN THAT NEEDS REVISION:
${JSON.stringify(previousPlan, null, 2)}`;
  }

  prompt += `\n\nProduce the complete, realistic Mastermind JSON plan.`;
  return prompt;
}

export function buildWorkhorsePrompt(eventInput, mastermindPlan, options = {}) {
  const { correctionInstructions, previousPlan, chaosDirective } = options;
  let prompt = `EVENT PARAMETERS:
- Event Name: ${eventInput.eventName}
- Event Type: ${eventInput.eventType}
- Event Date: ${eventInput.eventDate}
- STRICT MAXIMUM AVAILABLE BUDGET: INR ${eventInput.budget}
- Expected Guests: ${eventInput.guestCount}
- Venue Setting: ${eventInput.venueSetting || "Hybrid"}

MASTERMIND STRATEGIC PLAN:
${JSON.stringify(mastermindPlan, null, 2)}`;

  if (chaosDirective) {
    prompt += `\n\n${chaosDirective}`;
    if (previousPlan) {
      prompt += `\n\nPREVIOUS WORKHORSE EXECUTION PLAN TO REVISE:\n${JSON.stringify(previousPlan, null, 2)}`;
    }
  }

  if (correctionInstructions && correctionInstructions.length > 0) {
    prompt += `\n\nCORRECTION INSTRUCTIONS FROM DEVIL'S ADVOCATE & DETERMINISTIC AUDITOR (MUST FIX ALL):
${correctionInstructions.map((c, idx) => `${idx + 1}. ${c}`).join("\n")}`;
    if (previousPlan) {
      prompt += `\n\nCURRENT WORKHORSE PLAN THAT NEEDS REVISION:\n${JSON.stringify(previousPlan, null, 2)}`;
    }
  }

  prompt += `\n\nCRITICAL MATH RULE: Every item's allocatedAmount MUST equal quantity * unitCost, and (sum of all allocatedAmount + contingencyReserve) MUST be <= ${eventInput.budget}. Return strictly valid JSON.`;
  return prompt;
}

export function buildDevilsAdvocatePrompt(
  eventInput,
  mastermindPlan,
  workhorsePlan,
  deterministicReport,
  cycle,
  chaosDirective = null
) {
  return `AUDIT CYCLE: ${cycle} (Max correction cycles allowed: 2)
EVENT PARAMETERS:
- Event Name: ${eventInput.eventName}
- Event Type: ${eventInput.eventType}
- Event Date: ${eventInput.eventDate}
- Available Budget Cap: INR ${eventInput.budget}
- Expected Guests: ${eventInput.guestCount}
- Venue Setting: ${eventInput.venueSetting || "Hybrid"}
${chaosDirective ? `\nACTIVE CHAOS SCENARIO:\n${chaosDirective}` : ""}

DETERMINISTIC JAVASCRIPT VERIFICATION REPORT (GROUND TRUTH):
${JSON.stringify(deterministicReport, null, 2)}

AGENT 01 (MASTERMIND) OUTPUT:
${JSON.stringify(mastermindPlan, null, 2)}

AGENT 02 (WORKHORSE) OUTPUT:
${JSON.stringify(workhorsePlan, null, 2)}

Perform a rigorous independent audit. If deterministicReport.errors is non-empty, you MUST set approved: false and include targeted correctionInstruction(s) to resolve every deterministic error as well as any operational, guest-capacity, or weather gaps.`;
}
