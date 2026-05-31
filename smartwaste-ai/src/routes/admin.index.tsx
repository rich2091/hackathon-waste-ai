import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { AREAS, TRUCKS } from "@/data/seed";
import { optimizeRoute, predictFill } from "@/lib/waste";
import { useReports, reportsByArea } from "@/lib/reports-store";
import { CityMap } from "@/components/CityMap";
import { Fuel, Clock, ShieldAlert, MessageSquare } from "lucide-react";

export const Route = createFileRoute("/admin/")({
  component: AdminOverview,
});

function AdminOverview() {
  const reports = useReports();
  const counts = useMemo(() => reportsByArea(reports), [reports]);
  const predictions = useMemo(() => {
    const map: Record<string, ReturnType<typeof predictFill>> = {};
    for (const a of AREAS) map[a.id] = predictFill(a, counts[a.id] ?? 0);
    return map;
  }, [counts]);
  const routes = useMemo(
    () => TRUCKS.map((t) => optimizeRoute(t, AREAS, predictions)),
    [predictions],
  );

  const fuelSaved = Math.round(
    routes.reduce((s, r) => s + r.fuelSavedPct, 0) / routes.length,
  );
  const timeSaved = Math.round(
    routes.reduce((s, r) => s + r.timeSavedPct, 0) / routes.length,
  );
  const overflowAreas = Object.values(predictions).filter((p) => p.priority === "high").length;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi icon={Fuel} label="Fuel saved" value={`${fuelSaved}%`} hint="vs. fixed routes" />
        <Kpi icon={Clock} label="Time saved" value={`${timeSaved}%`} hint="per truck per day" />
        <Kpi
          icon={ShieldAlert}
          label="High-risk zones"
          value={overflowAreas.toString()}
          hint="overflow predicted today"
        />
        <Kpi
          icon={MessageSquare}
          label="Citizen reports"
          value={reports.length.toString()}
          hint="this session"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SectionHeader title="Live heatmap" subtitle="Green calm · amber watch · red urgent" />
          <CityMap areas={AREAS} predictions={predictions} trucks={TRUCKS} routes={routes} />
          <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
            <Legend color="#3a8a3a" label="Low (<45%)" />
            <Legend color="#d4a017" label="Medium" />
            <Legend color="#c8102e" label="High (≥75%)" />
            <span className="ml-auto">Dashed line = AI-optimized route</span>
          </div>
        </div>

        <div>
          <SectionHeader
            title="Recent citizen reports"
            subtitle={reports.length === 0 ? "Nothing reported yet" : `${reports.length} in queue`}
          />
          <div className="space-y-3">
            {reports.slice(0, 6).map((r) => {
              const area = AREAS.find((a) => a.id === r.areaId);
              return (
                <div
                  key={r.id}
                  className="flex gap-3 rounded-md border border-border bg-card p-3 text-sm"
                >
                  {r.imageDataUrl ? (
                    <img
                      src={r.imageDataUrl}
                      alt=""
                      className="h-14 w-14 rounded object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded bg-secondary text-xs text-muted-foreground">
                      No img
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-gold">#{r.ticket}</span>
                      <span
                        className={`text-xs ${r.severity >= 75 ? "text-ember" : r.severity >= 45 ? "text-gold" : "text-muted-foreground"}`}
                      >
                        {Math.round(r.severity)}%
                      </span>
                    </div>
                    <div className="truncate text-parchment">
                      {area?.name ?? "Unknown area"}
                    </div>
                    <div className="truncate text-xs text-muted-foreground">
                      {r.comment || `Waste type: ${r.wasteType}`}
                    </div>
                  </div>
                </div>
              );
            })}
            {reports.length === 0 && (
              <p className="rounded-md border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                Citizens haven't reported anything yet. Try the{" "}
                <a href="/report" className="text-blood underline-offset-2 hover:underline">
                  /report
                </a>{" "}
                page in another tab.
              </p>
            )}
          </div>
        </div>
      </div>

      <div>
        <SectionHeader
          title="AI route recommendations"
          subtitle="Today's order, biased toward urgent zones"
        />
        <div className="grid gap-4 md:grid-cols-2">
          {routes.map((r) => {
            const truck = TRUCKS.find((t) => t.id === r.truckId)!;
            return (
              <div key={r.truckId} className="rounded-md border border-border bg-card p-5">
                <div className="flex items-baseline justify-between">
                  <div>
                    <p className="font-display text-xl text-parchment">{truck.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Driver {truck.driver} · {truck.id}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-gold">
                    -{r.fuelSavedPct}% fuel · -{r.timeSavedPct}% time
                  </span>
                </div>
                <div className="mt-4 space-y-2 text-sm">
                  <div className="text-muted-foreground">
                    <span className="text-xs uppercase tracking-wider">Fixed</span>{" "}
                    <span className="ml-2 line-through opacity-60">
                      {truck.fixedRoute.join(" → ")}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs uppercase tracking-wider text-blood">AI route</span>{" "}
                    <span className="ml-2 text-parchment">{r.order.join(" → ")}</span>
                  </div>
                </div>
                <div className="mt-3 text-xs text-muted-foreground">
                  {r.optimizedDistanceKm} km · was {r.fixedDistanceKm} km
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Kpi({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-md border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
        <Icon className="h-4 w-4 text-blood" />
      </div>
      <div className="mt-2 font-display text-4xl text-parchment">{value}</div>
      <div className="text-xs text-muted-foreground">{hint}</div>
    </div>
  );
}

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-3 flex items-baseline justify-between">
      <h2 className="font-display text-xl text-parchment">{title}</h2>
      {subtitle && <span className="text-xs text-muted-foreground">{subtitle}</span>}
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className="inline-block h-2.5 w-2.5 rounded-sm"
        style={{ backgroundColor: color }}
      />
      {label}
    </span>
  );
}
