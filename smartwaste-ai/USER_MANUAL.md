# SmartWaste.AI — User Manual

Two audiences use SmartWaste.AI: **citizens** who report overflows, and **admins** who dispatch trucks. This manual covers both.

---

## Part 1 — Citizen guide

### What is it for?

If you see an overflowing bin, a pile of garbage, or a dirty corner in your neighborhood — instead of complaining in a WhatsApp group, you can report it directly to the sanitation department. The AI assistant scores how bad it is and creates a ticket the dispatchers can act on.

### How to file a report

1. Open the site and click **"I'm a citizen — report a problem"** (or go to `/report`).
2. You'll see a chat-style page with the SmartWaste intake assistant.
3. You can do any of the following:
   - **Just type** a description (e.g. "The bin near Lalbaug temple has been overflowing since morning").
   - **Attach a photo** by clicking *Attach photo*, then add a short comment about what's in the photo.
   - **Tap *Use my location*** so the report is mapped to the nearest collection zone (your browser will ask permission).
4. Click **Send** (or press Enter).
5. The AI replies with:
   - a short acknowledgement,
   - an **overflow score** (0–100),
   - the type of waste it detected,
   - a **ticket ID** (e.g. `#SW-A3BX1`) you can reference.

### What happens next?

Your report is logged instantly. The municipal dashboard re-computes which area is most urgent and may reorder a truck's route to visit your area sooner. You don't get a personal call-back in this demo build, but the ticket appears on the admin console immediately.

### Tips for a good report

- A clear photo of the bin and surroundings helps the AI score severity accurately.
- Mention landmarks ("opposite Krishna Bakery") so the crew finds it faster.
- One report per incident — don't spam the same overflow.

---

## Part 2 — Admin guide

### Signing in

1. Go to `/login`.
2. Use the demo credentials: **admin** / **admin**.
3. You're taken to the **Operations dashboard**.

> The demo uses session-based mock auth. A production deployment would wire this to Lovable Cloud auth + roles.

### The four screens

#### Overview (`/admin`)

The morning standup page.

- **KPI strip**: average fuel saved, time saved, number of high-risk zones, and citizen reports filed in this session.
- **Live heatmap**: every collection zone shaded green → amber → red based on the AI's predicted fill level for today. Dashed lines show the AI-optimized route per truck.
- **Recent citizen reports**: thumbnails of the latest photos with their AI severity score.
- **AI route recommendations**: for each truck, the original fixed route (struck through) and today's reordered AI route, with the expected fuel/time savings.

#### Areas (`/admin/areas`)

A sortable table of every zone.

Columns: name, population, days since last pickup, complaints, **predicted fill %**, and the AI's reasoning ("3d since last pickup · 28 complaints · Ganesh Chaturthi surge").

Click any column header to sort. Default sort is by predicted fill, descending — the riskiest area is always on top.

#### Trucks (`/admin/trucks`)

One card per truck. Each card shows:

- A mini map with the truck's depot, its assigned zones, and the optimized route.
- The fixed route (struck through) vs the AI route.
- The route distances and percentage fuel saved.

This is the screen to project on the wall during a dispatch standup.

#### Citizen reports (`/admin/reports`)

A gallery of every report citizens have filed, sorted by recency. Each card shows the photo, the AI severity and waste type, the area, the citizen's comment, and the AI's acknowledgement.

### How to read the predicted fill model

The number you see for each area is a sigmoid combination of:

- days since last pickup (weight ≈ 0.9 per day)
- complaint rate (weight ≈ 1.6)
- population density (weight ≈ 0.8)
- nearby festival or event multiplier (weight ≈ 2.2)
- weather (weight ≈ 1.4 — currently set to "humid post-monsoon")
- live citizen reports (weight ≈ 1.8 each)

The output is scaled to 0–99. Anything ≥ 75 is flagged **High** (red). 45–74 is **Medium** (amber). Below 45 is **Low** (green).

### How to read the route optimizer

It's nearest-neighbor across each truck's assigned zones, but distances are weighted by predicted fill so high-fill zones are pulled forward in the route. The truck always returns to its depot at the end.

### Signing out

Click **Sign out** in the sidebar (bottom). Your session is cleared.

---

## Troubleshooting

| Problem | Fix |
| --- | --- |
| "Analyzing your report…" never finishes | Check your network. AI gateway calls usually return in 2–4s. The page will fall back to a generic acknowledgement if the call fails. |
| Map shows "Loading map…" forever | Disable strict ad/tracker blockers — Carto tiles are loaded from `cartocdn.com`. |
| Photo upload silently fails | Photos are sent to the AI as base64. Files >5 MB may be too large; resize first. |
| No reports show on `/admin` | Reports are stored per browser. Open `/report` and `/admin` in the **same browser**. |
