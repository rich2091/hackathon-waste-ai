import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import logo from "@/assets/logo.png";
import { LayoutDashboard, MapPin, Truck, ListChecks, LogOut } from "lucide-react";
import { useSession, signOut } from "@/lib/auth-store";


export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Operations dashboard — SmartWaste.AI" },
      { name: "description", content: "Live waste operations: heatmap, routes, AI predictions." },
    ],
  }),
  component: AdminLayout,
});

function AdminLayout() {
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const session = useSession();

  useEffect(() => {
    if (typeof window === "undefined") return;
    // Wait one tick for session to hydrate, then gate.
    const t = setTimeout(() => {
      const raw = sessionStorage.getItem("smartwaste.session.v1");
      const s = raw ? JSON.parse(raw) : null;
      if (!s || s.role !== "admin") navigate({ to: "/login" });
    }, 0);
    return () => clearTimeout(t);
  }, [navigate]);


  const nav = [
    { to: "/admin", label: "Overview", icon: LayoutDashboard },
    { to: "/admin/areas", label: "Areas", icon: MapPin },
    { to: "/admin/trucks", label: "Trucks", icon: Truck },
    { to: "/admin/reports", label: "Citizen reports", icon: ListChecks },
  ] as const;

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar md:flex">
        <Link to="/" className="flex items-center gap-3 border-b border-sidebar-border px-5 py-5">
          <img src={logo} alt="" width={28} height={28} />
          <span className="font-display text-lg text-parchment">
            SmartWaste<span className="text-blood">.</span>AI
          </span>
        </Link>
        <nav className="flex-1 space-y-1 p-3 text-sm">
          {nav.map((n) => {
            const active = path === n.to;
            const Icon = n.icon;
            return (
              <Link
                key={n.to}
                to={n.to}
                className={`flex items-center gap-3 rounded-md px-3 py-2 transition-colors ${
                  active
                    ? "bg-blood/15 text-parchment"
                    : "text-muted-foreground hover:bg-sidebar-accent hover:text-parchment"
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? "text-blood" : ""}`} />
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="m-3 space-y-1 border-t border-sidebar-border pt-3">
          {session && (
            <p className="px-3 text-[10px] uppercase tracking-wider text-muted-foreground">
              Signed in as <span className="text-parchment">{session.username}</span>
            </p>
          )}
          <button
            type="button"
            onClick={() => {
              signOut();
              navigate({ to: "/login" });
            }}
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs text-muted-foreground hover:bg-sidebar-accent hover:text-parchment"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>

      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-border bg-background/80 px-6 backdrop-blur">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-blood">Sanitation control</p>
            <p className="font-display text-lg text-parchment">Daily operations</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="h-2 w-2 animate-pulse rounded-full bg-ember" />
            Live · {new Date().toLocaleDateString()}
          </div>
        </header>
        <main className="flex-1 overflow-y-auto px-6 py-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
