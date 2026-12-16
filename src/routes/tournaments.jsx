import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import PageShell from "@/components/PageShell";
import { api } from "@/lib/api";
import { useFb } from "@/lib/fb";

export const Route = createFileRoute("/tournaments")({
  ssr: false,
  head: () => ({ meta: [{ title: "Tournaments | Checkmeow" }] }),
  component: Tournaments,
});

const SEED = [
  { name: "10+0 Rapid Arena", kind: "arena", time_control: "10+0", duration_min: 120, base_players: 4601 },
  { name: "15+10 Rapid Swiss", kind: "swiss", time_control: "15+10", duration_min: 180, base_players: 582 },
  { name: "3+0 Blitz Swiss", kind: "swiss", time_control: "3+0", duration_min: 43, base_players: 47 },
  { name: "1+0 Bullet Arena", kind: "arena", time_control: "1+0", duration_min: 60, base_players: 933 },
  { name: "Chess960 Arena", kind: "arena", variant: "chess960", time_control: "5+0", duration_min: 60, base_players: 210 },
];

const dur = (m) => (m >= 60 && m % 60 === 0 ? `${m / 60} hr${m > 60 ? "s" : ""}` : `${m} min`);

function Tournaments() {
  const nav = useNavigate();
  const { user } = useFb();
  const [tab, setTab] = useState("Current");
  const [list, setList] = useState(null);
  const [form, setForm] = useState({ name: "", kind: "arena", time_control: "5+0", duration_min: 60 });

  const load = async () => {
    const r = await api.entities.Tournament.list("-created_date", 50);
    const items = Array.isArray(r) ? r : r.items;
    if (items.length === 0) {
      await api.entities.Tournament.bulkCreate(SEED);
      return load();
    }
    setList(items);
  };

  useEffect(() => {
    load();
  }, []);

  const join = async (t) => {
    if (!user) return nav({ to: "/login" });
    const players = t.players || [];
    if (players.includes(user.uid)) return;
    await api.entities.Tournament.update(t.id, { players: [...players, user.uid] });
    load();
  };

  const create = async (e) => {
    e.preventDefault();
    await api.entities.Tournament.create({ ...form, duration_min: Number(form.duration_min), name: form.name || `${form.time_control} ${form.kind}` });
    setForm({ ...form, name: "" });
    setTab("Current");
    load();
  };

  const th = "px-5 py-4 text-left font-bold";
  const field = "h-11 rounded-md border border-border px-3 text-sm outline-none focus:border-primary";

  return (
    <PageShell>
      <h1 className="mb-5 text-4xl font-bold">Tournaments</h1>
      <div className="mb-5 flex gap-7">
        {["Current", "Schedule", "Watch", "Create"].map((t) => <button key={t} onClick={() => setTab(t)} className={tab === t ? "font-bold text-primary" : ""}>{t}</button>)}
      </div>
      {tab === "Create" ? (
        <form onSubmit={create} className="grid max-w-xl gap-3 rounded-lg border border-border bg-card p-6">
          <input className={field} style={{ background: "hsl(var(--input))" }} placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <select className={field} style={{ background: "hsl(var(--input))" }} value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}><option value="arena">Arena</option><option value="swiss">Swiss</option></select>
          <input className={field} style={{ background: "hsl(var(--input))" }} placeholder="Time control, e.g. 5+0" value={form.time_control} onChange={(e) => setForm({ ...form, time_control: e.target.value })} required />
          <input className={field} style={{ background: "hsl(var(--input))" }} type="number" min={10} value={form.duration_min} onChange={(e) => setForm({ ...form, duration_min: e.target.value })} />
          <button className="h-11 rounded-md bg-primary text-sm font-bold text-white">Create tournament</button>
        </form>
      ) : tab === "Watch" ? (
        <p className="text-muted-foreground">Live tournament boards appear here once a round starts.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full min-w-[640px] text-sm">
            <thead><tr className="border-b border-border">{["Type", "Game time", "Duration", "Players", ""].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
            <tbody>
              {(list || []).map((t) => (
                <tr key={t.id} className="border-b border-border last:border-0">
                  <td className="px-5 py-3.5">{t.name}</td>
                  <td className="px-5">{t.time_control}</td>
                  <td className="px-5">{dur(t.duration_min || 60)}</td>
                  <td className="px-5">{(t.base_players || 0) + (t.players || []).length}</td>
                  <td className="px-5 text-right"><button onClick={() => join(t)} className="rounded-md border border-border px-5 py-1.5 font-bold hover:border-primary">{user && (t.players || []).includes(user.uid) ? "Joined" : "Join"}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </PageShell>
  );
}