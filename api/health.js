import { getGeminiRuntimeStatus } from "../lib/orchestrator.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { configured, model } = getGeminiRuntimeStatus();

  return res.status(200).json({
    ok: true,
    service: "BACKSTAGE: TRIAD",
    aiConfigured: configured,
    model,
    timestamp: new Date().toISOString(),
  });
}
