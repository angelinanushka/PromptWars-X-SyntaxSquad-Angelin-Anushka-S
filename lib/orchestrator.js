import { GoogleGenAI } from "@google/genai";
import {
  AGENT_SYSTEM_INSTRUCTIONS,
  CHAOS_SCENARIOS,
  buildDevilsAdvocatePrompt,
  buildMastermindPrompt,
  buildWorkhorsePrompt,
} from "./prompts.js";
import {
  devilsAdvocateSchema,
  mastermindSchema,
  workhorseSchema,
} from "./schemas.js";
import { runDeterministicChecks } from "./deterministicChecks.js";
import { buildDemoBlueprint, buildDemoChaosResponse } from "./demoData.js";

const DEFAULT_MODEL = "gemini-2.5-flash";

const PLACEHOLDER_KEY_PATTERNS = [
  /^(your_|my_gemini|placeholder|changeme|insert_|replace_|example|dummy|test_key)/i,
  /^gemini_api_key$/i,
  /^api_key$/i,
  /^\.+$/,
  /^x+$/i,
];

export function getGeminiRuntimeStatus() {
  const apiKey = String(process.env.GEMINI_API_KEY || "").trim();
  const model = String(process.env.GEMINI_MODEL || "").trim() || DEFAULT_MODEL;
  const isPlaceholder =
    !apiKey ||
    apiKey.length < 12 ||
    PLACEHOLDER_KEY_PATTERNS.some((re) => re.test(apiKey));

  return {
    configured: !isPlaceholder,
    apiKey: isPlaceholder ? "" : apiKey,
    model,
  };
}

function createGeminiClient(apiKey) {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

export function validateEventInput(raw) {
  const errors = [];
  const eventName = String(raw?.eventName || "").trim();
  const eventType = String(raw?.eventType || "").trim();
  const eventDate = String(raw?.eventDate || "").trim();
  const budget = Number(raw?.budget);
  const guestCount = Number(raw?.guestCount);
  const venueSetting = String(raw?.venueSetting || "Hybrid (Indoor + Covered Outdoor)").trim();
  const notes = String(raw?.notes || "").trim();

  if (!eventName || eventName.length < 2) {
    errors.push("Event name must be at least 2 characters.");
  }
  if (!eventType) {
    errors.push("Event type is required.");
  }
  if (!eventDate) {
    errors.push("Event date is required.");
  }
  if (!Number.isFinite(budget) || budget < 1000) {
    errors.push("Available budget must be at least INR 1,000.");
  }
  if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 500000) {
    errors.push("Expected guest count must be a whole number between 1 and 500,000.");
  }

  return {
    valid: errors.length === 0,
    errors,
    cleaned: {
      eventName: eventName.slice(0, 120),
      eventType: eventType.slice(0, 80),
      eventDate: eventDate.slice(0, 32),
      budget: Math.round(budget),
      guestCount: Math.round(guestCount),
      venueSetting: venueSetting.slice(0, 100),
      notes: notes.slice(0, 600),
    },
  };
}

function safeParseModelJson(rawText, agentLabel) {
  if (!rawText || typeof rawText !== "string") {
    throw new Error(`${agentLabel} returned an empty response.`);
  }
  let cleaned = rawText.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  }
  try {
    return JSON.parse(cleaned);
  } catch (err) {
    throw new Error(`${agentLabel} returned malformed JSON: ${err.message}`);
  }
}

function isTransientGeminiError(err) {
  const status = Number(err?.statusCode || err?.status || 0);
  const msg = String(err?.message || "");
  if (status === 503 || status === 504 || status === 502) return true;
  if (/ECONNRESET|ETIMEDOUT|EAI_AGAIN|fetch failed|UNAVAILABLE/i.test(msg)) return true;
  return false;
}

