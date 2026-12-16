import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import PageShell from "@/components/PageShell";
import PuzzleTrainer from "@/components/PuzzleTrainer";
import CoachPanel from "@/components/CoachPanel";
import { THEMES } from "@/lib/puzzles";

export const Route = createFileRoute("/puzzles/$mode")({
  ssr: false,
  head: () => ({ meta: [{ title: "Puzzle trainer | Checkmeow" }] }),
  component: Trainer,
});

function Trainer() {
  const { mode } = Route.useParams();
  const [theme, setTheme] = useState("");
  const [max, setMax] = useState(0);
  const picker = mode === "themes" || mode === "custom";

  if (mode === "dashboard")
    return (
      <PageShell>
        <h1 className="mb-5 text-4xl font-bold">Dashboard</h1>
        <div className="grid max-w-md gap-3">
          <div className="rounded-lg border border-border bg-card p-5">Puzzle rating: <b>{localStorage.getItem("cm-prating") || 1500}</b></div>
          <div className="rounded-lg border border-border bg-card p-5">Puzzles solved: <b>{localStorage.getItem("cm-psolved") || 0}</b></div>
        </div>
        <div className="mt-8"><CoachPanel /></div>
      </PageShell>
    );

  return (
    <PageShell>
      {picker && (
        <div className="mb-5 flex flex-wrap gap-3">
          <button onClick={() => setTheme("")} className={`rounded-full border px-4 py-1.5 text-sm ${theme === "" ? "border-primary" : "border-border"}`}>All</button>
          {THEMES.map((t) => <button key={t} onClick={() => setTheme(t)} className={`rounded-full border px-4 py-1.5 text-sm capitalize ${theme === t ? "border-primary" : "border-border"}`}>{t}</button>)}
          {mode === "custom" && [700, 800, 1000].map((r) => <button key={r} onClick={() => setMax(max === r ? 0 : r)} className={`rounded-full border px-4 py-1.5 text-sm ${max === r ? "border-primary" : "border-border"}`}>Up to {r}</button>)}
        </div>
      )}
      <PuzzleTrainer key={`${mode}${theme}${max}`} mode={mode} theme={theme} maxRating={max} />
      <div className="mt-8"><CoachPanel /></div>
    </PageShell>
  );
}