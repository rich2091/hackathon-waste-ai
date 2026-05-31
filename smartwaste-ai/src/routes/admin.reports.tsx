import { createFileRoute } from "@tanstack/react-router";
import { AREAS } from "@/data/seed";
import { useReports } from "@/lib/reports-store";

export const Route = createFileRoute("/admin/reports")({
  component: ReportsPage,
});

function ReportsPage() {
  const reports = useReports();
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl text-parchment">Citizen reports</h2>
        <p className="text-sm text-muted-foreground">
          Every report submitted from /report shows up here, scored by the intake agent.
        </p>
      </div>

      {reports.length === 0 ? (
        <p className="rounded-md border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          No reports yet. Open <a href="/report" className="text-blood hover:underline">/report</a> and file one.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reports.map((r) => {
            const area = AREAS.find((a) => a.id === r.areaId);
            return (
              <article
                key={r.id}
                className="overflow-hidden rounded-md border border-border bg-card"
              >
                {r.imageDataUrl ? (
                  <img src={r.imageDataUrl} alt="" className="h-48 w-full object-cover" />
                ) : (
                  <div className="flex h-48 items-center justify-center bg-secondary text-xs text-muted-foreground">
                    No photo attached
                  </div>
                )}
                <div className="p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-gold">#{r.ticket}</span>
                    <span
                      className={
                        r.severity >= 75
                          ? "text-ember"
                          : r.severity >= 45
                          ? "text-gold"
                          : "text-muted-foreground"
                      }
                    >
                      {Math.round(r.severity)}% · {r.wasteType}
                    </span>
                  </div>
                  <div className="mt-1 text-parchment">{area?.name ?? "Unmapped"}</div>
                  {r.comment && (
                    <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">
                      "{r.comment}"
                    </p>
                  )}
                  <p className="mt-3 border-l-2 border-blood pl-3 text-xs text-muted-foreground">
                    {r.acknowledgement}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
