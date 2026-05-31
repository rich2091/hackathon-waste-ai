# SmartWaste.AI

> Routes that follow the trash, not the map.

SmartWaste.AI is an AI-driven waste-collection system. Instead of garbage trucks running fixed routes every day, our model predicts which neighborhoods are overflowing — using population, days since pickup, complaint volume, citizen photo reports, weather and the city event calendar — and re-orders each truck's route so it visits the urgent zones first.

Built in a weekend for the *Cleaner City* hackathon brief.

---

## The problem

Most municipalities run garbage trucks on hard-coded routes:

```
Truck A:  Area 1 → Area 2 → Area 3 → Area 4
```

…every single day, regardless of:

- whether bins are full or empty
- traffic conditions
- festivals or events (Ganesh Chaturthi, Diwali)
- complaints from residents

The result is **wasted fuel, wasted time, overflowing bins, dirty streets,** and a public-health risk.

## The solution

An AI dispatcher that tells each truck where to go *today*:

```
Truck A (today):  Area 4 → Area 2 → Area 7 → Area 1
                  ─── because these bins are estimated to be fuller ───
```

Two surfaces:

| Surface | URL | Audience |
| --- | --- | --- |
| Citizen reporter | `/report` | Anyone — snap a photo, the AI triages it |
| Operations console | `/admin` | Sanitation dispatchers — heatmap, KPIs, AI routes |

## Architecture

```
            ┌──────────────────┐         ┌──────────────────┐
 Citizen ──▶│  /report (chat)  │ ──┐     │  Lovable AI      │
            │  photo + comment │   ├────▶│  Gemini Flash    │
            └──────────────────┘   │     │  multimodal      │
                                   │     └──────────────────┘
                                   ▼
                          ┌──────────────────┐
                          │ Citizen Intake   │  ◀── structured output
                          │ Agent (server fn)│      severity, type, action
                          └──────────────────┘
                                   │
                                   ▼
                          ┌──────────────────┐
                          │  Shared report   │
                          │  store (browser) │
                          └──────────────────┘
                                   │
                                   ▼
            ┌──────────────────┐
   Admin ──▶│   /admin         │ ──▶ Fill prediction model (interpretable)
            │   dashboard      │ ──▶ Nearest-neighbor route optimizer
            │   leaflet + osm  │ ──▶ Live heatmap + KPIs
            └──────────────────┘
```

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | TanStack Start v1 (React 19, Vite 7, SSR-ready) |
| Styling | Tailwind v4 + custom oklch token system |
| Maps | Leaflet + react-leaflet + Carto dark tiles + OSM |
| AI | Lovable AI Gateway → Google Gemini 3 Flash (multimodal, structured output) |
| Server functions | `createServerFn` for AI triage |
| State | localStorage shared store, React hooks |
| Auth | Mock session (admin / admin) — swap for Lovable Cloud auth |

## Demo flow (the one judges love)

1. Open two tabs: `/report` and `/admin`.
2. In `/report`, attach a photo of garbage and add a comment.
3. The intake agent returns an overflow score, waste type, and a ticket number.
4. Switch to `/admin`. The new report appears in the live feed and instantly raises the predicted fill level for the matching area.
5. The heatmap re-colors, the AI route recommendation updates, and the KPI strip shows updated fuel/time savings.

## Run it

```bash
bun install
bun run dev
```

The dev server prints the local URL. `LOVABLE_API_KEY` is auto-provisioned by Lovable Cloud — no manual config.

For production:

```bash
bun run build
bun run start
```

## Project structure

```
src/
  assets/              hero image, emblem
  components/
    CityMap.tsx        leaflet wrapper (client-only dynamic load)
    SiteChrome.tsx     header + footer
    ai-elements/       installed AI Elements primitives
  data/seed.ts         areas, trucks, events, weather
  lib/
    ai-gateway.server.ts  Lovable AI provider helper
    triage.functions.ts   server fn — image + text → structured triage
    waste.ts              fill prediction + route optimizer (pure TS)
    reports-store.ts      shared localStorage store
  routes/
    index.tsx          landing
    report.tsx         citizen chat surface
    admin.tsx          admin layout + auth guard
    admin.index.tsx    overview (heatmap, KPIs, routes)
    admin.areas.tsx    sortable area table
    admin.trucks.tsx   per-truck fixed vs optimized
    admin.reports.tsx  citizen report gallery
    login.tsx          mock admin sign-in
```

## What's mocked vs real

- **Real**: AI triage via Lovable AI Gateway, structured output, the fill-prediction model, the route optimizer, the map, the design system.
- **Mocked for the hackathon**: city data (8 areas around Mumbai), 2 trucks, in-browser persistence. The fill model also folds in citizen reports submitted in the same session.

## Roadmap

- Replace mock auth with Lovable Cloud Supabase auth + RLS.
- Move report store from `localStorage` to a `reports` table with row-level security.
- Train the fill model on real historical pickup logs.
- WhatsApp / SMS ingestion for citizens without smartphones.
- pg_cron job that re-optimizes routes every morning and pushes them to truck tablets.

See `AGENTS.md` for the two AI agents that power the product, `CONTRIBUTING.md` for code conventions, and `USER_MANUAL.md` for citizen + admin walkthroughs.
