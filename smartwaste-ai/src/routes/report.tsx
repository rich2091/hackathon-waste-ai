import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useRef, useState, useEffect } from "react";
import { useServerFn } from "@tanstack/react-start";
import { SiteHeader } from "@/components/SiteChrome";
import { triageReport, type TriageResult } from "@/lib/triage.functions";
import { addReport, type CitizenReport, useReports } from "@/lib/reports-store";
import { useSession } from "@/lib/auth-store";
import { AREAS } from "@/data/seed";
import { ImagePlus, Send, MapPin, X, Loader2 } from "lucide-react";
import logo from "@/assets/logo.png";


export const Route = createFileRoute("/report")({
  head: () => ({
    meta: [
      { title: "Report an overflow — SmartWaste.AI" },
      {
        name: "description",
        content:
          "Snap a photo or describe an overflowing bin. Our AI triages it and dispatches the nearest truck.",
      },
    ],
  }),
  component: ReportPage,
});

type ChatItem =
  | { kind: "user"; text: string; imageDataUrl?: string; at: number }
  | { kind: "assistant"; result: TriageResult; ticket: string; at: number }
  | { kind: "assistant-text"; text: string; at: number };

function ReportPage() {
  const navigate = useNavigate();
  useSession();
  const triage = useServerFn(triageReport);
  const reports = useReports();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const t = setTimeout(() => {
      const raw = sessionStorage.getItem("smartwaste.session.v1");
      const s = raw ? JSON.parse(raw) : null;
      if (!s) navigate({ to: "/login" });
    }, 0);
    return () => clearTimeout(t);
  }, [navigate]);

  const [text, setText] = useState("");
  const [image, setImage] = useState<string | undefined>(undefined);
  const [chat, setChat] = useState<ChatItem[]>([
    {
      kind: "assistant-text",
      text:
        "Hello. I'm the SmartWaste intake assistant. Describe what you're seeing, or attach a photo of the overflow — I'll triage it and alert the right crew.",
      at: Date.now(),
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [chat, loading]);

  useEffect(() => {
    taRef.current?.focus();
  }, []);

  const onPickImage = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImage(typeof reader.result === "string" ? reader.result : undefined);
    reader.readAsDataURL(file);
  };

  const requestLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setCoords({ lat: 19.05, lng: 72.87 }),
      { timeout: 4000 },
    );
  };

  async function handleSubmit() {
    if (loading) return;
    if (!text.trim() && !image) return;
    const userMsg: ChatItem = {
      kind: "user",
      text: text.trim(),
      imageDataUrl: image,
      at: Date.now(),
    };
    setChat((c) => [...c, userMsg]);
    setLoading(true);
    const sentText = text;
    const sentImage = image;
    setText("");
    setImage(undefined);

    try {
      const result = await triage({ data: { comment: sentText, imageDataUrl: sentImage } });
      // Heuristically assign to nearest area if we have coords
      let areaId: string | undefined;
      if (coords) {
        let best = Infinity;
        for (const a of AREAS) {
          const d =
            (a.center[0] - coords.lat) ** 2 + (a.center[1] - coords.lng) ** 2;
          if (d < best) {
            best = d;
            areaId = a.id;
          }
        }
      } else {
        // Random area weighted toward those with complaints, for the demo
        areaId = AREAS[Math.floor(Math.random() * AREAS.length)].id;
      }
      const stored: CitizenReport = addReport({
        areaId,
        comment: sentText,
        imageDataUrl: sentImage,
        severity: result.severity,
        wasteType: result.wasteType,
        acknowledgement: result.acknowledgement,
        location: coords ?? undefined,
      });
      setChat((c) => [
        ...c,
        { kind: "assistant", result, ticket: stored.ticket, at: Date.now() },
      ]);
    } catch (err) {
      console.error(err);
      setChat((c) => [
        ...c,
        {
          kind: "assistant-text",
          text: "Something went wrong on our end. Please try again.",
          at: Date.now(),
        },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => taRef.current?.focus(), 50);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 pb-6 pt-8">
        <div className="mb-6">
          <h1 className="font-display text-3xl text-parchment">Report an overflow</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Describe what you see — add a photo and a comment. Your report is anonymous.
          </p>
        </div>

        <div
          ref={scrollRef}
          className="flex-1 space-y-6 overflow-y-auto rounded-md border border-border bg-card/30 p-5"
        >
          {chat.map((item, i) =>
            item.kind === "user" ? (
              <UserBubble key={i} item={item} />
            ) : item.kind === "assistant" ? (
              <AssistantCard key={i} result={item.result} ticket={item.ticket} />
            ) : (
              <AssistantText key={i} text={item.text} />
            ),
          )}
          {loading && (
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <img src={logo} alt="" width={28} height={28} className="opacity-90" />
              <Loader2 className="h-4 w-4 animate-spin text-blood" />
              <span>Analyzing your report…</span>
            </div>
          )}
        </div>

        {/* Composer */}
        <div className="mt-4 rounded-md border border-border bg-card p-3">
          {image && (
            <div className="mb-3 flex items-start gap-3 rounded-md border border-border bg-background p-2">
              <img
                src={image}
                alt="upload preview"
                className="h-20 w-20 rounded object-cover"
              />
              <div className="flex-1 text-xs text-muted-foreground">
                Attached. Add a comment below to describe the location or anything specific the
                crew should know.
              </div>
              <button
                type="button"
                onClick={() => setImage(undefined)}
                className="text-muted-foreground hover:text-parchment"
                aria-label="Remove image"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
          <textarea
            ref={taRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              }
            }}
            rows={3}
            placeholder={
              image
                ? "Add a comment about this photo (where, when, severity)…"
                : "Describe what you're seeing, or attach a photo…"
            }
            className="w-full resize-none bg-transparent text-sm text-parchment outline-none placeholder:text-muted-foreground"
          />
          <div className="mt-2 flex items-center justify-between">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs text-muted-foreground hover:bg-secondary hover:text-parchment"
              >
                <ImagePlus className="h-4 w-4" /> Attach photo
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => onPickImage(e.target.files?.[0] ?? null)}
              />
              <button
                type="button"
                onClick={requestLocation}
                className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs hover:bg-secondary hover:text-parchment ${coords ? "text-gold" : "text-muted-foreground"}`}
              >
                <MapPin className="h-4 w-4" />
                {coords ? "Location attached" : "Use my location"}
              </button>
            </div>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading || (!text.trim() && !image)}
              className="inline-flex items-center gap-2 rounded-md bg-blood px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-ember disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              Send
            </button>
          </div>
        </div>

        {reports.length > 0 && (
          <p className="mt-3 text-xs text-muted-foreground">
            You've filed {reports.length} report{reports.length === 1 ? "" : "s"} in this session.
            Admins see them live on the dashboard.
          </p>
        )}
      </main>
    </div>
  );
}

function UserBubble({ item }: { item: Extract<ChatItem, { kind: "user" }> }) {
  return (
    <div className="flex justify-end">
      <div className="max-w-[80%] rounded-md bg-blood px-4 py-3 text-sm text-primary-foreground">
        {item.imageDataUrl && (
          <img
            src={item.imageDataUrl}
            alt="report"
            className="mb-2 max-h-60 w-full rounded object-cover"
          />
        )}
        {item.text && <p className="whitespace-pre-wrap leading-relaxed">{item.text}</p>}
      </div>
    </div>
  );
}

function AssistantText({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-3">
      <img src={logo} alt="" width={28} height={28} className="mt-1 opacity-90" />
      <p className="max-w-[80%] text-sm leading-relaxed text-parchment">{text}</p>
    </div>
  );
}

function AssistantCard({ result, ticket }: { result: TriageResult; ticket: string }) {
  const sev = Math.round(result.severity);
  const sevColor =
    sev >= 75 ? "text-ember" : sev >= 45 ? "text-gold" : "text-muted-foreground";
  return (
    <div className="flex items-start gap-3">
      <img src={logo} alt="" width={28} height={28} className="mt-1 opacity-90" />
      <div className="max-w-[80%] flex-1 space-y-3">
        <p className="text-sm leading-relaxed text-parchment">{result.acknowledgement}</p>
        <div className="rounded-md border border-border bg-card p-4">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-muted-foreground">
            <span>Triage report</span>
            <span className="font-mono text-gold">#{ticket}</span>
          </div>
          <div className="mt-3 flex items-end gap-6">
            <div>
              <div className="text-xs text-muted-foreground">Overflow score</div>
              <div className={`font-display text-4xl ${sevColor}`}>{sev}</div>
            </div>
            <div className="flex-1">
              <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full bg-blood"
                  style={{ width: `${sev}%` }}
                />
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
                <span className="rounded-full border border-border bg-background px-2 py-0.5 text-muted-foreground">
                  Waste: <span className="text-parchment">{result.wasteType}</span>
                </span>
                <span className="rounded-full border border-border bg-background px-2 py-0.5 text-muted-foreground">
                  Priority:{" "}
                  <span className={sevColor}>
                    {sev >= 75 ? "High" : sev >= 45 ? "Medium" : "Low"}
                  </span>
                </span>
              </div>
            </div>
          </div>
          <p className="mt-4 border-l-2 border-blood pl-3 text-xs text-muted-foreground">
            <span className="text-gold">Suggested action:</span> {result.suggestedAction}
          </p>
        </div>
        <p className="text-xs text-muted-foreground">
          Ticket logged. The nearest available crew has been notified.
        </p>
      </div>
    </div>
  );
}
