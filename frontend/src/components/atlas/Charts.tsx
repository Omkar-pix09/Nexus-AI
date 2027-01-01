import React from "react";
import { cn, pct } from "../../lib/utils";

/**
 * Proportional Atlas coverage bar:
 * - Solid cobalt = current point estimate
 * - Hatched cobalt = projected window gain or p10–p90 uncertainty interval
 * - Clear 0/25/50/75/100 scale ticks and text legend (never hue alone)
 */
export const CoverageBar: React.FC<{
  value: number; // 0..1
  projected?: number; // 0..1
  low?: number; // 0..1 (p10)
  high?: number; // 0..1 (p90)
  showTicks?: boolean;
  label?: string;
  className?: string;
}> = ({ value, projected, low, high, showTicks = true, label, className }) => {
  const clamped = Math.max(0, Math.min(1, value));
  const clampedProj = projected !== undefined ? Math.max(clamped, Math.min(1, projected)) : undefined;
  const clampedLow = low !== undefined ? Math.max(0, Math.min(1, low)) : undefined;
  const clampedHigh = high !== undefined ? Math.max(clampedLow ?? 0, Math.min(1, high)) : undefined;

  return (
    <div className={cn("w-full", className)}>
      <div
        role="img"
        aria-label={
          label ??
          `Coverage ${pct(clamped)}${clampedProj !== undefined ? `, projected ${pct(clampedProj)}` : ""}${
            clampedLow !== undefined && clampedHigh !== undefined
              ? `, range ${pct(clampedLow)} to ${pct(clampedHigh)}`
              : ""
          }`
        }
        className="relative h-3.5 w-full overflow-hidden rounded-xs border border-rule-strong bg-margin"
      >
        {/* Range band (p10 to p90) */}
        {clampedLow !== undefined && clampedHigh !== undefined && (
          <div
            className="absolute inset-y-0 border-x border-dashed border-cobalt atlas-hatch"
            style={{
              left: `${clampedLow * 100}%`,
              width: `${Math.max(0, clampedHigh - clampedLow) * 100}%`,
            }}
          />
        )}

        {/* Projected gain above current */}
        {clampedProj !== undefined && clampedProj > clamped && (
          <div
            className="absolute inset-y-0 border-l border-dashed border-cobalt atlas-hatch"
            style={{
              left: `${clamped * 100}%`,
              width: `${(clampedProj - clamped) * 100}%`,
            }}
          />
        )}

        {/* Current point value */}
        <div
          className="absolute inset-y-0 left-0 bg-cobalt transition-all duration-[320ms] ease-reveal"
          style={{ width: `${clamped * 100}%` }}
        />

        {/* 50% threshold rule */}
        <div
          aria-hidden="true"
          className="absolute inset-y-0 w-px bg-ink/40"
          style={{ left: "50%" }}
        />
      </div>

      {showTicks && (
        <div className="mt-1.5 flex flex-wrap justify-between gap-x-3 gap-y-1 font-mono text-[13px] text-ink-secondary tabular-nums">
          <span>0%</span>
          <span>25%</span>
          <span>50% threshold</span>
          <span>75%</span>
          <span>100%</span>
        </div>
      )}
    </div>
  );
};

/** Compact inline skill bullet bar with 50% gap threshold marker */
export const BulletBar: React.FC<{
  value: number; // 0..1
  gap?: boolean;
  threshold?: number; // default 0.5
  className?: string;
}> = ({ value, gap = false, threshold = 0.5, className }) => {
  const w = Math.max(0, Math.min(1, value)) * 100;
  return (
    <div
      aria-hidden="true"
      className={cn("relative h-2 w-full rounded-xs bg-margin", className)}
    >
      <div
        className={cn(
          "h-full rounded-xs transition-all duration-[260ms] ease-reveal",
          gap ? "bg-gap" : "bg-cobalt",
        )}
        style={{ width: `${w > 0 ? Math.max(3, w) : 0}%` }}
      />
      <div
        className="absolute -top-[3px] -bottom-[3px] w-[1.5px] bg-ink/70"
        style={{ left: `${threshold * 100}%` }}
      />
    </div>
  );
};

/** Range whisker plot comparing simulated plans (p10 – point – p90) */
export const PlanRangeBar: React.FC<{
  before: number;
  after: number;
  p10: number;
  p90: number;
  recommended?: boolean;
}> = ({ before, after, p10, p90, recommended }) => {
  const clamp = (n: number) => Math.max(0, Math.min(100, n * 100));
  const b = clamp(before);
  const a = clamp(after);
  const l = clamp(p10);
  const h = clamp(p90);
  return (
    <div className="relative h-6 w-full rounded-xs border border-rule bg-paper" aria-hidden="true">
      {/* Grid ticks */}
      {[25, 50, 75].map((t) => (
        <div
          key={t}
          className="absolute inset-y-0 w-px bg-rule"
          style={{ left: `${t}%` }}
        />
      ))}
      {/* Current baseline marker */}
      <div
        className="absolute inset-y-0 w-[1.5px] bg-ink/60"
        style={{ left: `${b}%` }}
        title={`Current: ${pct(before)}`}
      />
      {/* P10-P90 hatched uncertainty band */}
      <div
        className="absolute top-1.5 bottom-1.5 border border-dashed border-cobalt atlas-hatch rounded-[1px]"
        style={{ left: `${l}%`, width: `${Math.max(1, h - l)}%` }}
      />
      {/* Point estimate marker */}
      <div
        className={cn(
          "absolute top-1 bottom-1 w-1 rounded-[1px]",
          recommended ? "bg-cobalt" : "bg-ink",
        )}
        style={{ left: `calc(${a}% - 2px)` }}
      />
    </div>
  );
};
