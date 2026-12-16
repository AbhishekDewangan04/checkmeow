import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import PageShell from "@/components/PageShell";
import Board from "@/components/Board";
import { START_FEN } from "@/lib/data";
import { sqn } from "@/lib/chess/engine";

export const Route = createFileRoute("/s/$slug")({
  ssr: false,
  head: () => ({ meta: [{ title: "Checkmeow" }] }),
  component: Section,
});

const TERMS = [
  ["Fork", "One piece attacks two or more pieces at once."], ["Pin", "A piece cannot move without exposing a more valuable piece behind it."],
  ["Skewer", "A valuable piece is attacked and, once it moves, a piece behind it is lost."], ["Zugzwang", "Any move a player makes worsens their position."],
  ["Castling", "King and rook move together in one turn for safety."], ["En passant", "A special pawn capture right after a two-square pawn push."],
  ["Gambit", "An opening sacrifice, usually a pawn, for faster development."], ["Fianchetto", "Developing a bishop on the long diagonal after a knight pawn move."],
  ["Premove", "A move queued before your opponent has moved."], ["Stalemate", "No legal move while not in check. The game is a draw."],
];

const RULES = [
  "Each side starts with 16 pieces. White moves first.",
  "Checkmate wins: the king is attacked and cannot escape.",
  "Draws: stalemate, insufficient material, the fifty-move rule, or agreement.",
  "Crazyhouse: captured pieces go to your pocket and can be dropped.",
  "King of the Hill: reach d4, d5, e4 or e5 with your king.",
  "Three-Check: give check three times.",
  "Antichess and Giveaway: captures are forced, lose everything to win.",
  "Atomic: captures explode every non-pawn piece next to the target.",
  "Racing Kings: reach the eighth rank first. Checks are not allowed.",
  "Own-Piece Capture: capture your own pieces. The king is never captured.",
];

function Coordinates() {
  const [target, setTarget] = useState(null);
  const [score, setScore] = useState(0);
  const [miss, setMiss] = useState(null);
  useEffect(() => setTarget(Math.floor(Math.random() * 64)), []);
  const click = (sq) => {
    if (sq === target) {
      setScore(score + 1);
      setMiss(null);
      setTarget(Math.floor(Math.random() * 64));
    } else setMiss(sq);
  };
  return (
    <div className="grid gap-8 lg:grid-cols-[527px_1fr]">
      <Board fen={START_FEN} onSquare={click} marks={miss !== null ? [miss] : []} />
      <div>
        <p className="text-muted-foreground">Click the square:</p>
        <p className="my-3 text-7xl font-bold">{target !== null ? sqn(target) : ""}</p>
        <p>Score {score}</p>
      </div>
    </div>
  );
}

function Section() {
  const { slug } = Route.useParams();
  let body = null;
  let title = slug.replace(/-/g, " ");
  if (slug === "terms") {
    title = "Chess terms";
    body = <div className="grid gap-3 sm:grid-cols-2">{TERMS.map(([t, d]) => <div key={t} className="rounded-lg border border-border bg-card p-5"><h3 className="font-bold">{t}</h3><p className="mt-1 text-sm text-muted-foreground">{d}</p></div>)}</div>;
  } else if (slug === "rules") {
    title = "Rules";
    body = <ul className="max-w-2xl list-disc space-y-3 pl-5">{RULES.map((r) => <li key={r}>{r}</li>)}</ul>;
  } else if (slug === "coordinates") {
    title = "Coordinates";
    body = <Coordinates />;
  } else {
    body = (
      <div className="max-w-xl rounded-lg border border-border bg-card p-6">
        <p className="text-muted-foreground">This section is not built yet. The core of Checkmeow (play, computer, variants, puzzles, analysis, tournaments) is ready.</p>
        <Link to="/play" className="mt-4 inline-block font-bold text-primary">Go play a game</Link>
      </div>
    );
  }
  return (
    <PageShell>
      <h1 className="mb-6 text-4xl font-bold capitalize">{title}</h1>
      {body}
    </PageShell>
  );
}