async function callGeminiAgent({
  ai,
  model,
  agentLabel,
  systemInstruction,
  userPrompt,
  responseJsonSchema,
}) {
  const started = Date.now();
  let lastErr;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: userPrompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseJsonSchema,
          temperature: 0.35,
        },
      });
      const data = safeParseModelJson(response.text, agentLabel);
      return {
        data,
        durationMs: Date.now() - started,
        model,
      };
    } catch (err) {
      lastErr = err;
      if (!isTransientGeminiError(err) || attempt === 2) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
    }
  }
  throw lastErr;
}

function collectCorrectionInstructions(auditResult, deterministicReport, target) {
  const instructions = [];
  const auditIssues = Array.isArray(auditResult?.issues) ? auditResult.issues : [];
  for (const issue of auditIssues) {
    if (issue.targetAgent === target || issue.targetAgent === "both") {
      instructions.push(`[Audit - ${issue.severity?.toUpperCase() || "HIGH"}] ${issue.description} -> FIX: ${issue.correctionInstruction}`);
    }
  }
  const detErrors = Array.isArray(deterministicReport?.errors) ? deterministicReport.errors : [];
  for (const err of detErrors) {
    if (err.targetAgent === target || !err.targetAgent) {
      instructions.push(`[Deterministic Verification Error - ${err.code}] ${err.message}`);
    }
  }
  return instructions;
}

