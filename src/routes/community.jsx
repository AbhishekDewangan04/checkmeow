import { createFileRoute } from "@tanstack/react-router";
import PageShell from "@/components/PageShell";
import Hub from "@/components/Hub";

export const Route = createFileRoute("/community")({
  head: () => ({ meta: [{ title: "Community | Checkmeow" }] }),
  component: () => (
    <PageShell>
      <h1 className="mb-6 text-4xl font-bold">Community</h1>
      <Hub tall cols="sm:grid-cols-2 lg:grid-cols-3" items={[
        ["Friends", "Add friends, challenge and chat.", "/s/friends"],
        ["Clubs", "Join clubs and team matches.", "/s/clubs"],
        ["Forum", "Discuss openings, tactics and more.", "/s/forum"],
        ["Leaderboards", "Top players per time control and variant.", "/s/leaderboards"],
        ["Messages", "Inbox and notifications.", "/s/messages"],
        ["Blog", "Posts and annotated games.", "/s/blog"],
        ["Year in Chess", "Your yearly stats recap.", "/s/year"],
        ["Collections", "Save favorite games and positions.", "/s/collections"],
        ["Awards", "Badges and achievements.", "/s/awards"],
      ]} />
    </PageShell>
  ),
});