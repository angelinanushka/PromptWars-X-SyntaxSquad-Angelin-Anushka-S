import { runProductionOrchestration } from "../lib/orchestrator.js";

function mapSafeApiError(err) {
  const status = Number(err?.statusCode || err?.status || 500);
  const rawMessage = String(err?.message || "");

  if (status === 400 || err?.validationErrors) {
    return {
      status: 400,
      body: {
        error: rawMessage || "Invalid event parameters.",
        validationErrors: err.validationErrors || [],
      },
    };
  }
  if (status === 429 || /rate limit|quota|429|RESOURCE_EXHAUSTED/i.test(rawMessage)) {
    return {
      status: 429,
      body: {
        error: "Gemini API rate limit reached. Please retry in a few seconds or switch to Demo Mode.",
        code: "RATE_LIMIT",
      },
    };
  }
  if (status === 401 || status === 403 || /api key|permission|UNAUTHENTICATED/i.test(rawMessage)) {
    return {
      status: 503,
      body: {
        error: "Gemini API authentication failed on the server. Verify GEMINI_API_KEY or use Demo Mode.",
        code: "AUTH_ERROR",
      },
    };
  }
  if (err?.code === "GEMINI_UNAVAILABLE") {
    return {
      status: 503,
      body: {
        error: rawMessage,
        code: "GEMINI_UNAVAILABLE",
      },
    };
  }

  return {
    status: 500,
    body: {
      error: "Orchestration failed while coordinating the three agents. Please retry or use Demo Mode.",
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
