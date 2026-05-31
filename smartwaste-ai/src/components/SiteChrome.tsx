import { Link, useNavigate } from "@tanstack/react-router";
import logo from "@/assets/logo.png";
import { useSession, signOut } from "@/lib/auth-store";
import { LogOut } from "lucide-react";

export function SiteHeader() {
  const session = useSession();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-3">
          <img src={logo} alt="" width={32} height={32} className="opacity-90" />
          <span className="font-display text-xl tracking-wide text-parchment">
            SmartWaste<span className="text-blood">.</span>AI
          </span>
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          <Link
            to="/report"
            className="rounded-md px-3 py-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-parchment"
            activeProps={{ className: "rounded-md px-3 py-2 text-parchment bg-secondary" }}
          >
            Report
          </Link>
          <Link
            to="/admin"
            className="rounded-md px-3 py-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-parchment"
            activeProps={{ className: "rounded-md px-3 py-2 text-parchment bg-secondary" }}
          >
            Operations
          </Link>
          {session ? (
            <button
              type="button"
              onClick={() => {
                signOut();
                navigate({ to: "/login" });
              }}
              className="ml-2 inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-2 text-xs text-muted-foreground hover:text-parchment"
            >
              <LogOut className="h-3.5 w-3.5" />
              {session.username}
            </button>
          ) : (
            <Link
              to="/login"
              className="ml-2 rounded-md bg-blood px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-ember"
            >
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border/70 py-10 text-sm text-muted-foreground">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-6 sm:flex-row sm:items-center">
        <p className="font-display text-base text-parchment">
          SmartWaste<span className="text-blood">.</span>AI
        </p>
        <p>Built for the cleaner city brief. © {new Date().getFullYear()}</p>
      </div>
    </footer>
  );
}
