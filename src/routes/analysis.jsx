import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import PageShell from "@/components/PageShell";
import Board from "@/components/Board";
import { apply, col, fromFen, legal, parsePgn, san, toFen } from "@/lib/chess/engine";
import { engineSearch } from "@/lib/chess/stockfish";
import { START_FEN } from "@/lib/data";

export const Route = createFileRoute("/analysis")({
  ssr: false,
  head: () => ({ meta: [{ title: "Analysis board | Checkmeow" }] }),
  component: Analysis,
});

const fmtEval = (l, turn) => {
  if (!l) return "";
  const v = l.mate != null ? `M${Math.abs(l.mate)}` : ((turn === "b" ? -l.cp : l.cp) / 100).toFixed(1);
  return l.mate != null ? v : (Number(v) > 0 ? "+" : "") + v;
};

function Analysis() {
  const [s, setS] = useState(() => fromFen(START_FEN));
  const [sel, setSel] = useState(null);
  const [lines, setLines] = useState([]);
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  const fen = toFen(s);

  useEffect(() => {
    let live = true;
    engineSearch(fen, { depth: 10, multipv: 3 }).then((r) => {
      if (!live || !r) return;
      setLines(
        r.lines.map((l) => {
          let t = s;
          const out = [];
          for (const u of l.pv.slice(0, 6)) {
            const ms = legal(t);
            const m = ms.find((x) => x.from !== -1 && `${"abcdefgh"[x.from & 7]}${8 - (x.from >> 3)}${"abcdefgh"[x.to & 7]}${8 - (x.to >> 3)}${x.promo || ""}` === u);
            if (!m) break;
            out.push(san(t, m, ms));
            t = apply(t, m);
          }
          return { ev: fmtEval(l, s.turn), text: out.join(" "), cp: l.mate != null ? (l.mate > 0 ? 1000 : -1000) * (s.turn === "b" ? -1 : 1) : s.turn === "b" ? -l.cp : l.cp };
        })
      );
    });
    return () => {
      live = false;
    };
  }, [fen]);

  const moves = legal(s);
  const click = (sq) => {
    const m = sel !== null && moves.find((x) => x.from === sel && x.to === sq && (!x.promo || x.promo === "q"));
    if (m) {
      setS(apply(s, m));
      setSel(null);
    } else setSel(s.b[sq] && col(s.b[sq]) === s.turn ? sq : null);
  };

  const load = () => {
    setErr("");
    const t = text.trim();
    if (!t) return;
    if (/^[rnbqkpRNBQKP1-8/]+ [wb] /.test(t)) return setS(fromFen(t));
    const r = parsePgn(t);
    if (!r.moves.length) return setErr("Could not read that PGN or FEN.");
    setS(r.state);
  };

  const top = lines[0] ? lines[0].cp : 0;
  const pct = Math.max(2, Math.min(98, 50 + top / 40));
  const btn = "flex h-[46px] items-center justify-center rounded-md border border-border bg-card text-sm font-bold hover:border-primary";

  return (
    <PageShell>
      <div className="grid gap-6 lg:grid-cols-[26px_586px_1fr]">
        <div className="hidden overflow-hidden rounded bg-[#1d1c1a] lg:block">
          <div className="w-full bg-white transition-all" style={{ height: `${pct}%`, marginTop: `${100 - pct}%`, minHeight: 4 }} />
        </div>
        <Board fen={fen} highlights={sel !== null ? [sel] : []} dots={sel !== null ? moves.filter((m) => m.from === sel).map((m) => m.to) : []} onSquare={click} />
        <div>
          <h1 className="mb-5 text-4xl font-bold">Analysis board</h1>
          <div className="mb-3 space-y-3 rounded-lg border border-border bg-card p-5 text-sm">
            {lines.length === 0 && <p className="text-muted-foreground">Engine thinking...</p>}
            {lines.map((l, i) => (
              <div key={i}><b className="mr-2 text-lg">{l.ev}</b>{l.text}</div>
            ))}
          </div>
          <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste a PGN or FEN to import" rows={3} className="mb-2 w-full rounded-md border border-border p-3 text-sm outline-none focus:border-primary" style={{ background: "hsl(var(--input))" }} />
          {err && <p className="mb-2 text-sm text-red-400">{err}</p>}
          <div className="grid grid-cols-2 gap-3">
            <button className={btn} onClick={load}>Import PGN/FEN</button>
            <button className={btn} onClick={() => setS(fromFen(START_FEN))}>Reset board</button>
            <Link to="/s/openings" className={btn}>Openings</Link>
            <Link to="/s/board-editor" className={btn}>Board editor</Link>
            <Link to="/s/openings" className={btn}>Opening explorer</Link>
            <Link to="/s/database" className={btn}>Games database</Link>
          </div>
        </div>
      </div>
    </PageShell>
  );
}