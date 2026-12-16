import { useState } from "react";
import Board from "@/components/Board";
import { col } from "@/lib/chess/engine";

const GL = { q: "♛", r: "♜", b: "♝", n: "♞" };
const PK = { p: "♟", n: "♞", b: "♝", r: "♜", q: "♛" };

export default function GameBoard({ g, flip }) {
  const { s, color } = g;
  const [sel, setSel] = useState(null);
  const [dropSel, setDropSel] = useState(null);
  const [promo, setPromo] = useState(null);
  const myTurn = s.turn === color && !g.over;

  const targetsFor = (sq) => (myTurn ? g.legalMoves.filter((m) => m.from === sq) : g.premoveTargets(sq));
  const dropMoves = dropSel && myTurn ? g.legalMoves.filter((m) => m.drop === dropSel) : [];
  const tgt = dropSel ? dropMoves : sel !== null ? targetsFor(sel) : [];

  const commit = (m) => (myTurn ? g.play(m) : g.addPremove(m));

  const click = (sq) => {
    const hit = tgt.filter((m) => m.to === sq);
    if (hit.length) {
      if (hit.some((m) => m.promo)) setPromo(hit);
      else commit(hit[0]);
      setSel(null);
      setDropSel(null);
      return;
    }
    const p = s.b[sq];
    if (p && col(p) === color && !g.over) {
      setSel(sq === sel ? null : sq);
      setDropSel(null);
    } else {
      setSel(null);
      setDropSel(null);
    }
  };

  const grid = [];
  let visible = null;
  if (s.variant === "fog" && !g.over) {
    visible = new Set();
    s.b.forEach((p, i) => p && col(p) === color && visible.add(i));
    g.premoveTargets && [...Array(64).keys()].forEach((i) => s.b[i] && col(s.b[i]) === color && g.premoveTargets(i).forEach((m) => visible.add(m.to)));
  }
  for (let r = 0; r < 8; r++) {
    grid.push(s.b.slice(r * 8, r * 8 + 8).map((p, c) => (visible && p && col(p) !== color && !visible.has(r * 8 + c) ? null : p)));
  }

  const last = g.hist[g.hist.length - 1];
  const highlights = [...(last && !last.m.drop ? [last.m.from, last.m.to] : last ? [last.m.to] : []), ...(sel !== null ? [sel] : [])];
  const marks = g.pre.flatMap((p) => (p.from >= 0 ? [p.from, p.to] : [p.to]));
  const pocket = Object.entries(s.pocket[color] || {}).filter(([, n]) => n > 0);

  return (
    <div className="relative">
      <Board
        grid={grid}
        flip={flip}
        highlights={highlights}
        dots={tgt.map((m) => m.to)}
        marks={marks}
        onSquare={click}
        onDragStart={(sq) => s.b[sq] && col(s.b[sq]) === color && setSel(sq)}
        onContext={() => {
          g.clearPremoves();
          setSel(null);
          setDropSel(null);
        }}
      />
      {pocket.length > 0 && (
        <div className="mt-2 flex gap-2">
          {pocket.map(([t, n]) => (
            <button key={t} onClick={() => { setDropSel(dropSel === t ? null : t); setSel(null); }} className={`piece rounded border px-3 py-1 text-2xl ${dropSel === t ? "border-primary" : "border-border"} bg-card`} style={{ color: color === "w" ? "#fff" : "#111" }}>
              {PK[t]}<span className="ml-1 font-body text-xs">{n}</span>
            </button>
          ))}
        </div>
      )}
      {promo && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/60">
          <div className="flex gap-2 rounded-lg bg-card p-3">
            {["q", "r", "b", "n"].map((q) => (
              <button key={q} className="piece h-16 w-16 rounded border border-border text-4xl hover:border-primary" style={{ color: color === "w" ? "#fff" : "#111" }} onClick={() => { commit(promo.find((m) => m.promo === q)); setPromo(null); }}>
                {GL[q]}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}