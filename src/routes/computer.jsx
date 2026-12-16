import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import PageShell from "@/components/PageShell";
import Board from "@/components/Board";
import { TIME_CONTROLS, VARIANTS } from "@/lib/data";
import { startFen } from "@/lib/chess/engine";

export const Route = createFileRoute("/computer")({
  head: () => ({ meta: [{ title: "Play against Stockfish | Checkmeow" }] }),
  component: Computer,
});

const field = "h-[44px] w-full rounded-md border border-border px-4 text-sm text-foreground outline-none focus:border-primary";
const LEVELS = ["1", "2", "3", "4", "5", "6", "7", "8", "MAX"];

function Computer() {
  const nav = useNavigate();
  const [level, setLevel] = useState("MAX");
  const [variant, setVariant] = useState("standard");
  const [tc, setTc] = useState("10+0");
  const [custom, setCustom] = useState({ m: 10, i: 0 });
  const [side, setSide] = useState("random");
  const [fen, setFen] = useState(startFen("standard"));

  useEffect(() => {
    setFen(startFen(variant === "fourplayer" ? "standard" : variant));
  }, [variant]);

  const start = () =>
    nav({ to: "/game", search: { level, variant, tc: tc === "Custom" ? `${custom.m}+${custom.i}` : tc, side, fen: variant === "chess960" ? fen : undefined } });

  return (
    <PageShell>
      <div className="grid gap-10 lg:grid-cols-[1fr_500px]">
        <div>
          <h1 className="text-4xl font-bold">Play against Stockfish</h1>
          <p className="mb-6 mt-3 text-muted-foreground">Choose a level, from gentle to full engine strength.</p>
          <h3 className="mb-3 text-sm font-bold">Strength</h3>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {LEVELS.map((l) => (
              <button key={l} onClick={() => setLevel(l)} className={`h-14 rounded-md border bg-card font-bold ${level === l ? "border-primary text-primary" : "border-border"}`}>{l}</button>
            ))}
          </div>
          <h3 className="mb-3 mt-7 text-sm font-bold">Variant</h3>
          <select value={variant} onChange={(e) => setVariant(e.target.value)} className={field} style={{ background: "hsl(var(--input))" }}>
            <option value="standard">Standard</option>
            {VARIANTS.filter((v) => v.id !== "fourplayer").map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
          </select>
          <h3 className="mb-3 mt-7 text-sm font-bold">Time control</h3>
          <select value={tc} onChange={(e) => setTc(e.target.value)} className={field} style={{ background: "hsl(var(--input))" }}>
            {TIME_CONTROLS.map((c) => <option key={c.t} value={c.t}>{c.k ? `${c.t} ${c.k}` : c.t}</option>)}
          </select>
          {tc === "Custom" && (
            <div className="mt-3 grid grid-cols-2 gap-3">
              <input type="number" min={1} max={180} value={custom.m} onChange={(e) => setCustom({ ...custom, m: e.target.value })} className={field} style={{ background: "hsl(var(--input))" }} aria-label="Minutes" />
              <input type="number" min={0} max={60} value={custom.i} onChange={(e) => setCustom({ ...custom, i: e.target.value })} className={field} style={{ background: "hsl(var(--input))" }} aria-label="Increment seconds" />
            </div>
          )}
          <h3 className="mb-3 mt-7 text-sm font-bold">Side</h3>
          <div className="grid grid-cols-3 gap-3">
            {[["White", "w"], ["Random", "random"], ["Black", "b"]].map(([n, v]) => (
              <button key={v} onClick={() => setSide(v)} className={`h-[46px] rounded-md border bg-card text-sm font-bold ${side === v ? "border-primary text-primary" : "border-border"}`}>{n}</button>
            ))}
          </div>
          <button onClick={start} className="mt-6 h-[46px] w-full rounded-md bg-primary text-sm font-bold text-white">Start game</button>
        </div>
        <div><Board fen={fen} /></div>
      </div>
    </PageShell>
  );
}