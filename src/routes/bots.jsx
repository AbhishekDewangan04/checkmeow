import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import PageShell from "@/components/PageShell";
import Board from "@/components/Board";
import { BOTS, START_FEN } from "@/lib/data";

export const Route = createFileRoute("/bots")({
  head: () => ({ meta: [{ title: "Play Bots | Checkmeow" }] }),
  component: Bots,
});

function Bots() {
  const nav = useNavigate();
  const [bot, setBot] = useState("Stockfish");
  return (
    <PageShell>
      <div className="grid gap-10 lg:grid-cols-[1fr_420px]">
        <div>
          <h1 className="text-4xl font-bold">Play Bots</h1>
          <p className="mb-6 mt-2 text-muted-foreground">Pick a personality and rating.</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {BOTS.map((b) => (
              <button key={b.name} onClick={() => setBot(b.name)} className={`flex h-[144px] flex-col items-center justify-center rounded-md border bg-card ${bot === b.name ? "border-primary" : "border-border"}`}>
                <span className="mb-3 h-16 w-16 rounded-full bg-muted-foreground/30" />
                <span className="font-bold">{b.name}</span>
                <span className="text-xs text-muted-foreground">{b.rating}</span>
              </button>
            ))}
          </div>
          <button onClick={() => nav({ to: "/game", search: { bot, tc: "10+0", side: "random" } })} className="mt-6 h-[46px] w-full rounded-md bg-primary text-sm font-bold text-white">Play</button>
        </div>
        <Board fen={START_FEN} board="green" />
      </div>
    </PageShell>
  );
}