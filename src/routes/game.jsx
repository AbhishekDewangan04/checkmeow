import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import PageShell from "@/components/PageShell";
import GamePlay from "@/components/GamePlay";
import { api } from "@/lib/api";
import { useFb } from "@/lib/fb";
import { BOTS } from "@/lib/data";
import { ratingToLevel } from "@/lib/chess/stockfish";

export const Route = createFileRoute("/game")({
  ssr: false,
  validateSearch: (s) => ({
    variant: s.variant,
    tc: s.tc,
    side: s.side,
    level: s.level,
    bot: s.bot,
    remote: s.remote,
    fen: s.fen,
  }),
  head: () => ({ meta: [{ title: "Game | Checkmeow" }] }),
  component: GamePage,
});

const parseTc = (tc) => {
  const [m, i] = String(tc || "10+0").split("+").map(Number);
  return { tcSec: (m || 0) * 60, inc: i || 0 };
};

function GamePage() {
  const q = Route.useSearch();
  const { user, ready } = useFb();
  const [rec, setRec] = useState(null);

  useEffect(() => {
    if (q.remote) api.entities.Game.get(q.remote).then(setRec);
  }, [q.remote]);

  const cfg = useMemo(() => {
    const variant = q.variant || "standard";
    if (q.remote) {
      if (!rec || !user) return null;
      const white = rec.whiteUid === user.uid;
      return {
        remote: q.remote,
        variant: rec.variant || "standard",
        color: white ? "w" : "b",
        oppName: (white ? rec.blackName : rec.whiteName) || "Opponent",
        oppRating: (white ? rec.blackRating : rec.whiteRating) || 1500,
        tc: rec.time_control,
        ...(rec.daily ? { tcSec: 0, inc: 0 } : parseTc(rec.time_control)),
      };
    }
    const bot = BOTS.find((b) => b.name === q.bot);
    const level = bot ? ratingToLevel(bot.rating) : q.level === "MAX" ? "MAX" : Number(q.level) || 4;
    return {
      bot: true,
      variant,
      color: q.side || "random",
      level,
      oppName: bot ? bot.name : level === "MAX" ? "Stockfish MAX" : `Stockfish ${level}`,
      oppRating: bot && bot.rating !== "MAX" ? bot.rating : "",
      tc: q.tc || "10+0",
      fen: q.fen,
      ...parseTc(q.tc || "10+0"),
    };
  }, [q.remote, q.variant, q.tc, q.side, q.level, q.bot, q.fen, rec, user]);

  if (q.remote && ready && !user)
    return (
      <PageShell>
        <p className="mt-10 text-center">Sign in to play other people. <Link to="/login" className="text-primary">Sign in</Link></p>
      </PageShell>
    );

  return (
    <PageShell>{cfg ? <GamePlay key={JSON.stringify(q) + (rec ? rec.id : "")} cfg={cfg} /> : <p className="mt-10 text-center text-muted-foreground">Loading game...</p>}</PageShell>
  );
}