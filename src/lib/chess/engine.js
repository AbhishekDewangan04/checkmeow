export const FILES = "abcdefgh";
export const sqn = (i) => FILES[i & 7] + (8 - (i >> 3));
export const sqi = (n) => (8 - Number(n[1])) * 8 + FILES.indexOf(n[0]);
export const col = (p) => (p ? (p === p.toUpperCase() ? "w" : "b") : null);
const KN = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
const KG = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
const DG = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const ST = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const PROMO = ["q", "r", "b", "n"];
const ANTI = ["antichess", "giveaway"];

const FENS = {
  standard: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
  horde: "rnbqkbnr/pppppppp/8/1PP2PP1/PPPPPPPP/PPPPPPPP/PPPPPPPP/PPPPPPPP w kq - 0 1",
  racingkings: "8/8/8/8/8/8/krbnNBRK/qrbnNBRQ w - - 0 1",
};

function fen960() {
  const row = Array(8).fill(null);
  const pick = (a) => a.splice(Math.floor(Math.random() * a.length), 1)[0];
  const free = () => [0, 1, 2, 3, 4, 5, 6, 7].filter((x) => row[x] === null);
  row[pick(free().filter((x) => x % 2 === 0))] = "b";
  row[pick(free().filter((x) => x % 2 === 1))] = "b";
  row[pick(free())] = "q";
  row[pick(free())] = "n";
  row[pick(free())] = "n";
  free().forEach((x, i) => (row[x] = ["r", "k", "r"][i]));
  const r = row.join("");
  return `${r}/pppppppp/8/8/8/8/PPPPPPPP/${r.toUpperCase()} w - - 0 1`;
}

export function startFen(variant = "standard") {
  if (variant === "chess960") return fen960();
  return FENS[variant] || FENS.standard;
}

export function fromFen(fen, variant = "standard") {
  const f = fen.split(" ");
  const b = [];
  for (const ch of f[0].replace(/\[.*\]/, "")) {
    if (ch === "/") continue;
    if (/\d/.test(ch)) for (let i = 0; i < +ch; i++) b.push(null);
    else b.push(ch);
  }
  const c = f[2] || "";
  return {
    b,
    turn: f[1] || "w",
    cast: { K: c.includes("K"), Q: c.includes("Q"), k: c.includes("k"), q: c.includes("q") },
    ep: f[3] && f[3] !== "-" ? sqi(f[3]) : -1,
    half: +f[4] || 0,
    full: +f[5] || 1,
    checks: { w: 0, b: 0 },
    pocket: { w: {}, b: {} },
    variant,
  };
}

export function toFen(s) {
  let out = "";
  for (let r = 0; r < 8; r++) {
    let e = 0;
    for (let c = 0; c < 8; c++) {
      const p = s.b[r * 8 + c];
      if (!p) e++;
      else {
        if (e) out += e;
        e = 0;
        out += p;
      }
    }
    if (e) out += e;
    if (r < 7) out += "/";
  }
  const cs = (s.cast.K ? "K" : "") + (s.cast.Q ? "Q" : "") + (s.cast.k ? "k" : "") + (s.cast.q ? "q" : "");
  return `${out} ${s.turn} ${cs || "-"} ${s.ep >= 0 ? sqn(s.ep) : "-"} ${s.half} ${s.full}`;
}

export function attacked(b, sq, by) {
  const r = sq >> 3;
  const c = sq & 7;
  const L = (ch) => (by === "w" ? ch : ch.toLowerCase());
  const up = by === "w" ? r + 1 : r - 1;
  if (up >= 0 && up < 8) {
    if (c > 0 && b[up * 8 + c - 1] === L("P")) return true;
    if (c < 7 && b[up * 8 + c + 1] === L("P")) return true;
  }
  for (const [dr, dc] of KN) {
    const rr = r + dr;
    const cc = c + dc;
    if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && b[rr * 8 + cc] === L("N")) return true;
  }
  for (const [dr, dc] of KG) {
    const rr = r + dr;
    const cc = c + dc;
    if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && b[rr * 8 + cc] === L("K")) return true;
  }
  const ray = (dirs, a, q) => {
    for (const [dr, dc] of dirs) {
      let rr = r + dr;
      let cc = c + dc;
      while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
        const p = b[rr * 8 + cc];
        if (p) {
          if (p === L(a) || p === L(q)) return true;
          break;
        }
        rr += dr;
        cc += dc;
      }
    }
    return false;
  };
  return ray(ST, "R", "Q") || ray(DG, "B", "Q");
}

