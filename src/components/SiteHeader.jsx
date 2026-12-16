import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { useFb, signOutFb } from "@/lib/fb";

const NAV = [
  ["Play", "/play"], ["Puzzles", "/puzzles"], ["Learn", "/learn"],
  ["Watch", "/watch"], ["Community", "/community"], ["Tools", "/tools"],
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { user } = useFb();
  return (
    <header className="sticky top-0 z-30 border-b border-border" style={{ background: "hsl(var(--header))" }}>
      <div className="mx-auto flex h-[68px] max-w-[1336px] items-center gap-5 px-6">
        <Link to="/" className="flex items-center gap-3">
          <span className="h-8 w-8 rounded-full bg-primary" />
          <span className="text-xl font-bold">Checkmeow</span>
        </Link>
        <nav className="ml-4 hidden items-center gap-6 md:flex">
          {NAV.map(([n, to]) => (
            <Link key={n} to={to} className="text-[15px] text-muted-foreground transition-colors hover:text-foreground">{n}</Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-5">
          <ThemeToggle />
          {user ? (
            <>
              <Link to="/profile" className="hidden text-sm font-bold sm:block">{user.name}</Link>
              <button onClick={signOutFb} className="rounded px-5 py-3 text-sm font-bold uppercase tracking-wide text-white" style={{ background: "hsl(var(--blue))" }}>Sign out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="hidden text-sm font-bold uppercase tracking-wide sm:block" style={{ color: "hsl(var(--blue))" }}>Sign in</Link>
              <Link to="/register" className="rounded px-5 py-3 text-sm font-bold uppercase tracking-wide text-white" style={{ background: "hsl(var(--blue))" }}>Register</Link>
            </>
          )}
          <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X /> : <Menu />}</button>
        </div>
      </div>
      {open && (
        <nav className="flex flex-col gap-1 border-t border-border px-6 py-3 md:hidden">
          {NAV.map(([n, to]) => (
            <Link key={n} to={to} onClick={() => setOpen(false)} className="py-2 text-muted-foreground">{n}</Link>
          ))}
        </nav>
      )}
    </header>
  );
}