const URL = "https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js";
let worker = null;
let failed = false;
let chain = Promise.resolve();

function getWorker() {
  if (failed) return null;
  if (worker) return worker;
  try {
    const blob = new Blob([`importScripts("${URL}");`], { type: "application/javascript" });
    worker = new Worker(window.URL.createObjectURL(blob));
    worker.onerror = () => {
      failed = true;
      worker = null;
    };
    worker.postMessage("uci");
  } catch {
    failed = true;
    worker = null;
  }
  return worker;
}

export function engineSearch(fen, { skill = 20, depth = 12, multipv = 1, movetime } = {}) {
  const task = () =>
    new Promise((resolve) => {
      const w = getWorker();
      if (!w) return resolve(null);
      const lines = {};
      const done = (v) => {
        clearTimeout(timer);
        w.removeEventListener("message", h);
        resolve(v);
      };
      const timer = setTimeout(() => {
        failed = true;
        done(null);
      }, 25000);
      const h = (e) => {
        const t = String(e.data);
        if (t.startsWith("info") && t.includes(" pv ")) {
          const mpv = Number((/multipv (\d+)/.exec(t) || [0, 1])[1]);
          const cp = /score cp (-?\d+)/.exec(t);
          const mt = /score mate (-?\d+)/.exec(t);
          lines[mpv] = { cp: cp ? +cp[1] : null, mate: mt ? +mt[1] : null, pv: t.split(" pv ")[1].trim().split(" ") };
        } else if (t.startsWith("bestmove")) {
          const best = t.split(" ")[1];
          done({ best: best === "(none)" ? null : best, lines: Object.keys(lines).sort().map((k) => lines[k]) });
        }
      };
      w.addEventListener("message", h);
      w.postMessage("setoption name Skill Level value " + skill);
      w.postMessage("setoption name MultiPV value " + multipv);
      w.postMessage("position fen " + fen);
      w.postMessage(movetime ? `go movetime ${movetime}` : `go depth ${depth}`);
    });
  const p = chain.then(task);
  chain = p.catch(() => {});
  return p;
}

export const LEVELS = {
  1: { skill: 0, depth: 1 },
  2: { skill: 2, depth: 2 },
  3: { skill: 4, depth: 3 },
  4: { skill: 6, depth: 4 },
  5: { skill: 9, depth: 6 },
  6: { skill: 12, depth: 8 },
  7: { skill: 15, depth: 10 },
  8: { skill: 18, depth: 12 },
  MAX: { skill: 20, depth: 16, movetime: 1500 },
};

export function ratingToLevel(r) {
  if (r === "MAX") return "MAX";
  if (r < 500) return 1;
  if (r < 800) return 2;
  if (r < 1100) return 3;
  if (r < 1400) return 4;
  if (r < 1700) return 5;
  if (r < 2000) return 6;
  if (r < 2300) return 7;
  return 8;
}