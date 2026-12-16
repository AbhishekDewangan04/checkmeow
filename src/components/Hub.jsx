import { Link } from "@tanstack/react-router";

export default function Hub({ items, cols = "sm:grid-cols-2", tall = false }) {
  return (
    <div className={`grid gap-3 ${cols}`}>
      {items.map(([title, desc, to]) => (
        <Link key={title} to={to} className={`rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary ${tall ? "min-h-[150px]" : "min-h-[96px]"}`}>
          <h3 className="text-[17px] font-bold">{title}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{desc}</p>
        </Link>
      ))}
    </div>
  );
}