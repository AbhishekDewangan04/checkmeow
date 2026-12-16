import { useEffect, useMemo, useState } from "react";
import Board from "@/components/Board";
import { apply, col, findByUci, fromFen, legal, sqi, uci } from "@/lib/chess/engine";
import { PUZZLES } from "@/lib/puzzles";

const MODES = {
  daily: { time: 0, strikes: 5, title: "Daily Puzzle" },
  streak: { time: 0, strikes: 1, title: "Puzzle Streak" },
  storm: { time: 180, strikes: 99, title: "Puzzle Storm" },
  rush: { time: 300, strikes: 3, title: "Puzzle Rush" },
  themes: { time: 0, strikes: 99, title: "Puzzle Themes" },
  custom: { time: 0, strikes: 99, title: "Custom Puzzles" },
};

export default function PuzzleTrainer({ mode, theme, maxRating }) {
  const cfg = MODES[mode] || MODES.streak;
  const list = useMemo(() => {
    let l = PUZZLES.filter((p) => (!theme || p.theme === theme) && (!maxRating || p.rating <= maxRating));
    if (!l.length) l = PUZZLES;
    if (mode === "daily") return [PUZZLES[2]];
    return [...l].sort(() => Math.random() - 0.5);
  }, [mode, theme, maxRating]);

  const [i, setI] = useState(0);
  const p = list[i % list.length];
  const [s, setS] = useState(() => fromFen(p.fen));
  const [step, setStep] = useState(0);
  const [sel, setSel] = useState(null);
  const [state, setState] = useState("play");
  const [strikes, setStrikes] = useState(cfg.strikes);
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(cfg.time);
  const [over, setOver] = useState(false);
  const [hint, setHint] = useState(false);
  const color = fromFen(p.fen).turn;

  useEffect(() => {
    setS(fromFen(p.fen));
    setStep(0);
    setSel(null);
    setState("play");
    setHint(false);
  }, [p.id, i]);

  useEffect(() => {
    if (!cfg.time || over) return undefined;
    const id = setInterval(() => setLeft((t) => (t <= 1 ? (setOver(true), 0) : t - 1)), 1000);
    return () => clearInterval(id);
  }, [over]);

  const bumpRating = (win) => {
    const cur = Number(localStorage.getItem("cm-prating") || 1500);
    const exp = 1 / (1 + 10 ** ((p.rating - cur) / 400));
    localStorage.setItem("cm-prating", String(Math.round(cur + 32 * ((win ? 1 : 0) - exp))));
    if (win) localStorage.setItem("cm-psolved", String(Number(localStorage.getItem("cm-psolved") || 0) + 1));
  };

  const click = (sq) => {
    if (over || state !== "play") return;
    const ms = legal(s);
    if (sel !== null) {
      const m = ms.find((x) => x.from === sel && x.to === sq && (!x.promo || x.promo === "q"));
      if (m) {
        setSel(null);
        if (uci(m) !== p.sol[step]) {
          bumpRating(false);
          setState("bad");
          const n = strikes - 1;
          setStrikes(n);
          if (n <= 0) return setOver(true);
          setTimeout(() => {
            setS(fromFen(p.fen));
            setStep(0);
            setState("play");
          }, 600);
          return;
        }
        const ns = apply(s, m);
        if (step + 1 >= p.sol.length) {
          setS(ns);
          setState("ok");
          setScore((x) => x + 1);
          bumpRating(true);
          if (mode !== "daily") setTimeout(() => setI((x) => x + 1), 600);
        } else {
          setS(apply(ns, findByUci(legal(ns), p.sol[step + 1])));
          setStep(step + 2);
        }
        return;
      }
    }
    setSel(s.b[sq] && col(s.b[sq]) === s.turn ? sq : null);
  };

  const hintSq = hint ? sqi(p.sol[step].slice(0, 2)) : null;
  const rating = typeof window === "undefined" ? 1500 : localStorage.getItem("cm-prating") || 1500;

  return (
    <div className="grid gap-10 lg:grid-cols-[527px_1fr]">
      <Board fen={undefined} grid={[0, 1, 2, 3, 4, 5, 6, 7].map((r) => s.b.slice(r * 8, r * 8 + 8))} flip={color === "b"} board={mode === "daily" ? "green" : undefined} onSquare={click} highlights={[...(sel !== null ? [sel] : []), ...(hintSq !== null ? [hintSq] : [])]} />
      <div className="space-y-4">
        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="text-lg font-bold">{mode === "daily" ? p.title : cfg.title}</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {mode === "daily" ? "I know you can solve today's Daily Puzzle." : `${color === "w" ? "White" : "Black"} to play. Puzzle: ${p.title} (${p.rating})`}
          </p>
        </div>
        <div className="flex items-center gap-4 text-2xl" style={{ color: "#81b64c" }}>
          {mode === "daily" ? Array.from({ length: 5 }, (_, k) => <span key={k} style={{ opacity: k < strikes ? 1 : 0.2 }}>♥</span>) : <span className="text-base text-foreground">Score {score}</span>}
          {cfg.time > 0 && <span className="text-base text-foreground">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</span>}
          {cfg.strikes > 1 && cfg.strikes < 10 && mode !== "daily" && <span className="text-base text-foreground">Strikes left {strikes}</span>}
        </div>
        <p className="text-sm text-muted-foreground">
          {over ? `Finished. Final score ${score}.` : state === "ok" ? "Correct!" : state === "bad" ? "Not the move." : `Your puzzle rating ${rating}`}
          {mode === "daily" && " Solved by 1,613,422"}
        </p>
        {over ? (
          <button onClick={() => window.location.reload()} className="h-[46px] w-full rounded-md bg-primary text-sm font-bold text-white">Try again</button>
        ) : (
          <button onClick={() => setHint(true)} className="h-[46px] w-full rounded-md border border-border bg-card text-sm font-bold hover:border-primary">Hint</button>
        )}
      </div>
    </div>
  );
}