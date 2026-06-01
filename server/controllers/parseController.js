/**
 * Parse Controller
 * POST /api/parse/resume  — file (PDF/TXT/DOC) ya raw text → Gemini → clean resume text
 * POST /api/parse/jd      — raw JD text → Gemini → structured JD text
 *
 * PDF support: file buffer is sent to Gemini as inline base64 data (native PDF reading).
 * TXT: buffer decoded as UTF-8.
 */

const https    = require("https");
const pdfParse = require("pdf-parse");
const { ask: geminiAsk } = require("../utils/gemini");

const API_KEY     = () => process.env.GEMINI_API_KEY;
const BASE        = "https://generativelanguage.googleapis.com/v1beta/models";
const MODEL_CHAIN = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-2.0-flash-lite", "gemini-1.5-flash", "gemini-1.5-flash-8b"];

// ─── Clean raw text — remove binary garbage, keep readable content ────────────
function cleanText(raw = "") {
  return raw
    // Remove non-printable / binary characters
    .replace(/[^\x09\x0A\x0D\x20-\x7E\u00A0-\uFFFF]/g, " ")
    // Collapse 3+ spaces into single space
    .replace(/ {3,}/g, " ")
    // Collapse 3+ newlines into double newline
    .replace(/\n{3,}/g, "\n\n")
    // Remove lines that are just symbols/garbage (less than 3 real chars)
    .split("\n")
    .filter((line) => line.replace(/[^a-zA-Z0-9]/g, "").length >= 3 || line.trim() === "")
    .join("\n")
    .trim();
}

