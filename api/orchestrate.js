import { runProductionOrchestration } from "../lib/orchestrator.js";

function mapSafeApiError(err) {
  const status = Number(err?.statusCode || err?.status || 500);
  const rawMessage = String(err?.message || "");

  if (err?.validationErrors || (status === 400 && !/API_KEY|API key|INVALID_ARGUMENT/i.test(rawMessage))) {
    return {
      status: 400,
      body: {
        error: rawMessage || "Invalid event parameters.",
        validationErrors: err?.validationErrors || [],
        code: "VALIDATION_ERROR",
      },
    };
  }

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
          "Live Gemini authentication failed because the server-side GEMINI_API_KEY is invalid or lacks permission. Check Settings > Secrets (or your deployment environment variables) or switch to Demo Mode.",
        code: "AUTH_ERROR",
      },
    };
  }

  if (status === 429 || /rate limit|quota|429|RESOURCE_EXHAUSTED/i.test(rawMessage)) {
    return {
      status: 429,
      body: {
        error: "Gemini API rate limit or quota reached. Please wait a moment and retry, or switch to Demo Mode.",
        code: "RATE_LIMIT",
      },
    };
  }

  if (status === 404 || /NOT_FOUND|model.*not found/i.test(rawMessage)) {
    return {
      status: 502,
      body: {
        error:
          "The configured Gemini model was not found or is unsupported. Verify GEMINI_MODEL on the server or switch to Demo Mode.",
        code: "MODEL_NOT_FOUND",
      },
    };
  }

  if (/ENOTFOUND|ECONNREFUSED|ETIMEDOUT|fetch failed|network/i.test(rawMessage)) {
    return {
      status: 503,
      body: {
        error: "Unable to reach the Gemini API from the server due to a network error. Please retry or use Demo Mode.",
        code: "NETWORK_ERROR",
      },
    };
  }

  return {
    status: 500,
    body: {
      error: "Orchestration failed while coordinating the three agents. Please retry or switch to Demo Mode.",
      code: "ORCHESTRATION_ERROR",
    },
  };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { eventInput, mode } = req.body || {};
    const result = await runProductionOrchestration(eventInput, { mode });
    return res.status(200).json(result);
  } catch (err) {
    console.error("[/api/orchestrate error]:", err?.message || err);
    const mapped = mapSafeApiError(err);
    return res.status(mapped.status).json(mapped.body);
  }
}
