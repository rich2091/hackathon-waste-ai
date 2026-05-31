import { createFileRoute, Link } from "@tanstack/react-router";
import hero from "@/assets/hero.jpg";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { ArrowRight, Brain, MapPinned, Truck, Camera } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SmartWaste.AI — Routes that follow the trash, not the map" },
      {
        name: "description",
        content:
          "An AI system that re-routes garbage trucks based on predicted fill levels, citizen reports, weather and city events. Less fuel. Cleaner streets.",
      },
      { property: "og:title", content: "SmartWaste.AI" },
      {
        property: "og:description",
        content:
          "AI-driven waste collection. Predict overflow, re-route trucks, and let citizens report in seconds.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <img
            src={hero}
            alt=""
            className="h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/70 to-background" />
          <div className="absolute inset-0 vignette" />
          <div className="absolute inset-0 grain opacity-40" />
        </div>

        <div className="mx-auto max-w-6xl px-6 pb-32 pt-28 sm:pt-40">
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-blood/40 bg-blood/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-ember">
            <span className="h-1.5 w-1.5 rounded-full bg-ember" /> Operation Clean City
          </p>
          <h1 className="font-display text-5xl leading-[1.05] text-parchment sm:text-7xl">
            The route should follow <em className="text-blood not-italic">the trash</em>,
            <br />
            not the map.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
            Most cities run garbage trucks on fixed routes — regardless of full bins, festivals, or
            complaints. SmartWaste.AI predicts where waste is piling up and tells every truck where to
            go <span className="text-parchment">today</span>.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              to="/report"
              className="group inline-flex items-center gap-2 rounded-md bg-blood px-5 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-ember"
            >
              I'm a citizen — report a problem
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 rounded-md border border-border bg-card/60 px-5 py-3 text-sm text-parchment backdrop-blur transition-colors hover:bg-secondary"
            >
              Open operations dashboard
            </Link>
          </div>
        </div>
      </section>

      {/* Problem / Solution */}
      <section className="mx-auto max-w-6xl px-6 py-24">
        <div className="grid gap-12 md:grid-cols-2">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-blood">The problem</p>
            <h2 className="mt-3 font-display text-3xl text-parchment">
              Fixed routes don't see the city.
            </h2>
            <ul className="mt-6 space-y-3 text-muted-foreground">
              {[
                "Truck A always goes A → B → C → D — even if D is empty and G is overflowing.",
                "Festivals (Ganesh Chaturthi, Diwali) double the waste in specific zones overnight.",
                "Citizen complaints sit in WhatsApp groups, never reaching the truck.",
                "Result: wasted fuel, dirty streets, public-health risk.",
              ].map((t) => (
                <li key={t} className="flex gap-3">
                  <span className="mt-2 h-1 w-4 shrink-0 bg-blood" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-blood">The solution</p>
            <h2 className="mt-3 font-display text-3xl text-parchment">
              An AI dispatcher in the cab.
            </h2>
            <p className="mt-6 text-muted-foreground">
              Every morning the model scores each area on{" "}
              <span className="text-parchment">predicted fill level</span> using population, days
              since last pickup, complaint volume, weather and the city event calendar — then
              re-orders each truck's route to hit the urgent zones first.
            </p>
            <div className="mt-6 rounded-md border border-border bg-card p-5 font-mono text-sm">
              <div className="text-muted-foreground">Truck Corleone</div>
              <div className="mt-2 text-muted-foreground">
                <span className="line-through opacity-50">A → B → C → D</span>
              </div>
              <div className="mt-1 text-parchment">
                <span className="text-blood">●</span> C → A → D → B
                <span className="ml-3 text-xs text-gold">-18% fuel · -25% time</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-border/70 bg-card/30">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <p className="text-xs uppercase tracking-[0.2em] text-blood">How it works</p>
          <h2 className="mt-3 font-display text-3xl text-parchment">Four moving parts.</h2>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Camera,
                title: "Citizen reports",
                body: "Anyone can snap an overflowing bin. Computer vision scores severity in seconds.",
              },
              {
                icon: Brain,
                title: "Fill prediction",
                body: "An interpretable model fuses population, history, complaints, weather, events.",
              },
              {
                icon: MapPinned,
                title: "Live heatmap",
                body: "City zones light up green → red. Dispatchers see the situation, not the schedule.",
              },
              {
                icon: Truck,
                title: "Route optimizer",
                body: "Each truck gets a new ordered list of stops, biased toward urgent zones.",
              },
            ].map(({ icon: Icon, title, body }) => (
              <div
                key={title}
                className="rounded-md border border-border bg-background/70 p-6 transition-colors hover:border-blood/60"
              >
                <Icon className="h-6 w-6 text-blood" />
                <h3 className="mt-4 font-display text-xl text-parchment">{title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo impact strip */}
      <section className="mx-auto max-w-6xl px-6 py-24">
        <div className="grid gap-8 rounded-md border border-border bg-card p-10 sm:grid-cols-3">
          {[
            { k: "18%", v: "Fuel saved per route" },
            { k: "25%", v: "Collection time reduced" },
            { k: "32%", v: "Overflow incidents prevented" },
          ].map((s) => (
            <div key={s.v}>
              <div className="font-display text-5xl text-blood">{s.k}</div>
              <div className="mt-2 text-sm text-muted-foreground">{s.v}</div>
            </div>
          ))}
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
