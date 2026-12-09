/**
 * Deterministic JavaScript verification engine for BACKSTAGE: TRIAD.
 * Never relies on an LLM to verify budget arithmetic, schedule conflicts, or required fields.
 */

export function parseTimeToMinutes(timeStr) {
  if (typeof timeStr !== "string") return null;
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return hours * 60 + minutes;
}

export function runDeterministicChecks(eventInput, mastermindPlan, workhorsePlan, auditResult = null) {
  const errors = [];
  const warnings = [];
  const availableBudget = Number(eventInput?.budget || 0);
  const guestCount = Number(eventInput?.guestCount || 0);

  // 1. Required structural fields check
  const schedule = Array.isArray(mastermindPlan?.schedule) ? mastermindPlan.schedule : [];
  const milestones = Array.isArray(mastermindPlan?.milestones) ? mastermindPlan.milestones : [];
  const categories = Array.isArray(workhorsePlan?.categories) ? workhorsePlan.categories : [];
  const checklist = Array.isArray(workhorsePlan?.checklist) ? workhorsePlan.checklist : [];
  const resources = Array.isArray(workhorsePlan?.resourceAssignments)
    ? workhorsePlan.resourceAssignments
    : [];

  if (schedule.length < 4) {
    errors.push({
      code: "MISSING_SCHEDULE_TASKS",
      targetAgent: "mastermind",
      message: `Schedule contains only ${schedule.length} tasks; at least 4 distinct production blocks are required.`,
    });
  }
  if (milestones.length < 2) {
    warnings.push({
      code: "FEW_MILESTONES",
      targetAgent: "mastermind",
      message: `Only ${milestones.length} milestones defined; recommend at least 2-3 clear production checkpoints.`,
    });
  }
  if (categories.length < 3) {
    errors.push({
      code: "MISSING_BUDGET_CATEGORIES",
      targetAgent: "workhorse",
      message: `Budget contains only ${categories.length} categories; at least 3 expense categories are required.`,
    });
  }
  if (checklist.length < 5) {
    errors.push({
      code: "MISSING_CHECKLIST_ITEMS",
      targetAgent: "workhorse",
      message: `Execution checklist has only ${checklist.length} tasks; at least 5 actionable tasks are required.`,
    });
  }

  // 2. Deterministic Budget Arithmetic Verification
  let verifiedLineItemsSum = 0;
  let itemMathMismatches = 0;
  const verifiedCategories = categories.map((cat) => {
    const items = Array.isArray(cat.items) ? cat.items : [];
    let categorySum = 0;
    const verifiedItems = items.map((item) => {
      const qty = Number(item.quantity);
      const unitCost = Number(item.unitCost);
      const rawAlloc = Number(item.allocatedAmount);
      const computedProduct =
        Number.isFinite(qty) && Number.isFinite(unitCost) ? Math.round(qty * unitCost) : rawAlloc;

      if (!Number.isFinite(rawAlloc) || rawAlloc < 0 || !Number.isFinite(qty) || qty < 0 || !Number.isFinite(unitCost) || unitCost < 0) {
        errors.push({
          code: "INVALID_BUDGET_VALUE",
          targetAgent: "workhorse",
          message: `Line item "${item.name || item.id}" has negative or non-numeric cost/quantity.`,
        });
      }

      const safeAlloc = Number.isFinite(rawAlloc) && rawAlloc >= 0 ? rawAlloc : 0;
      if (Number.isFinite(computedProduct) && Math.abs(computedProduct - safeAlloc) > 1) {
        itemMathMismatches += 1;
        warnings.push({
          code: "LINE_ITEM_MATH_MISMATCH",
          targetAgent: "workhorse",
          message: `Item "${item.name}": allocatedAmount (${safeAlloc}) differs from quantity (${qty}) × unitCost (${unitCost}) = ${computedProduct}.`,
        });
      }

      categorySum += safeAlloc;
      return {
        ...item,
        verifiedProduct: computedProduct,
        verifiedAllocatedAmount: safeAlloc,
      };
    });

    verifiedLineItemsSum += categorySum;
    return {
      ...cat,
      verifiedSubtotal: categorySum,
      items: verifiedItems,
    };
  });

  const contingencyReserve = Number(workhorsePlan?.contingencyReserve ?? 0);
  if (!Number.isFinite(contingencyReserve) || contingencyReserve < 0) {
    errors.push({
      code: "INVALID_CONTINGENCY",
      targetAgent: "workhorse",
      message: `Contingency reserve (${workhorsePlan?.contingencyReserve}) must be a non-negative number.`,
    });
  }

  const safeReserve = Number.isFinite(contingencyReserve) && contingencyReserve >= 0 ? contingencyReserve : 0;
  const verifiedGrandTotal = verifiedLineItemsSum + safeReserve;
  const remainingUnallocated = availableBudget - verifiedGrandTotal;

  if (verifiedGrandTotal > availableBudget) {
    errors.push({
      code: "BUDGET_EXCEEDED",
      targetAgent: "workhorse",
      message: `Deterministic math check failed: line items (${verifiedLineItemsSum}) + contingency (${safeReserve}) = ${verifiedGrandTotal}, exceeding available budget (${availableBudget}) by ${verifiedGrandTotal - availableBudget}.`,
    });
  } else if (safeReserve < availableBudget * 0.04 && availableBudget > 0) {
    warnings.push({
      code: "LOW_CONTINGENCY_RESERVE",
      targetAgent: "workhorse",
      message: `Contingency reserve (${safeReserve}) is below 4% of available budget (${Math.round(availableBudget * 0.04)}).`,
    });
  }

  // 3. Deterministic Schedule & Dependency Verification
  const taskMap = new Map();
  const parsedTasks = schedule.map((task) => {
    const startMinutes = parseTimeToMinutes(task.startTime);
    const endMinutes = parseTimeToMinutes(task.endTime);
    const entry = {
      ...task,
      startMinutes,
      endMinutes,
      hasConflict: false,
      conflictReasons: [],
    };
    if (task.id) taskMap.set(task.id, entry);
    return entry;
  });

  const scheduleConflicts = [];

  for (const task of parsedTasks) {
    if (task.startMinutes === null || task.endMinutes === null) {
      task.hasConflict = true;
      task.conflictReasons.push("Invalid HH:MM time format");
      errors.push({
        code: "INVALID_TIME_FORMAT",
        targetAgent: "mastermind",
        message: `Task "${task.title}" (${task.id}) has invalid start/end time (${task.startTime} - ${task.endTime}).`,
      });
      continue;
    }

    if (task.endMinutes <= task.startMinutes) {
      task.hasConflict = true;
      task.conflictReasons.push("End time is not after start time");
      errors.push({
        code: "NEGATIVE_OR_ZERO_DURATION",
        targetAgent: "mastermind",
        message: `Task "${task.title}" (${task.id}) ends (${task.endTime}) at or before it starts (${task.startTime}).`,
      });
    }

    const actualDuration = task.endMinutes - task.startMinutes;
    if (Number.isFinite(task.durationMinutes) && Math.abs(actualDuration - task.durationMinutes) > 5) {
      warnings.push({
        code: "DURATION_MISMATCH",
        targetAgent: "mastermind",
        message: `Task "${task.title}" (${task.id}) declares durationMinutes=${task.durationMinutes}, but ${task.startTime}-${task.endTime} spans ${actualDuration} min.`,
      });
    }

    const deps = Array.isArray(task.dependsOn) ? task.dependsOn : [];
    for (const depId of deps) {
      const depTask = taskMap.get(depId);
      if (!depTask) {
        warnings.push({
          code: "UNKNOWN_DEPENDENCY_ID",
          targetAgent: "mastermind",
          message: `Task "${task.title}" (${task.id}) references unknown dependency ID "${depId}".`,
        });
      } else if (
        depTask.endMinutes !== null &&
        task.startMinutes < depTask.endMinutes
      ) {
        task.hasConflict = true;
        task.conflictReasons.push(`Starts before dependency ${depId} finishes (${depTask.endTime})`);
        scheduleConflicts.push({
          type: "dependency_violation",
          taskId: task.id,
          relatedTaskId: depId,
          detail: `${task.id} (${task.startTime}) starts before ${depId} ends (${depTask.endTime})`,
        });
        errors.push({
          code: "DEPENDENCY_ORDER_CONFLICT",
          targetAgent: "mastermind",
          message: `Task "${task.title}" (${task.id}, starts ${task.startTime}) depends on "${depTask.title}" (${depId}, ends ${depTask.endTime}).`,
        });
      }
    }
  }

  // Same-track overlap detection
  for (let i = 0; i < parsedTasks.length; i++) {
    for (let j = i + 1; j < parsedTasks.length; j++) {
      const a = parsedTasks[i];
      const b = parsedTasks[j];
      if (a.startMinutes === null || a.endMinutes === null || b.startMinutes === null || b.endMinutes === null) {
        continue;
      }
      const trackA = (a.track || "").trim().toLowerCase();
      const trackB = (b.track || "").trim().toLowerCase();
      if (trackA && trackA === trackB) {
        const overlaps = a.startMinutes < b.endMinutes && b.startMinutes < a.endMinutes;
        if (overlaps) {
          a.hasConflict = true;
          b.hasConflict = true;
          a.conflictReasons.push(`Overlaps with ${b.id} on track ${a.track}`);
          b.conflictReasons.push(`Overlaps with ${a.id} on track ${b.track}`);
          scheduleConflicts.push({
            type: "track_overlap",
            taskId: a.id,
            relatedTaskId: b.id,
            track: a.track,
            detail: `${a.id} (${a.startTime}-${a.endTime}) overlaps ${b.id} (${b.startTime}-${b.endTime}) on track "${a.track}"`,
          });
          errors.push({
            code: "SCHEDULE_TRACK_OVERLAP",
            targetAgent: "mastermind",
            message: `Track overlap on "${a.track}": "${a.title}" (${a.startTime}-${a.endTime}) overlaps with "${b.title}" (${b.startTime}-${b.endTime}).`,
          });
        }
      }
    }
  }

  // 4. Guest-Scale & Operational Sanity Checks
  const perGuestBudget = guestCount > 0 ? Math.round(availableBudget / guestCount) : 0;
  const totalCrewHeadcount = resources.reduce((acc, r) => acc + (Number(r.headcount) || 0), 0);
  if (guestCount >= 150 && totalCrewHeadcount > 0 && totalCrewHeadcount < Math.ceil(guestCount / 60)) {
    warnings.push({
      code: "LEAN_CREW_RATIO",
      targetAgent: "workhorse",
      message: `Total assigned crew (${totalCrewHeadcount}) is lean for ${guestCount} guests (recommended >= ${Math.ceil(guestCount / 60)} staff/volunteers).`,
    });
  }
  if (guestCount > 0 && perGuestBudget < 100) {
    warnings.push({
      code: "TIGHT_PER_GUEST_BUDGET",
      targetAgent: "workhorse",
      message: `Per-guest budget is INR ${perGuestBudget}/guest (${availableBudget} / ${guestCount}); hospitality and seating must stay strictly minimalist.`,
    });
  }

  const aiRisks = Array.isArray(auditResult?.risks) ? auditResult.risks : [];
  const criticalUnresolved = [
    ...errors.map((e) => `[Deterministic] ${e.message}`),
    ...warnings.map((w) => `[Deterministic Warning] ${w.message}`),
    ...aiRisks
      .filter((r) => ["critical", "high"].includes((r.severity || "").toLowerCase()))
      .map((r) => `[AI Risk Audit - ${r.severity.toUpperCase()}] ${r.title}: ${r.mitigation}`),
  ];

  return {
    passedCriticalChecks: errors.length === 0,
    errors,
    warnings,
    scheduleConflicts,
    verifiedSchedule: parsedTasks,
    verifiedBudget: {
      availableBudget,
      verifiedLineItemsSum,
      contingencyReserve: safeReserve,
      verifiedGrandTotal,
      remainingUnallocated,
      withinBudget: verifiedGrandTotal <= availableBudget,
      utilizationPercent:
        availableBudget > 0 ? Math.round((verifiedGrandTotal / availableBudget) * 1000) / 10 : 0,
      itemMathMismatches,
      categories: verifiedCategories,
    },
    metrics: {
      taskCount: schedule.length,
      milestoneCount: milestones.length,
      checklistCount: checklist.length,
      totalCrewHeadcount,
      perGuestBudget,
    },
    provenance: {
      aiSuggestions: [
        "Creative concept, thematic direction & activity curation (Mastermind)",
        "Task phasing, itemized expense rationale & operational checklist (Workhorse)",
        "Qualitative operational/weather risk discovery & audit scoring (Devil's Advocate)",
      ],
      deterministicallyVerified: [
        `Line-item & grand total budget arithmetic: INR ${verifiedGrandTotal.toLocaleString("en-IN")} <= INR ${availableBudget.toLocaleString("en-IN")} cap (${verifiedGrandTotal <= availableBudget ? "PASS" : "FAIL"})`,
        `Schedule time validity, dependency ordering & same-track conflict scan across ${schedule.length} tasks (${scheduleConflicts.length} conflicts)`,
        `Required fields & crew-to-guest ratio check (${totalCrewHeadcount} staff for ${guestCount} guests)`,
      ],
      unresolvedWarnings: criticalUnresolved,
    },
  };
}