const kingSq = (b, color) => b.indexOf(color === "w" ? "K" : "k");
const opp = (c) => (c === "w" ? "b" : "w");

export function inCheck(s, color) {
  const ks = kingSq(s.b, color);
  if (ks < 0) return false;
  if (s.variant === "atomic") {
    const ek = kingSq(s.b, opp(color));
    if (ek >= 0 && Math.abs((ek >> 3) - (ks >> 3)) <= 1 && Math.abs((ek & 7) - (ks & 7)) <= 1) return false;
  }
  return attacked(s.b, ks, opp(color));
}

export function pseudo(s) {
  const { b, turn: me, variant: v } = s;
  const out = [];
  const canCap = (tg) => col(tg) !== me || (v === "ownpiece" && tg.toLowerCase() !== "k");
  const add = (from, to, extra) => out.push({ from, to, piece: b[from], cap: !!b[to], ...extra });
  for (let i = 0; i < 64; i++) {
    const p = b[i];
    if (!p || col(p) !== me) continue;
    const t = p.toLowerCase();
    const r = i >> 3;
    const c = i & 7;
    if (t === "p") {
      const d = me === "w" ? -1 : 1;
      const pr = r + d;
      if (pr < 0 || pr > 7) continue;
      const last = pr === (me === "w" ? 0 : 7);
      const push = (to, cap, ep) => {
        if (last) for (const q of PROMO) out.push({ from: i, to, piece: p, cap, ep, promo: q });
        else out.push({ from: i, to, piece: p, cap, ep });
      };
      if (!b[pr * 8 + c]) {
        push(pr * 8 + c, false);
        const dbl = r === (me === "w" ? 6 : 1) || (v === "horde" && me === "w" && r === 7);
        if (dbl && !b[(pr + d) * 8 + c]) out.push({ from: i, to: (pr + d) * 8 + c, piece: p, cap: false });
      }
      for (const dc of [-1, 1]) {
        const nc = c + dc;
        if (nc < 0 || nc > 7) continue;
        const to = pr * 8 + nc;
        const tg = b[to];
        if (tg && canCap(tg)) push(to, true);
        else if (!tg && to === s.ep) push(to, true, true);
      }
      continue;
    }
    if (t === "n" || t === "k") {
      for (const [dr, dc] of t === "n" ? KN : KG) {
        const rr = r + dr;
        const cc = c + dc;
        if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue;
        const to = rr * 8 + cc;
        const tg = b[to];
        if (!tg || canCap(tg)) add(i, to);
      }
      if (t === "k" && !ANTI.includes(v) && v !== "fog") {
        const row = me === "w" ? 7 : 0;
        const kr = me === "w" ? "K" : "k";
        const qr = me === "w" ? "Q" : "q";
        const rook = me === "w" ? "R" : "r";
        const ks = row * 8 + 4;
        if (i === ks && !attacked(b, ks, opp(me))) {
          if (s.cast[kr] && b[ks + 3] === rook && !b[ks + 1] && !b[ks + 2] && !attacked(b, ks + 1, opp(me)) && !attacked(b, ks + 2, opp(me)))
            out.push({ from: i, to: ks + 2, piece: p, cap: false, castle: true });
          if (s.cast[qr] && b[ks - 4] === rook && !b[ks - 1] && !b[ks - 2] && !b[ks - 3] && !attacked(b, ks - 1, opp(me)) && !attacked(b, ks - 2, opp(me)))
            out.push({ from: i, to: ks - 2, piece: p, cap: false, castle: true });
        }
      }
      continue;
    }
    const dirs = t === "r" ? ST : t === "b" ? DG : [...ST, ...DG];
    for (const [dr, dc] of dirs) {
      let rr = r + dr;
      let cc = c + dc;
      while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
        const to = rr * 8 + cc;
        const tg = b[to];
        if (!tg) add(i, to);
        else {
          if (canCap(tg)) add(i, to);
          break;
        }
        rr += dr;
        cc += dc;
      }
    }
  }
  if (v === "crazyhouse") {
    for (const [type, n] of Object.entries(s.pocket[me])) {
      if (!n) continue;
      for (let to = 0; to < 64; to++) {
        if (b[to]) continue;
        if (type === "p" && (to >> 3 === 0 || to >> 3 === 7)) continue;
        out.push({ from: -1, to, drop: type, piece: type, cap: false });
      }
    }
  }
  return out;
}

