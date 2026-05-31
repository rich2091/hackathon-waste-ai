import { useEffect, useState } from "react";
import type { Area, Truck } from "@/data/seed";
import type { Prediction, OptimizedRoute } from "@/lib/waste";

type LeafletMod = typeof import("react-leaflet");
let leafletReady: Promise<LeafletMod> | null = null;

function loadLeaflet(): Promise<LeafletMod> {
  if (typeof window === "undefined") return Promise.reject(new Error("SSR"));
  if (!leafletReady) {
    leafletReady = (async () => {
      const css = document.createElement("link");
      css.rel = "stylesheet";
      css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(css);
      const mod = await import("react-leaflet");
      return mod;
    })();
  }
  return leafletReady;
}

const colorFor = (fill: number) =>
  fill >= 75 ? "#c8102e" : fill >= 45 ? "#d4a017" : "#3a8a3a";

export function CityMap({
  areas,
  predictions,
  trucks,
  routes,
  height = 460,
}: {
  areas: Area[];
  predictions: Record<string, Prediction>;
  trucks: Truck[];
  routes?: OptimizedRoute[];
  height?: number;
}) {
  const [RL, setRL] = useState<LeafletMod | null>(null);

  useEffect(() => {
    loadLeaflet().then(setRL).catch(() => {});
  }, []);

  if (!RL) {
    return (
      <div
        style={{ height }}
        className="flex items-center justify-center rounded-md border border-border bg-card text-sm text-muted-foreground"
      >
        Loading map…
      </div>
    );
  }

  const { MapContainer, TileLayer, Polygon, Polyline, CircleMarker, Tooltip, useMap } = RL;
  const FitBounds = ({ areas }: { areas: Area[] }) => {
    const map = useMap();
    useEffect(() => {
      const pts = areas.flatMap((a) => a.polygon) as [number, number][];
      if (pts.length) map.fitBounds(pts);
    }, [areas, map]);
    return null;
  };


  return (
    <div className="overflow-hidden rounded-md border border-border" style={{ height }}>
      <MapContainer
        center={[19.05, 72.87] as [number, number]}
        zoom={12}
        scrollWheelZoom={false}
        style={{ height: "100%", width: "100%", background: "#0a0707" }}
      >
        <FitBounds areas={areas} />
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {areas.map((a) => {
          const p = predictions[a.id];
          const color = colorFor(p?.fill ?? 50);
          return (
            <Polygon
              key={a.id}
              positions={a.polygon}
              pathOptions={{
                color,
                fillColor: color,
                fillOpacity: 0.35,
                weight: 1,
              }}
            >
              <Tooltip>
                <div style={{ fontFamily: "Inter, system-ui" }}>
                  <strong>{a.name}</strong>
                  <br />
                  Predicted fill: {p?.fill ?? "—"}%
                </div>
              </Tooltip>
            </Polygon>
          );
        })}

        {routes?.map((r) => {
          const truck = trucks.find((t) => t.id === r.truckId);
          if (!truck) return null;
          const points: [number, number][] = [
            truck.depot,
            ...r.order
              .map((id) => areas.find((a) => a.id === id)?.center)
              .filter(Boolean) as [number, number][],
            truck.depot,
          ];
          return (
            <Polyline
              key={r.truckId}
              positions={points}
              pathOptions={{ color: "#e8dcc4", weight: 2, opacity: 0.8, dashArray: "6 6" }}
            />
          );
        })}

        {trucks.map((t) => (
          <CircleMarker
            key={t.id}
            center={t.position}
            radius={7}
            pathOptions={{ color: "#e8dcc4", fillColor: "#c8102e", fillOpacity: 1, weight: 2 }}
          >
            <Tooltip>{t.name}</Tooltip>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
