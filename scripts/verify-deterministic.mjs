import assert from "node:assert/strict";
import { runDeterministicChecks } from "../lib/deterministicChecks.js";
import { runProductionOrchestration, runChaosSimulation } from "../lib/orchestrator.js";

const sampleEvent = {
  eventName: "Neon Nexus College Fest",
  eventType: "College Festival",
  eventDate: "2026-12-20",
  budget: 50000,
  guestCount: 300,
  venueSetting: "Hybrid (Indoor + Covered Outdoor)",
  notes: "Hackathon showcase + evening concert",
};

// 1. Test orchestration in Demo Mode
const blueprint = await runProductionOrchestration(sampleEvent, { mode: "demo" });
assert.equal(blueprint.isDemo, true);
assert.equal(blueprint.deterministic.passedCriticalChecks, true, "Baseline blueprint must pass deterministic checks");
assert.equal(blueprint.deterministic.verifiedBudget.withinBudget, true);
assert.ok(blueprint.deterministic.verifiedBudget.verifiedGrandTotal <= 50000);
console.log("PASS 1: Baseline production orchestration & deterministic math check");

// 2. Test deterministic detection of budget overspend + schedule conflict
const brokenMastermind = structuredClone(blueprint.mastermind);
brokenMastermind.schedule[1].startTime = "08:30"; // overlaps T1 (08:00-09:30) and violates T1 dependency
brokenMastermind.schedule[1].track = brokenMastermind.schedule[0].track;
const brokenWorkhorse = structuredClone(blueprint.workhorse);
brokenWorkhorse.contingencyReserve = 30000; // forces grand total > 50000

const brokenReport = runDeterministicChecks(sampleEvent, brokenMastermind, brokenWorkhorse);
assert.equal(brokenReport.passedCriticalChecks, false);
assert.ok(brokenReport.errors.some((e) => e.code === "BUDGET_EXCEEDED"));
assert.ok(brokenReport.errors.some((e) => e.code === "DEPENDENCY_ORDER_CONFLICT"));
assert.ok(brokenReport.errors.some((e) => e.code === "SCHEDULE_TRACK_OVERLAP"));
console.log("PASS 2: Deterministic detector caught budget overspend, dependency violation, and track overlap");

// 3. Test all 4 Chaos Simulation scenarios
const scenarios = ["VENUE_COLLAPSE", "BUDGET_SHOCK", "GUEST_SURGE", "WEATHER_CRISIS"];
for (const scenario of scenarios) {
  const res = await runChaosSimulation({
    originalBlueprint: blueprint,
    eventInput: sampleEvent,
    scenario,
    mode: "demo",
  });
  assert.equal(res.revisedBlueprint.deterministic.passedCriticalChecks, true, `${scenario} failed deterministic checks`);
  assert.equal(res.revisedBlueprint.deterministic.verifiedBudget.withinBudget, true, `${scenario} exceeded budget`);
  if (scenario === "BUDGET_SHOCK") {
    assert.equal(res.revisedBlueprint.eventInput.budget, 35000);
    assert.ok(res.revisedBlueprint.deterministic.verifiedBudget.verifiedGrandTotal <= 35000);
  }
  if (scenario === "GUEST_SURGE") {
    assert.equal(res.revisedBlueprint.eventInput.guestCount, 450);
  }
  if (scenario === "WEATHER_CRISIS") {
    const anyOutdoor = res.revisedBlueprint.mastermind.schedule.some((t) => t.isOutdoor);
    assert.equal(anyOutdoor, false, "WEATHER_CRISIS should relocate outdoor blocks indoors");
  }
  assert.ok(res.comparison.whatChanged.length >= 3);
  console.log(`PASS 3 (${scenario}): Chaos simulation & comparison diff verified`);
}