export function apply(s, m) {
  const b = s.b.slice();
  const me = s.turn;
  const o = opp(me);
  const ns = { ...s, b, cast: { ...s.cast }, checks: { ...s.checks }, pocket: { w: { ...s.pocket.w }, b: { ...s.pocket.b } }, ep: -1 };
  let cap = b[m.to];
  const piece = m.drop ? m.drop : b[m.from];
  if (m.drop) {
    b[m.to] = me === "w" ? m.drop.toUpperCase() : m.drop;
    ns.pocket[me][m.drop]--;
  } else {
    b[m.from] = null;
    if (m.ep) {
      const csq = m.to + (me === "w" ? 8 : -8);
      cap = b[csq];
      b[csq] = null;
    }
    b[m.to] = m.promo ? (me === "w" ? m.promo.toUpperCase() : m.promo) : piece;
    if (m.castle) {
      const row = (m.from >> 3) * 8;
      if (m.to > m.from) {
        b[row + 5] = b[row + 7];
        b[row + 7] = null;
      } else {
        b[row + 3] = b[row];
        b[row] = null;
      }
    }
    const pl = piece.toLowerCase();
    if (pl === "p" && Math.abs(m.to - m.from) === 16) ns.ep = (m.from + m.to) / 2;
    if (pl === "k") {
      if (me === "w") ns.cast.K = ns.cast.Q = false;
      else ns.cast.k = ns.cast.q = false;
    }
    for (const sq of [m.from, m.to]) {
      if (sq === 63) ns.cast.K = false;
      if (sq === 56) ns.cast.Q = false;
      if (sq === 7) ns.cast.k = false;
      if (sq === 0) ns.cast.q = false;
    }
  }
  if (cap && s.variant === "crazyhouse") {
    const t = cap.toLowerCase();
    ns.pocket[me][t] = (ns.pocket[me][t] || 0) + 1;
  }
  if (cap && s.variant === "atomic") {
    b[m.to] = null;
    const r = m.to >> 3;
    const c = m.to & 7;
    for (let dr = -1; dr <= 1; dr++)
      for (let dc = -1; dc <= 1; dc++) {
        const rr = r + dr;
        const cc = c + dc;
        if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue;
        const q = b[rr * 8 + cc];
        if (q && q.toLowerCase() !== "p") b[rr * 8 + cc] = null;
      }
  }
  ns.turn = o;
  ns.half = cap || (piece && piece.toLowerCase() === "p") ? 0 : s.half + 1;
  ns.full = me === "b" ? s.full + 1 : s.full;
  if (s.variant === "threecheck" && inCheck(ns, o)) ns.checks[me]++;
  return ns;
}

export function legal(s) {
  const v = s.variant;
  const ms = pseudo(s);
  if (ANTI.includes(v)) {
    const caps = ms.filter((m) => m.cap);
    return caps.length ? caps : ms;
  }
  if (v === "fog") return ms;
  const me = s.turn;
  const o = opp(me);
  return ms.filter((m) => {
    if (v === "atomic" && m.cap && m.piece.toLowerCase() === "k") return false;
    const ns = apply(s, m);
    if (v === "atomic") {
      if (kingSq(ns.b, me) < 0) return false;
      if (kingSq(ns.b, o) < 0) return true;
      return !inCheck(ns, me);
    }
    if (inCheck(ns, me)) return false;
    if (v === "racingkings" && inCheck(ns, o)) return false;
    return true;
  });
}

