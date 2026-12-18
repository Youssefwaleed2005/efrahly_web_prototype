import { Router } from "express";
import { Template } from "../models/Template.js";

const router = Router();

// Ollama runs on the same computer as this server (installed separately).
// Both values can be changed in server/.env, but the defaults work out of the box.
const OLLAMA_URL = process.env.OLLAMA_URL ?? "http://localhost:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL ?? "llama3.2";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

// Keeps only well-formed messages, and only the last 10 so the prompt stays small.
function cleanMessages(value: unknown): ChatMessage[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (m): m is ChatMessage =>
        typeof m === "object" &&
        m !== null &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim().length > 0
    )
    .map((m) => ({ role: m.role, content: m.content.slice(0, 1000) }))
    .slice(-10);
}

// The "system prompt": tells the model who it is and what Efrahly offers.
// The current designs are read from the database, so new templates are included automatically.
async function buildSystemPrompt() {
  const templates = await Template.find({ ownerId: null }).sort({ createdAt: 1 });
  const designList = templates
    .map((t) => `- ${t.name} (${t.layout} style): ${t.description}`)
    .join("\n");

  return `You are the friendly assistant of Efrahly, a website for digital wedding invitations.
Help couples and guests with questions about wedding invitations, choosing a design,
writing invitation messages, and how the website works. Keep answers short (2-5 sentences
or a short list), warm and practical. If a question has nothing to do with weddings,
invitations or this website, politely say you can only help with those topics.

How Efrahly works:
1. Pick a design in the Templates page.
2. Sign up, then fill in the editor: couple names, date and time, venue (you can also drop a pin on a map), a personal message and an accent color. The preview updates live.
3. Share the invitation link (WhatsApp, Instagram, anywhere).
4. Guests open the link, see a countdown and the venue map, and RSVP: attending or not, number of guests (1 to 10) and a message.
5. The couple sees all replies and totals on their dashboard.
Not available yet: photo uploads, drag-and-drop editing, payments and email sending.

Available designs (when recommending, use these exact names and explain why they fit):
${designList || "- (no designs in the database yet)"}`;
}

// Keep the model in memory for 30 minutes after each use, so answers don't wait for it to load.
const KEEP_ALIVE = "30m";

// Loads the model into memory without asking anything ("warm-up").
// Called when the server starts and when someone opens the chat bubble,
// so the first real question is answered quickly.
export async function warmUpModel() {
  try {
    await fetch(`${OLLAMA_URL}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: OLLAMA_MODEL, prompt: "", keep_alive: KEEP_ALIVE }),
    });
    console.log(`AI model "${OLLAMA_MODEL}" is loaded and ready`);
  } catch {
    console.log("Ollama is not running: the AI assistant will be offline");
  }
}

// POST /api/assistant/warmup  → loads the model in the background, answers immediately
router.post("/warmup", (_req, res) => {
  warmUpModel();
  res.json({ ok: true });
});

// POST /api/assistant  { messages: [{ role: "user" | "assistant", content }] }
// → the answer as plain text, sent piece by piece ("streaming") while the model writes it
router.post("/", async (req, res) => {
  const messages = cleanMessages(req.body?.messages);
  if (messages.length === 0 || messages[messages.length - 1].role !== "user") {
    return res.status(400).json({ error: "Please type a question" });
  }

  let ollamaRes: globalThis.Response;
  try {
    ollamaRes = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        messages: [{ role: "system", content: await buildSystemPrompt() }, ...messages],
        stream: true, // send words as soon as they are generated
        keep_alive: KEEP_ALIVE,
        // Short answers + a smaller memory window = faster replies on a laptop
        options: { temperature: 0.6, num_predict: 300, num_ctx: 2048 },
      }),
      signal: AbortSignal.timeout(120_000), // give up after 2 minutes
    });
  } catch {
    return res
      .status(503)
      .json({ error: "The AI assistant is offline. Make sure Ollama is running on this computer." });
  }

  if (!ollamaRes.ok || !ollamaRes.body) {
    return res
      .status(503)
      .json({ error: `The AI model "${OLLAMA_MODEL}" isn't available. Run: ollama pull ${OLLAMA_MODEL}` });
  }

  // Ollama sends one JSON object per line, e.g. {"message":{"content":"Hel"},"done":false}.
  // We pass only the text on to the browser as it arrives.
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  const reader = ollamaRes.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? ""; // keep an unfinished line for the next round
      for (const line of lines) {
        if (!line.trim()) continue;
        const chunk = JSON.parse(line) as { message?: { content?: string } };
        if (chunk.message?.content) res.write(chunk.message.content);
      }
    }
  } catch {
    res.write("\n\n(The answer was cut off. Please try again.)");
  }
  res.end();
});

export default router;
