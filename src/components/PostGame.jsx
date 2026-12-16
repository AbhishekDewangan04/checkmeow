export default function PostGame({ ana, busy, onRun, names, canRun }) {
  if (!ana)
    return (
      <button disabled={!canRun || !!busy} onClick={onRun} className="h-11 w-full rounded-md border border-border bg-card text-sm font-bold hover:border-primary disabled:opacity-50">
        {busy ? `Analysing ${busy}` : canRun ? "Analyse game" : "Analysis needs standard rules"}
      </button>
    );
  const last = ana.evals[ana.evals.length - 1];
  const pct = Math.max(2, Math.min(98, 50 + last.v / 60));
  const Row = ({ n, side }) => (
    <div className="grid grid-cols-[1fr_auto] gap-x-4 text-sm">
      <span className="font-bold">{n}</span>
      <span>{ana.acc[side]}% accuracy</span>
      <span className="col-span-2 text-xs text-muted-foreground">
        {ana.counts[side].blunder} blunders · {ana.counts[side].mistake} mistakes · {ana.counts[side].inaccuracy} inaccuracies
      </span>
    </div>
  );
  const best = ana.evals.find((e) => e.pv.length);
  return (
    <div className="space-y-3 rounded-lg border border-border bg-card p-4">
      <div className="h-3 overflow-hidden rounded bg-black/70">
        <div className="h-full bg-white" style={{ width: `${pct}%` }} />
      </div>
      <Row n={names[0]} side="w" />
      <Row n={names[1]} side="b" />
      {best && <p className="text-xs text-muted-foreground">Engine line from the start: {best.pv.join(" ")}</p>}
    </div>
  );
}