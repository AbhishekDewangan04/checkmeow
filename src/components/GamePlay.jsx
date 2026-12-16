import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { api } from "@/lib/api";
import { useChessGame } from "@/hooks/useChessGame";
import GameBoard from "@/components/GameBoard";
import MoveList from "@/components/MoveList";
import CoachPanel from "@/components/CoachPanel";
import PostGame from "@/components/PostGame";
import { reviewGame } from "@/lib/chess/review";
import { useFb } from "@/lib/fb";
import { formatOf, recordResult } from "@/lib/ratings";

const fmt = (ms) => {
  const t = Math.ceil(ms / 1000);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

function Bar({ name, rating, ms, active, timed }) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-[15px] font-bold">{name} {rating}</span>
      <span className={`min-w-[86px] rounded-md border bg-card px-4 py-2 text-center text-xl font-bold ${active ? "border-primary" : "border-border"}`}>{timed ? fmt(ms) : "--:--"}</span>
    </div>
  );
}

const btn = "h-11 rounded-md border border-border bg-card text-sm font-bold hover:border-primary";

export default function GamePlay({ cfg }) {
  const g = useChessGame(cfg);
  const { user } = useFb();
  const [flip, setFlip] = useState(false);
  const [ana, setAna] = useState(null);
  const [busy, setBusy] = useState(null);
  const saved = useRef(false);
  const timed = !!cfg.tcSec;
  const me = user ? user.name : "You";
  const names = g.color === "w" ? [me, cfg.oppName] : [cfg.oppName, me];
  const bottom = flip ? (g.color === "w" ? "b" : "w") : g.color;
  const top = bottom === "w" ? "b" : "w";
  const nameOf = (c) => (c === g.color ? me : cfg.oppName);
  const ratingOf = (c) => (c === g.color ? cfg.myRating || 1500 : cfg.oppRating || "");

  useEffect(() => {
    if (!g.over || saved.current || !user) return;
    saved.current = true;
    api.entities.Game.create({
      status: "finished",
      variant: cfg.variant,
      time_control: cfg.tc || "",
      rated: !!cfg.remote,
      whiteUid: g.color === "w" ? user.uid : "",
      blackUid: g.color === "b" ? user.uid : "",
      whiteName: names[0],
      blackName: names[1],
      moves: g.hist.map((h) => h.san).join(" "),
      pgn: g.pgn(names),
      result: g.over.winner || "draw",
      ownerUid: user.uid,
    });
    if (cfg.remote && cfg.oppRating) {
      const score = g.over.winner === g.color ? 1 : g.over.winner ? 0 : 0.5;
      recordResult(user, formatOf(cfg.tc), cfg.oppRating, score);
    }
  }, [g.over]);

  const run = async () => {
    setBusy("0%");
    const fens = [g.startFen, ...g.hist.map((h) => h.fen)];
    const r = await reviewGame(fens, g.over.winner, (i, n) => setBusy(`${Math.round((i / n) * 100)}%`));
    setAna(r);
    setBusy(null);
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([g.pgn(names)], { type: "application/x-chess-pgn" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "checkmeow-game.pgn";
    a.click();
    URL.revokeObjectURL(url);
  };

  const result = g.over ? (g.over.winner ? `${g.over.winner === "w" ? "White" : "Black"} wins by ${g.over.reason}` : `Draw by ${g.over.reason}`) : null;
  const summary = g.over ? `Summarize this chess game and give me 3 improvement tips. Variant: ${cfg.variant}. Result: ${result}. PGN: ${g.pgn(names)}` : "";

  return (
    <div className="mx-auto grid max-w-[960px] gap-10 lg:grid-cols-[586px_1fr]">
      <div>
        <Bar name={nameOf(top)} rating={ratingOf(top)} ms={g.clockMs(top)} active={!g.over && g.s.turn === top && g.hist.length >= 2} timed={timed} />
        <GameBoard g={g} flip={bottom === "b"} />
        <Bar name={nameOf(bottom)} rating={ratingOf(bottom)} ms={g.clockMs(bottom)} active={!g.over && g.s.turn === bottom && g.hist.length >= 2} timed={timed} />
      </div>
      <div className="space-y-3 pt-12">
        <MoveList hist={g.hist} marks={ana ? ana.marks : []} />
        {result && <div className="rounded-lg border border-primary bg-card p-4 text-center font-bold">{result}</div>}
        {!g.over ? (
          <>
            <div className="grid grid-cols-2 gap-3">
              <button className={btn} onClick={() => g.offerDraw()}>Draw</button>
              <button className={btn} onClick={g.resign}>Resign</button>
            </div>
            {!cfg.remote && <button className={`${btn} w-full`} onClick={g.takeback}>Takeback</button>}
            <div className="rounded-lg border border-border bg-card p-5 text-sm leading-6 text-muted-foreground">
              Premove by clicking your piece and a square while your opponent thinks. It runs the instant their move lands. Right-click to cancel. Meow Coach is hidden during play and returns after the game.
            </div>
          </>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {!cfg.remote && <button className={btn} onClick={g.rematch}>Rematch</button>}
            <button className={btn} onClick={download}>Export PGN</button>
            <Link to="/play" className={`${btn} flex items-center justify-center`}>New game</Link>
          </div>
        )}
        <button className={`${btn} w-full`} onClick={() => setFlip(!flip)}>Flip board</button>
        {g.over && <PostGame ana={ana} busy={busy} onRun={run} names={names} canRun={cfg.variant === "standard" || cfg.variant === "chess960"} />}
        <CoachPanel visible={!!g.over} autoPrompt={summary} />
      </div>
    </div>
  );
}