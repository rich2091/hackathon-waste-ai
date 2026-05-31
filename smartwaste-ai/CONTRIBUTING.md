# Contributing

Thanks for working on SmartWaste.AI. This project was bootstrapped in a hackathon — keep contributions surgical and the demo always-shippable.

## Local setup

```bash
bun install
bun run dev
```

Lovable Cloud provisions `LOVABLE_API_KEY` automatically. If AI calls fail with `LOVABLE_API_KEY missing`, ask a maintainer to rotate it.

## Branching

- `main` — always demo-ready.
- `feat/<short-name>` — new features.
- `fix/<short-name>` — bug fixes.

Open a PR against `main`. Squash-merge.

## Commit style

Conventional Commits, lowercased:

```
feat(report): attach geolocation to citizen reports
fix(admin): heatmap layer leaks between route swaps
chore: bump leaflet to 1.9.4
```

## Code conventions

### Routing

- File-based routes only, under `src/routes/`.
- Dots in filenames are slashes in URLs: `admin.areas.tsx` → `/admin/areas`.
- `__root.tsx` is the only top-level layout. Never create `src/pages/` or `src/routes/_app/`.
- Every shareable route defines its own `head()` with title, description, and og tags.

### Design system

- All colors live in `src/styles.css` as `oklch` tokens (`--blood`, `--ember`, `--parchment`, `--gold`, etc.).
- **Never write raw color classes** in components (`text-white`, `bg-red-500`, hex codes). Use semantic tokens (`text-parchment`, `bg-blood`, `border-border`).
- Headings use `font-display` (Cormorant Garamond); body uses Inter (the `--font-sans` default).
- Rounded-md is standard; avoid pill shapes.

### AI calls

- Lovable AI Gateway only. Provider helper lives in `src/lib/ai-gateway.server.ts`.
- All AI calls run server-side via `createServerFn` or server routes. **Never** import `*.server.ts` from client code.
- Use `Output.object` with a Zod schema for structured AI output. Don't ask the model to "return JSON" and parse manually.
- Always provide a graceful fallback when the gateway 429s or 402s — the demo cannot die on stage.

### State

- Citizen reports flow through `src/lib/reports-store.ts` (localStorage + subscriber set). Don't duplicate this store.
- Pure pipeline functions (fill prediction, route optimization) stay in `src/lib/waste.ts` so they can be unit-tested.

## PR checklist

- [ ] Build passes locally (`bun run build`).
- [ ] No raw color classes introduced.
- [ ] New route has a unique `head()`.
- [ ] AI calls have a fallback path.
- [ ] Demo flow still works end-to-end: file a report on `/report`, see it on `/admin`.

## Reporting bugs

Open a GitHub issue with: steps to reproduce, expected vs actual, screenshots if visual, and console output. For AI-related bugs include the prompt and the raw model response.
