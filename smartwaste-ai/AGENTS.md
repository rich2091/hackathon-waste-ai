# AGENTS.md

SmartWaste.AI runs two AI agents. This document describes each one — its inputs, outputs, prompts, guardrails, and evaluation criteria. It's the source of truth for anyone modifying the agents.

---

## Agent 1 — Citizen Intake Agent

**Location**: `src/lib/triage.functions.ts`
**Surface**: invoked from `/report` whenever a citizen submits text and/or a photo.
**Model**: `google/gemini-3-flash-preview` via Lovable AI Gateway (multimodal).

### Purpose

Triage a single citizen report. Decide:

1. **Is there actually a waste/overflow situation visible or described?**
2. **How severe is it?** (0–100)
3. **What kind of waste?** (mixed / organic / plastic / construction / hazardous / unknown)
4. **What should we say back to the citizen?** (short, empathetic)
5. **What should we tell the dispatcher to do?** (one line)

### Inputs

| Field | Type | Source |
| --- | --- | --- |
| `comment` | string (≤2000 chars) | Citizen's typed text |
| `imageDataUrl` | data URL, optional | Photo the citizen attached |

Optional but encouraged: browser geolocation (handled in the route, not the agent — used to bind a report to the nearest area).

### Output schema (Zod)

```ts
{
  detected: boolean,
  severity: number,         // 0..100
  wasteType: "mixed" | "organic" | "plastic" | "construction" | "hazardous" | "unknown",
  acknowledgement: string,  // 10..280 chars, shown to the citizen
  suggestedAction: string,  // 5..160 chars, shown to the dispatcher
}
```

Returned via `Output.object` so the model is forced into a valid JSON shape — we never parse free-form text.

### System prompt

> You are the SmartWaste Citizen Intake Agent for a municipal sanitation department. Be concise, empathetic, and precise. Always return valid structured JSON matching the schema.

### User prompt template

```
A citizen is reporting a possible waste overflow in their neighborhood.
Their comment: """<comment>"""

Analyze the situation. If an image is provided, estimate visible garbage
volume and overflow severity (0-100). Classify the dominant waste type.
Write a short empathetic acknowledgement for the citizen, and a one-line
suggested action for the sanitation department.
```

If an image is attached, it is appended as a multimodal `image` part on the user message.

### Guardrails

- **Hard schema**: invalid output cannot leave the function — Zod will reject it.
- **Severity bounds**: 0–100, clamped by the schema.
- **Acknowledgement length**: 10–280 chars, so the citizen always gets a human-sized response.
- **No PII echo**: we never feed the citizen's name, phone, or location back into the prompt.
- **Graceful fallback**: if the gateway 429s, 402s, or throws, we return a sensible default (severity 55–70, "thanks for reporting") so the demo continues. The fallback is logged.

### Evaluation criteria

When tuning prompts:

- A photo of a clearly overflowing bin should score ≥ 70.
- A photo of a clean street with no garbage should score ≤ 25 and `detected: false`.
- Text-only reports without specifics should score in the 40–60 range.
- The acknowledgement should never blame the citizen or promise a specific arrival time.

### Future tools (not yet wired)

- `lookupArea(lat, lng)` — return the matching collection zone instead of doing nearest-centroid in the client.
- `escalateToHazmat(reportId)` — needs approval (`needsApproval: true`) since it dispatches a hazmat crew.
- `requestMorePhotos(reportId)` — used when `detected` is uncertain.

---

## Agent 2 — Ops Optimizer Agent

**Location**: `src/lib/waste.ts`
**Surface**: called by every admin screen on every render (it's cheap).
**Model**: none — this is a deterministic, interpretable model. Calling it an "agent" is generous, but it's the ops counterpart to the intake agent and lives in this doc.

### Purpose

For each collection zone, predict today's fill level (0–100). For each truck, return the route order that visits the highest-fill zones first while keeping total distance reasonable.

### Inputs

| Field | Source |
| --- | --- |
| `Area` static metadata | `src/data/seed.ts` (population, days since pickup, complaints, polygon) |
| Citizen report count per area | `reports-store.ts` (live) |
| Event calendar | `EVENTS` in `seed.ts` (Ganesh Chaturthi, Diwali, …) |
| Weather boost | `WEATHER` in `seed.ts` |

### Fill model

```
z = 0.9·daysSincePickup
  + 1.6·(complaints / 30)
  + 0.8·(population / 10000)
  + 2.2·(eventBoost)
  + 1.4·(weatherBoost)
  + 1.8·(liveCitizenReports)
  - 1.5

fill = round( clamp(sigmoid(z) × 100, 8, 99) )
```

Priority bands:

- `fill ≥ 75` → **High** (red)
- `45 ≤ fill < 75` → **Medium** (amber)
- `fill < 45` → **Low** (green)

The model returns `reasons[]` so the dashboard can explain *why* a zone is hot (e.g. "3d since last pickup · 28 citizen complaints · Ganesh Chaturthi surge").

### Route optimizer

Per truck:

1. Start at the truck's depot.
2. Among the truck's assigned zones, greedily pick the next stop with the lowest weighted distance:
   `score = haversineKm × (1.2 - urgency)` where `urgency = fill / 100`.
3. Repeat until all zones are visited.
4. Return to the depot.

This is a deliberate trade-off: it visits urgent zones earlier even if they're slightly out of the way, which is what dispatchers actually want.

### Outputs

- `Prediction { areaId, fill, priority, reasons[] }`
- `OptimizedRoute { truckId, order[], fixedDistanceKm, optimizedDistanceKm, fuelSavedPct, timeSavedPct }`

### Retraining plan

In production this would be replaced with a small scikit-learn or XGBoost model:

- Features: same as above, plus day-of-week, hour, recent rainfall, calendar holidays.
- Target: observed bin fill from sensor or post-pickup mass.
- Training cadence: weekly, on a rolling 90-day window.
- Serving: a Python service behind an HTTP endpoint, called from a `createServerFn`. The interface (`predictFill(area, reports) -> Prediction`) stays identical so no UI changes are needed.

### Why interpretable?

Dispatchers won't trust a black box. The current linear-in-features sigmoid lets us show *why* a zone is red, and lets a city engineer adjust weights to match local conditions without retraining anything.

---

## Shared rules for both agents

- All agent invocations happen **server-side**. The `LOVABLE_API_KEY` never reaches the browser.
- Every agent function has a **fallback** path. The product must keep working even if the AI gateway is unavailable.
- New agents must document themselves in this file before being merged.
