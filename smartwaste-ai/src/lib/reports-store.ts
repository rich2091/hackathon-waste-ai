// Tiny shared client-side store for citizen reports.
// Reports flow from /report into /admin within the same browser session.

import { useEffect, useState } from "react";

export type CitizenReport = {
  id: string;
  ticket: string;
  createdAt: number;
  areaId?: string;
  comment: string;
  imageDataUrl?: string;
  severity: number; // 0..100
  wasteType: string;
  acknowledgement: string;
  location?: { lat: number; lng: number };
};

const KEY = "smartwaste.reports.v1";
const listeners = new Set<() => void>();

function read(): CitizenReport[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

function write(next: CitizenReport[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

export function addReport(r: Omit<CitizenReport, "id" | "ticket" | "createdAt">) {
  const id = crypto.randomUUID();
  const ticket = "SW-" + Math.random().toString(36).slice(2, 7).toUpperCase();
  const full: CitizenReport = { ...r, id, ticket, createdAt: Date.now() };
  write([full, ...read()]);
  return full;
}

export function useReports(): CitizenReport[] {
  const [list, setList] = useState<CitizenReport[]>([]);
  useEffect(() => {
    setList(read());
    const cb = () => setList(read());
    listeners.add(cb);
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY) cb();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(cb);
      window.removeEventListener("storage", onStorage);
    };
  }, []);
  return list;
}

export function reportsByArea(reports: CitizenReport[]): Record<string, number> {
  const map: Record<string, number> = {};
  for (const r of reports) {
    if (!r.areaId) continue;
    map[r.areaId] = (map[r.areaId] ?? 0) + 1;
  }
  return map;
}
