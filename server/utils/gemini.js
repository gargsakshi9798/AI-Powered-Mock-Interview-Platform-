/**
 * Gemini AI client — direct REST API with retry + model fallback chain.
 * Tries models in order until one succeeds.
 */

const https = require("https");

const API_KEY = () => process.env.GEMINI_API_KEY; // lazy — read at call time, not module load time
const BASE    = "https://generativelanguage.googleapis.com/v1beta/models";

// Model priority chain — tries each in order
// All models below have a free tier on the Gemini Developer API.
// gemini-1.5-* were removed (404); gemini-2.0-* are deprecated but still respond.
// gemini-2.5-flash-lite and gemini-3.1-flash-lite are the most quota-friendly.
const MODEL_CHAIN = [
  "gemini-2.5-flash-lite",   // fastest, most quota-friendly free model
  "gemini-2.5-flash",        // best quality free model
  "gemini-3.1-flash-lite",   // newest lite, stable free tier
  "gemini-2.0-flash-lite",   // deprecated but still responds; good fallback
  "gemini-2.0-flash",        // deprecated but still responds
];

const GEN_CONFIG = {
  temperature:     0.7,
  topP:            0.9,
  maxOutputTokens: 1024,
};

// ─── HTTP helper ──────────────────────────────────────────────────────────────
const REQUEST_TIMEOUT_MS = 15000; // 15 seconds — Gemini should respond well within this

function httpsPost(url, body) {
  return new Promise((resolve, reject) => {
    const data   = JSON.stringify(body);
    const urlObj = new URL(url);

    const req = https.request(
      {
        hostname: urlObj.hostname,
        path:     urlObj.pathname + urlObj.search,
        method:   "POST",
        timeout:  REQUEST_TIMEOUT_MS,
        headers:  {
          "Content-Type":   "application/json",
          "Content-Length": Buffer.byteLength(data),
        },
      },
      (res) => {
        let raw = "";
        res.on("data", (c) => { raw += c; });
        res.on("end", () => {
          try   { resolve({ status: res.statusCode, body: JSON.parse(raw) }); }
          catch { resolve({ status: res.statusCode, body: raw }); }
        });
      }
    );
    req.on("timeout", () => {
      req.destroy(new Error(`Gemini request timed out after ${REQUEST_TIMEOUT_MS / 1000}s`));
    });
    req.on("error", reject);
    req.write(data);
    req.end();
  });
}

// ─── Sleep helper ─────────────────────────────────────────────────────────────
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ─── Single model call ────────────────────────────────────────────────────────
async function callModel(model, prompt, key) {
  const url  = `${BASE}/${model}:generateContent?key=${key}`;
  const body = {
    contents:         [{ parts: [{ text: prompt }] }],
    generationConfig: GEN_CONFIG,
  };

  const { status, body: res } = await httpsPost(url, body);

  if (status === 200) {
    const text = res?.candidates?.[0]?.content?.parts?.[0]?.text;
    return { ok: true, text: text?.trim() || null };
  }

  const errMsg = res?.error?.message || String(res).slice(0, 120);
  return { ok: false, status, errMsg };
}

// ─── ask — tries model chain with retries ─────────────────────────────────────
async function ask(prompt) {
  if (!API_KEY()) {
    console.error("[Gemini] GEMINI_API_KEY not set in .env");
    return null;
  }

  for (const model of MODEL_CHAIN) {
    // Try each model up to 2 times (handles transient 503)
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const result = await callModel(model, prompt, API_KEY());

        if (result.ok) {
          if (model !== MODEL_CHAIN[0] || attempt > 1) {
            console.log(`[Gemini] Success with model: ${model} (attempt ${attempt})`);
          }
          return result.text;
        }

        const { status, errMsg } = result;

        // 429 quota exceeded — skip this model entirely
        if (status === 429) {
          console.warn(`[Gemini] ${model} quota exceeded — trying next model.`);
          await sleep(500); // brief pause before trying next model
          break;
        }

        // 403 permission denied / billing — skip to next model
        if (status === 403) {
          console.warn(`[Gemini] ${model} access denied (403) — trying next model.`);
          break;
        }

        // 404 model not found — skip
        if (status === 404) {
          console.warn(`[Gemini] ${model} not found (404) — trying next model.`);
          break;
        }

        // 503 overloaded — wait and retry once
        if (status === 503 && attempt === 1) {
          console.warn(`[Gemini] ${model} overloaded — retrying in 2s…`);
          await sleep(2000);
          continue;
        }

        // 400 invalid key or bad request — no point retrying
        if (status === 400) {
          console.error(`[Gemini] ${model} bad request (400): ${errMsg}`);
          break;
        }

        console.warn(`[Gemini] ${model} HTTP ${status}: ${errMsg} — trying next model.`);
        break;

      } catch (err) {
        console.error(`[Gemini] ${model} network error:`, err?.message);
        break;
      }
    }
  }

  console.error("[Gemini] All models failed — using fallback.");
  return null;
}

// ─── askJSON ──────────────────────────────────────────────────────────────────
async function askJSON(prompt) {
  const raw = await ask(prompt);
  if (!raw) return null;

  try {
    const cleaned = raw
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
    return JSON.parse(cleaned);
  } catch {
    // Try to extract JSON object/array from the response
    const match = raw.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
    if (match) {
      try { return JSON.parse(match[1]); } catch { /* fall through */ }
    }
    console.error("[Gemini] JSON parse failed. Raw:", raw.slice(0, 200));
    return null;
  }
}

module.exports = { ask, askJSON };
