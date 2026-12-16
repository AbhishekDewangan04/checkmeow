import { useEffect, useReducer, useRef } from "react";
import { api } from "@/lib/api";
import { fromFen, toFen, startFen, legal, pseudo, apply, status, san, uci, findByUci, pickBotMove } from "@/lib/chess/engine";
import { engineSearch, LEVELS } from "@/lib/chess/stockfish";
import { playSound } from "@/lib/sound";

const other = (c) => (c === "w" ? "b" : "w");

export function useChessGame(cfg) {
  const [, bump] = useReducer((x) => x + 1, 0);
  const R = useRef(null);

  const make = (color) => {
    const fen = cfg.fen || startFen(cfg.variant);
    const s = fromFen(fen, cfg.variant);
    const ms = (cfg.tcSec || 0) * 1000;
    return { s, color, hist: [], stack: [s], clocks: { w: ms, b: ms }, last: Date.now(), pre: [], over: null, startFen: fen, token: 0 };
  };

  if (!R.current) R.current = make(cfg.color === "random" ? (Math.random() < 0.5 ? "w" : "b") : cfg.color || "w");

  const syncRemote = () => {
    const G = R.current;
    api.entities.Game.update(cfg.remote, { moves: G.hist.map((h) => uci(h.m)).join(" "), turn: G.s.turn });
  };

  const doMove = (m) => {
    const G = R.current;
    if (G.over) return;
    const s = G.s;
    const text = san(s, m, legal(s));
    const now = Date.now();
    if (G.hist.length >= 2) {
      G.clocks[s.turn] -= now - G.last;
      G.clocks[s.turn] += (cfg.inc || 0) * 1000;
    }
    G.last = now;
    const ns = apply(s, m);
    G.hist.push({ san: text, m, fen: toFen(ns), by: s.turn });
    G.stack.push(ns);
    G.s = ns;
    G.token++;
    playSound(m.cap ? "cap" : "move");
    const st = status(ns);
    if (cfg.remote && s.turn === G.color) {
      syncRemote();
      if (st.over) api.entities.Game.update(cfg.remote, { status: "finished", result: st.winner || "draw" });
    }
    if (st.over) {
      G.over = st;
      bump();
      return;
    }
    if (ns.turn === G.color) {
      const pm = G.pre.shift();
      if (pm) {
        const lm = legal(ns).find((x) => x.from === pm.from && x.to === pm.to && x.drop === pm.drop && (!x.promo || x.promo === (pm.promo || "q")));
        if (lm) {
          doMove(lm);
          return;
        }
        G.pre = [];
      }
    } else if (cfg.bot) askBot();
    bump();
  };

  const askBot = () => {
    const G = R.current;
    const tok = G.token;
    const s = G.s;
    const lv = LEVELS[cfg.level] || LEVELS.MAX;
    const go = (m) => {
      if (R.current !== G || G.token !== tok || G.over) return;
      doMove(m);
    };
    const fallback = () => {
      const ms = legal(s);
      if (ms.length) go(pickBotMove(s, ms, cfg.level));
    };
    if (cfg.variant === "standard" || cfg.variant === "chess960") {
      engineSearch(toFen(s), lv).then((r) => {
        const m = r && r.best ? findByUci(legal(s), r.best) : null;
        if (m) go(m);
        else fallback();
      });
    } else setTimeout(fallback, 350);
  };

  useEffect(() => {
    const G = R.current;
    if (cfg.bot && G.s.turn !== G.color) askBot();
    if (!cfg.tcSec) return undefined;
    const id = setInterval(() => {
      const G2 = R.current;
      if (G2.over || G2.hist.length < 2) return;
      const left = G2.clocks[G2.s.turn] - (Date.now() - G2.last);
      if (left <= 0) {
        G2.clocks[G2.s.turn] = 0;
        G2.over = { over: true, winner: other(G2.s.turn), reason: "timeout" };
      }
      bump();
    }, 200);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!cfg.remote) return undefined;
    return api.entities.Game.subscribe((ev) => {
      if (ev.id !== cfg.remote) return;
      const mv = (ev.data.moves || "").split(" ").filter(Boolean);
      const G = R.current;
      while (G.hist.length < mv.length) {
        const m = findByUci(legal(G.s), mv[G.hist.length]);
        if (!m) break;
        doMove(m);
      }
    });
  }, []);

  const G = R.current;
  return {
    s: G.s,
    color: G.color,
    hist: G.hist,
    over: G.over,
    pre: G.pre,
    startFen: G.startFen,
    legalMoves: G.over ? [] : legal(G.s),
    premoveTargets: (sq) => pseudo({ ...G.s, turn: G.color, ep: -1 }).filter((m) => m.from === sq && !m.drop),
    play: (m) => {
      if (!R.current.over && R.current.s.turn === R.current.color) doMove(m);
    },
    addPremove: (m) => {
      R.current.pre.push({ from: m.from, to: m.to, promo: m.promo, drop: m.drop });
      bump();
    },
    clearPremoves: () => {
      R.current.pre = [];
      bump();
    },
    resign: () => {
      const g = R.current;
      if (g.over) return;
      g.over = { over: true, winner: other(g.color), reason: "resignation" };
      if (cfg.remote) api.entities.Game.update(cfg.remote, { status: "finished", result: other(g.color) });
      bump();
    },
    offerDraw: () => {
      const g = R.current;
      if (g.over || !cfg.bot) return false;
      if (Math.random() < 0.5) {
        g.over = { over: true, winner: null, reason: "agreement" };
        bump();
        return true;
      }
      return false;
    },
    takeback: () => {
      const g = R.current;
      if (g.over || g.hist.length === 0 || cfg.remote) return;
      const n = g.s.turn === g.color ? 2 : 1;
      for (let i = 0; i < n && g.hist.length; i++) {
        g.hist.pop();
        g.stack.pop();
      }
      g.s = g.stack[g.stack.length - 1];
      g.token++;
      g.pre = [];
      g.last = Date.now();
      bump();
    },
    rematch: () => {
      R.current = make(other(R.current.color));
      bump();
      const g = R.current;
      if (cfg.bot && g.s.turn !== g.color) askBot();
    },
    clockMs: (side) => {
      const g = R.current;
      const running = !g.over && g.hist.length >= 2 && g.s.turn === side;
      return Math.max(0, g.clocks[side] - (running ? Date.now() - g.last : 0));
    },
    pgn: (names) => {
      const g = R.current;
      const res = !g.over ? "*" : g.over.winner === "w" ? "1-0" : g.over.winner === "b" ? "0-1" : "1/2-1/2";
      let out = `[Event "Checkmeow game"]\n[White "${names[0]}"]\n[Black "${names[1]}"]\n[Variant "${cfg.variant}"]\n[Result "${res}"]\n`;
      if (g.startFen !== startFen("standard")) out += `[FEN "${g.startFen}"]\n`;
      out += "\n";
      g.hist.forEach((h, i) => {
        out += (i % 2 === 0 ? `${i / 2 + 1}. ` : "") + h.san + " ";
      });
      return out + res;
    },
  };
}