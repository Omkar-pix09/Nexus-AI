import React, { useState } from "react";
import {
  Badge,
  BulletBar,
  Button,
  CitationRef,
  CoverageBar,
  EmptyState,
  ErrorBanner,
  FolioSheet,
  KpiLedger,
  LoadingState,
  PlanRangeBar,
  RunningHead,
  SectionHeading,
  SkeletonLines,
  StatusDot,
} from "../components/atlas";
import { VoiceIndicator } from "../components/VoiceIndicator";
import type { OrbState } from "../components/voice/VoiceOrbCanvas";

const PALETTE = [
  { name: "Paper", varName: "--surface-paper", hex: "#F7F4EE" },
  { name: "Sheet", varName: "--surface-sheet", hex: "#FFFDF9" },
  { name: "Margin", varName: "--surface-margin", hex: "#EFEAE0" },
  { name: "Ink", varName: "--ink-primary", hex: "#1A1A17" },
  { name: "Rule", varName: "--rule-strong", hex: "#C4BCAE" },
  { name: "Cobalt", varName: "--accent-cobalt", hex: "#2743D6" },
  { name: "Gap Red", varName: "--status-gap", hex: "#B23A32" },
];

export default function DesignShowcase() {
  const [voiceState, setVoiceState] = useState<OrbState>("idle");

  return (
    <div className="space-y-8">
      <RunningHead
        left="Plate 06 · Design System Reference"
        right="DEMO / STATIC SPECIMEN"
      />

      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="neutral">Component Reference · Demo Data</Badge>
          <Badge variant="calculated">The Evidence Atlas</Badge>
        </div>
        <h1 className="font-serif text-[clamp(1.85rem,3vw,2.5rem)] font-medium leading-tight tracking-[-0.025em] text-ink">
          Design System &amp; Shared Components
        </h1>
        <p className="max-w-[66ch] text-[14.5px] leading-relaxed text-ink-secondary">
          Single canonical component layer built on Radix UI primitives and Evidence Atlas tokens. Values shown on this reference page are static illustrative specimens — not live user telemetry.
        </p>
      </header>

      {/* Palette */}
      <section className="space-y-3">
        <SectionHeading title="Colour tokens" meta={<span className="font-mono text-[11px] text-ink-muted">WCAG 2.2 AA</span>} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {PALETTE.map((c) => (
            <FolioSheet key={c.name} className="overflow-hidden">
              <div className="h-14 border-b border-rule" style={{ backgroundColor: c.hex }} />
              <div className="p-2.5 space-y-0.5">
                <p className="text-xs font-semibold text-ink">{c.name}</p>
                <p className="font-mono text-[10.5px] text-ink-muted">{c.hex}</p>
              </div>
            </FolioSheet>
          ))}
        </div>
      </section>

      {/* Typography */}
      <section className="space-y-3">
        <SectionHeading title="Typography" meta={<span className="font-mono text-[11px] text-ink-muted">Newsreader · Instrument Sans · IBM Plex Mono</span>} />
        <FolioSheet className="divide-y divide-rule">
          <div className="p-5 space-y-1">
            <span className="atlas-eyebrow">Display · Newsreader</span>
            <p className="font-serif text-3xl font-medium tracking-[-0.02em] text-ink">
              Every claim traces to its <span className="italic text-cobalt">source passage</span>.
            </p>
          </div>
          <div className="p-5 space-y-1">
            <span className="atlas-eyebrow">UI &amp; Prose · Instrument Sans</span>
            <p className="max-w-[62ch] text-[15px] leading-relaxed text-ink-secondary">
              Clear, plain-English interface copy sized for effortless reading across mobile, tablet, and desktop monitors.
            </p>
          </div>
          <div className="p-5 space-y-1">
            <span className="atlas-eyebrow">Data &amp; Citations · IBM Plex Mono (tabular-nums)</span>
            <p className="font-mono text-sm text-ink tabular-nums">
              coverage = Σ(w · level) / Σw · 44.8% · [p10 38% – p90 52%]
            </p>
          </div>
        </FolioSheet>
      </section>

      {/* Buttons, Badges & Citations */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-3">
          <SectionHeading title="Buttons" />
          <FolioSheet className="flex flex-wrap items-center gap-2.5 p-5">
            <Button variant="primary">Primary action</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="cobaltGhost">Soft Cobalt</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Stop / Delete</Button>
            <Button variant="outline" loading>
              Loading
            </Button>
          </FolioSheet>
        </section>

        <section className="space-y-3">
          <SectionHeading title="Badges & citations" />
          <FolioSheet className="flex flex-wrap items-center gap-2.5 p-5">
            <Badge variant="calculated">Calculated</Badge>
            <Badge variant="estimated">Estimated</Badge>
            <Badge variant="gap">Gap · 0%</Badge>
            <Badge variant="neutral">Sample Data</Badge>
            <Badge variant="ink">Goal</Badge>
            <span className="text-sm text-ink-secondary">
              Inline citation
              <CitationRef
                id={1}
                note={{
                  id: 1,
                  title: "Specimen citation",
                  detail: "Click any bracketed citation to open a traceable source popover.",
                  source: "docs/DESIGN.md · Section 5.2",
                }}
              />
            </span>
          </FolioSheet>
        </section>
      </div>

      {/* Charts & Data Bars */}
      <section className="space-y-3">
        <SectionHeading title="Charts & uncertainty encoding" meta={<Badge variant="neutral">Demo specimen</Badge>} />
        <FolioSheet className="overflow-hidden">
          <div className="p-5 space-y-5">
            <div className="space-y-2">
              <span className="atlas-eyebrow">CoverageBar (solid calculated + hatched range)</span>
              <CoverageBar value={0.45} projected={0.61} low={0.54} high={0.68} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <span className="atlas-eyebrow">BulletBar — Grounded (70%)</span>
                <BulletBar value={0.7} />
              </div>
              <div className="space-y-1.5">
                <span className="atlas-eyebrow">BulletBar — Gap (25%)</span>
                <BulletBar value={0.25} gap />
              </div>
            </div>
            <div className="space-y-1.5">
              <span className="atlas-eyebrow">PlanRangeBar (baseline tick + p10–p90 hatch + point)</span>
              <PlanRangeBar before={0.45} after={0.66} p10={0.58} p90={0.73} recommended />
            </div>
          </div>
          <KpiLedger
            items={[
              { label: "Metric A", value: "44.8%", sub: "specimen value" },
              { label: "Gaps", value: "5", sub: "muted red only for gaps", isGap: true },
              { label: "Docs", value: "5", sub: "illustrative count" },
              { label: "Window", value: "16.8h", sub: "7d × 3h × 80%" },
            ]}
          />
        </FolioSheet>
      </section>

      {/* Voice indicator states */}
      <section className="space-y-3">
        <SectionHeading title="Voice indicator states" />
        <FolioSheet className="flex flex-wrap items-center gap-6 p-5">
          <VoiceIndicator state={voiceState} audioLevel={voiceState === "listening" || voiceState === "speaking" ? 0.65 : 0} />
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {(["idle", "listening", "thinking", "speaking", "interrupted", "error"] as OrbState[]).map((s) => (
                <Button
                  key={s}
                  size="xs"
                  variant={voiceState === s ? "primary" : "outline"}
                  onClick={() => setVoiceState(s)}
                >
                  {s}
                </Button>
              ))}
            </div>
            <p className="flex items-center gap-2 font-mono text-[11px] text-ink-muted">
              <StatusDot tone={voiceState === "error" || voiceState === "interrupted" ? "gap" : voiceState === "idle" ? "neutral" : "cobalt"} />
              Active state: {voiceState}
            </p>
          </div>
        </FolioSheet>
      </section>

      {/* States */}
      <section className="space-y-3">
        <SectionHeading title="Loading, empty & error states" />
        <div className="grid gap-4 md:grid-cols-3">
          <FolioSheet className="p-4 space-y-3">
            <LoadingState label="Retrieving passages…" />
            <SkeletonLines rows={3} />
          </FolioSheet>
          <EmptyState
            title="No tasks yet"
            description="Plain English empty state with one clear next action."
            action={<Button size="xs" variant="outline">Adopt plan</Button>}
          />
          <div className="flex items-center">
            <ErrorBanner
              message="Could not reach the backend API. Check that uvicorn is running on port 8000."
              onRetry={() => {}}
              className="w-full"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
