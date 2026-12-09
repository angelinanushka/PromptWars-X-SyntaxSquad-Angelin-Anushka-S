import React from "react";
import { Printer, FileJson, FileText } from "lucide-react";

function buildMarkdownBlueprint(blueprint, chaosResult) {
  const { eventInput, mastermind, workhorse, audit, deterministic } = blueprint;
  const vb = deterministic.verifiedBudget;
  const lines = [
    `# BACKSTAGE: TRIAD — Production Blueprint`,
    ``,
    `- **Event:** ${eventInput.eventName} (${eventInput.eventType})`,
    `- **Date:** ${eventInput.eventDate}`,
    `- **Guests:** ${eventInput.guestCount}`,
    `- **Budget Cap:** INR ${vb.availableBudget.toLocaleString("en-IN")}`,
    `- **Verified Total Spend:** INR ${vb.verifiedGrandTotal.toLocaleString("en-IN")} (Contingency: INR ${vb.contingencyReserve.toLocaleString("en-IN")})`,
    `- **Audit Score:** ${audit.auditScore}/100 (${audit.approved ? "Approved" : "Advisories Present"})`,
    `- **Engine Mode:** ${blueprint.isDemo ? "DEMO MODE (Deterministic Sample Data)" : `Live Gemini (${blueprint.model})`}`,
    ``,
    `## Creative Concept & Strategy`,
    mastermind.creativeConcept,
    ``,
    mastermind.productionStrategy,
    ``,
    `## Production Schedule`,
    ...mastermind.schedule.map(
      (t) => `- **${t.startTime}-${t.endTime}** [${t.id} | ${t.track}] ${t.title} — Lead: ${t.leadRole} (Deps: ${t.dependsOn?.join(", ") || "None"})`
    ),
    ``,
    `## Itemized Budget`,
    ...vb.categories.flatMap((c) => [
      `### ${c.name} (INR ${c.verifiedSubtotal.toLocaleString("en-IN")})`,
      ...c.items.map(
        (i) => `- ${i.name}: ${i.quantity} × INR ${i.unitCost} = INR ${i.verifiedAllocatedAmount.toLocaleString("en-IN")}`
      ),
    ]),
    ``,
    `## Execution Checklist`,
    ...workhorse.checklist.map((c) => `- [ ] [${c.priority}] ${c.task} (${c.ownerRole}, ${c.dueWindow})`),
    ``,
    `## Risk Register`,
    ...audit.risks.map((r) => `- **[${r.severity.toUpperCase()}] ${r.title}**: ${r.mitigation}`),
  ];

  if (chaosResult) {
    lines.push(
      ``,
      `## Chaos Simulation Summary (${chaosResult.scenarioMeta.code}: ${chaosResult.scenarioMeta.title})`,
      `*${chaosResult.comparison.hypotheticalNotice}*`,
      ...chaosResult.comparison.whatChanged.map((w) => `- ${w}`)
    );
  }

  return lines.join("\n");
}

function triggerDownload(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ExportPanel({ blueprint, chaosResult }) {
  const slug = (blueprint.eventInput.eventName || "backstage-blueprint")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  return (
    <section id="section-export" className="studio-section no-print">
      <div className="section-header">
        <div>
          <div className="section-kicker">Section J • Deliverables</div>
          <h2 className="section-title">Export Production Blueprint</h2>
          <p className="section-subtitle">
            Print a clean call-sheet PDF via browser print layout or download portable Markdown / JSON specs.
          </p>
        </div>
      </div>

      <div className="card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
        <div>
          <strong style={{ fontSize: "0.95rem" }}>Production Call Sheet &amp; Audited Ledger</strong>
          <p style={{ margin: "0.25rem 0 0", fontSize: "0.82rem", color: "var(--text-silver)" }}>
            Includes full schedule, verified budget breakdown, execution checklist, and Devil&apos;s Advocate risk register.
          </p>
        </div>

        <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
          <button type="button" className="btn btn-primary" onClick={() => window.print()}>
            <Printer size={15} />
            Print / Save as PDF
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() =>
              triggerDownload(
                `${slug}-blueprint.md`,
                buildMarkdownBlueprint(blueprint, chaosResult),
                "text/markdown;charset=utf-8"
              )
            }
          >
            <FileText size={15} />
            Download Markdown
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() =>
              triggerDownload(
                `${slug}-blueprint.json`,
                JSON.stringify({ blueprint, chaosResult }, null, 2),
                "application/json"
              )
            }
          >
            <FileJson size={15} />
            Download JSON
          </button>
        </div>
      </div>
    </section>
  );
}
