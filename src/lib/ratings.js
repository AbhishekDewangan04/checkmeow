import { api } from "@/lib/api";
import { glicko2 } from "@/lib/glicko";

export function formatOf(tc) {
  const [m, i] = String(tc).split("+").map(Number);
  if (Number.isNaN(m)) return "rapid";
  const est = m + (i || 0) * 0.67;
  if (est < 3) return "bullet";
  if (est < 8) return "blitz";
  if (est < 25) return "rapid";
  return "classical";
}

export async function getRating(uid, format) {
  const r = await api.entities.Rating.filter({ uid, format }, { limit: 1 });
  return r.items[0] || null;
}

export async function recordResult(user, format, oppRating, score) {
  const cur = await getRating(user.uid, format);
  const me = cur || { rating: 1500, rd: 350, vol: 0.06, games: 0 };
  const next = glicko2(me, { rating: oppRating, rd: 80 }, score);
  const data = { ...next, games: (me.games || 0) + 1, username: user.name };
  if (cur) await api.entities.Rating.update(cur.id, data);
  else await api.entities.Rating.create({ uid: user.uid, format, ...data });
  return next.rating;
}