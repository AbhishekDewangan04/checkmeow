import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import PageShell from "@/components/PageShell";
import { api } from "@/lib/api";
import { useFb } from "@/lib/fb";

export const Route = createFileRoute("/profile")({
  ssr: false,
  head: () => ({ meta: [{ title: "Profile | Checkmeow" }] }),
  component: Profile,
});

const TABS = ["Overview", "Games", "Stats", "Posts", "Friends", "Awards", "Clubs"];
const SAMPLE = { rapid: 2000, blitz: 1850, bullet: 1738 };

function Profile() {
  const { user } = useFb();
  const [rows, setRows] = useState({});
  const [games, setGames] = useState([]);
  const [tab, setTab] = useState("Stats");

  useEffect(() => {
    if (!user) return;
    api.entities.Rating.filter({ uid: user.uid }, { limit: 20 }).then((r) => setRows(Object.fromEntries(r.items.map((x) => [x.format, x.rating]))));
    api.entities.Game.filter({ ownerUid: user.uid }, { sort: "-created_date", limit: 30 }).then((r) => setGames(r.items));
  }, [user]);

  const val = (k) => (user ? rows[k] || 1500 : SAMPLE[k] || "-");
  const table = [["Rapid", val("rapid")], ["Blitz", val("blitz")], ["Bullet", val("bullet")], ["Classical", user ? rows.classical || 1500 : "-"], ["Puzzles", localStorage.getItem("cm-prating") || 1500], ["Daily", user ? rows.daily || 1500 : 1600]];
  const th = "px-6 py-4 text-left font-bold";

  return (
    <PageShell className="space-y-6">
      <div className="flex gap-7 rounded-lg border border-border bg-card p-7">
        <div className="h-[130px] w-[130px] rounded-md bg-muted-foreground/30" />
        <div>
          <h1 className="text-3xl font-bold">{user ? user.name : "PlayerName"} 🇮🇳</h1>
          <p className="mb-4 mt-1 text-muted-foreground">{user ? "Member of Checkmeow" : "Sign in to see your own stats. Showing a sample profile."}</p>
          <div className="flex flex-wrap gap-6 text-sm">
            {TABS.map((t) => <button key={t} onClick={() => setTab(t)} className={tab === t ? "font-bold text-primary" : ""}>{t}</button>)}
          </div>
        </div>
      </div>
      {tab === "Games" ? (
        <div className="rounded-lg border border-border bg-card p-6 text-sm">
          {games.length === 0 && <p className="text-muted-foreground">No saved games yet.</p>}
          {games.map((g) => <div key={g.id} className="border-b border-border py-2 last:border-0">{g.whiteName} vs {g.blackName} · {g.variant} · {g.time_control} · {g.result}</div>)}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-border"><th className={th}>Type</th><th className={th}>Rating</th></tr></thead>
            <tbody>{table.map(([n, r]) => <tr key={n} className="border-b border-border last:border-0"><td className="px-6 py-3.5">{n}</td><td className="px-6">{r}</td></tr>)}</tbody>
          </table>
        </div>
      )}
    </PageShell>
  );
}