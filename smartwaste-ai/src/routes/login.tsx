import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import logo from "@/assets/logo.png";
import { signIn, CREDENTIALS, type Role } from "@/lib/auth-store";
import { User, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — SmartWaste.AI" },
      { name: "description", content: "Sign in as a citizen to report overflows, or as admin to access operations." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>("citizen");
  const [username, setUsername] = useState(CREDENTIALS.citizen.username);
  const [password, setPassword] = useState(CREDENTIALS.citizen.password);
  const [error, setError] = useState("");

  const switchRole = (r: Role) => {
    setRole(r);
    setUsername(CREDENTIALS[r].username);
    setPassword(CREDENTIALS[r].password);
    setError("");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <form
        className="w-full max-w-sm rounded-md border border-border bg-card p-8"
        onSubmit={(e) => {
          e.preventDefault();
          try {
            signIn(role, username, password);
            navigate({ to: role === "admin" ? "/admin" : "/report" });
          } catch {
            setError("Invalid credentials.");
          }
        }}
      >
        <div className="mb-6 flex items-center gap-3">
          <img src={logo} alt="" width={36} height={36} />
          <div>
            <p className="font-display text-xl text-parchment">SmartWaste.AI</p>
            <p className="text-xs text-muted-foreground">
              {role === "admin" ? "Operations console" : "Citizen portal"}
            </p>
          </div>
        </div>

        {/* Role tabs */}
        <div className="mb-5 grid grid-cols-2 gap-1 rounded-md border border-border bg-background p-1 text-xs">
          <button
            type="button"
            onClick={() => switchRole("citizen")}
            className={`flex items-center justify-center gap-1.5 rounded px-3 py-2 transition-colors ${
              role === "citizen"
                ? "bg-blood text-primary-foreground"
                : "text-muted-foreground hover:text-parchment"
            }`}
          >
            <User className="h-3.5 w-3.5" /> Citizen
          </button>
          <button
            type="button"
            onClick={() => switchRole("admin")}
            className={`flex items-center justify-center gap-1.5 rounded px-3 py-2 transition-colors ${
              role === "admin"
                ? "bg-blood text-primary-foreground"
                : "text-muted-foreground hover:text-parchment"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" /> Admin
          </button>
        </div>

        <label className="block text-xs uppercase tracking-wider text-muted-foreground">
          Username
        </label>
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="mt-1 mb-4 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-parchment outline-none focus:border-blood"
        />
        <label className="block text-xs uppercase tracking-wider text-muted-foreground">
          Password
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-1 mb-4 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-parchment outline-none focus:border-blood"
        />
        {error && <p className="mb-3 text-xs text-ember">{error}</p>}
        <button
          type="submit"
          className="w-full rounded-md bg-blood py-2.5 text-sm font-medium text-primary-foreground hover:bg-ember"
        >
          {role === "admin" ? "Enter the office" : "Enter the city"}
        </button>
        <div className="mt-4 space-y-1 text-center text-xs text-muted-foreground">
          <p>
            Demo · Citizen:{" "}
            <span className="text-parchment">{CREDENTIALS.citizen.username}</span> /{" "}
            <span className="text-parchment">{CREDENTIALS.citizen.password}</span>
          </p>
          <p>
            Demo · Admin:{" "}
            <span className="text-parchment">{CREDENTIALS.admin.username}</span> /{" "}
            <span className="text-parchment">{CREDENTIALS.admin.password}</span>
          </p>
        </div>
      </form>
    </div>
  );
}
