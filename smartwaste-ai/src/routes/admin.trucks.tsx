import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { AREAS, TRUCKS } from "@/data/seed";
import { optimizeRoute, predictFill } from "@/lib/waste";
import { useReports, reportsByArea } from "@/lib/reports-store";
import { CityMap } from "@/components/CityMap";

export const Route = createFileRoute("/admin/trucks")({
  component: TrucksPage,
});

function TrucksPage() {
  const reports = useReports();
  const counts = useMemo(() => reportsByArea(reports), [reports]);
  const predictions = useMemo(() => {
    const m: Record<string, ReturnType<typeof predictFill>> = {};
    for (const a of AREAS) m[a.id] = predictFill(a, counts[a.id] ?? 0);
    return m;
  }, [counts]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl text-parchment">Trucks</h2>
        <p className="text-sm text-muted-foreground">
          Compare each truck's fixed route against today's AI-optimized run.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {TRUCKS.map((t) => {
          const route = optimizeRoute(t, AREAS, predictions);
          return (
            <div key={t.id} className="space-y-3 rounded-md border border-border bg-card p-5">
              <div className="flex items-baseline justify-between">
                <div>
                  <h3 className="font-display text-xl text-parchment">{t.name}</h3>
                  <p className="text-xs text-muted-foreground">
                    {t.driver} · {t.id}
                  </p>
                </div>
                <span className="font-mono text-xs text-gold">
                  -{route.fuelSavedPct}% fuel
                </span>
              </div>

              <CityMap
                areas={AREAS.filter((a) => t.fixedRoute.includes(a.id))}
                predictions={predictions}
                trucks={[t]}
                routes={[route]}
                height={260}
              />

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">Fixed route</p>
                  <p className="mt-1 text-muted-foreground line-through">
                    {t.fixedRoute.join(" → ")}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {route.fixedDistanceKm} km
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-blood">AI route</p>
                  <p className="mt-1 text-parchment">{route.order.join(" → ")}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {route.optimizedDistanceKm} km
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
