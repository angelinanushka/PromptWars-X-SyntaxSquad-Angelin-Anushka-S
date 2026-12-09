import { runChaosSimulation } from "../lib/orchestrator.js";

function mapChaosError(err) {
  const status = Number(err?.statusCode || err?.status || 500);
  const rawMessage = String(err?.message || "");

  if (err?.code === "GEMINI_UNAVAILABLE") {
    return {
      status: 503,
      body: {
        error:
          "Live Gemini is not configured yet. Please configure the secure server-side GEMINI_API_KEY or switch to Demo Mode.",
        code: "GEMINI_UNAVAILABLE",
      },
    };
  }

  if (
    status === 401 ||
    status === 403 ||
    /API_KEY_INVALID|API key not valid|permission|UNAUTHENTICATED|PERMISSION_DENIED/i.test(rawMessage)
  ) {
    return {
      status: 503,
      body: {
        error:
          "Live Gemini authentication failed because the server-side GEMINI_API_KEY is invalid or lacks permission. Check Settings > Secrets or switch to Demo Mode.",
        code: "AUTH_ERROR",
      },
    };
  }

  if (status === 400) {
    return {
      status: 400,
      body: { error: rawMessage || "Invalid Chaos Simulation request." },
    };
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

  if (/ENOTFOUND|ECONNREFUSED|ETIMEDOUT|fetch failed|network/i.test(rawMessage)) {
    return {
      status: 503,
      body: {
        error: "Unable to reach the Gemini API from the server during Chaos Simulation. Please retry or use Demo Mode.",
        code: "NETWORK_ERROR",
      },
    };
  }

  return {
    status: 500,
    body: {
      error: "Chaos Simulation orchestration failed. Please retry or switch to Demo Mode.",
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
