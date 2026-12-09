import { runChaosSimulation } from "../lib/orchestrator.js";

function mapChaosError(err) {
  const status = Number(err?.statusCode || err?.status || 500);
  const rawMessage = String(err?.message || "");

  if (status === 400) {
    return { status: 400, body: { error: rawMessage || "Invalid Chaos Simulation request." } };
  }
  if (status === 429 || /rate limit|quota|429|RESOURCE_EXHAUSTED/i.test(rawMessage)) {
    return {
      status: 429,
      body: {
        error: "Gemini API rate limit reached during Chaos Simulation. Wait briefly or run in Demo Mode.",
        code: "RATE_LIMIT",
      },
    };
  }
  if (status === 401 || status === 403 || /api key|UNAUTHENTICATED/i.test(rawMessage)) {
    return {
      status: 503,
      body: {
        error: "Gemini API authentication failed. Verify GEMINI_API_KEY on the server.",
        code: "AUTH_ERROR",
      },
    };
  }
  return {
    status: 500,
    body: {
      error: "Chaos Simulation orchestration failed. Please retry.",
      code: "CHAOS_ERROR",
    },
  };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { originalBlueprint, eventInput, scenario, mode } = req.body || {};
    const result = await runChaosSimulation({
      originalBlueprint,
      eventInput,
      scenario,
      mode,
    });
    return res.status(200).json(result);
  } catch (err) {
    console.error("[/api/chaos error]:", err?.message || err);
    const mapped = mapChaosError(err);
    return res.status(mapped.status).json(mapped.body);
  }
}
