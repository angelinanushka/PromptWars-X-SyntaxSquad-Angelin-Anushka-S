import { runDeterministicChecks } from "./deterministicChecks.js";
import { CHAOS_SCENARIOS } from "./prompts.js";

/**
 * Deterministic Demo Mode sample generator used ONLY when GEMINI_API_KEY is not configured
 * or when the user explicitly selects Demo Mode. Always tagged isDemo: true.
 */
function scaleBudget(budget, weights) {
  const reserve = Math.round(budget * 0.08);
  const spendable = budget - reserve;
  const allocated = weights.map((w) => Math.floor(spendable * w));
  const diff = spendable - allocated.reduce((a, b) => a + b, 0);
  if (allocated.length > 0) allocated[0] += diff;
  return { reserve, allocated };
}

export function buildDemoBlueprint(eventInput) {
  const budget = Number(eventInput.budget) || 50000;
  const guests = Number(eventInput.guestCount) || 300;
  const eventName = eventInput.eventName || "Neon Nexus College Fest";
  const eventType = eventInput.eventType || "College Festival";

  const { reserve, allocated } = scaleBudget(budget, [0.24, 0.28, 0.24, 0.12, 0.12]);

  const mastermind = {
    creativeConcept: `${eventName} is staged as a high-contrast nocturnal ${eventType.toLowerCase()} blending disciplined backstage call-sheet precision with immersive lighting zones and rapid crowd flow for ${guests} attendees.`,
    productionStrategy: `Two-wave check-in and staggered stage programming prevent bottlenecks for ${guests} guests. Critical technical soundcheck completes 90 minutes before doors open, with dedicated buffer blocks between transitions.`,
    venueRecommendation: `Main Auditorium / Covered Courtyard Configuration rated for ${Math.ceil(guests * 1.2)} capacity with dual entry/exit lanes and dedicated backstage greenroom.`,
    activities: [
      {
        name: "Grand Opening & Keynote Showcase",
        category: "Main Stage",
        targetCapacity: guests,
        notes: "Synchronized lighting cue and welcome address.",
      },
      {
        name: "Interactive Experience & Lounge Zone",
        category: "Engagement",
        targetCapacity: Math.ceil(guests * 0.45),
        notes: "Modular booths designed to absorb peak intermission traffic.",
      },
      {
        name: "Headline Showcase / Finale Segment",
        category: "Main Stage",
        targetCapacity: guests,
        notes: "Peak production block with full AV and stage-manager cueing.",
      },
    ],
    productionRequirements: [
      "Dual-channel PA audio system with 4 wireless handheld/lapel mics",
      "Backup diesel/UPS power failover for stage & registration desks",
      "QR-assisted dual-lane check-in counters with wrist-band verification",
      "Dedicated stage manager comms and printed cue sheets",
    ],
    schedule: [
      {
        id: "T1",
        title: "Venue Handover, Safety Sweep & Power Testing",
        phase: "Load-In & Setup",
        track: "Logistics & Safety",
        startTime: "08:00",
        endTime: "09:30",
        durationMinutes: 90,
        dependsOn: [],
        leadRole: "Site Operations Lead",
        description: "Inspect fire exits, test main and backup power distribution, mark crowd lanes.",
        isOutdoor: false,
      },
      {
        id: "T2",
        title: "Stage Rigging, Soundcheck & Lighting Programming",
        phase: "Load-In & Setup",
        track: "Tech & AV",
        startTime: "09:30",
        endTime: "12:00",
        durationMinutes: 150,
        dependsOn: ["T1"],
        leadRole: "AV Technical Director",
        description: "Complete truss check, audio line-check, projection calibration, and lighting cues.",
        isOutdoor: false,
      },
      {
        id: "T3",
        title: "Hospitality Setup & Catering Staging",
        phase: "Load-In & Setup",
        track: "Catering & Hospitality",
        startTime: "11:00",
        endTime: "13:00",
        durationMinutes: 120,
        dependsOn: ["T1"],
        leadRole: "Hospitality Lead",
        description: `Receive food & hydration stock for ${guests} guests; configure dual service counters.`,
        isOutdoor: true,
      },
      {
        id: "T4",
        title: "Doors Open & Two-Lane Guest Check-In",
        phase: "Live Show",
        track: "Registration",
        startTime: "13:30",
        endTime: "15:00",
        durationMinutes: 90,
        dependsOn: ["T2", "T3"],
        leadRole: "Registration Captain",
        description: `Process ${guests} attendees across alpha-split QR lanes with security bag check.`,
        isOutdoor: true,
      },
      {
        id: "T5",
        title: "Opening Production & Core Programming Block",
        phase: "Live Show",
        track: "Main Stage",
        startTime: "15:00",
        endTime: "17:30",
        durationMinutes: 150,
        dependsOn: ["T4"],
        leadRole: "Show Caller",
        description: "Run opening sequence, interactive showcases, and speaker/performer handoffs.",
        isOutdoor: false,
      },
      {
        id: "T6",
        title: "Networking Intermission & Refreshment Service",
        phase: "Live Show",
        track: "Catering & Hospitality",
        startTime: "17:30",
        endTime: "18:30",
        durationMinutes: 60,
        dependsOn: ["T5"],
        leadRole: "Hospitality Lead",
        description: "Open refreshment stations while stage resets for the headline finale.",
        isOutdoor: true,
      },
      {
        id: "T7",
        title: "Headline Finale & Closing Awards",
        phase: "Live Show",
        track: "Main Stage",
        startTime: "18:30",
        endTime: "20:30",
        durationMinutes: 120,
        dependsOn: ["T6"],
        leadRole: "Creative Director",
        description: "Execute headline production block, closing remarks, and controlled egress cue.",
        isOutdoor: false,
      },
      {
        id: "T8",
        title: "Equipment Strike, Waste Clearance & Venue Sign-Off",
        phase: "Strike & Wrap",
        track: "Logistics & Safety",
        startTime: "20:30",
        endTime: "22:00",
        durationMinutes: 90,
        dependsOn: ["T7"],
        leadRole: "Site Operations Lead",
        description: "De-rig AV safely, reconcile rental inventory, and obtain venue clearance.",
        isOutdoor: false,
      },
    ],
    milestones: [
      {
        id: "M1",
        title: "Technical Readiness Sign-Off",
        targetTime: "12:00",
        criteria: "AV soundcheck, power backup test, and stage cues verified zero-defect.",
      },
      {
        id: "M2",
        title: "Doors & Peak Crowd Stabilization",
        targetTime: "15:00",
        criteria: "At least 85% of expected guests checked in smoothly without queue spillover.",
      },
      {
        id: "M3",
        title: "Clean Strike & Handover",
        targetTime: "22:00",
        criteria: "All vendor gear packed and venue inspected with zero damage penalties.",
      },
    ],
  };

  const cateringPerGuest = Math.max(10, Math.floor((allocated[2] * 0.8) / Math.max(1, guests)));
  const cateringMain = cateringPerGuest * guests;
  const hydrationAmt = allocated[2] - cateringMain;

  const workhorse = {
    executionSummary: `[DEMO MODE] Deterministically balanced allocation across 5 operational categories for ${guests} guests with an 8% contingency reserve (INR ${reserve.toLocaleString("en-IN")}).`,
    currency: "INR",
    categories: [
      {
        id: "CAT-1",
        name: "Venue, Staging & Power",
        rationale: "Covers hall reservation, modular stage deck, and backup generator insurance.",
        items: [
          {
            id: "B1",
            name: "Main Venue & Backstage Hall Booking",
            quantity: 1,
            unitCost: Math.round(allocated[0] * 0.7),
            allocatedAmount: Math.round(allocated[0] * 0.7),
            priority: "Essential",
            ownerRole: "Site Operations Lead",
          },
          {
            id: "B2",
            name: "Power Distribution & Backup UPS/Gen-set",
            quantity: 1,
            unitCost: allocated[0] - Math.round(allocated[0] * 0.7),
            allocatedAmount: allocated[0] - Math.round(allocated[0] * 0.7),
            priority: "Essential",
            ownerRole: "AV Technical Director",
          },
        ],
      },
      {
        id: "CAT-2",
        name: "Audio, Visual & Lighting Rig",
        rationale: "Delivers stage intelligibility and atmospheric lighting cues.",
        items: [
          {
            id: "B3",
            name: "PA Sound System, Console & Wireless Mics",
            quantity: 1,
            unitCost: Math.round(allocated[1] * 0.6),
            allocatedAmount: Math.round(allocated[1] * 0.6),
            priority: "Essential",
            ownerRole: "AV Technical Director",
          },
          {
            id: "B4",
            name: "Stage Lighting Wash & LED Visual Backdrop",
            quantity: 1,
            unitCost: allocated[1] - Math.round(allocated[1] * 0.6),
            allocatedAmount: allocated[1] - Math.round(allocated[1] * 0.6),
            priority: "High",
            ownerRole: "AV Technical Director",
          },
        ],
      },
      {
        id: "CAT-3",
        name: "Catering & Guest Hydration",
        rationale: `Scaled directly to ${guests} attendees with bulk refreshment pricing.`,
        items: [
          {
            id: "B5",
            name: "Guest Refreshment Packs",
            quantity: guests,
            unitCost: cateringPerGuest,
            allocatedAmount: cateringMain,
            priority: "Essential",
            ownerRole: "Hospitality Lead",
          },
          {
            id: "B6",
            name: "Bulk Water Dispensers & Crew Meals",
            quantity: 1,
            unitCost: hydrationAmt,
            allocatedAmount: hydrationAmt,
            priority: "Essential",
            ownerRole: "Hospitality Lead",
          },
        ],
      },
      {
        id: "CAT-4",
        name: "Branding, Signage & Check-In",
        rationale: "Wayfinding signage, wristbands, and stage backdrop printables.",
        items: [
          {
            id: "B7",
            name: "Directional Signage, Wristbands & Badges",
            quantity: 1,
            unitCost: allocated[3],
            allocatedAmount: allocated[3],
            priority: "High",
            ownerRole: "Registration Captain",
          },
        ],
      },
      {
        id: "CAT-5",
        name: "Staffing, Safety & Logistics",
        rationale: "Security marshals, medical kit, transport, and volunteer kits.",
        items: [
          {
            id: "B8",
            name: "Security Stewards, First Aid & Transport",
            quantity: 1,
            unitCost: allocated[4],
            allocatedAmount: allocated[4],
            priority: "Essential",
            ownerRole: "Site Operations Lead",
          },
        ],
      },
    ],
    contingencyReserve: reserve,
    checklist: [
      {
        id: "C1",
        task: "Lock venue permit, fire safety clearance, and emergency exit map",
        phase: "Pre-Production",
        priority: "Critical",
        ownerRole: "Site Operations Lead",
        dueWindow: "T-7 Days",
        dependencies: [],
        resourceNeeded: "Signed venue MOU & floorplan",
      },
      {
        id: "C2",
        task: "Confirm AV vendor spec sheet and test backup generator load",
        phase: "Pre-Production",
        priority: "Critical",
        ownerRole: "AV Technical Director",
        dueWindow: "T-3 Days",
        dependencies: ["C1"],
        resourceNeeded: "Power load sheet & AV rider",
      },
      {
        id: "C3",
        task: `Finalize catering headcount guarantee for ${guests} attendees`,
        phase: "Pre-Production",
        priority: "High",
        ownerRole: "Hospitality Lead",
        dueWindow: "T-2 Days",
        dependencies: ["C1"],
        resourceNeeded: "Dietary count & serving tables",
      },
      {
        id: "C4",
        task: "Print QR lane signage, run-of-show cue sheets, and wristbands",
        phase: "Pre-Production",
        priority: "High",
        ownerRole: "Registration Captain",
        dueWindow: "T-1 Day",
        dependencies: [],
        resourceNeeded: "Attendee roster & badge stock",
      },
      {
        id: "C5",
        task: "Execute morning electrical safety and soundcheck sign-off",
        phase: "Load-In & Setup",
        priority: "Critical",
        ownerRole: "AV Technical Director",
        dueWindow: "12:00 Event Day",
        dependencies: ["C2"],
        resourceNeeded: "Multimeter, walkie-talkies",
      },
      {
        id: "C6",
        task: "Brief volunteer stewards on crowd flow and medical point",
        phase: "Load-In & Setup",
        priority: "Critical",
        ownerRole: "Site Operations Lead",
        dueWindow: "13:00 Event Day",
        dependencies: ["C4"],
        resourceNeeded: "First-aid kit & steward vests",
      },
      {
        id: "C7",
        task: "Manage dual-lane check-in and queue marshaling at doors",
        phase: "Live Show",
        priority: "High",
        ownerRole: "Registration Captain",
        dueWindow: "13:30-15:00",
        dependencies: ["C5", "C6"],
        resourceNeeded: "2 tablets/scanners & stanchions",
      },
      {
        id: "C8",
        task: "Complete post-show vendor inventory audit and venue sign-off",
        phase: "Strike & Wrap",
        priority: "High",
        ownerRole: "Site Operations Lead",
        dueWindow: "21:45 Event Day",
        dependencies: ["C7"],
        resourceNeeded: "Rental checklist & handover form",
      },
    ],
    resourceAssignments: [
      {
        role: "Site Operations & Safety Crew",
        headcount: Math.max(4, Math.ceil(guests / 65)),
        responsibilities: ["Emergency egress monitoring", "Load-in dock control", "Venue sign-off"],
      },
      {
        role: "AV & Stage Technical Crew",
        headcount: 4,
        responsibilities: ["Audio mixing", "Lighting cues", "Power failover monitoring"],
      },
      {
        role: "Registration & Guest Marshals",
        headcount: Math.max(3, Math.ceil(guests / 90)),
        responsibilities: ["QR check-in", "Queue split", "VIP/Speaker escort"],
      },
      {
        role: "Hospitality & Catering Team",
        headcount: Math.max(3, Math.ceil(guests / 100)),
        responsibilities: ["Service counter flow", "Hydration replenishment", "Waste clearance"],
      },
    ],
  };

  const preliminaryDet = runDeterministicChecks(eventInput, mastermind, workhorse);

  const audit = {
    approved: preliminaryDet.passedCriticalChecks,
    auditScore: 91,
    verdictSummary:
      "[DEMO MODE] Plan cleared deterministic budget arithmetic and track conflict checks. Outdoor hospitality and check-in windows carry moderate weather sensitivity requiring covered contingency.",
    issues: [],
    risks: [
      {
        id: "R1",
        title: "Peak Doors-Open Check-In Queue Congestion",
        severity: "high",
        category: "capacity",
        impact: `Simultaneous arrival of ${guests} guests could bottleneck single-point scanning.`,
        mitigation: "Operate split alpha QR check-in lanes and pre-issue wristbands 15 minutes early.",
        probability: "Medium",
      },
      {
        id: "R2",
        title: "Outdoor Refreshment & Registration Weather Exposure",
        severity: "medium",
        category: "weather",
        impact: "Tasks T3, T4, and T6 have outdoor exposure if unexpected rain occurs.",
        mitigation: "Pre-stage pop-up canopies and identify adjacent indoor foyer overflow.",
        probability: "Medium",
      },
      {
        id: "R3",
        title: "Stage Power Drop During Headline Finale",
        severity: "medium",
        category: "operational",
        impact: "Audio/lighting outage interrupts headline block T7.",
        mitigation: "Isolate AV on dedicated UPS/backup generator circuit tested during T1.",
        probability: "Low",
      },
    ],
  };

  const deterministic = runDeterministicChecks(eventInput, mastermind, workhorse, audit);

  return {
    mode: "demo_deterministic",
    isDemo: true,
    model: "demo-deterministic-engine",
    eventInput,
    mastermind,
    workhorse,
    audit,
    deterministic,
    correctionCyclesExecuted: 0,
    collaborationTrace: [
      {
        step: 1,
        cycle: 0,
        agent: "mastermind",
        action: "Demo Strategic Schedule & Concept",
        status: "completed",
        durationMs: 12,
        model: "demo-deterministic-engine",
        summary: `Generated ${mastermind.schedule.length} non-overlapping tasks and ${mastermind.milestones.length} milestones.`,
      },
      {
        step: 2,
        cycle: 0,
        agent: "workhorse",
        action: "Demo Budget Allocation & Checklist",
        status: "completed",
        durationMs: 10,
        model: "demo-deterministic-engine",
        summary: `Allocated INR ${deterministic.verifiedBudget.verifiedGrandTotal.toLocaleString("en-IN")} across ${workhorse.categories.length} categories with ${workhorse.checklist.length} tasks.`,
      },
      {
        step: 3,
        cycle: 0,
        agent: "devilsAdvocate",
        action: "Demo Risk Audit & Deterministic Verification",
        status: "approved",
        durationMs: 8,
        model: "demo-deterministic-engine",
        summary: `Audit Score ${audit.auditScore}/100 — 0 deterministic errors, ${audit.risks.length} risks catalogued.`,
      },
    ],
    generatedAt: new Date().toISOString(),
  };
}

