import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import PageShell from "@/components/PageShell";
import Board from "@/components/Board";
import { BOARDS, PIECE_COLORS, START_FEN } from "@/lib/data";
import { api } from "@/lib/api";
import { useFb } from "@/lib/fb";

export const Route = createFileRoute("/boards")({
  ssr: false,
  head: () => ({ meta: [{ title: "Board and pieces | Checkmeow" }] }),
  component: Boards,
});

function Boards() {
  const nav = useNavigate();
  const { user } = useFb();
  const [board, setBoard] = useState("brown");
  const [piece, setPiece] = useState("white");

  useEffect(() => {
    setBoard(localStorage.getItem("cm-board") || "brown");
    setPiece(localStorage.getItem("cm-piece") || "white");
  }, []);

  const save = async () => {
    localStorage.setItem("cm-board", board);
    localStorage.setItem("cm-piece", piece);
    if (user) {
      const r = await api.entities.Profile.filter({ uid: user.uid }, { limit: 1 });
      if (r.items[0]) await api.entities.Profile.update(r.items[0].id, { board, piece });
      else await api.entities.Profile.create({ uid: user.uid, username: user.name, board, piece });
    }
    nav({ to: "/" });
  };

  return (
    <PageShell>
      <div className="grid gap-10 lg:grid-cols-[1fr_495px]">
        <div>
          <h1 className="mb-6 text-4xl font-bold">Board and pieces</h1>
          <h3 className="mb-3 text-sm font-bold">Boards</h3>
          <div className="flex flex-wrap gap-3">
            {BOARDS.map((b) => (
              <button key={b.id} onClick={() => setBoard(b.id)} className={`grid h-[94px] w-[94px] grid-cols-2 overflow-hidden rounded-md border-2 ${board === b.id ? "border-primary" : "border-transparent"}`}>
                <span style={{ background: b.light }} /><span style={{ background: b.dark }} /><span style={{ background: b.dark }} /><span style={{ background: b.light }} />
              </button>
            ))}
          </div>
          <h3 className="mb-3 mt-8 text-sm font-bold">Pieces</h3>
          <div className="flex flex-wrap gap-3">
            {PIECE_COLORS.map((p) => (
              <button key={p.id} onClick={() => setPiece(p.id)} className={`piece flex h-[94px] w-[94px] items-center justify-center rounded-md border bg-card text-5xl ${piece === p.id ? "border-primary" : "border-border"}`} style={{ color: p.color }}>♞</button>
            ))}
          </div>
          <div className="mt-8 flex gap-3">
            <button onClick={save} className="h-[46px] w-[89px] rounded-md bg-primary text-sm font-bold text-white">Save</button>
            <button onClick={() => nav({ to: "/" })} className="h-[46px] w-[101px] rounded-md border border-border bg-card text-sm font-bold">Cancel</button>
          </div>
        </div>
        <Board fen={START_FEN} board={board} piece={piece} />
      </div>
    </PageShell>
  );
}