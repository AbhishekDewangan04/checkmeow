import { createFileRoute, Link } from "@tanstack/react-router";
import PageShell from "@/components/PageShell";
import Board from "@/components/Board";
import { VARIANTS, SHOWCASE_FEN } from "@/lib/data";
import { startFen } from "@/lib/chess/engine";

export const Route = createFileRoute("/variants")({
  head: () => ({ meta: [{ title: "Variants | Checkmeow" }] }),
  component: Variants,
});

const preview = (id) => (id === "chess960" || id === "fourplayer" ? startFen("standard") : id === "horde" || id === "racingkings" ? startFen(id) : id === "kingofthehill" || id === "ownpiece" || id === "giveaway" || id === "antichess" ? SHOWCASE_FEN : startFen("standard"));

function Variants() {
  return (
    <PageShell>
      <h1 className="mb-6 text-4xl font-bold">Variants</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {VARIANTS.map((v) => (
          <Link key={v.id} to={v.id === "fourplayer" ? "/s/four-player" : "/computer"} className="rounded-lg border border-border bg-card p-3.5 text-center transition-colors hover:border-primary">
            <div className="mx-auto w-[150px] max-w-full"><Board fen={preview(v.id)} small /></div>
            <h3 className="mt-4 font-bold">{v.name}</h3>
            <p className="mt-1 text-xs text-muted-foreground">{v.desc}</p>
          </Link>
        ))}
      </div>
    </PageShell>
  );
}