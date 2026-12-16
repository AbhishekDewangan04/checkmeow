import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { askCoach } from "@/lib/server-fns";

const TIP = "Want a tip on that opening? I can explain the plan behind 1.e4 e5.";

export default function CoachPanel({ visible = true, autoPrompt = "" }) {
  const ask = useServerFn(askCoach);
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const sent = useRef("");

  const send = async (q) => {
    if (!q.trim() || busy) return;
    const next = [...msgs, { role: "user", text: q }];
    setMsgs(next);
    setText("");
    setBusy(true);
    const r = await ask({ data: { messages: next.slice(-12) } });
    setMsgs([...next, { role: "model", text: r.reply }]);
    setBusy(false);
  };

  useEffect(() => {
    if (visible && autoPrompt && sent.current !== autoPrompt) {
      sent.current = autoPrompt;
      send(autoPrompt);
    }
  }, [visible, autoPrompt]);

  if (!visible) return null;
  const box = "rounded-md border border-border px-3.5 py-3 text-sm";
  return (
    <div className="rounded-lg border border-primary bg-card p-4">
      <h3 className="mb-3 font-bold">Meow Coach</h3>
      <div className="mb-3 max-h-72 space-y-2 overflow-y-auto">
        <div className={`${box} text-muted-foreground`} style={{ background: "hsl(var(--input))" }}>{TIP}</div>
        {msgs.map((m, i) => (
          <div key={i} className={`${box} whitespace-pre-wrap ${m.role === "user" ? "border-primary/50" : "text-muted-foreground"}`} style={{ background: "hsl(var(--input))" }}>
            {m.role === "user" && autoPrompt && m.text === autoPrompt ? "Summarize my game and give me tips." : m.text}
          </div>
        ))}
        {busy && <div className={`${box} text-muted-foreground`} style={{ background: "hsl(var(--input))" }}>Thinking...</div>}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); send(text); }}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask about chess..." className={`${box} w-full text-foreground outline-none placeholder:text-muted-foreground focus:border-primary`} style={{ background: "hsl(var(--input))" }} />
      </form>
    </div>
  );
}