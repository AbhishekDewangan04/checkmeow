import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import SiteHeader from "@/components/SiteHeader";
import Board from "@/components/Board";
import { SHOWCASE_FEN } from "@/lib/data";
import { registerEmail, signInEmail, signInGoogle } from "@/lib/fb";

const input = "h-[44px] w-full rounded-md border border-border px-4 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary";

export default function AuthForm({ mode }) {
  const nav = useNavigate();
  const reg = mode === "register";
  const [f, setF] = useState({ name: "", email: "", pw: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const run = async (fn) => {
    setErr("");
    setBusy(true);
    try {
      await fn();
      nav({ to: "/" });
    } catch (e) {
      setErr(e.message || "Something went wrong");
    }
    setBusy(false);
  };

  const submit = (e) => {
    e.preventDefault();
    if (reg) return run(() => registerEmail(f.name, f.email, f.pw));
    if (!f.email.includes("@")) return setErr("Enter the email address of your account.");
    return run(() => signInEmail(f.email, f.pw));
  };

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <div className="grid min-h-[calc(100vh-68px)] lg:grid-cols-2">
        <div className="relative hidden flex-col items-center justify-center lg:flex" style={{ background: "linear-gradient(160deg,#4a2c17,#1a0f08)" }}>
          <div className="w-[495px]"><Board fen={SHOWCASE_FEN} /></div>
          <div className="absolute bottom-12 left-14 text-white">
            <div className="text-3xl font-bold">Checkmeow</div>
            <div>Chess, with a purr.</div>
          </div>
        </div>
        <div className="flex items-center justify-center p-6">
          <form onSubmit={submit} className="w-full max-w-[424px] rounded-lg border border-border bg-card p-9">
            <h1 className="mb-6 text-3xl font-bold">{reg ? "Create your account" : "Welcome back"}</h1>
            <div className="space-y-3.5">
              {reg && <input className={input} style={{ background: "hsl(var(--input))" }} placeholder="Username" value={f.name} onChange={set("name")} required />}
              <input className={input} style={{ background: "hsl(var(--input))" }} placeholder={reg ? "Email" : "Email or username"} value={f.email} onChange={set("email")} required />
              <input className={input} style={{ background: "hsl(var(--input))" }} type="password" placeholder="Password" value={f.pw} onChange={set("pw")} required minLength={6} />
              {err && <p className="text-sm text-red-400">{err}</p>}
              <button disabled={busy} className="h-[46px] w-full rounded-md bg-primary text-sm font-bold text-white disabled:opacity-60">{reg ? "Register" : "Sign in"}</button>
            </div>
            <div className="my-3 text-center text-xs text-muted-foreground">OR</div>
            <button type="button" disabled={busy} onClick={() => run(signInGoogle)} className="h-[46px] w-full rounded-md border border-border text-sm font-bold hover:border-primary">Continue with Google</button>
            <p className="mt-4 text-center text-xs text-muted-foreground">Free forever. No commercial use.</p>
          </form>
        </div>
      </div>
    </div>
  );
}