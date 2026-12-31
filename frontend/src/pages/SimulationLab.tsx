import React, { useCallback, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { AlertTriangle, Check, ChevronDown, ChevronUp } from "lucide-react";
import { api, type Json } from "../lib/api";
import { useStore } from "../lib/store";
import { cn, fmtHours, pct, pct1 } from "../lib/utils";
import {
  Badge,
  Button,
  ErrorBanner,
  FolioSheet,
  KpiLedger,
  LoadingState,
  PlanRangeBar,
  RunningHead,
  SectionHeading,
} from "../components/atlas";

const HORIZONS = [7, 30, 45, 90];

export default function SimulationLab() {
  const { target, refresh } = useStore();
  const loc = useLocation();
  const initialDays = (loc.state as { command?: { data?: { days?: number } } } | null)?.command?.data?.days ?? 30;

  const [days, setDays] = useState<number>(HORIZONS.includes(initialDays) ? initialDays : 30);
  const [hpd, setHpd] = useState(3);
  const [sim, setSim] = useState<Json | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [adoptingId, setAdoptingId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const run = useCallback(
    (nextDays = days, nextHpd = hpd) => {
      setBusy(true);
      setErr("");
      api
        .simulate({ target, days: nextDays, hours_per_day: nextHpd })
        .then((s) => {
          setSim(s);
          setOpenId((prev) => prev ?? s.recommended);
        })
        .catch((e: Error) => setErr(e.message))
        .finally(() => setBusy(false));
    },
    [target, days, hpd],
  );

  useEffect(() => {
    run(days, hpd);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, days]);

  const adopt = async (plan: Json) => {
    setAdoptingId(plan.id);
    setErr("");
    setNotice("");
    try {
      const top = Object.entries(plan.hours as Record<string, number>)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4);
      for (const [skill, h] of top) {
        await api.addTask(`${plan.name}: ${skill}`, skill, Math.max(1, Math.round(h / 4)));
      }
      setNotice(
        `Added ${top.length} tasks from “${plan.name}”. Complete them on the Command Center to update your skill map.`,
      );
      refresh();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Could not adopt plan.");
    } finally {
      setAdoptingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <RunningHead
        left="Plate 03 · Simulation Lab"
        right={sim ? `Target: ${sim.target_name}` : "Deterministic Monte-Carlo"}
      />

      <header className="space-y-1.5">
        <h1 className="font-serif text-[clamp(1.75rem,2.6vw,2.35rem)] font-medium leading-tight tracking-[-0.02em] text-ink">
          Simulation Lab
        </h1>
        <p className="max-w-[66ch] text-[14.5px] text-ink-secondary">
          Compare alternative study allocations over a fixed horizon. Point estimates come from an explicit diminishing-returns formula; shaded bands show the 10th–90th percentile over 300 seeded learning-rate runs.
        </p>
      </header>

      {/* Controls Strip */}
      <FolioSheet className="p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="space-y-1.5">
            <span className="atlas-eyebrow block">Horizon</span>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Study horizon in days">
              {HORIZONS.map((d) => (
                <Button
                  key={d}
                  size="sm"
                  variant={d === days ? "primary" : "outline"}
                  aria-pressed={d === days}
                  onClick={() => setDays(d)}
                >
                  {d} days
                </Button>
              ))}
            </div>
          </div>

          <div className="min-w-[200px] flex-1 max-w-xs space-y-1.5">
            <div className="flex items-center justify-between font-mono text-[11px]">
              <label htmlFor="hpd-slider" className="atlas-eyebrow">
                Hours / day
              </label>
              <span className="font-semibold text-ink tabular-nums">{hpd} h</span>
            </div>
            <input
              id="hpd-slider"
              type="range"
              min={1}
              max={8}
              step={0.5}
              value={hpd}
              onChange={(e) => setHpd(Number(e.target.value))}
              onMouseUp={() => run(days, hpd)}
              onTouchEnd={() => run(days, hpd)}
              onKeyUp={() => run(days, hpd)}
              className="atlas-range w-full"
            />
            <div className="flex justify-between font-mono text-[10px] text-ink-muted">
              <span>1h</span>
              <span>4h</span>
              <span>8h (heavy)</span>
            </div>
          </div>

          <Button variant="primary" loading={busy} onClick={() => run(days, hpd)}>
            Re-run simulation
          </Button>
        </div>
      </FolioSheet>

      {err && <ErrorBanner message={err} onRetry={() => run(days, hpd)} onDismiss={() => setErr("")} />}

      {notice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-sm border border-cobalt-rule bg-cobalt-soft px-4 py-2.5 text-[13px] text-ink"
        >
          <span className="flex items-center gap-2">
            <Check size={15} className="text-cobalt shrink-0" aria-hidden="true" />
            {notice}
          </span>
          <Button size="xs" variant="ghost" onClick={() => setNotice("")}>
            Dismiss
          </Button>
        </div>
      )}

      {busy && !sim && <LoadingState label="Computing deterministic plan comparisons…" />}

      {sim && (
        <>
          {/* Non-predictive notice */}
          <div className="flex items-start gap-2.5 rounded-sm border border-gap-rule bg-gap-soft/60 px-4 py-2.5 text-xs text-ink">
            <AlertTriangle size={14} className="mt-0.5 shrink-0 text-gap" aria-hidden="true" />
            <p>
              <strong className="text-gap">Scope notice:</strong> {sim.disclaimer}
            </p>
          </div>

          {/* Summary KPI ledger */}
          <FolioSheet className="overflow-hidden">
            <div className="px-5 py-4 flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-[14px] leading-relaxed text-ink">{sim.tradeoff}</p>
              <div className="flex gap-1.5">
                <Badge variant="calculated">Coverage: Calculated</Badge>
                <Badge variant="estimated">P10–P90: Estimated</Badge>
              </div>
            </div>
            <KpiLedger
              items={[
                { label: "Coverage now", value: pct1(sim.coverage_now), sub: "estimated from own docs" },
                { label: "Horizon", value: `${sim.horizon_days}d`, sub: `${sim.hours_per_day} h/day planned` },
                { label: "Productive hours", value: `${sim.total_productive_hours}h`, sub: "includes 80% efficiency" },
                { label: "Plans compared", value: sim.plans.length, sub: "seed 7 · 300 MC runs" },
              ]}
            />
          </FolioSheet>

          {/* Plan comparison ledger */}
          <section className="space-y-3" aria-label="Simulated plan comparison">
            <SectionHeading
              title="Compared allocations"
              meta={
                <div className="flex flex-wrap gap-3 text-[11px] font-mono text-ink-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <i className="inline-block h-2.5 w-1 bg-cobalt" /> Point calc.
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <i className="inline-block h-2.5 w-4 border border-dashed border-cobalt atlas-hatch" /> p10–p90 est.
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <i className="inline-block h-2.5 w-[1.5px] bg-ink" /> Now ({pct(sim.coverage_now)})
                  </span>
                </div>
              }
            />

            <div className="space-y-3">
              {sim.plans.map((p: Json) => {
                const isRec = p.id === sim.recommended;
                const isOpen = openId === p.id;
                const warnings = [...(p.risks ?? []), ...(p.dependency_warnings ?? [])];

                return (
                  <FolioSheet
                    key={p.id}
                    className={cn(
                      "overflow-hidden transition-colors",
                      isRec && "border-cobalt",
                    )}
                  >
                    <div className="p-5 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-serif text-xl font-medium text-ink">{p.name}</h3>
                            {isRec && <Badge variant="calculated">Top score</Badge>}
                          </div>
                          <p className="text-[13.5px] text-ink-secondary">{p.description}</p>
                        </div>

                        <div className="text-left sm:text-right shrink-0">
                          <div className="font-mono text-2xl font-medium leading-none text-cobalt tabular-nums">
                            {pct1(p.coverage_after)}
                          </div>
                          <div className="mt-1 font-mono text-[10.5px] text-ink-muted tabular-nums">
                            +{Math.round(p.gain * 100)} pts · p10–p90 {pct(p.coverage_p10)}–{pct(p.coverage_p90)}
                          </div>
                        </div>
                      </div>

                      <PlanRangeBar
                        before={p.coverage_before}
                        after={p.coverage_after}
                        p10={p.coverage_p10}
                        p90={p.coverage_p90}
                        recommended={isRec}
                      />

                      <div className="flex flex-wrap gap-1.5">
                        {Object.entries(p.hours as Record<string, number>).slice(0, 6).map(([skill, h]) => (
                          <span
                            key={skill}
                            className="rounded-xs border border-rule-strong bg-paper px-2 py-0.5 font-mono text-[11px] text-ink-secondary tabular-nums"
                          >
                            {skill} · {fmtHours(h)}
                          </span>
                        ))}
                      </div>

                      {warnings.length > 0 && (
                        <ul className="space-y-1 rounded-sm border border-gap-rule bg-gap-soft/60 px-3.5 py-2.5 text-xs text-ink">
                          {warnings.map((w: string) => (
                            <li key={w} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gap" aria-hidden="true" />
                              <span>{w}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <Button
                          size="sm"
                          variant="primary"
                          loading={adoptingId === p.id}
                          onClick={() => adopt(p)}
                        >
                          Adopt plan
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setOpenId(isOpen ? null : p.id)}
                          aria-expanded={isOpen}
                        >
                          {isOpen ? (
                            <>
                              Hide breakdown <ChevronUp size={14} />
                            </>
                          ) : (
                            <>
                              Weekly schedule &amp; formulas <ChevronDown size={14} />
                            </>
                          )}
                        </Button>
                      </div>
                    </div>

                    {isOpen && (
                      <div className="border-t border-rule bg-paper px-5 py-4 space-y-4 text-xs">
                        <div>
                          <p className="atlas-eyebrow mb-2">Weekly allocation (calculated)</p>
                          <div className="overflow-x-auto">
                            <table className="w-full border-collapse">
                              <tbody>
                                {p.timeline.map((w: Json) => (
                                  <tr key={w.week} className="border-b border-rule last:border-b-0">
                                    <td className="py-1.5 pr-4 font-mono text-ink-muted whitespace-nowrap">
                                      Week {w.week}
                                    </td>
                                    <td className="py-1.5 font-mono text-ink">
                                      {Object.entries(w.hours as Record<string, number>)
                                        .slice(0, 5)
                                        .map(([s, h]) => `${s} ${fmtHours(h)}`)
                                        .join(" · ")}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        {p.metrics && (
                          <div className="border-t border-rule pt-3 space-y-1.5">
                            <p className="atlas-eyebrow">Metric traceability</p>
                            <ul className="space-y-1 text-ink-secondary">
                              {Object.entries(p.metrics as Record<string, Json>).map(([k, m]) => (
                                <li key={k} className="flex flex-wrap items-center gap-2">
                                  <code className="font-mono text-[11px] font-medium text-ink">{k}</code>
                                  <Badge variant={m.label === "calculated" ? "calculated" : "estimated"}>
                                    {m.label}
                                  </Badge>
                                  <span>{m.source}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </FolioSheet>
                );
              })}
            </div>
          </section>

          {/* Formulas & Explicit Assumptions */}
          <div className="grid gap-6 xl:grid-cols-2">
            {sim.formulas && (
              <section className="space-y-3">
                <SectionHeading title="Formulas" meta={<Badge variant="calculated">Deterministic</Badge>} />
                <FolioSheet className="divide-y divide-rule">
                  {Object.entries(sim.formulas as Record<string, string>).map(([k, formula]) => (
                    <div key={k} className="px-4 py-3 space-y-1">
                      <p className="atlas-eyebrow">{k.replace(/_/g, " ")}</p>
                      <code className="block font-mono text-xs text-ink break-words">{formula}</code>
                    </div>
                  ))}
                </FolioSheet>
              </section>
            )}

            <section className="space-y-3">
              <SectionHeading title="Explicit assumptions" meta={<Badge variant="estimated">Model limits</Badge>} />
              <FolioSheet inset className="p-5">
                <ul className="space-y-2 text-[13px] leading-relaxed text-ink-secondary list-disc pl-4">
                  {sim.assumptions.map((a: string) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </FolioSheet>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
