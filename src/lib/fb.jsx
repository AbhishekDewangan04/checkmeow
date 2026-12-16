import { createContext, useContext, useEffect, useState } from "react";
import { api, DEFAULT_USER } from "@/lib/api";

const Ctx = createContext({ user: null, ready: false });

export function FbProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => {
      api.auth.me().then((u) => {
        setUser(u);
        setReady(true);
      });
    };
    sync();
    window.addEventListener("cm-auth-refresh", sync);
    return () => window.removeEventListener("cm-auth-refresh", sync);
  }, []);

  return <Ctx.Provider value={{ user, ready }}>{children}</Ctx.Provider>;
}

export const useFb = () => useContext(Ctx);

export async function signInEmail(email) {
  await api.auth.login({ email });
  window.dispatchEvent(new Event("cm-auth-refresh"));
}

export async function registerEmail(name, email) {
  await api.auth.login({ name, email });
  window.dispatchEvent(new Event("cm-auth-refresh"));
}

export async function signInGoogle() {
  await api.auth.login({ name: DEFAULT_USER.name, email: DEFAULT_USER.email });
  window.dispatchEvent(new Event("cm-auth-refresh"));
}

export async function signOutFb() {
  await api.auth.logout();
  window.dispatchEvent(new Event("cm-auth-refresh"));
}
