require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { GoogleGenAI } = require("@google/genai");

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

const PORT = process.env.PORT || 5000;
const CRICKET_API_BASE = "https://api.cricapi.com/v1";

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    cricketConfigured: Boolean(process.env.CRICKET_API_KEY),
    aiConfigured: Boolean(process.env.GEMINI_API_KEY),
    provider: "Cricket Data API (CricAPI)"
  });
});

async function cricketRequest(endpoint, params = {}) {
  if (!process.env.CRICKET_API_KEY) {
    const error = new Error("Cricket API key is not configured. Add CRICKET_API_KEY to .env.");
    error.status = 503;
    throw error;
  }
  const url = new URL(`${CRICKET_API_BASE}/${endpoint}`);
  url.searchParams.set("apikey", process.env.CRICKET_API_KEY);
  url.searchParams.set("offset", "0");
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, String(value));
  }
  const response = await fetch(url);
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.status === "failure") {
    const error = new Error(payload.reason || payload.message || `Cricket provider returned HTTP ${response.status}`);
    error.status = response.status || 502;
    throw error;
  }
  return payload;
}

app.get("/api/matches", async (_req, res) => {
  try {
    const payload = await cricketRequest("currentMatches", { });
    res.set("Cache-Control", "no-store");
    res.json({
      source: "Cricket Data API",
      updatedAt: new Date().toISOString(),
      data: Array.isArray(payload.data) ? payload.data : [],
      info: payload.info || null
    });
  } catch (error) {
    res.status(error.status || 502).json({ error: error.message });
  }
});

app.get("/api/matches/:id/scorecard", async (req, res) => {
  try {
    const payload = await cricketRequest("match_scorecard", { id: req.params.id });
    res.set("Cache-Control", "no-store");
    res.json({ source: "Cricket Data API", updatedAt: new Date().toISOString(), data: payload.data || null });
  } catch (error) {
    res.status(error.status || 502).json({ error: error.message });
  }
});

app.post("/api/ask", async (req, res) => {
  const question = String(req.body?.question || "").trim();
  const matchContext = req.body?.match || null;
  if (!question) return res.status(400).json({ error: "Please enter a question." });
  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({ error: "Gemini is not configured. Add GEMINI_API_KEY to .env and restart the server." });
  }
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const prompt = [
      "You are Krikbuzz AI, a cricket analyst.",
      "Use only the supplied match data for claims about the current match. Never invent live scores, player stats, commentary, probabilities, or events.",
      "If the supplied data is incomplete or stale, say what is missing and answer only what can be supported.",
      "Distinguish mathematical calculations from predictions. Do not present a win probability unless enough data is supplied to calculate a defensible estimate.",
      "Keep the answer clear, useful, and concise. Explain calculations when relevant.",
      `MATCH DATA (JSON): ${JSON.stringify(matchContext || {})}`,
      `USER QUESTION: ${question}`
    ].join("\n\n");
    const result = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt
    });
    res.json({ answer: result.text || "I couldn't generate an answer. Please try again.", model: "gemini-3.5-flash-lite" });
  } catch (error) {
    console.error("Gemini request failed:", error.message);
    res.status(502).json({ error: "Gemini could not answer right now. Check your API key, quota, and network." });
  }
});

if (require.main === module) {
  app.listen(PORT, () => console.log(`Krikbuzz API running at http://localhost:${PORT}`));
}

module.exports = app;
