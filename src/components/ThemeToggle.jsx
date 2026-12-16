import { useTheme } from "@/lib/theme";

export default function ThemeToggle() {
  const { theme, toggle } = useTheme();
  return (
    <button
      onClick={toggle}
      aria-label="Toggle theme"
      className="relative h-7 w-14 rounded-full transition-colors"
      style={{ background: "hsl(var(--track))" }}
    >
      <span
        className="absolute top-1 h-5 w-5 rounded-full bg-primary transition-all duration-200"
        style={{ left: theme === "dark" ? "32px" : "4px" }}
      />
    </button>
  );
}