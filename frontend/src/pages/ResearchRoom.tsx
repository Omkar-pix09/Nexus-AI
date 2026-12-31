import React, { useEffect, useRef, useState } from "react";
import { CheckCircle2, Loader2, Play, Square } from "lucide-react";
import { streamAgent, type Json } from "../lib/api";
import { useStore } from "../lib/store";
import { cn, pct } from "../lib/utils";
import {
  Badge,
  BulletBar,
  Button,
  EmptyState,
  ErrorBanner,
  FolioSheet,
  RunningHead,
  SectionHeading,
} from "../components/atlas";

const STEPS = [
  { id: "intake", label: "Intake", desc: "Parse goal, horizon, and target role" },
  { id: "research", label: "Research", desc: "Retrieve supporting passages per skill" },
  { id: "analyse", label: "Analyse", desc: "Cross-check evidence against requirements" },
  { id: "plan", label: "Plan", desc: "Run deterministic study simulations" },
  { id: "verify", label: "Verify", desc: "Check dependency and sustainability flags" },
  { id: "report", label: "Report", desc: "Assemble cited decision brief" },
];

export default function ResearchRoom() {
  const { target } = useStore();
  const [q, setQ] = useState(
    "I have 45 days before placements. Should I focus on DSA, AI projects, or full-stack development?",
  );
  const [days, setDays] = useState(45);
  const [events, setEvents] = useState<Json[]>([]);
  const [result, setResult] = useState<Json | null>(null);
  const [running, setRunning] = useState(false);
  const [err, setErr] = useState("");
  const stopRef = useRef<(() => void) | undefined>(undefined);

  useEffect(() => () => stopRef.current?.(), []);

  const start = () => {
    if (!q.trim()) {
      setErr("Enter a question before starting the investigation.");
      return;
    }
    stopRef.current?.();
    setEvents([]);
    setResult(null);
    setErr("");
    setRunning(true);

    stopRef.current = streamAgent(
      q.trim(),
      target,
      days,
      (ev) => {
        if (ev.node === "result") setResult(ev.data);
        else setEvents((prev) => [...prev, ev]);
      },
      () => setRunning(false),
      (msg) => setErr(msg),
    );
  };

  const cancel = () => {
    stopRef.current?.();
    stopRef.current = undefined;
    setRunning(false);
  };

  const completed = new Set(events.map((e) => e.node));
  const activeStep = running ? STEPS.find((s) => !completed.has(s.id))?.id : null;
  const researchEvent = events.find((e) => e.node === "research");

  return (
    <div className="space-y-6">
      <RunningHead
        left="Plate 05 · Research Room"
        right="Bounded 6-step SSE workflow"
      />

      <header className="space-y-1.5">
        <h1 className="font-serif text-[clamp(1.75rem,2.6vw,2.35rem)] font-medium leading-tight tracking-[-0.02em] text-ink">
          Research Room
        </h1>
        <p className="max-w-[66ch] text-[14.5px] text-ink-secondary">
          Run a structured, real-time investigation across your documents and simulation engine. Every event streams live over Server-Sent Events from the backend state graph.
        </p>
      </header>

      <FolioSheet className="p-4 sm:p-5 space-y-3">
        <label htmlFor="research-question" className="atlas-eyebrow block">
          Question
        </label>
        <textarea
          id="research-question"
          rows={3}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="atlas-input resize-y"
        />
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2.5">
            <label htmlFor="research-days" className="atlas-eyebrow">
              Horizon (days)
            </label>
            <input
              id="research-days"
              type="number"
              min={3}
              max={180}
              value={days}
              onChange={(e) => setDays(Math.max(3, Math.min(180, Number(e.target.value) || 30)))}
              className="atlas-input w-24 font-mono tabular-nums"
            />
          </div>
          <div className="flex items-center gap-2">
            {running && (
              <Button variant="danger" size="sm" onClick={cancel}>
                <Square size={13} /> Stop
              </Button>
            )}
            <Button variant="primary" size="sm" loading={running} onClick={start}>
              {!running && <Play size={13} />}
              {running ? "Investigating…" : "Start investigation"}
            </Button>
          </div>
        </div>
      </FolioSheet>

      {err && <ErrorBanner message={err} onRetry={start} onDismiss={() => setErr("")} />}

      <div className="grid gap-6 xl:grid-cols-[340px_minmax(0,1fr)] xl:items-start">
        {/* Pipeline trace rail */}
        <FolioSheet inset className="p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-rule-strong pb-2">
            <span className="atlas-eyebrow">Pipeline trace</span>
            <Badge variant={running ? "calculated" : "neutral"}>
              {completed.size} / {STEPS.length}
            </Badge>
          </div>

          <ol className="space-y-3.5">
            {STEPS.map((step, idx) => {
              const ev = events.find((e) => e.node === step.id);
              const isActive = activeStep === step.id;
              return (
                <li key={step.id} className="flex items-start gap-3">
                  <div className="mt-0.5 shrink-0">
                    {ev ? (
                      <CheckCircle2 size={17} className="text-cobalt" aria-hidden="true" />
                    ) : isActive ? (
                      <Loader2 size={17} className="animate-spin text-cobalt" aria-hidden="true" />
                    ) : (
                      <span className="inline-flex h-[17px] w-[17px] items-center justify-center rounded-full border border-rule-strong font-mono text-[9.5px] text-ink-muted">
                        {idx + 1}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p className={cn("text-sm font-medium", ev || isActive ? "text-ink" : "text-ink-muted")}>
                      {step.label}
                    </p>
                    <p className="text-xs leading-snug text-ink-secondary">
                      {ev ? ev.summary : step.desc}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </FolioSheet>

        {/* Output column */}
        <div className="min-w-0 space-y-5">
          {!running && events.length === 0 && !result && (
            <EmptyState
              title="Ready to run an investigation"
              description="Click Start investigation to stream real intake, retrieval, analysis, simulation, verification, and report events from /api/agent/stream."
            />
          )}

          {researchEvent?.data?.evidence_found && (
            <section className="space-y-3">
              <SectionHeading title="Retrieved evidence by skill" meta={<Badge variant="neutral">Live trace</Badge>} />
              <FolioSheet className="divide-y divide-rule text-xs">
                {Object.entries(researchEvent.data.evidence_found as Record<string, Json[]>).map(([sk, list]) => (
                  <div key={sk} className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-2.5">
                    <strong className="text-ink">{sk}</strong>
                    {list.length > 0 ? (
                      <span className="font-mono text-ink-secondary">
                        {list.map((x) => `${x.doc} (${x.relevance})`).join(", ")}
                      </span>
                    ) : (
                      <Badge variant="gap">No evidence found</Badge>
                    )}
                  </div>
                ))}
              </FolioSheet>
            </section>
          )}

          {result && (
            <>
              <section className="space-y-3">
                <SectionHeading
                  title="Decision brief"
                  meta={<Badge variant="calculated">Grounded report</Badge>}
                />
                <FolioSheet className="p-5 sm:p-6">
                  <p className="whitespace-pre-line text-[14.5px] leading-relaxed text-ink">
                    {String(result.report).replace(/\*\*/g, "")}
                  </p>
                </FolioSheet>
              </section>

              {result.issues?.length > 0 && (
                <section className="space-y-3">
                  <SectionHeading title="Verification flags" meta={<Badge variant="gap">{result.issues.length}</Badge>} />
                  <FolioSheet className="border-gap-rule bg-gap-soft/60 p-4">
                    <ul className="list-disc space-y-1 pl-5 text-[13px] text-ink">
                      {result.issues.map((i: string) => (
                        <li key={i}>{i}</li>
                      ))}
                    </ul>
                  </FolioSheet>
                </section>
              )}

              {result.simulation?.plans && (
                <section className="space-y-3">
                  <SectionHeading title="Plans compared" meta={<Badge variant="estimated">Coverage est.</Badge>} />
                  <FolioSheet className="divide-y divide-rule">
                    {result.simulation.plans.map((p: Json) => (
                      <div key={p.id} className="grid grid-cols-[140px_1fr_56px] sm:grid-cols-[180px_1fr_64px] items-center gap-3 px-4 py-3 text-[13px]">
                        <span className="font-medium text-ink truncate">{p.name}</span>
                        <BulletBar value={p.coverage_after} gap={p.coverage_after < 0.5} />
                        <span className="text-right font-mono text-xs text-ink tabular-nums">
                          {pct(p.coverage_after)}
                        </span>
                      </div>
                    ))}
                  </FolioSheet>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
