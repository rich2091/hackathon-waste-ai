import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AREAS } from "@/data/seed";
import { predictFill } from "@/lib/waste";
import { useReports, reportsByArea } from "@/lib/reports-store";

export const Route = createFileRoute("/admin/areas")({
  component: AreasPage,
});

type SortKey = "fill" | "population" | "complaints" | "days";

function AreasPage() {
  const reports = useReports();
  const counts = useMemo(() => reportsByArea(reports), [reports]);
  const [sort, setSort] = useState<SortKey>("fill");

  const rows = useMemo(() => {
    const enriched = AREAS.map((a) => ({ area: a, pred: predictFill(a, counts[a.id] ?? 0) }));
    enriched.sort((x, y) => {
      switch (sort) {
        case "population":
          return y.area.population - x.area.population;
        case "complaints":
          return y.area.complaints - x.area.complaints;
        case "days":
          return y.area.daysSincePickup - x.area.daysSincePickup;
        default:
          return y.pred.fill - x.pred.fill;
      }
    });
    return enriched;
  }, [counts, sort]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl text-parchment">Areas</h2>
        <p className="text-sm text-muted-foreground">
          Predicted fill levels for every collection zone. Sort to plan tomorrow.
        </p>
      </div>

      <div className="overflow-hidden rounded-md border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-background/50 text-left text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Area</th>
              <Th label="Population" k="population" sort={sort} onSort={setSort} />
              <Th label="Days since pickup" k="days" sort={sort} onSort={setSort} />
              <Th label="Complaints" k="complaints" sort={sort} onSort={setSort} />
              <Th label="Predicted fill" k="fill" sort={sort} onSort={setSort} />
              <th className="px-4 py-3">Why</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ area, pred }) => (
              <tr key={area.id} className="border-b border-border/50 last:border-0">
                <td className="px-4 py-3">
                  <div className="font-medium text-parchment">{area.name}</div>
                  <div className="text-xs text-muted-foreground">Zone {area.id}</div>
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {area.population.toLocaleString()}
                </td>
                <td className="px-4 py-3 text-muted-foreground">{area.daysSincePickup}d</td>
                <td className="px-4 py-3 text-muted-foreground">{area.complaints}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="h-1.5 w-24 overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full"
                        style={{
                          width: `${pred.fill}%`,
                          background:
                            pred.fill >= 75
                              ? "var(--ember)"
                              : pred.fill >= 45
                              ? "var(--gold)"
                              : "#3a8a3a",
                        }}
                      />
                    </div>
                    <span
                      className={`font-mono ${
                        pred.fill >= 75
                          ? "text-ember"
                          : pred.fill >= 45
                          ? "text-gold"
                          : "text-muted-foreground"
                      }`}
                    >
                      {pred.fill}%
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {pred.reasons.length ? pred.reasons.join(" · ") : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Th({
  label,
  k,
  sort,
  onSort,
}: {
  label: string;
  k: SortKey;
  sort: SortKey;
  onSort: (k: SortKey) => void;
}) {
  return (
    <th className="px-4 py-3">
      <button
        type="button"
        onClick={() => onSort(k)}
        className={`hover:text-parchment ${sort === k ? "text-blood" : ""}`}
      >
        {label} {sort === k ? "↓" : ""}
      </button>
    </th>
  );
}
