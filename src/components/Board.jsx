import { useEffect, useState } from "react";
import { BOARDS, PIECE_COLORS } from "@/lib/data";

const GLYPH = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };

export function parseFen(fen) {
  const rows = fen.split(" ")[0].split("/");
  return rows.map((row) => {
    const out = [];
    for (const ch of row) {
      if (/\d/.test(ch)) for (let i = 0; i < Number(ch); i++) out.push(null);
      else out.push(ch);
    }
    return out;
  });
}

export function useBoardPrefs() {
  const [prefs, setPrefs] = useState({ board: "brown", piece: "white" });
  useEffect(() => {
    setPrefs({
      board: localStorage.getItem("cm-board") || "brown",
      piece: localStorage.getItem("cm-piece") || "white",
    });
  }, []);
  return prefs;
}

export default function Board({
  fen,
  grid,
  flip = false,
  board,
  piece,
  highlights = [],
  dots = [],
  marks = [],
  onSquare,
  onContext,
  onDragStart,
  className = "",
  small = false,
}) {
  const prefs = useBoardPrefs();
  const b = BOARDS.find((x) => x.id === (board || prefs.board)) || BOARDS[0];
  const p = PIECE_COLORS.find((x) => x.id === (piece || prefs.piece)) || PIECE_COLORS[0];
  const g = grid || parseFen(fen);
  const rows = flip ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];
  const cols = flip ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7];

  return (
    <div
      className={`grid aspect-square w-full grid-cols-8 grid-rows-8 overflow-hidden rounded-[2px] shadow-[0_6px_20px_rgba(0,0,0,0.45)] ${className}`}
      onContextMenu={(e) => e.preventDefault()}
    >
      {rows.map((r) =>
        cols.map((c) => {
          const sq = r * 8 + c;
          const light = (r + c) % 2 === 0;
          const ch = g[r][c];
          const hl = highlights.includes(sq);
          const mk = marks.includes(sq);
          return (
            <div
              key={sq}
              data-sq={sq}
              onClick={onSquare ? () => onSquare(sq) : undefined}
              onDragOver={onSquare ? (e) => e.preventDefault() : undefined}
              onDrop={onSquare ? (e) => { e.preventDefault(); onSquare(sq); } : undefined}
              onContextMenu={onContext ? (e) => { e.preventDefault(); onContext(sq); } : undefined}
              className="relative flex items-center justify-center"
              style={{ background: hl ? (light ? "#cdd26a" : "#aaa23a") : light ? b.light : b.dark, cursor: onSquare ? "pointer" : "default" }}
            >
              {mk && <span className="absolute inset-0 bg-red-500/40" />}
              {ch && (
                <span
                  className="piece relative"
                  draggable={!!onDragStart}
                  onDragStart={onDragStart ? () => onDragStart(sq) : undefined}
                  style={{
                    color: ch === ch.toUpperCase() ? p.color : "#111",
                    fontSize: small ? "clamp(9px,1.6vw,18px)" : "clamp(22px,5.2vw,50px)",
                  }}
                >
                  {GLYPH[ch.toLowerCase()]}
                </span>
              )}
              {dots.includes(sq) && (
                <span className={`absolute rounded-full bg-black/25 ${ch ? "inset-1 border-4 border-black/25 bg-transparent" : "h-1/4 w-1/4"}`} />
              )}
            </div>
          );
        })
      )}
    </div>
  );
}