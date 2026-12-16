import { createFileRoute } from "@tanstack/react-router";
import PageShell from "@/components/PageShell";
import Hub from "@/components/Hub";
import CoachPanel from "@/components/CoachPanel";

export const Route = createFileRoute("/learn")({
  head: () => ({ meta: [{ title: "Learn | Checkmeow" }] }),
  component: () => (
    <PageShell>
      <h1 className="mb-6 text-4xl font-bold">Learn</h1>
      <Hub tall cols="sm:grid-cols-2 lg:grid-cols-4" items={[
        ["Lessons", "How pieces move, check and checkmate.", "/s/lessons"],
        ["Play Coach", "Play a coach and learn as you go.", "/bots"],
        ["Openings", "Learn an opening move by move.", "/s/openings"],
        ["Courses", "Structured courses by level.", "/s/courses"],
        ["Endgames", "Drill essential endgames.", "/puzzles/custom"],
        ["Practice", "Drill tactics, endgames and openings.", "/puzzles/themes"],
        ["Coordinates", "Learn the board squares fast.", "/s/coordinates"],
        ["Vision", "Train board visualization.", "/s/coordinates"],
        ["Study", "Share and annotate analysis boards.", "/analysis"],
        ["Coaches", "Find a coach for one-to-one lessons.", "/s/coaches"],
        ["Video library", "Short lessons from titled players.", "/s/videos"],
        ["Chess terms", "Glossary of chess words.", "/s/terms"],
      ]} />
      <div className="mt-8"><CoachPanel /></div>
    </PageShell>
  ),
});