export default function MoveList({ hist, marks = [] }) {
  const rows = [];
  for (let i = 0; i < hist.length; i += 2) rows.push(i);
  return (
    <div className="min-h-[200px] max-h-[330px] overflow-y-auto rounded-lg border border-border bg-card p-5 text-[15px] leading-[30px]">
      {rows.map((i) => (
        <div key={i}>
          {i / 2 + 1} {hist[i].san}
          {marks[i] || ""} {hist[i + 1] ? hist[i + 1].san + (marks[i + 1] || "") : ""}
        </div>
      ))}
    </div>
  );
}