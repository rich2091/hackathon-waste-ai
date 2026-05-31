// Pure functions: fill-level prediction + nearest-neighbor route optimization.
// Runs client-side for instant dashboard updates in the hackathon demo.

import type { Area, Truck } from "@/data/seed";
import { EVENTS, WEATHER } from "@/data/seed";

const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));

export type Prediction = {
  areaId: string;
  fill: number; // 0..100
  priority: "low" | "medium" | "high";
  reasons: string[];
};

/**
 * Lightweight interpretable model.
 * fill ~ sigmoid(w·features) scaled to 0..100, then boosted by events + weather.
 */
export function predictFill(area: Area, citizenReports = 0): Prediction {
  const today = new Date();
  const nearbyEvent = EVENTS.find((e) => {
    const d = new Date(e.date);
    const diff = Math.abs(d.getTime() - today.getTime()) / 86_400_000;
    return diff <= 4 && (!e.affectedAreas || e.affectedAreas.includes(area.id));
  });

  const eventBoost = nearbyEvent ? nearbyEvent.intensity - 1 : 0;
  const weatherBoost = WEATHER.boost - 1;
  const popDensity = area.population / 10_000;
  const complaintRate = area.complaints / 30;
  const reportBoost = citizenReports * 0.15;

  const z =
    0.9 * area.daysSincePickup +
    1.6 * complaintRate +
    0.8 * popDensity +
    2.2 * eventBoost +
    1.4 * weatherBoost +
    1.8 * reportBoost -
    1.5;

  const raw = sigmoid(z);
  const fill = Math.round(Math.min(99, Math.max(8, raw * 100)));

  const priority: Prediction["priority"] =
    fill >= 75 ? "high" : fill >= 45 ? "medium" : "low";

  const reasons: string[] = [];
  if (area.daysSincePickup >= 2) reasons.push(`${area.daysSincePickup}d since last pickup`);
  if (area.complaints >= 15) reasons.push(`${area.complaints} citizen complaints`);
  if (nearbyEvent) reasons.push(`${nearbyEvent.name} surge`);
  if (citizenReports > 0) reasons.push(`${citizenReports} live photo report(s)`);
  if (popDensity > 1) reasons.push("high-density zone");

  return { areaId: area.id, fill, priority, reasons };
}

const haversine = (a: [number, number], b: [number, number]) => {
  const R = 6371;
  const dLat = ((b[0] - a[0]) * Math.PI) / 180;
  const dLng = ((b[1] - a[1]) * Math.PI) / 180;
  const lat1 = (a[0] * Math.PI) / 180;
  const lat2 = (b[0] * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

export type OptimizedRoute = {
  truckId: string;
  order: string[]; // area ids
  fixedDistanceKm: number;
  optimizedDistanceKm: number;
  fuelSavedPct: number;
  timeSavedPct: number;
};

/**
 * Nearest-neighbor across the truck's eligible areas, weighted by predicted fill
 * (higher fill -> shorter effective distance) so urgent areas get visited first.
 */
export function optimizeRoute(
  truck: Truck,
  areas: Area[],
  predictions: Record<string, Prediction>,
): OptimizedRoute {
  const eligible = areas.filter((a) => truck.fixedRoute.includes(a.id));
  const byId = new Map(eligible.map((a) => [a.id, a] as const));

  // Optimized order
  const unvisited = new Set(eligible.map((a) => a.id));
  let current: [number, number] = truck.depot;
  const order: string[] = [];
  let optDist = 0;

  while (unvisited.size) {
    let bestId = "";
    let bestScore = Infinity;
    for (const id of unvisited) {
      const a = byId.get(id)!;
      const d = haversine(current, a.center);
      const urgency = (predictions[id]?.fill ?? 50) / 100;
      const score = d * (1.2 - urgency); // urgent areas pulled forward
      if (score < bestScore) {
        bestScore = score;
        bestId = id;
      }
    }
    const next = byId.get(bestId)!;
    optDist += haversine(current, next.center);
    current = next.center;
    order.push(bestId);
    unvisited.delete(bestId);
  }
  optDist += haversine(current, truck.depot);

  // Fixed route distance
  let fixedDist = 0;
  let cur: [number, number] = truck.depot;
  for (const id of truck.fixedRoute) {
    const a = byId.get(id);
    if (!a) continue;
    fixedDist += haversine(cur, a.center);
    cur = a.center;
  }
  fixedDist += haversine(cur, truck.depot);

  const fuelSavedPct = Math.max(0, Math.round(((fixedDist - optDist) / fixedDist) * 100));

  return {
    truckId: truck.id,
    order,
    fixedDistanceKm: +fixedDist.toFixed(2),
    optimizedDistanceKm: +optDist.toFixed(2),
    fuelSavedPct,
    timeSavedPct: Math.round(fuelSavedPct * 1.3),
  };
}
