import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import SiteHeader from "@/components/SiteHeader";
import Board from "@/components/Board";
import CoachPanel from "@/components/CoachPanel";
import TimeGrid from "@/components/TimeGrid";
import VariantPills from "@/components/VariantPills";
import { SHOWCASE_FEN } from "@/lib/data";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Checkmeow: Chess, with a purr" }] }),
  component: Home,
});

const btn = "flex h-[46px] items-center justify-center rounded-md border border-border bg-card text-sm font-bold transition-colors hover:border-primary";

function Home() {
  const nav = useNavigate();
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="mx-auto max-w-[1336px] px-6 pb-12 pt-10">
        <div className="grid gap-10 lg:grid-cols-[1.55fr_1fr]">
          <div>
            <h1 className="text-5xl font-bold tracking-tight sm:text-[56px] sm:leading-[1.1]">Chess, with a purr.</h1>
            <p className="mb-6 mt-5 text-base text-muted-foreground">Free play, 12 variants, Stockfish at every level and instant premoves.</p>
            <TimeGrid onPick={(t) => nav({ to: "/lobby", search: { tc: t } })} />
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <Link to="/lobby" className={btn}>Create lobby game</Link>
              <Link to="/lobby" className={btn}>Challenge a friend</Link>
              <Link to="/computer" className={btn}>Play the computer</Link>
            </div>
          </div>
          <div>
            <Board fen={SHOWCASE_FEN} />
            <p className="mb-4 mt-2 text-center text-xs text-muted-foreground">Live: IM Naruto_2020 vs CM beast2020</p>
            <CoachPanel />
          </div>
        </div>
        <div className="mt-8"><VariantPills /></div>
        <div className="mt-4 rounded-lg border border-primary bg-card p-5">
          <h3 className="font-bold">100% Free</h3>
          <p className="mt-1 text-sm text-muted-foreground">Every board, piece set, engine level and AI coach chat. No ads. No limits.</p>
        </div>
      </main>
    </div>
  );
}