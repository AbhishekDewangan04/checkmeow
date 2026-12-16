import { engineSearch } from "@/lib/chess/stockfish";

const wp = (cp) => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1);

export async function reviewGame(fens, winner, progress) {
  const evals = [];
  for (let i = 0; i < fens.length; i++) {
    if (i === fens.length - 1 && winner !== undefined) {
      evals.push({ v: winner === "w" ? 3000 : winner === "b" ? -3000 : 0, pv: [] });
      break;
    }
    const r = await engineSearch(fens[i], { depth: 8, skill: 20 });
    let v = 0;
    let pv = [];
    if (r && r.lines[0]) {
      const l = r.lines[0];
      v = l.mate != null ? (l.mate > 0 ? 3000 : -3000) : l.cp;
      if (fens[i].split(" ")[1] === "b") v = -v;
      pv = l.pv.slice(0, 6);
    }
    evals.push({ v, pv });
    if (progress) progress(i + 1, fens.length);
  }
  const marks = [];
  const loss = { w: [], b: [] };
  const counts = { w: { blunder: 0, mistake: 0, inaccuracy: 0 }, b: { blunder: 0, mistake: 0, inaccuracy: 0 } };
  for (let i = 0; i < evals.length - 1; i++) {
    const side = i % 2 === 0 ? "w" : "b";
    const a = side === "w" ? wp(evals[i].v) : 100 - wp(evals[i].v);
    const b = side === "w" ? wp(evals[i + 1].v) : 100 - wp(evals[i + 1].v);
    const l = Math.max(0, a - b);
    loss[side].push(l);
    if (l >= 20) {
      marks[i] = "??";
      counts[side].blunder++;
    } else if (l >= 10) {
      marks[i] = "?";
      counts[side].mistake++;
    } else if (l >= 5) {
      marks[i] = "?!";
      counts[side].inaccuracy++;
    }
  }
  const acc = (arr) => {
    if (!arr.length) return 100;
    const a = arr.map((l) => Math.min(100, Math.max(0, 103.1668 * Math.exp(-0.04354 * l) - 3.1669)));
    return Math.round((a.reduce((x, y) => x + y, 0) / a.length) * 10) / 10;
  };
  return { evals, marks, counts, acc: { w: acc(loss.w), b: acc(loss.b) } };
}