export function buildDemoChaosResponse(originalBlueprint, eventInput, scenarioId) {
  const scenarioMeta = CHAOS_SCENARIOS[scenarioId];
  const baseEvent = { ...eventInput };

  if (scenarioId === "BUDGET_SHOCK") {
    baseEvent.budget = Math.max(1000, Math.round(Number(eventInput.budget) * 0.7));
  } else if (scenarioId === "GUEST_SURGE") {
    baseEvent.guestCount = Math.max(2, Math.round(Number(eventInput.guestCount) * 1.5));
  } else if (scenarioId === "VENUE_COLLAPSE") {
    baseEvent.venueSetting = "Emergency Relocated Partner Hall";
  } else if (scenarioId === "WEATHER_CRISIS") {
    baseEvent.venueSetting = "Full Indoor Waterproof Contingency";
  }

  const revised = buildDemoBlueprint(baseEvent);

  if (scenarioId === "VENUE_COLLAPSE") {
    revised.mastermind.venueRecommendation =
      "Emergency Pivot: Secondary Covered Multipurpose Hall / Partner Auditorium with mobile PA setup.";
    revised.mastermind.adaptationSummary =
      "Relocated all primary programming to backup hall, shifted load-in buffer by 30 min, and added transport shuttle coordination.";
    revised.mastermind.schedule[0] = {
      ...revised.mastermind.schedule[0],
      title: "Emergency Backup Venue Handover & Transport Reroute",
      description: "Redirect vendor trucks to secondary hall and execute rapid safety walkthrough.",
    };
    revised.workhorse.adaptationSummary =
      "Reallocated 12% from decor toward vendor transport/emergency signage while keeping within budget cap.";
    revised.workhorse.checklist.unshift({
      id: "C0-CHAOS",
      task: "Broadcast updated venue pin & shuttle instructions to all guests and vendors",
      phase: "Pre-Production",
      priority: "Critical",
      ownerRole: "Registration Captain",
      dueWindow: "Immediate",
      dependencies: [],
      resourceNeeded: "SMS/Email blast & directional marshals",
    });
    revised.audit.risks.unshift({
      id: "R-CHAOS",
      title: "Late-Arriving Vendors or Guests at Condemned Primary Site",
      severity: "critical",
      category: "operational",
      impact: "Guests arriving at old venue risk missing opening block.",
      mitigation: "Station 2 redirect stewards at original gate with shuttle signage.",
      probability: "High",
    });
  } else if (scenarioId === "BUDGET_SHOCK") {
    revised.mastermind.adaptationSummary =
      "Streamlined stage lighting rig and modular lounge extras to protect core audio, safety, and headline finale under a 30% budget reduction.";
    revised.workhorse.adaptationSummary = `Rebuilt all 5 categories under strict reduced budget cap of INR ${baseEvent.budget.toLocaleString("en-IN")} (-30%).`;
    revised.audit.risks.unshift({
      id: "R-CHAOS",
      title: "Compressed Vendor Margin & Minimal Decor Buffer",
      severity: "high",
      category: "budget",
      impact: "Zero tolerance for unplanned overtime fees.",
      mitigation: "Enforce hard 22:00 curfew and lock fixed-price vendor POs.",
      probability: "Medium",
    });
  } else if (scenarioId === "GUEST_SURGE") {
    revised.mastermind.adaptationSummary = `Expanded check-in throughput and split main seating into staggered arrival waves for ${baseEvent.guestCount} guests (+50%).`;
    revised.workhorse.adaptationSummary = `Recalculated F&B unit counts and increased steward/registration headcounts for ${baseEvent.guestCount} guests within original INR ${baseEvent.budget.toLocaleString("en-IN")} budget.`;
    revised.audit.risks.unshift({
      id: "R-CHAOS",
      title: "Overflow Crowd Bottleneck at F&B & Check-In",
      severity: "critical",
      category: "capacity",
      impact: `50% attendance surge (${baseEvent.guestCount} guests) stresses egress and refreshment lines.`,
      mitigation: "Add third QR check-in lane and double-sided buffet/hydration islands.",
      probability: "High",
    });
  } else if (scenarioId === "WEATHER_CRISIS") {
    revised.mastermind.adaptationSummary =
      "Moved all outdoor tasks (T3, T4, T6) indoors into sheltered atrium corridors and added electrical waterproofing checks.";
    revised.mastermind.schedule = revised.mastermind.schedule.map((t) =>
      t.isOutdoor
        ? {
            ...t,
            isOutdoor: false,
            title: `${t.title} [Moved Indoors]`,
            description: `${t.description} Relocated under covered indoor atrium due to heavy rain contingency.`,
          }
        : t
    );
    revised.workhorse.adaptationSummary =
      "Allocated funds for covered entry mats, waterproof cable ramps, and indoor atrium crowd stanchions.";
    revised.audit.risks.unshift({
      id: "R-CHAOS",
      title: "Storm-Induced Power Fluctuation & Slip Hazards",
      severity: "high",
      category: "weather",
      impact: "Wet lobby floors and grid surges threaten guest safety and AV stability.",
      mitigation: "Deploy anti-slip floor runners at entrances and isolate AV on surge-protected UPS.",
      probability: "High",
    });
  }

  revised.deterministic = runDeterministicChecks(
    baseEvent,
    revised.mastermind,
    revised.workhorse,
    revised.audit
  );

  return {
    revised,
    disruptedEventInput: baseEvent,
    scenarioMeta,
  };
}
