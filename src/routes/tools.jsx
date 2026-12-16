import { createFileRoute } from "@tanstack/react-router";
import PageShell from "@/components/PageShell";
import Hub from "@/components/Hub";

export const Route = createFileRoute("/tools")({
  head: () => ({ meta: [{ title: "Tools | Checkmeow" }] }),
  component: () => (
    <PageShell>
      <h1 className="mb-6 text-4xl font-bold">Tools</h1>
      <Hub cols="sm:grid-cols-2 lg:grid-cols-3" items={[
        ["Analysis board", "Engine lines and free analysis.", "/analysis"],
        ["Import PGN/FEN", "Load any game or position.", "/analysis"],
        ["Board and pieces", "Pick board colors and piece sets.", "/boards"],
        ["Opening explorer", "Browse openings move by move.", "/s/openings"],
        ["Coordinates", "Train board coordinates.", "/s/coordinates"],
        ["Rules", "Rules of chess and variants.", "/s/rules"],
      ]} />
    </PageShell>
  ),
});