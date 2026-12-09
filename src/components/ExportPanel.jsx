import React, { useState } from "react";
import { Printer, FileJson, FileText, Info } from "lucide-react";

function buildMarkdownBlueprint(blueprint, chaosResult) {
  const { eventInput, mastermind, workhorse, audit, deterministic } = blueprint;
  const vb = deterministic.verifiedBudget;
  const lines = [
    `# BACKSTAGE: TRIAD — Production Blueprint`,
    ``,
    `- **Event:** ${eventInput.eventName} (${eventInput.eventType})`,
    `- **Date:** ${eventInput.eventDate}`,
    `- **Venue:** ${eventInput.venueSetting}`,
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
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function ExportPanel({ blueprint, chaosResult }) {
  const [printNotice, setPrintNotice] = useState("");

  const slug = (blueprint.eventInput.eventName || "backstage-blueprint")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  function handlePrintPdf() {
    setPrintNotice("");

    // Ensure every section is revealed before printing
    document.querySelectorAll("[data-reveal]").forEach((el) => {
      el.setAttribute("data-revealed", "true");
    });

    let printEventFired = false;
    const onBeforePrint = () => {
      printEventFired = true;
    };
    window.addEventListener("beforeprint", onBeforePrint);

    try {
      window.print();
    } catch {
      printEventFired = false;
    }

    setTimeout(() => {
      window.removeEventListener("beforeprint", onBeforePrint);
      if (!printEventFired) {
        setPrintNotice(
          "Your browser or embedded preview frame blocked the automatic print dialog. Open this page in a standalone browser tab and press Ctrl+P / Cmd+P to Save as PDF, or use Download Markdown / JSON."
        );
      }
    }, 350);
  }

  return (
    <section id="section-export" className="studio-subsection no-print">
      <div className="subsection-header">
        <div>
          <div className="act-kicker">Deliverables · Call Sheet &amp; Spec</div>
          <h3 className="subsection-title">Export Production Blueprint</h3>
          <p className="subsection-subtitle">
            Print a clean A4 call-sheet PDF via Chrome print dialog or download portable Markdown and JSON records.
          </p>
        </div>
      </div>

      <div className="editorial-panel editorial-panel-gold" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1.25rem", flexWrap: "wrap" }}>
          <div>
            <strong style={{ fontSize: "1rem", color: "var(--ivory)" }}>Production Call Sheet &amp; Audited Ledger</strong>
            <p style={{ margin: "0.3rem 0 0", fontSize: "0.84rem", color: "var(--ivory-soft)" }}>
              Includes event overview, Triad audit, verified schedule, itemized budget breakdown, execution checklist, and risk register.
            </p>
          </div>

          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            <button type="button" className="btn btn-primary" onClick={handlePrintPdf}>
              <Printer size={15} />
              <span>Print / Save as PDF</span>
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
              <span>Download Markdown</span>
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
              <span>Download JSON</span>
            </button>
          </div>
        </div>

        {printNotice && (
          <div className="banner warning" role="status">
            <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{printNotice}</span>
          </div>
        )}
      </div>
    </section>
  );
}
