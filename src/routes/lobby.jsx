import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import PageShell from "@/components/PageShell";
import TimeGrid from "@/components/TimeGrid";
import CoachPanel from "@/components/CoachPanel";
import { api } from "@/lib/api";
import { useFb } from "@/lib/fb";
import { formatOf, getRating } from "@/lib/ratings";

export const Route = createFileRoute("/lobby")({
  ssr: false,
  validateSearch: (s) => ({ tc: s.tc }),
  head: () => ({ meta: [{ title: "Lobby | Checkmeow" }] }),
  component: Lobby,
});

const SAMPLE = [
  { name: "RookRider", rating: 1842, tc: "5+3", mode: "Rated" },
  { name: "PawnStorm", rating: 1620, tc: "10+0", mode: "Casual" },
  { name: "KnightOwl", rating: 2105, tc: "3+2", mode: "Rated" },
  { name: "BishopBee", rating: 1490, tc: "15+10", mode: "Casual" },
];

function Lobby() {
  const nav = useNavigate();
  const activeTc = Route.useSearch().tc;
  const { user } = useFb();
  const [tab, setTab] = useState("quick");
  const [seeks, setSeeks] = useState([]);
  const [waiting, setWaiting] = useState(null);

  const load = () => api.entities.Game.filter({ status: "open" }, { sort: "-created_date", limit: 30 }).then((r) => setSeeks(r.items));

  useEffect(() => {
    load();
    return api.entities.Game.subscribe(load);
  }, []);

  useEffect(() => {
    if (!waiting) return undefined;
    return api.entities.Game.subscribe((ev) => {
      if (ev.id === waiting && ev.data.status === "active") nav({ to: "/game", search: { remote: waiting } });
    });
  }, [waiting]);

  const join = async (seek) => {
    await api.entities.Game.update(seek.id, { status: "active", blackUid: user.uid, blackName: user.name, blackRating: (await getRating(user.uid, formatOf(seek.time_control)))?.rating || 1500 });
    nav({ to: "/game", search: { remote: seek.id } });
  };

  const create = async (tc, daily) => {
    if (!user) return nav({ to: "/login" });
    const rating = (await getRating(user.uid, formatOf(tc)))?.rating || 1500;
    const mine = seeks.find((s) => s.time_control === tc && !!s.daily === !!daily && s.whiteUid !== user.uid && Math.abs((s.whiteRating || 1500) - rating) <= 300);
    if (mine) return join(mine);
    const rec = await api.entities.Game.create({ status: "open", time_control: tc, variant: "standard", rated: true, daily: !!daily, whiteUid: user.uid, whiteName: user.name, whiteRating: rating, moves: "" });
    setWaiting(rec.id);
  };

  const cancel = async () => {
    await api.entities.Game.delete(waiting);
    setWaiting(null);
  };

  const pick = (t) => {
    if (t === "Custom") return nav({ to: "/computer" });
    return tab === "corr" ? create("1 day", true) : create(t, false);
  };

  const rows = tab === "corr" ? seeks.filter((s) => s.daily) : seeks.filter((s) => !s.daily);

  return (
    <PageShell className="space-y-6">
      <div className="flex gap-8 text-lg font-bold">
        {[["quick", "Quick pairing"], ["lobby", "Lobby"], ["corr", "Correspondence"]].map(([k, n]) => (
          <button key={k} onClick={() => setTab(k)} className={tab === k ? "text-primary" : ""}>{n}</button>
        ))}
      </div>
      {waiting ? (
        <div className="rounded-lg border border-primary bg-card p-8 text-center">
          <p className="mb-4 font-bold">Waiting for an opponent...</p>
          <button onClick={cancel} className="rounded-md border border-border px-6 py-2 text-sm font-bold hover:border-primary">Cancel</button>
        </div>
      ) : (
        tab !== "corr" && <TimeGrid cols="grid-cols-2 sm:grid-cols-3 lg:grid-cols-4" onPick={pick} active={activeTc} />
      )}
      {tab === "corr" && !waiting && (
        <button onClick={() => create("1 day", true)} className="h-[46px] rounded-md bg-primary px-6 text-sm font-bold text-white">Create a daily game</button>
      )}
      {tab !== "quick" && (
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">{["Player", "Rating", "Time", "Mode"].map((h) => <th key={h} className="px-5 py-4 font-bold">{h}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id} onClick={() => user && s.whiteUid !== user.uid ? join(s) : nav({ to: "/login" })} className="cursor-pointer border-b border-border last:border-0 hover:bg-muted">
                  <td className="px-5 py-3.5">{s.whiteName}</td><td className="px-5">{s.whiteRating || 1500}</td><td className="px-5">{s.time_control}</td><td className="px-5">{s.rated ? "Rated" : "Casual"}</td>
                </tr>
              ))}
              {tab === "lobby" &&
                SAMPLE.map((b) => (
                  <tr key={b.name} onClick={() => nav({ to: "/game", search: { bot: b.name === "RookRider" ? "Ada" : b.name === "PawnStorm" ? "Zeus" : b.name === "KnightOwl" ? "Max" : "Olive", tc: b.tc } })} className="cursor-pointer border-b border-border last:border-0 hover:bg-muted">
                    <td className="px-5 py-3.5">{b.name}</td><td className="px-5">{b.rating}</td><td className="px-5">{b.tc}</td><td className="px-5">{b.mode}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
      <CoachPanel />
    </PageShell>
  );
}