// ─── HTTP helper ──────────────────────────────────────────────────────────────
function httpsPost(url, body) {
  return new Promise((resolve, reject) => {
    const data   = JSON.stringify(body);
    const urlObj = new URL(url);
    const req    = https.request(
      {
        hostname: urlObj.hostname,
        path:     urlObj.pathname + urlObj.search,
        method:   "POST",
        headers:  { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(data) },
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
    req.on("error", reject);
    req.write(data);
    req.end();
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ─── Ask Gemini with optional inline file (PDF) ───────────────────────────────
async function askGemini(textPrompt, inlineFile = null) {
  if (!API_KEY()) return null;

  // Build parts array
  const parts = [];

  // If a file buffer is provided, add it as inline data FIRST
  if (inlineFile) {
    parts.push({
      inlineData: {
        mimeType: inlineFile.mimeType,
        data:     inlineFile.buffer.toString("base64"),
      },
    });
  }

  // Then add the text instruction
  parts.push({ text: textPrompt });

  const contents = [{ parts }];

  for (const model of MODEL_CHAIN) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const url  = `${BASE}/${model}:generateContent?key=${API_KEY()}`;
        const body = {
          contents,
          generationConfig: { temperature: 0.3, maxOutputTokens: 2048 },
        };

        const { status, body: res } = await httpsPost(url, body);

        if (status === 200) {
          return res?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
        }

        const errMsg = res?.error?.message || "";
        if (status === 429) { break; }                          // quota — try next model
        if (status === 404) { break; }                          // model not found
        if (status === 503 && attempt === 1) { await sleep(2000); continue; } // overloaded — retry
        if (status === 400) {
          console.error(`[Parse] Gemini 400: ${errMsg}`);
          break;
        }
        break;
      } catch (err) {
        console.error(`[Parse] Network error: ${err?.message}`);
        break;
      }
    }
  }
  return null;
}

// ─── MIME type helper ─────────────────────────────────────────────────────────
function getMimeType(originalname = "", mimetype = "") {
  const ext = originalname.split(".").pop().toLowerCase();
  if (ext === "pdf" || mimetype === "application/pdf") return "application/pdf";
  if (ext === "txt" || mimetype === "text/plain")       return "text/plain";
  // DOC/DOCX — Gemini doesn't support these natively, extract as text
  return null;
}

// ─── POST /api/parse/resume ───────────────────────────────────────────────────
async function parseResume(req, res, next) {
  try {
    let inlineFile  = null;
    let rawText     = req.body.text || "";
    let pdfBuffer   = null;  // keep PDF buffer for fallback extraction

    // If a file was uploaded
    if (req.file) {
      const mime = getMimeType(req.file.originalname, req.file.mimetype);

      if (mime === "application/pdf") {
        // Send PDF directly to Gemini — it reads it natively
        inlineFile = { mimeType: "application/pdf", buffer: req.file.buffer };
        pdfBuffer  = req.file.buffer;
      } else if (mime === "text/plain") {
        rawText = req.file.buffer.toString("utf8");
      } else {
        // DOC/DOCX — try UTF-8 decode, strip non-printable chars
        rawText = cleanText(req.file.buffer.toString("utf8"));
      }
    }

    if (!inlineFile && !rawText.trim()) {
      return res.status(400).json({ success: false, message: "No resume content provided." });
    }

    const prompt = `
You are a professional resume formatter. Extract all information from the provided resume and rewrite it as a clean, well-structured, human-readable resume in plain text.

Use this exact structure (skip sections that have no data):

CANDIDATE NAME
Job Title / Role

CONTACT
Email: ...
Phone: ...
LinkedIn: ... (if available)
GitHub: ... (if available)
Location: ... (if available)

PROFESSIONAL SUMMARY
Write 2-3 sentences summarizing the candidate's background, skills, and career goals.

TECHNICAL SKILLS
List all technical skills, tools, and technologies (comma separated).

SOFT SKILLS
List soft skills if mentioned.

WORK EXPERIENCE
Company Name | Role | Duration
- Key responsibility or achievement
- Key responsibility or achievement

PROJECTS
Project Name | Technologies Used
- Brief description of what you built and your contribution

EDUCATION
Degree | Institution | Year

CERTIFICATIONS (if any)
List certifications

ACHIEVEMENTS (if any)
List awards or notable achievements

Rules:
- Extract EVERY piece of information — do not skip anything
- Use plain text only — no markdown, no asterisks (*), no hash (#), no dashes at start
- Make it clean, professional, and easy to read
- If reading from a PDF, extract all text content carefully
- Output should be ready to paste into an interview form
`.trim();

    const formatted = inlineFile
      ? await askGemini(prompt, inlineFile)   // PDF needs inline data — use local askGemini
      : await geminiAsk(prompt);              // text-only — use shared gemini client

    if (formatted) {
      return res.json({ success: true, resumeText: formatted, aiFormatted: true });
    }

    // ── Gemini unavailable — extract text locally ─────────────────────────────
    let fallbackText = "";

    if (pdfBuffer) {
      // Use pdf-parse to extract real text from the PDF buffer
      try {
        const parsed = await pdfParse(pdfBuffer);
        fallbackText = cleanText(parsed.text || "");
        console.log(`[Parse] pdf-parse extracted ${fallbackText.length} chars from PDF`);
      } catch (pdfErr) {
        console.error("[Parse] pdf-parse failed:", pdfErr?.message);
      }
    } else {
      fallbackText = cleanText(rawText);
    }

    if (!fallbackText || fallbackText.trim().split(/\s+/).filter(w => w.length > 2).length < 10) {
      return res.json({
        success:     false,
        resumeText:  "",
        aiFormatted: false,
        message:     "Could not extract text from this PDF. Please paste your resume text manually.",
      });
    }

    return res.json({
      success:     true,
      resumeText:  fallbackText,
      aiFormatted: false,
      message:     "AI formatting unavailable — returning extracted text.",
    });

  } catch (err) {
    next(err);
  }
}

// ─── POST /api/parse/jd ───────────────────────────────────────────────────────
async function parseJD(req, res, next) {
  try {
    const rawText = (req.body.text || "").trim();

    if (!rawText) {
      return res.status(400).json({ success: false, message: "No job description text provided." });
    }

    const prompt = `
You are a professional job description formatter. Extract and rewrite the following job description as a clean, structured, human-readable text.

Raw JD:
"""
${rawText.slice(0, 3000)}
"""

Use this structure (skip sections not present):

ROLE: [Job Title]
COMPANY: [Company Name or "Not specified"]
LOCATION: [Location or "Not specified"]
TYPE: [Full-time / Part-time / Internship / Remote / Hybrid]

ABOUT THE ROLE
2-3 sentence summary of what this role involves.

REQUIRED SKILLS
List all required technical skills and tools (comma separated).

PREFERRED SKILLS
List nice-to-have skills (comma separated).

KEY RESPONSIBILITIES
One responsibility per line (no bullet symbols).

REQUIREMENTS
Education, experience level, and other requirements.

Rules:
- Plain text only — no markdown, no asterisks, no hash symbols
- Extract ALL information from the raw text
- Keep it concise and interview-prep focused
- Human readable format
`.trim();

    const formatted = await geminiAsk(prompt);

    if (!formatted) {
      return res.json({
        success:     true,
        jdText:      rawText,
        aiFormatted: false,
        message:     "AI formatting unavailable — returning original text.",
      });
    }

    res.json({ success: true, jdText: formatted, aiFormatted: true });
  } catch (err) {
    next(err);
  }
}

// ─── POST /api/parse/generate-jd ─────────────────────────────────────────────
async function generateJD(req, res, next) {
  try {
    const role = (req.body.role || "").trim();

    if (!role) {
      return res.status(400).json({ success: false, message: "Target role is required." });
    }

    const prompt = `
You are an expert technical recruiter. Write a realistic, detailed job description for the following role:

Role: ${role}

Use this exact structure:

ROLE: ${role}
COMPANY: TechCorp (use a generic company name)
LOCATION: Remote / Hybrid
TYPE: Full-time

ABOUT THE ROLE
Write 2-3 sentences describing what this role involves and the team context.

REQUIRED SKILLS
List 8-12 specific technical skills, tools, and technologies relevant to this role (comma separated).

PREFERRED SKILLS
List 4-6 nice-to-have skills (comma separated).

KEY RESPONSIBILITIES
List 5-7 specific responsibilities, one per line (no bullet symbols).

REQUIREMENTS
List education, experience level, and other requirements (2-4 lines).

Rules:
- Plain text only — no markdown, no asterisks, no hash symbols
- Be specific and realistic for the ${role} role
- Include technologies and tools actually used in this role
- Keep it concise and interview-prep focused
`.trim();

    const formatted = await geminiAsk(prompt);

    if (!formatted) {
      return res.json({
        success:     false,
        jdText:      "",
        aiFormatted: false,
        message:     "AI unavailable — please paste the job description manually.",
      });
    }

    res.json({ success: true, jdText: formatted, aiFormatted: true });
  } catch (err) {
    next(err);
  }
}

module.exports = { parseResume, parseJD, generateJD };
