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
    <section id="section-create" className="studio-section">
      <div className="section-header">
        <div>
          <div className="section-kicker">Section A • Production Brief</div>
          <h2 className="section-title">Event Creation &amp; Intake</h2>
          <p className="section-subtitle">
            Define operational constraints to dispatch Mastermind, Workhorse, and Devil&apos;s Advocate.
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
          Load Demo: Neon Nexus (₹50,000 • 300 Guests)
        </button>
      </div>

      <form className="card card-gold" onSubmit={handleSubmit}>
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
              <Calendar size={12} style={{ verticalAlign: "middle", marginRight: 4 }} />
              Event Date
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
              <Wallet size={12} style={{ verticalAlign: "middle", marginRight: 4 }} />
              Available Budget (₹ INR)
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
              <Users size={12} style={{ verticalAlign: "middle", marginRight: 4 }} />
              Expected Guests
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
          <div className="banner error" style={{ marginTop: "1rem" }}>
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{combinedError}</span>
          </div>
        )}

        <div className="intake-actions no-print">
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
            <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Execution Engine:</span>
            <select
              aria-label="Execution Engine Mode"
              value={executionMode}
              onChange={(e) => onModeChange(e.target.value)}
              style={{
                background: "#0a090e",
                color: "var(--text-primary)",
                border: "1px solid var(--border-silver)",
                borderRadius: 7,
                padding: "0.4rem 0.65rem",
                fontSize: "0.82rem",
              }}
            >
              <option value="live" disabled={!aiConfigured}>
                {aiConfigured ? "Live Gemini Triad Orchestration" : "Live Gemini (API Key Not Detected)"}
              </option>
              <option value="demo">Demo Mode (Deterministic Sample Blueprint)</option>
            </select>
            {!aiConfigured && (
              <span style={{ fontSize: "0.76rem", color: "#f6cb7d" }}>
                Server GEMINI_API_KEY not set — Demo Mode active &amp; clearly labelled.
              </span>
            )}
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? (
              <>
                <Loader2 size={16} className="spin" />
                Orchestrating Triad &amp; Auditing...
              </>
            ) : (
              <>
                <Sparkles size={16} />
                Generate Audited Production Blueprint
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
