import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import PageShell from "@/components/PageShell";
import Board from "@/components/Board";
import TimeGrid from "@/components/TimeGrid";
import VariantPills from "@/components/VariantPills";
import { SHOWCASE_FEN, TIME_CONTROLS } from "@/lib/data";

export const Route = createFileRoute("/welcome")({
  head: () => ({ meta: [{ title: "Checkmeow: Every move, purrfectly played" }] }),
  component: Welcome,
});

const SIX = ["1+0", "3+0", "5+3", "10+0", "15+10", "30+20"].map((t) => TIME_CONTROLS.find((c) => c.t === t));

function Welcome() {
  const nav = useNavigate();
  return (
    <PageShell className="!pt-0">
      <section className="relative -mx-6 overflow-hidden px-6 py-24" style={{ background: "radial-gradient(ellipse at 70% 30%, #3b2412, #14110d 70%)" }}>
        <div className="mx-auto grid max-w-[1336px] items-center gap-10 lg:grid-cols-2">
          <div className="text-white">
            <h1 className="text-5xl font-bold leading-[1.1] tracking-tight sm:text-[68px]">Every move,<br />purrfectly played.</h1>
            <p className="mb-8 mt-6 text-lg">Play, learn and solve puzzles with friends and the world.</p>
            <div className="flex flex-wrap gap-4">
              <button onClick={() => nav({ to: "/lobby" })} className="h-[50px] rounded-md bg-primary px-8 font-bold text-white">Play now</button>
              <Link to="/computer" className="flex h-[50px] items-center rounded-md border border-white px-8 font-bold">Play the computer</Link>
            </div>
          </div>
          <div className="mx-auto hidden w-[470px] lg:block" style={{ perspective: "1100px" }}>
            <div style={{ transform: "rotateX(38deg) rotateZ(-14deg) rotateY(6deg)", transformOrigin: "center" }}><Board fen={SHOWCASE_FEN} /></div>
          </div>
        </div>
      </section>
      <div className="pt-6"><TimeGrid list={SIX} cols="grid-cols-2 sm:grid-cols-3 lg:grid-cols-6" onPick={(t) => nav({ to: "/lobby", search: { tc: t } })} /></div>
      <div className="mt-4"><VariantPills /></div>
    </PageShell>
  );
}