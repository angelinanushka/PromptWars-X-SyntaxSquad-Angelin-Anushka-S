import React, { useState } from "react";
import { Sparkles, Loader2, Calendar, Users, Wallet, Wand2, AlertCircle } from "lucide-react";

const EVENT_TYPES = [
  "College Festival",
  "Fashion Show",
  "Workshop",
  "Conference",
  "Birthday Celebration",
  "Corporate Event",
  "Cultural Programme",
];

const VENUE_SETTINGS = [
  "Hybrid (Indoor + Covered Outdoor)",
  "Indoor Auditorium / Hall",
  "Open-Air Campus Grounds",
  "Multi-Room Convention Wing",
];

export const NEON_NEXUS_PRESET = {
  eventName: "Neon Nexus College Fest",
  eventType: "College Festival",
  eventDate: "2026-12-20",
  budget: 50000,
  guestCount: 300,
  venueSetting: "Hybrid (Indoor + Covered Outdoor)",
  notes: "Student cultural & tech showcase with opening keynote, interactive booths, and evening headline stage.",
};

export default function EventIntake({
  eventInput,
  onChange,
  onGenerate,
  loading,
  aiConfigured,
  executionMode,
  onModeChange,
  validationError,
}) {
  const [localError, setLocalError] = useState("");

  function handleField(field, value) {
    setLocalError("");
    onChange({
      ...eventInput,
      [field]: value,
    });
  }

  function handleSubmit(e) {
    e.preventDefault();
    const budget = Number(eventInput.budget);
    const guests = Number(eventInput.guestCount);
    if (!eventInput.eventName.trim() || eventInput.eventName.trim().length < 2) {
      setLocalError("Please enter a valid Event Name (at least 2 characters).");
      return;
    }
    if (!eventInput.eventDate) {
      setLocalError("Please select an Event Date.");
      return;
    }
    if (!Number.isFinite(budget) || budget < 1000) {
      setLocalError("Available Budget must be at least ₹1,000.");
      return;
    }
    if (!Number.isInteger(guests) || guests < 1) {
      setLocalError("Expected Guests must be a whole number of at least 1.");
      return;
    }
    setLocalError("");
    onGenerate();
  }

  const combinedError = localError || validationError;

  return (
    <section id="section-create" className="studio-subsection">
      <div className="subsection-header">
        <div>
          <div className="act-kicker">Production Brief · Intake</div>
          <h3 className="subsection-title">Event Creation &amp; Constraints</h3>
          <p className="subsection-subtitle">
            Define operational parameters to dispatch Mastermind, Workhorse, and Devil&apos;s Advocate.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm no-print"
          onClick={() => {
            setLocalError("");
            onChange({ ...NEON_NEXUS_PRESET });
          }}
          disabled={loading}
        >
          <Wand2 size={14} />
          <span>Load Preset: Neon Nexus (₹50,000 · 300 Guests)</span>
        </button>
      </div>

      <form className="editorial-panel editorial-panel-gold" onSubmit={handleSubmit}>
        <div className="intake-grid">
          <div className="field span-2">
            <label htmlFor="eventName">Event Name</label>
            <input
              id="eventName"
              type="text"
              placeholder="e.g. Neon Nexus College Fest"
              value={eventInput.eventName}
              onChange={(e) => handleField("eventName", e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="eventType">Event Type</label>
            <select
              id="eventType"
              value={eventInput.eventType}
              onChange={(e) => handleField("eventType", e.target.value)}
            >
              {EVENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="eventDate">
              <Calendar size={12} />
              <span>Event Date</span>
            </label>
            <input
              id="eventDate"
              type="date"
              value={eventInput.eventDate}
              onChange={(e) => handleField("eventDate", e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="budget">
              <Wallet size={12} />
              <span>Available Budget (₹ INR)</span>
            </label>
            <input
              id="budget"
              type="number"
              min="1000"
              step="500"
              value={eventInput.budget}
              onChange={(e) => handleField("budget", e.target.value === "" ? "" : Number(e.target.value))}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="guestCount">
              <Users size={12} />
              <span>Expected Guests</span>
            </label>
            <input
              id="guestCount"
              type="number"
              min="1"
              step="1"
              value={eventInput.guestCount}
              onChange={(e) =>
                handleField("guestCount", e.target.value === "" ? "" : Math.floor(Number(e.target.value)))
              }
              required
            />
          </div>

          <div className="field">
            <label htmlFor="venueSetting">Venue Configuration</label>
            <select
              id="venueSetting"
              value={eventInput.venueSetting}
              onChange={(e) => handleField("venueSetting", e.target.value)}
            >
              {VENUE_SETTINGS.map((setting) => (
                <option key={setting} value={setting}>
                  {setting}
                </option>
              ))}
            </select>
          </div>

          <div className="field span-2">
            <label htmlFor="notes">Production Brief &amp; Special Directives (Optional)</label>
            <input
              id="notes"
              type="text"
              placeholder="Stage priorities, VIP needs, curfew constraints, or accessibility notes..."
              value={eventInput.notes}
              onChange={(e) => handleField("notes", e.target.value)}
            />
          </div>
        </div>

        {combinedError && (
          <div className="banner error" style={{ marginTop: "1.15rem", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap" }} role="alert">
            <div style={{ display: "flex", alignItems: "flex-start", gap: "0.65rem", flex: 1, minWidth: 240 }}>
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{combinedError}</span>
            </div>
            {executionMode === "live" && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setLocalError("");
                  onModeChange("demo");
                }}
              >
                Switch to Demo Mode
              </button>
            )}
          </div>
        )}

        <div className="intake-actions no-print">
          <div style={{ display: "flex", alignItems: "center", gap: "0.85rem", flexWrap: "wrap" }}>
            <span style={{ fontSize: "0.8rem", color: "var(--stone)" }}>Execution Mode:</span>
            <div className="segmented-bar" role="group" aria-label="Execution Engine Mode">
              <button
                type="button"
                className={`segmented-btn ${executionMode === "live" ? "active" : ""}`}
                disabled={loading}
                onClick={() => {
                  setLocalError("");
                  onModeChange("live");
                }}
                title={aiConfigured ? "Run real sequential Gemini orchestration" : "Requires server-side GEMINI_API_KEY"}
              >
                Live Gemini Triad
              </button>
              <button
                type="button"
                className={`segmented-btn ${executionMode === "demo" ? "active" : ""}`}
                disabled={loading}
                onClick={() => {
                  setLocalError("");
                  onModeChange("demo");
                }}
              >
                Demo Mode (Deterministic Sample)
              </button>
            </div>
            {!aiConfigured && executionMode === "live" && (
              <span className="status-text warning" style={{ fontSize: "0.75rem" }}>
                Live Gemini is not configured yet. Please configure the secure server-side API key or switch to Demo Mode.
              </span>
            )}
            {!aiConfigured && executionMode === "demo" && (
              <span className="status-text gold" style={{ fontSize: "0.75rem" }}>
                Server GEMINI_API_KEY not configured — Demo Mode ready.
              </span>
            )}
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? (
              <>
                <Loader2 size={16} className="spin" />
                <span>Orchestrating Triad &amp; Auditing...</span>
              </>
            ) : (
              <>
                <Sparkles size={16} />
                <span>Generate Production Blueprint</span>
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
