import { TIME_CONTROLS } from "@/lib/data";

export default function TimeGrid({ cols = "grid-cols-2 sm:grid-cols-3", list = TIME_CONTROLS, onPick, active, tall = true }) {
  return (
    <div className={`grid gap-3 ${cols}`}>
      {list.map((c) => (
        <button
          key={c.t}
          onClick={() => onPick && onPick(c.t)}
          className={`flex flex-col items-center justify-center rounded-md border bg-card transition-colors hover:border-primary ${tall ? "h-[85px]" : "h-[85px]"} ${active === c.t ? "border-primary" : "border-border"}`}
        >
          <span className="text-[26px] font-light leading-tight">{c.t}</span>
          <span className="text-xs text-muted-foreground">{c.k}</span>
        </button>
      ))}
    </div>
  );
}