export function status(s) {
  const v = s.variant;
  const me = s.turn;
  const o = opp(me);
  const win = (w, reason) => ({ over: true, winner: w, reason });
  if (v === "kingofthehill") {
    for (const c of ["w", "b"]) if ([27, 28, 35, 36].includes(kingSq(s.b, c))) return win(c, "king of the hill");
  }
  if (v === "threecheck") {
    for (const c of ["w", "b"]) if (s.checks[c] >= 3) return win(c, "three checks");
  }
  if (v === "atomic" || v === "fog") {
    if (kingSq(s.b, "w") < 0) return win("b", "king captured");
    if (kingSq(s.b, "b") < 0) return win("w", "king captured");
  }
  if (v === "racingkings") {
    const wk = kingSq(s.b, "w");
    const bk = kingSq(s.b, "b");
    if (wk >= 0 && wk >> 3 === 0 && bk >= 0 && bk >> 3 === 0) return win(null, "both kings reached the eighth rank");
    if (wk >= 0 && wk >> 3 === 0 && me === "w") return win("w", "king reached the eighth rank");
    if (bk >= 0 && bk >> 3 === 0) return win("b", "king reached the eighth rank");
  }
  if (v === "horde" && !s.b.some((p) => p && col(p) === "w")) return win("b", "horde destroyed");
  const ms = legal(s);
  if (ANTI.includes(v)) {
    if (!s.b.some((p) => p && col(p) === me) || ms.length === 0) return win(me, "all pieces lost");
  }
  if (ms.length === 0) {
    if (v === "fog") return win(null, "stalemate");
    if (inCheck(s, me)) return win(o, "checkmate");
    return win(null, "stalemate");
  }
  if (s.half >= 100) return win(null, "fifty-move rule");
  if (!ANTI.includes(v) && !["horde", "crazyhouse"].includes(v)) {
    const rest = s.b.filter((p) => p && p.toLowerCase() !== "k");
    if (rest.length === 0 || (rest.length === 1 && "nb".includes(rest[0].toLowerCase()))) return win(null, "insufficient material");
  }
  return { over: false };
}

export const uci = (m) => (m.drop ? `${m.drop.toUpperCase()}@${sqn(m.to)}` : sqn(m.from) + sqn(m.to) + (m.promo || ""));
export const findByUci = (ms, u) => ms.find((m) => uci(m) === u);

export function san(s, m, ms) {
  if (m.drop) return `${m.drop.toUpperCase()}@${sqn(m.to)}`;
  if (m.castle) return m.to > m.from ? "O-O" : "O-O-O";
  const p = s.b[m.from].toUpperCase();
  let t = "";
  if (p === "P") {
    if (m.cap) t = FILES[m.from & 7] + "x";
    t += sqn(m.to);
    if (m.promo) t += "=" + m.promo.toUpperCase();
  } else {
    t = p;
    const others = ms.filter((o) => !o.drop && o !== m && o.to === m.to && s.b[o.from] === s.b[m.from]);
    if (others.length) {
      if (others.every((o) => (o.from & 7) !== (m.from & 7))) t += FILES[m.from & 7];
      else if (others.every((o) => o.from >> 3 !== m.from >> 3)) t += 8 - (m.from >> 3);
      else t += sqn(m.from);
    }
    if (m.cap) t += "x";
    t += sqn(m.to);
  }
  const ns = apply(s, m);
  if (inCheck(ns, ns.turn)) t += legal(ns).length ? "+" : "#";
  return t;
}

const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

export function pickBotMove(s, ms, level) {
  const anti = ANTI.includes(s.variant);
  const noise = (9 - (typeof level === "number" ? level : 9)) * 1.1 + 0.2;
  let best = null;
  for (const m of ms) {
    const ns = apply(s, m);
    let v = 0;
    for (const p of ns.b) if (p) v += VAL[p.toLowerCase()] * (col(p) === s.turn ? 1 : -1);
    if (anti) v = -v;
    if (m.cap && s.b[m.to] && col(s.b[m.to]) === s.turn) v -= 3;
    const st = status(ns);
    if (st.over && st.winner === s.turn) v += 1000;
    v += Math.random() * noise;
    if (!best || v > best.v) best = { m, v };
  }
  return best.m;
}

export function parsePgn(text, variant = "standard") {
  const fenTag = /\[FEN "([^"]+)"\]/.exec(text);
  const start = fenTag ? fenTag[1] : startFen("standard");
  const body = text
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/\{[^}]*\}/g, " ")
    .replace(/;[^\n]*/g, " ")
    .replace(/\d+\.(\.\.)?/g, " ")
    .replace(/0-0-0/g, "O-O-O")
    .replace(/0-0/g, "O-O");
  let s = fromFen(start, variant);
  const fens = [toFen(s)];
  const moves = [];
  for (const tok of body.split(/\s+/).filter(Boolean)) {
    if (/^(1-0|0-1|1\/2-1\/2|\*)$/.test(tok)) break;
    const clean = tok.replace(/[+#!?]/g, "");
    const ms = legal(s);
    const m = ms.find((x) => san(s, x, ms).replace(/[+#]/g, "") === clean);
    if (!m) break;
    moves.push({ san: san(s, m, ms), m });
    s = apply(s, m);
    fens.push(toFen(s));
  }
  return { start, moves, fens, state: s };
}