async function executeTriadLoop({
  ai,
  model,
  eventInput,
  chaosDirective = null,
  baselineMastermind = null,
  baselineWorkhorse = null,
}) {
  const trace = [];
  let stepNumber = 0;

  // STEP 1: AGENT 01 — MASTERMIND
  stepNumber += 1;
  const mastermindCall = await callGeminiAgent({
    ai,
    model,
    agentLabel: "Agent 01 (Mastermind)",
    systemInstruction: AGENT_SYSTEM_INSTRUCTIONS.mastermind,
    userPrompt: buildMastermindPrompt(eventInput, {
      chaosDirective,
      previousPlan: baselineMastermind,
    }),
    responseJsonSchema: mastermindSchema,
  });
  let mastermindPlan = mastermindCall.data;
  trace.push({
    step: stepNumber,
    cycle: 0,
    agent: "mastermind",
    action: chaosDirective ? "Chaos Strategic Revision" : "Initial Strategic Plan",
    status: "completed",
    durationMs: mastermindCall.durationMs,
    model,
    summary: `Scheduled ${mastermindPlan.schedule?.length || 0} tasks, ${mastermindPlan.milestones?.length || 0} milestones.`,
  });

  // STEP 2: AGENT 02 — WORKHORSE
  stepNumber += 1;
  const workhorseCall = await callGeminiAgent({
    ai,
    model,
    agentLabel: "Agent 02 (Workhorse)",
    systemInstruction: AGENT_SYSTEM_INSTRUCTIONS.workhorse,
    userPrompt: buildWorkhorsePrompt(eventInput, mastermindPlan, {
      chaosDirective,
      previousPlan: baselineWorkhorse,
    }),
    responseJsonSchema: workhorseSchema,
  });
  let workhorsePlan = workhorseCall.data;
  let deterministic = runDeterministicChecks(eventInput, mastermindPlan, workhorsePlan);
  trace.push({
    step: stepNumber,
    cycle: 0,
    agent: "workhorse",
    action: chaosDirective ? "Chaos Budget & Checklist Reallocation" : "Initial Budget & Checklist Plan",
    status: deterministic.verifiedBudget.withinBudget ? "completed" : "needs_audit",
    durationMs: workhorseCall.durationMs,
    model,
    summary: `Allocated INR ${deterministic.verifiedBudget.verifiedGrandTotal.toLocaleString("en-IN")} / INR ${eventInput.budget.toLocaleString("en-IN")} (${workhorsePlan.checklist?.length || 0} tasks).`,
  });

  // STEP 3: AGENT 03 — DEVIL'S ADVOCATE (CYCLE 0)
  stepNumber += 1;
  const auditCall0 = await callGeminiAgent({
    ai,
    model,
    agentLabel: "Agent 03 (Devil's Advocate)",
    systemInstruction: AGENT_SYSTEM_INSTRUCTIONS.devilsAdvocate,
    userPrompt: buildDevilsAdvocatePrompt(
      eventInput,
      mastermindPlan,
      workhorsePlan,
      deterministic,
      0,
      chaosDirective
    ),
    responseJsonSchema: devilsAdvocateSchema,
  });
  let audit = auditCall0.data;
  deterministic = runDeterministicChecks(eventInput, mastermindPlan, workhorsePlan, audit);

  const cycle0Passed = Boolean(audit.approved) && deterministic.passedCriticalChecks;
  trace.push({
    step: stepNumber,
    cycle: 0,
    agent: "devilsAdvocate",
    action: "Independent Audit (Cycle 0)",
    status: cycle0Passed ? "approved" : "flagged",
    durationMs: auditCall0.durationMs,
    model,
    summary: `Score ${audit.auditScore}/100 • ${audit.issues?.length || 0} AI flags • ${deterministic.errors.length} deterministic errors.`,
    issuesFlagged: audit.issues || [],
  });

  // STEP 4: CORRECTION CYCLES (MAX 2)
  let cycle = 0;
  while ((!audit.approved || !deterministic.passedCriticalChecks) && cycle < 2) {
    cycle += 1;
    const mastermindFixes = collectCorrectionInstructions(audit, deterministic, "mastermind");
    const workhorseFixes = collectCorrectionInstructions(audit, deterministic, "workhorse");

    // Ensure at least one relevant agent runs if audit rejected without explicit target
    const mustReviseMastermind = mastermindFixes.length > 0;
    const mustReviseWorkhorse =
      workhorseFixes.length > 0 ||
      mustReviseMastermind ||
      (!deterministic.passedCriticalChecks && deterministic.errors.length > 0);

    if (mustReviseMastermind) {
      stepNumber += 1;
      const revisedM = await callGeminiAgent({
        ai,
        model,
        agentLabel: `Agent 01 (Mastermind Cycle ${cycle})`,
        systemInstruction: AGENT_SYSTEM_INSTRUCTIONS.mastermind,
        userPrompt: buildMastermindPrompt(eventInput, {
          correctionInstructions: mastermindFixes,
          previousPlan: mastermindPlan,
          chaosDirective,
        }),
        responseJsonSchema: mastermindSchema,
      });
      mastermindPlan = revisedM.data;
      trace.push({
        step: stepNumber,
        cycle,
        agent: "mastermind",
        action: `Correction Generation (Cycle ${cycle})`,
        status: "completed",
        durationMs: revisedM.durationMs,
        model,
        summary: `Applied ${mastermindFixes.length} correction instruction(s); revised to ${mastermindPlan.schedule?.length || 0} scheduled blocks.`,
      });
    }

    if (mustReviseWorkhorse) {
      stepNumber += 1;
      const effectiveWorkhorseFixes =
        workhorseFixes.length > 0
          ? workhorseFixes
          : ["Align budget categories, resources, and checklist with Mastermind's revised schedule."];
      const revisedW = await callGeminiAgent({
        ai,
        model,
        agentLabel: `Agent 02 (Workhorse Cycle ${cycle})`,
        systemInstruction: AGENT_SYSTEM_INSTRUCTIONS.workhorse,
        userPrompt: buildWorkhorsePrompt(eventInput, mastermindPlan, {
          correctionInstructions: effectiveWorkhorseFixes,
          previousPlan: workhorsePlan,
          chaosDirective,
        }),
        responseJsonSchema: workhorseSchema,
      });
      workhorsePlan = revisedW.data;
      deterministic = runDeterministicChecks(eventInput, mastermindPlan, workhorsePlan);
      trace.push({
        step: stepNumber,
        cycle,
        agent: "workhorse",
        action: `Correction Generation (Cycle ${cycle})`,
        status: deterministic.verifiedBudget.withinBudget ? "completed" : "needs_audit",
        durationMs: revisedW.durationMs,
        model,
        summary: `Revised allocation to INR ${deterministic.verifiedBudget.verifiedGrandTotal.toLocaleString("en-IN")} / INR ${eventInput.budget.toLocaleString("en-IN")}.`,
      });
    }

    stepNumber += 1;
    const reAudit = await callGeminiAgent({
      ai,
      model,
      agentLabel: `Agent 03 (Devil's Advocate Cycle ${cycle})`,
      systemInstruction: AGENT_SYSTEM_INSTRUCTIONS.devilsAdvocate,
      userPrompt: buildDevilsAdvocatePrompt(
        eventInput,
        mastermindPlan,
        workhorsePlan,
        deterministic,
        cycle,
        chaosDirective
      ),
      responseJsonSchema: devilsAdvocateSchema,
    });
    audit = reAudit.data;
    deterministic = runDeterministicChecks(eventInput, mastermindPlan, workhorsePlan, audit);
    const passedThisCycle = Boolean(audit.approved) && deterministic.passedCriticalChecks;

    trace.push({
      step: stepNumber,
      cycle,
      agent: "devilsAdvocate",
      action: `Repeat Audit (Cycle ${cycle})`,
      status: passedThisCycle ? "approved" : cycle === 2 ? "completed_with_warnings" : "flagged",
      durationMs: reAudit.durationMs,
      model,
      summary: `Score ${audit.auditScore}/100 • ${audit.issues?.length || 0} remaining flags • ${deterministic.errors.length} deterministic errors.`,
      issuesFlagged: audit.issues || [],
    });
  }

  return {
    mode: "live_gemini",
    isDemo: false,
    model,
    eventInput,
    mastermind: mastermindPlan,
    workhorse: workhorsePlan,
    audit,
    deterministic,
    collaborationTrace: trace,
    correctionCyclesExecuted: cycle,
    generatedAt: new Date().toISOString(),
  };
}

