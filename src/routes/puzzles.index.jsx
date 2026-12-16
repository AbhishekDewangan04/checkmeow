import { createFileRoute } from "@tanstack/react-router";
import PageShell from "@/components/PageShell";
import Hub from "@/components/Hub";
import Board from "@/components/Board";
import CoachPanel from "@/components/CoachPanel";
import { PUZZLES } from "@/lib/puzzles";
import { fromFen, toFen } from "@/lib/chess/engine";

export const Route = createFileRoute("/puzzles/")({
  head: () => ({ meta: [{ title: "Puzzles | Checkmeow" }] }),
  component: Puzzles,
});

function Puzzles() {
  return (
    <PageShell>
      <div className="grid gap-10 lg:grid-cols-[527px_1fr]">
        <div>
          <Board fen={toFen(fromFen(PUZZLES[2].fen))} flip />
          <p className="mt-3 text-center text-sm text-muted-foreground">Puzzle of the day, black to play</p>
        </div>
        <div>
          <h1 className="mb-5 text-4xl font-bold">Puzzles</h1>
          <Hub items={[
            ["Puzzle Streak", "Solve as many as you can without a mistake.", "/puzzles/streak"],
            ["Puzzle Storm", "Solve as many as possible against the clock.", "/puzzles/storm"],
            ["Puzzle Rush", "Timed and survival modes.", "/puzzles/rush"],
            ["Puzzle Battle", "Duel a friend or a random player.", "/s/puzzle-battle"],
            ["Puzzle Racer", "Race other players on the same puzzles.", "/s/puzzle-racer"],
            ["Puzzle Themes", "Forks, pins, mates and more.", "/puzzles/themes"],
            ["Custom Puzzles", "Pick difficulty and retry missed ones.", "/puzzles/custom"],
            ["Dashboard", "Track your puzzle rating and history.", "/puzzles/dashboard"],
          ]} />
        </div>
      </div>
      <div className="mt-8"><CoachPanel /></div>
    </PageShell>
  );
}