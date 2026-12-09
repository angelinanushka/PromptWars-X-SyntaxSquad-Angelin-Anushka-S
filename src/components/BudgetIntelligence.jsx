import React from "react";
import { CheckCircle2, AlertTriangle } from "lucide-react";

const CHART_COLORS = ["#d6b36a", "#8b5cf6", "#b83254", "#34b88a", "#5b8def", "#e2a03f"];

function BudgetDonutChart({ categories, contingencyReserve, total }) {
  const slices = [
    ...categories.map((cat, idx) => ({
      label: cat.name,
      value: cat.verifiedSubtotal,
      color: CHART_COLORS[idx % CHART_COLORS.length],
    })),
    ...(contingencyReserve > 0
      ? [{ label: "Contingency Reserve", value: contingencyReserve, color: "#64748b" }]
      : []),
  ].filter((s) => s.value > 0);

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  let offsetAccumulator = 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem" }}>
      <svg width="180" height="180" viewBox="0 0 180 180" role="img" aria-label="Budget allocation donut chart">
        <circle cx="90" cy="90" r={radius} fill="none" stroke="#1d1926" strokeWidth="22" />
        {total > 0 &&
          slices.map((slice) => {
            const fraction = slice.value / total;
            const dashLength = fraction * circumference;
            const dashOffset = -offsetAccumulator;
            offsetAccumulator += dashLength;
            return (
              <circle
                key={slice.label}
                cx="90"
                cy="90"
                r={radius}
                fill="none"
                stroke={slice.color}
                strokeWidth="22"
                strokeDasharray={`${dashLength} ${circumference}`}
                strokeDashoffset={dashOffset}
                transform="rotate(-90 90 90)"
              />
            );
          })}
        <text x="90" y="84" textAnchor="middle" fill="#b9b4c4" fontSize="11" fontFamily="Inter, sans-serif">
          VERIFIED SPEND
        </text>
        <text x="90" y="104" textAnchor="middle" fill="#f0d79e" fontSize="15" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          ₹{total.toLocaleString("en-IN")}
        </text>
      </svg>

      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "0.45rem" }}>
        {slices.map((slice) => {
          const pct = total > 0 ? Math.round((slice.value / total) * 100) : 0;
          return (
            <div key={slice.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.79rem", gap: "0.5rem" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem", color: "var(--text-silver)" }}>
                <span style={{ width: 9, height: 9, borderRadius: 2, background: slice.color, flexShrink: 0 }} />
                {slice.label}
              </span>
              <span className="font-mono" style={{ color: "var(--text-primary)" }}>
                {pct}% • ₹{slice.value.toLocaleString("en-IN")}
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
    <section id="section-budget" className="studio-section">
      <div className="section-header">
        <div>
          <div className="section-kicker">Section E • Financial Verification</div>
          <h2 className="section-title">Budget Intelligence</h2>
          <p className="section-subtitle">
            Itemized allocations verified deterministically in JavaScript against the ₹{vb.availableBudget.toLocaleString("en-IN")} cap.
          </p>
        </div>
        <span className={`badge ${vb.withinBudget ? "emerald" : "burgundy"}`}>
          {vb.withinBudget ? (
            <>
              <CheckCircle2 size={13} />
              Within Budget (Remaining: ₹{vb.remainingUnallocated.toLocaleString("en-IN")})
            </>
          ) : (
            <>
              <AlertTriangle size={13} />
              Over Budget by ₹{Math.abs(vb.remainingUnallocated).toLocaleString("en-IN")}
            </>
          )}
        </span>
      </div>

      <div className="budget-layout">
        <div className="card">
          <BudgetDonutChart
            categories={vb.categories}
            contingencyReserve={vb.contingencyReserve}
            total={vb.verifiedGrandTotal}
          />
        </div>

        <div className="card" style={{ overflowX: "auto" }}>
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
                  <tr style={{ background: "rgba(255,255,255,0.025)" }}>
                    <td colSpan={4} style={{ fontWeight: 700, color: "var(--gold-bright)" }}>
                      <span
                        style={{
                          display: "inline-block",
                          width: 8,
                          height: 8,
                          borderRadius: 2,
                          background: CHART_COLORS[idx % CHART_COLORS.length],
                          marginRight: 8,
                        }}
                      />
                      {cat.name}
                      <span style={{ fontWeight: 400, color: "var(--text-muted)", marginLeft: 8, fontSize: "0.76rem" }}>
                        {cat.rationale}
                      </span>
                    </td>
                    <td className="num" style={{ fontWeight: 700, color: "var(--gold-bright)" }}>
                      ₹{cat.verifiedSubtotal.toLocaleString("en-IN")}
                    </td>
                  </tr>
                  {cat.items.map((item) => (
                    <tr key={item.id || item.name}>
                      <td style={{ paddingLeft: "1.4rem", color: "var(--text-primary)" }}>{item.name}</td>
                      <td>
                        <span className={`badge ${item.priority === "Essential" ? "gold" : ""}`}>
                          {item.priority}
                        </span>
                      </td>
                      <td style={{ color: "var(--text-muted)", fontSize: "0.78rem" }}>{item.ownerRole}</td>
                      <td className="num" style={{ color: "var(--text-silver)" }}>
                        {item.quantity} × ₹{Number(item.unitCost).toLocaleString("en-IN")}
                      </td>
                      <td className="num">₹{item.verifiedAllocatedAmount.toLocaleString("en-IN")}</td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}
              <tr>
                <td colSpan={4} style={{ fontWeight: 600, color: "var(--text-silver)" }}>
                  Contingency Reserve Buffer
                </td>
                <td className="num" style={{ fontWeight: 600 }}>
                  ₹{vb.contingencyReserve.toLocaleString("en-IN")}
                </td>
              </tr>
              <tr style={{ background: "rgba(214, 179, 106, 0.08)" }}>
                <td colSpan={4} style={{ fontWeight: 700, color: "var(--gold-bright)" }}>
                  DETERMINISTICALLY VERIFIED GRAND TOTAL (Cap: ₹{vb.availableBudget.toLocaleString("en-IN")})
                </td>
                <td className="num" style={{ fontWeight: 700, color: vb.withinBudget ? "#8fe8c7" : "#ffb3c4" }}>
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
