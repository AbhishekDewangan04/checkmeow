import { createFileRoute, Link } from "@tanstack/react-router";
import PageShell from "@/components/PageShell";
import Board from "@/components/Board";
import Hub from "@/components/Hub";
import { SHOWCASE_FEN, START_FEN } from "@/lib/data";

export const Route = createFileRoute("/watch")({
  head: () => ({ meta: [{ title: "Watch | Checkmeow" }] }),
  component: Watch,
});

const MINI = [["Blitz 3+0", SHOWCASE_FEN], ["Bullet 1+0", START_FEN], ["Rapid 10+0", SHOWCASE_FEN], ["Blitz 5+3", START_FEN], ["Bullet 2+1", SHOWCASE_FEN], ["Rapid 15+10", START_FEN]];

function Watch() {
  return (
    <PageShell>
      <h1 className="mb-6 text-4xl font-bold">Watch</h1>
      <div className="grid gap-3 lg:grid-cols-[1fr_2fr]">
        <Link to="/analysis" className="rounded-lg border border-border bg-card p-5 text-center">
          <Board fen={SHOWCASE_FEN} />
          <p className="mt-3 font-bold">Featured game</p>
        </Link>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {MINI.map(([n, fen]) => (
            <div key={n} className="flex flex-col items-center justify-center rounded-lg border border-border bg-card p-4">
              <div className="w-full max-w-[170px]"><Board fen={fen} small /></div>
              <p className="mt-3 text-xs text-muted-foreground">{n}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3">
        <Hub cols="sm:grid-cols-3" items={[
          ["Broadcasts", "Follow World Championship rounds live.", "/s/broadcasts"],
          ["Streamers", "Top streamers playing right now.", "/s/streamers"],
          ["Current games", "Thousands of live games to spectate.", "/lobby"],
        ]} />
      </div>
    </PageShell>
  );
}