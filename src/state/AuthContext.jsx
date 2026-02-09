import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

const AuthCtx = createContext(null);

const STORAGE_KEY = "securecliq_auth_v1";

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      if (auth) localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {}
  }, [auth]);

  const api = useMemo(() => ({
    isAuthed: !!auth?.username && !!auth?.password,
    username: auth?.username || "",
    setCreds: ({ username, password }) => setAuth({ username, password }),
    logout: () => setAuth(null),
    basicHeader: auth?.username && auth?.password
      ? "Basic " + btoa(`${auth.username}:${auth.password}`)
      : null
  }), [auth]);

  return <AuthCtx.Provider value={api}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
