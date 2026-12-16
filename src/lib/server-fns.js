import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const SYSTEM =
  "You are Meow Coach, a friendly chess coach inside the Checkmeow chess site. Answer chess questions clearly and briefly, in plain language. Stay on chess topics.";

function offlineCoachReply(prompt) {
  const q = (prompt || "").toLowerCase();
  if (q.includes("summarize") || q.includes("pgn")) {
    return "Nice game! Three quick tips:\n1. Control the center early with pawns and minor pieces.\n2. Castle your king before launching flank attacks.\n3. Double-check tactical motifs (forks, pins, back-rank mates) before each move.";
  }
  if (q.includes("e4") || q.includes("opening")) {
    return "1.e4 claims central space and opens lines for your queen and light-squared bishop. Follow up with Nf3, Bc4 or Bb5, and castle quickly!";
  }
  if (q.includes("endgame") || q.includes("king")) {
    return "In the endgame, activate your king toward the center, push passed pawns, and place rooks behind passed pawns.";
  }
  return "Meow! Focus on three fundamentals: fight for the center, develop knights and bishops before the queen, and keep your king safe.";
}

export const askCoach = createServerFn({ method: "POST" })
  .validator(
    z.object({
      messages: z
        .array(z.object({ role: z.enum(["user", "model"]), text: z.string().max(4000) }))
        .min(1)
        .max(20),
    })
  )
  .handler(async ({ data }) => {
    const key = typeof process !== "undefined" ? process.env?.GEMINI_API_KEY : "";
    if (!key) {
      const last = data.messages[data.messages.length - 1]?.text || "";
      return { reply: offlineCoachReply(last) };
    }
    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM }] },
        contents: data.messages.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
      }),
    });
    if (!res.ok) return { reply: "Meow Coach could not answer right now. Please try again." };
    const json = await res.json();
    const text = json?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") || "";
    return { reply: text || "I have no answer for that one." };
  });