export async function runProductionOrchestration(rawInput, options = {}) {
  const validation = validateEventInput(rawInput);
  if (!validation.valid) {
    const err = new Error(validation.errors.join(" "));
    err.statusCode = 400;
    err.validationErrors = validation.errors;
    throw err;
  }

  const eventInput = validation.cleaned;
  const geminiStatus = getGeminiRuntimeStatus();
  const forceDemo = options.mode === "demo";

  if (forceDemo || !geminiStatus.configured) {
    if (options.mode === "live" && !geminiStatus.configured) {
      const err = new Error(
        "Live Gemini is not configured yet. Please configure the secure server-side GEMINI_API_KEY or switch to Demo Mode."
      );
      err.statusCode = 503;
      err.code = "GEMINI_UNAVAILABLE";
      throw err;
    }
    return buildDemoBlueprint(eventInput);
  }

  const ai = createGeminiClient(geminiStatus.apiKey);
  return executeTriadLoop({ ai, model: geminiStatus.model, eventInput });
}

export function computePlanComparison(originalBlueprint, revisedBlueprint, scenarioMeta, disruptedEventInput) {
  const origBudget = originalBlueprint.deterministic.verifiedBudget;
  const revBudget = revisedBlueprint.deterministic.verifiedBudget;
  const origTasks = originalBlueprint.mastermind?.schedule || [];
  const revTasks = revisedBlueprint.mastermind?.schedule || [];
  const origChecklist = originalBlueprint.workhorse?.checklist || [];
  const revChecklist = revisedBlueprint.workhorse?.checklist || [];
  const origRisks = originalBlueprint.audit?.risks || [];
  const revRisks = revisedBlueprint.audit?.risks || [];

  const origTaskById = new Map(origTasks.map((t) => [t.id, t]));
  const revTaskById = new Map(revTasks.map((t) => [t.id, t]));

  const addedOrModifiedTasks = [];
  for (const t of revTasks) {
    const prev = origTaskById.get(t.id);
    if (!prev) {
      addedOrModifiedTasks.push(`Added ${t.id}: ${t.title} (${t.startTime}-${t.endTime})`);
    } else if (
      prev.title !== t.title ||
      prev.startTime !== t.startTime ||
      prev.endTime !== t.endTime ||
      prev.isOutdoor !== t.isOutdoor
    ) {
      addedOrModifiedTasks.push(
        `Updated ${t.id}: "${prev.title}" (${prev.startTime}-${prev.endTime}) -> "${t.title}" (${t.startTime}-${t.endTime})`
      );
    }
  }
  for (const t of origTasks) {
    if (!revTaskById.has(t.id)) {
      addedOrModifiedTasks.push(`Removed ${t.id}: ${t.title}`);
    }
  }

  const categoryDeltas = [];
  const origCatMap = new Map(
    (origBudget.categories || []).map((c) => [c.name, c.verifiedSubtotal])
  );
  for (const revCat of revBudget.categories || []) {
    const prevAmt = origCatMap.get(revCat.name) ?? 0;
    const delta = revCat.verifiedSubtotal - prevAmt;
    if (delta !== 0) {
      categoryDeltas.push({
        category: revCat.name,
        originalAmount: prevAmt,
        revisedAmount: revCat.verifiedSubtotal,
        delta,
      });
    }
  }

  const origRiskTitles = new Set(origRisks.map((r) => r.title));
  const newRisks = revRisks.filter((r) => !origRiskTitles.has(r.title));

  const recoveryActions = [
    ...(revisedBlueprint.mastermind?.adaptationSummary
      ? [revisedBlueprint.mastermind.adaptationSummary]
      : []),
    ...(revisedBlueprint.workhorse?.adaptationSummary
      ? [revisedBlueprint.workhorse.adaptationSummary]
      : []),
    ...revChecklist
      .filter((item) => !origChecklist.some((o) => o.task === item.task))
      .slice(0, 5)
      .map((item) => `[Checklist • ${item.ownerRole}] ${item.task}`),
  ];

  const budgetDelta = revBudget.verifiedGrandTotal - origBudget.verifiedGrandTotal;
  const capDelta = revBudget.availableBudget - origBudget.availableBudget;

  return {
    scenarioId: scenarioMeta.id,
    scenarioCode: scenarioMeta.code,
    scenarioTitle: scenarioMeta.title,
    hypotheticalNotice:
      "HYPOTHETICAL CHAOS SIMULATION — Stress-test drill only; not a real-world incident report.",
    whatChanged: [
      `Target Budget Cap: INR ${origBudget.availableBudget.toLocaleString("en-IN")} -> INR ${revBudget.availableBudget.toLocaleString("en-IN")}`,
      `Expected Guest Capacity: ${originalBlueprint.eventInput.guestCount} -> ${disruptedEventInput.guestCount} guests`,
      `Verified Spend: INR ${origBudget.verifiedGrandTotal.toLocaleString("en-IN")} -> INR ${revBudget.verifiedGrandTotal.toLocaleString("en-IN")}`,
      `Schedule Modifications: ${addedOrModifiedTasks.length} block(s) added or revised`,
      `Audit Readiness Score: ${originalBlueprint.audit?.auditScore ?? "-"}/100 -> ${revisedBlueprint.audit?.auditScore ?? "-"}/100`,
    ],
    whyItChanged: scenarioMeta.headline,
    budgetImpact: {
      originalCap: origBudget.availableBudget,
      revisedCap: revBudget.availableBudget,
      capDelta,
      originalAllocated: origBudget.verifiedGrandTotal,
      revisedAllocated: revBudget.verifiedGrandTotal,
      allocationDelta: budgetDelta,
      originalReserve: origBudget.contingencyReserve,
      revisedReserve: revBudget.contingencyReserve,
      withinNewCap: revBudget.withinBudget,
      categoryDeltas,
    },
    scheduleImpact: {
      originalCount: origTasks.length,
      revisedCount: revTasks.length,
      changes:
        addedOrModifiedTasks.length > 0
          ? addedOrModifiedTasks
          : ["Timings and dependencies preserved with updated operational notes."],
    },
    newRisks: newRisks.length > 0 ? newRisks : revRisks.slice(0, 2),
    recoveryActions:
      recoveryActions.length > 0
        ? recoveryActions
        : [revisedBlueprint.audit?.verdictSummary || "Revised contingencies applied."],
    remainingWarnings: revisedBlueprint.deterministic?.provenance?.unresolvedWarnings || [],
  };
}

