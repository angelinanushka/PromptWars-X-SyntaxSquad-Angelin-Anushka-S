import React from "react";
import { CheckCircle2, AlertTriangle } from "lucide-react";

const CHART_COLORS = ["#B69A69", "#F0E7D8", "#C45B6A", "#6FA384", "#8B8176", "#D19A4E"];

function BudgetDonutChart({ categories, contingencyReserve, total }) {
  const slices = [
    ...categories.map((cat, idx) => ({
      label: cat.name,
      value: cat.verifiedSubtotal,
      color: CHART_COLORS[idx % CHART_COLORS.length],
    })),
    ...(contingencyReserve > 0
      ? [{ label: "Contingency Reserve", value: contingencyReserve, color: "#574F48" }]
      : []),
  ].filter((s) => s.value > 0);

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  let offsetAccumulator = 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1.15rem" }}>
      <svg width="184" height="184" viewBox="0 0 184 184" role="img" aria-label="Budget allocation donut chart">
        <circle cx="92" cy="92" r={radius} fill="none" stroke="var(--espresso-inset)" strokeWidth="22" />
        {total > 0 &&
          slices.map((slice) => {
            const fraction = slice.value / total;
            const dashLength = fraction * circumference;
            const dashOffset = -offsetAccumulator;
            offsetAccumulator += dashLength;
            return (
              <circle
                key={slice.label}
                cx="92"
                cy="92"
                r={radius}
                fill="none"
                stroke={slice.color}
                strokeWidth="22"
                strokeDasharray={`${dashLength} ${circumference}`}
                strokeDashoffset={dashOffset}
                transform="rotate(-90 92 92)"
              />
            );
          })}
        <text x="92" y="86" textAnchor="middle" fill="var(--stone)" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">
          VERIFIED SPEND
        </text>
        <text x="92" y="106" textAnchor="middle" fill="var(--ivory)" fontSize="15" fontWeight="600" fontFamily="JetBrains Mono, monospace">
          ₹{total.toLocaleString("en-IN")}
        </text>
      </svg>

      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "0.55rem" }}>
        {slices.map((slice) => {
          const pct = total > 0 ? Math.round((slice.value / total) * 100) : 0;
          return (
            <div key={slice.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.8rem", gap: "0.5rem" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "var(--ivory-soft)" }}>
                <span style={{ width: 8, height: 8, borderRadius: 1, background: slice.color, flexShrink: 0 }} />
                {slice.label}
              </span>
              <span className="font-mono" style={{ color: "var(--ivory)" }}>
                {pct}% · ₹{slice.value.toLocaleString("en-IN")}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function BudgetIntelligence({ blueprint }) {
  const vb = blueprint.deterministic.verifiedBudget;

  return (
    <section id="section-budget" className="studio-subsection">
      <div className="subsection-header">
        <div>
          <div className="act-kicker">Prepared by Workhorse · Financial Ledger</div>
          <h3 className="subsection-title">Budget Intelligence</h3>
          <p className="subsection-subtitle">
            Itemized allocations verified deterministically in JavaScript against the ₹{vb.availableBudget.toLocaleString("en-IN")} budget cap.
          </p>
        </div>
        <span className={`status-text ${vb.withinBudget ? "verified" : "critical"}`}>
          {vb.withinBudget ? (
            <>
              <CheckCircle2 size={15} />
              <span>Within Cap · Remaining ₹{vb.remainingUnallocated.toLocaleString("en-IN")}</span>
            </>
          ) : (
            <>
              <AlertTriangle size={15} />
              <span>Over Budget by ₹{Math.abs(vb.remainingUnallocated).toLocaleString("en-IN")}</span>
            </>
          )}
        </span>
      </div>

      <div className="budget-layout">
        <div className="editorial-panel">
          <BudgetDonutChart
            categories={vb.categories}
            contingencyReserve={vb.contingencyReserve}
            total={vb.verifiedGrandTotal}
          />
        </div>

        <div className="editorial-panel" style={{ overflowX: "auto" }}>
          <table className="budget-table">
            <thead>
              <tr>
                <th>Category / Line Item</th>
                <th>Priority</th>
                <th>Owner</th>
                <th className="num">Qty × Unit</th>
                <th className="num">Allocated (₹)</th>
              </tr>
            </thead>
            <tbody>
              {vb.categories.map((cat, idx) => (
                <React.Fragment key={cat.id || cat.name}>
                  <tr style={{ background: "rgba(240, 231, 216, 0.03)" }}>
                    <td colSpan={4} style={{ fontWeight: 600, color: "var(--champagne-bright)" }}>
                      <span
                        style={{
                          display: "inline-block",
                          width: 8,
                          height: 8,
                          borderRadius: 1,
                          background: CHART_COLORS[idx % CHART_COLORS.length],
                          marginRight: 8,
                        }}
                      />
                      {cat.name}
                      <span style={{ fontWeight: 400, color: "var(--stone)", marginLeft: 10, fontSize: "0.78rem" }}>
                        {cat.rationale}
                      </span>
                    </td>
                    <td className="num" style={{ fontWeight: 600, color: "var(--champagne-bright)" }}>
                      ₹{cat.verifiedSubtotal.toLocaleString("en-IN")}
                    </td>
                  </tr>
                  {cat.items.map((item) => (
                    <tr key={item.id || item.name}>
                      <td style={{ paddingLeft: "1.5rem", color: "var(--ivory)" }}>{item.name}</td>
                      <td>
                        <span className={item.priority === "Essential" ? "status-text gold" : "status-text muted"}>
                          {item.priority}
                        </span>
                      </td>
                      <td style={{ color: "var(--stone)", fontSize: "0.8rem" }}>{item.ownerRole}</td>
                      <td className="num" style={{ color: "var(--ivory-soft)" }}>
                        {item.quantity} × ₹{Number(item.unitCost).toLocaleString("en-IN")}
                      </td>
                      <td className="num" style={{ color: "var(--ivory)" }}>
                        ₹{item.verifiedAllocatedAmount.toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}
              <tr>
                <td colSpan={4} style={{ fontWeight: 600, color: "var(--ivory-soft)" }}>
                  Contingency Reserve Buffer
                </td>
                <td className="num" style={{ fontWeight: 600, color: "var(--ivory)" }}>
                  ₹{vb.contingencyReserve.toLocaleString("en-IN")}
                </td>
              </tr>
              <tr style={{ background: "rgba(182, 154, 105, 0.08)" }}>
                <td colSpan={4} style={{ fontWeight: 600, color: "var(--champagne-bright)" }}>
                  Deterministically Verified Grand Total (Cap ₹{vb.availableBudget.toLocaleString("en-IN")})
                </td>
                <td className="num" style={{ fontWeight: 700, color: vb.withinBudget ? "var(--sage)" : "var(--oxblood-bright)" }}>
                  ₹{vb.verifiedGrandTotal.toLocaleString("en-IN")}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
