import { createFileRoute } from "@tanstack/react-router";
import PageShell from "@/components/PageShell";
import Hub from "@/components/Hub";

export const Route = createFileRoute("/play")({
  head: () => ({ meta: [{ title: "Play | Checkmeow" }] }),
  component: () => (
    <PageShell>
      <h1 className="mb-6 text-4xl font-bold">Play</h1>
      <Hub cols="sm:grid-cols-2 lg:grid-cols-3" items={[
        ["Quick pairing", "Get matched by rating and time control.", "/lobby"],
        ["Play the computer", "Stockfish from level 1 to MAX.", "/computer"],
        ["Play Bots", "Pick a personality and rating.", "/bots"],
        ["Variants", "Twelve ways to play chess.", "/variants"],
        ["Tournaments", "Arena and Swiss events.", "/tournaments"],
        ["Correspondence", "Daily games at your own pace.", "/lobby"],
      ]} />
    </PageShell>
  ),
});