export async function runChaosSimulation({
  originalBlueprint,
  eventInput,
  scenario,
  mode,
}) {
  const scenarioMeta = CHAOS_SCENARIOS[scenario];
  if (!scenarioMeta) {
    const err = new Error(`Unsupported chaos scenario "${scenario}".`);
    err.statusCode = 400;
    throw err;
  }
  if (!originalBlueprint || !originalBlueprint.mastermind || !originalBlueprint.workhorse) {
    const err = new Error("An existing production blueprint is required before running Chaos Simulation.");
    err.statusCode = 400;
    throw err;
  }

  const validation = validateEventInput(eventInput);
  if (!validation.valid) {
    const err = new Error(validation.errors.join(" "));
    err.statusCode = 400;
    throw err;
  }

  const baseInput = validation.cleaned;
  const geminiStatus = getGeminiRuntimeStatus();
  const forceDemo = mode === "demo" || originalBlueprint.isDemo;

  if (forceDemo || !geminiStatus.configured) {
    if (mode === "live" && !geminiStatus.configured) {
      const err = new Error(
        "Live Gemini is not configured yet. Please configure the secure server-side GEMINI_API_KEY or switch to Demo Mode."
      );
      err.statusCode = 503;
      err.code = "GEMINI_UNAVAILABLE";
      throw err;
    }
    const { revised, disruptedEventInput } = buildDemoChaosResponse(
      originalBlueprint,
      baseInput,
      scenario
    );
    const comparison = computePlanComparison(
      originalBlueprint,
      revised,
      scenarioMeta,
      disruptedEventInput
    );
    return {
      scenarioMeta,
      originalBlueprint,
      revisedBlueprint: revised,
      comparison,
    };
  }

  const disruptedEventInput = { ...baseInput };
  if (scenario === "BUDGET_SHOCK") {
    disruptedEventInput.budget = Math.max(1000, Math.round(baseInput.budget * 0.7));
  } else if (scenario === "GUEST_SURGE") {
    disruptedEventInput.guestCount = Math.max(2, Math.round(baseInput.guestCount * 1.5));
  } else if (scenario === "VENUE_COLLAPSE") {
    disruptedEventInput.venueSetting = "Emergency Relocated Alternative Venue";
  } else if (scenario === "WEATHER_CRISIS") {
    disruptedEventInput.venueSetting = "Full Indoor / Waterproofed Contingency";
  }

  const ai = createGeminiClient(geminiStatus.apiKey);
  const revisedBlueprint = await executeTriadLoop({
    ai,
    model: geminiStatus.model,
    eventInput: disruptedEventInput,
    chaosDirective: scenarioMeta.directive,
    baselineMastermind: originalBlueprint.mastermind,
    baselineWorkhorse: originalBlueprint.workhorse,
  });

  const comparison = computePlanComparison(
    originalBlueprint,
    revisedBlueprint,
    scenarioMeta,
    disruptedEventInput
  );

  return {
    scenarioMeta,
    originalBlueprint,
    revisedBlueprint,
    comparison,
  };
}
