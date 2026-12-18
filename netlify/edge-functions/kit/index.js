// Netlify Edge Function: /api/kit
// Checks the buyer's access code, then streams a step's draft from Claude.
// The API key and access code live in Netlify's environment variables, never in this code.
// Nothing a buyer writes is stored or logged here.

import { SYSTEM_PROMPT, STEPS, MODES } from "./prompts.js";

const MODEL = "claude-sonnet-5-5";
const MAX_FIELD = 8000;
const MAX_EARLIER = 9000;

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

const clip = (v, n = MAX_FIELD) => String(v == null ? "" : v).slice(0, n);

// ---------- Ivorey (HighLevel) ----------
const IVOREY_TAG = "launch kit";
const IVOREY_API = "https://services.leadconnectorhq.com";
const DEFAULT_IVOREY_LOCATION_ID = "JVSm1L9bFljXu1wiHwjb";

// Adds the buyer to Ivorey tagged "launch kit". Only first name and email are sent.
async function sendToEmailList(body) {
  const email = clip(body.email, 120).trim();
  const name = clip(body.name, 40).trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;
  const token = Netlify.env.get("IVOREY_API_TOKEN");
  if (!token) return;
  const locationId = Netlify.env.get("IVOREY_LOCATION_ID") || DEFAULT_IVOREY_LOCATION_ID;
  const headers = {
    Authorization: `Bearer ${token}`,
    Version: "2021-07-28",
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  try {
    const upsert = await fetch(`${IVOREY_API}/contacts/upsert`, {
      method: "POST",
      headers,
      body: JSON.stringify({ locationId, email, firstName: name || undefined, source: "Millionheir Launch Kit" }),
      signal: AbortSignal.timeout(5000),
    });
    const data = await upsert.json().catch(() => ({}));
    const contactId = data?.contact?.id;
    if (!upsert.ok || !contactId) return;
    await fetch(`${IVOREY_API}/contacts/${contactId}/tags`, {
      method: "POST",
      headers,
      body: JSON.stringify({ tags: [IVOREY_TAG] }),
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    // Never block sign-in because the email list didn't answer.
  }
}

// ---------- building the request ----------
function describeBrand(b) {
  b = b || {};
  const lines = [
    `Her name: ${clip(b.yourName, 60)}`,
    `Business or brand name: ${clip(b.brandName, 80)}`,
    `Dream client in one sentence: ${clip(b.client, 400)}`,
    `Vibe words: ${clip(Array.isArray(b.vibes) ? b.vibes.join(", ") : b.vibes, 200)}`,
    `Tool she sells with: ${clip(b.toolName, 60)}`,
  ];
  const sample = clip(b.sample, 3000).trim();
  lines.push(sample ? `Her writing sample (match this voice):\n"""\n${sample}\n"""` : "Her writing sample: none given.");
  return lines.join("\n");
}

function describeAnswers(answers) {
  if (!answers || typeof answers !== "object") return "(none)";
  const out = [];
  for (const [label, value] of Object.entries(answers).slice(0, 12)) {
    const v = clip(value, 3000).trim();
    if (v) out.push(`- ${clip(label, 300)}\n  ${v}`);
  }
  return out.length ? out.join("\n") : "(none)";
}

export default async (request) => {
  if (request.method === "GET") return json(200, { ok: true });
  if (request.method !== "POST") return json(405, { error: "Method not allowed" });

  const apiKey = Netlify.env.get("ANTHROPIC_API_KEY");
  const passcode = Netlify.env.get("LAUNCH_PASSCODE") || "";
  if (!apiKey || !passcode) return json(500, { error: "The app isn't fully set up yet." });

  let body;
  try {
    body = await request.json();
  } catch {
    return json(400, { error: "Bad request" });
  }

  if (!safeEqual(clip(body.passcode, 80).trim().toLowerCase(), passcode.trim().toLowerCase())) {
    return json(401, { error: "That access code isn't right. You'll find it in your purchase email." });
  }

  if (body.check) {
    await sendToEmailList(body);
    return json(200, { ok: true });
  }

  const stepNum = Number(body.step);
  const step = STEPS[stepNum];
  const mode = MODES[body.mode] ? body.mode : "draft";
  if (!step) return json(400, { error: "Bad request" });

  const parts = [];
  parts.push(`STEP ${stepNum}\n${step.task}`);
  parts.push(`HER BRAND KIT\n${describeBrand(body.brand)}`);
  const earlier = body.earlier && typeof body.earlier === "object" ? body.earlier : {};
  const saved = step.uses
    .map((n) => {
      const t = clip(earlier[n], MAX_EARLIER).trim();
      return t ? `--- From step ${n} ---\n${t}` : "";
    })
    .filter(Boolean);
  if (saved.length) parts.push(`HER SAVED WORK FROM EARLIER STEPS\n${saved.join("\n\n")}`);
  parts.push(`HER ANSWERS FOR THIS STEP\n${describeAnswers(body.answers)}`);

  parts.push(`WHAT TO DO NOW\n${MODES[mode]}`);
  if (mode !== "draft") {
    const current = clip(body.current, 16000).trim();
    if (!current) return json(400, { error: "There's no draft to change yet." });
    parts.push(`THE CURRENT DRAFT\n"""\n${current}\n"""`);
    if (mode === "revise") parts.push(`HER INSTRUCTION\n${clip(body.instruction, 1500)}`);
  }

  const upstream = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 8000,
      stream: true,
      system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: parts.join("\n\n") }],
    }),
  });

  if (!upstream.ok || !upstream.body) {
    const status = upstream.status === 429 || upstream.status === 529 ? 503 : 502;
    return json(status, { error: "Your writing partner is catching her breath. Please try again in a moment." });
  }

  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = "";
  const stream = new ReadableStream({
    async start(controller) {
      const reader = upstream.body.getReader();
      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let idx;
          while ((idx = buffer.indexOf("\n")) !== -1) {
            const line = buffer.slice(0, idx).trim();
            buffer = buffer.slice(idx + 1);
            if (!line.startsWith("data:")) continue;
            const data = line.slice(5).trim();
            if (!data) continue;
            let evt;
            try {
              evt = JSON.parse(data);
            } catch {
              continue;
            }
            if (evt.type === "content_block_delta" && evt.delta && evt.delta.type === "text_delta") {
              controller.enqueue(encoder.encode(evt.delta.text));
            } else if (evt.type === "error") {
              controller.enqueue(encoder.encode("\n\n[[ERROR]]"));
            }
          }
        }
      } catch {
        controller.enqueue(encoder.encode("\n\n[[ERROR]]"));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
};
