import { Link } from "@tanstack/react-router";
import { VARIANTS } from "@/lib/data";

export default function VariantPills() {
  return (
    <div className="flex flex-wrap gap-3">
      {VARIANTS.map((v) => (
        <Link key={v.id} to="/variants" className="rounded-full border border-border px-4 py-1.5 text-[13px] text-foreground/90 transition-colors hover:border-primary">
          {v.name}
        </Link>
      ))}
    </div>
  );
}