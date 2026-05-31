// Tiny client-side auth store for the demo.
// Two roles with hardcoded credentials — no real backend.

import { useEffect, useState } from "react";

export type Role = "citizen" | "admin";
export type Session = { role: Role; username: string } | null;

const KEY = "smartwaste.session.v1";
const listeners = new Set<() => void>();

export const CREDENTIALS: Record<Role, { username: string; password: string }> = {
  citizen: { username: "citizen", password: "citizen123" },
  admin: { username: "admin", password: "godfather" },
};

function read(): Session {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

function write(s: Session) {
  if (typeof window === "undefined") return;
  if (s) sessionStorage.setItem(KEY, JSON.stringify(s));
  else sessionStorage.removeItem(KEY);
  listeners.forEach((l) => l());
}

export function signIn(role: Role, username: string, password: string): Session {
  const c = CREDENTIALS[role];
  if (username.trim() !== c.username || password !== c.password) {
    throw new Error("Invalid credentials");
  }
  const s: Session = { role, username: c.username };
  write(s);
  return s;
}

export function signOut() {
  write(null);
}

export function useSession(): Session {
  const [s, setS] = useState<Session>(null);
  useEffect(() => {
    setS(read());
    const cb = () => setS(read());
    listeners.add(cb);
    return () => {
      listeners.delete(cb);
    };
  }, []);
  return s;
}

export function getSessionSync(): Session {
  return read();
}
