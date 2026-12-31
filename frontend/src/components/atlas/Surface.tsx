import React from "react";
import { cn } from "../../lib/utils";

export const FolioSheet: React.FC<
  React.HTMLAttributes<HTMLDivElement> & { inset?: boolean }
> = ({ className, inset = false, ...props }) => (
  <div
    className={cn(
      "rounded-md border",
      inset
        ? "bg-margin border-rule"
        : "bg-sheet border-rule atlas-plate-sheen",
      className,
    )}
    {...props}
  />
);

export const RunningHead: React.FC<{
  left: React.ReactNode;
  right?: React.ReactNode;
  className?: string;
}> = ({ left, right, className }) => (
  <div className={cn("atlas-running-head", className)}>
    <span>{left}</span>
    {right && <span>{right}</span>}
  </div>
);

export const SectionHeading: React.FC<{
  title: React.ReactNode;
  meta?: React.ReactNode;
  className?: string;
}> = ({ title, meta, className }) => (
  <div
    className={cn(
      "flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-ink",
      className,
    )}
  >
    <h2 className="font-serif text-[20px] font-medium leading-tight tracking-[-0.015em] text-ink">
      {title}
    </h2>
    {meta && <div className="flex items-center gap-2">{meta}</div>}
  </div>
);

export interface KpiLedgerItem {
  label: React.ReactNode;
  value: React.ReactNode;
  sub?: React.ReactNode;
  isGap?: boolean;
}

export const KpiLedger: React.FC<{
  items: KpiLedgerItem[];
  className?: string;
}> = ({ items, className }) => (
  <div
    className={cn(
      "grid grid-cols-2 lg:grid-cols-4 border-y border-rule bg-paper",
      className,
    )}
  >
    {items.map((item, i) => (
      <div
        key={i}
        className={cn(
          "px-4 py-3.5 sm:px-5 border-rule",
          i % 2 === 0 && "border-r",
          i < 2 && "border-b lg:border-b-0",
          i === 1 && "lg:border-r",
          i === 2 && "lg:border-r",
        )}
      >
        <div className="atlas-eyebrow flex items-center gap-1">{item.label}</div>
        <div
          className={cn(
            "mt-1 font-mono text-2xl font-medium leading-none tracking-[-0.025em] tabular-nums",
            item.isGap ? "text-gap" : "text-ink",
          )}
        >
          {item.value}
        </div>
        {item.sub && (
          <div className="mt-1.5 font-mono text-[10.5px] leading-snug text-ink-muted">
            {item.sub}
          </div>
        )}
      </div>
    ))}
  </div>
);
