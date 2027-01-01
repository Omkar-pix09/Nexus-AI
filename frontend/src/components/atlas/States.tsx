import React from "react";
import { AlertCircle, FolderOpen, Loader2, X } from "lucide-react";
import { cn } from "../../lib/utils";
import { Button } from "./Button";

export const StatusDot: React.FC<{
  tone?: "neutral" | "cobalt" | "proven" | "estimated" | "gap" | "working";
  pulse?: boolean;
  label?: string;
  className?: string;
}> = ({ tone = "neutral", pulse = false, label, className }) => (
  <span
    role={label ? "img" : undefined}
    aria-label={label}
    aria-hidden={label ? undefined : true}
    className={cn(
      "inline-block h-2 w-2 rounded-full shrink-0",
      tone === "cobalt" && "bg-cobalt",
      tone === "proven" && "bg-proven",
      tone === "estimated" && "bg-estimated",
      tone === "gap" && "bg-gap-accent",
      tone === "working" && "bg-working",
      tone === "neutral" && "bg-ink-muted",
      pulse && "animate-atlas-pulse",
      className,
    )}
  />
);

export const LoadingState: React.FC<{
  label?: string;
  className?: string;
}> = ({ label = "Loading…", className }) => (
  <div
    role="status"
    aria-live="polite"
    className={cn("flex items-center gap-2.5 py-6 text-base text-ink-secondary", className)}
  >
    <Loader2 size={16} className="animate-spin text-cobalt shrink-0" aria-hidden="true" />
    <span>{label}</span>
  </div>
);

export const SkeletonLines: React.FC<{ rows?: number; className?: string }> = ({
  rows = 4,
  className,
}) => (
  <div className={cn("space-y-2.5", className)} aria-hidden="true">
    {Array.from({ length: rows }).map((_, i) => (
      <div
        key={i}
        className="relative h-4 overflow-hidden rounded-sm bg-margin"
        style={{ width: i === 0 ? "55%" : i === rows - 1 ? "72%" : "100%" }}
      >
        <div className="absolute inset-0 -translate-x-full animate-atlas-shimmer bg-gradient-to-r from-transparent via-sheet/70 to-transparent" />
      </div>
    ))}
  </div>
);

export const EmptyState: React.FC<{
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}> = ({ title, description, action, icon, className }) => (
  <div
    className={cn(
      "flex flex-col items-start gap-3 rounded-sm border border-dashed border-rule-strong bg-paper/70 px-5 py-6",
      className,
    )}
  >
    <div className="flex items-center gap-2 text-ink">
      {icon ?? <FolderOpen size={16} className="text-ink-muted shrink-0" aria-hidden="true" />}
      <h3 className="text-lg font-semibold">{title}</h3>
    </div>
    <p className="max-w-[64ch] text-base leading-relaxed text-ink-secondary">{description}</p>
    {action && <div className="pt-1">{action}</div>}
  </div>
);

export const ErrorBanner: React.FC<{
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
  className?: string;
}> = ({ message, onRetry, onDismiss, className }) => (
  <div
    role="alert"
    className={cn(
      "flex flex-wrap items-start gap-3 rounded-sm border border-gap-rule bg-gap-soft px-4 py-3 text-base text-gap-text",
      className,
    )}
  >
    <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
    <p className="flex-1 min-w-[200px] leading-snug text-ink">{message}</p>
    <div className="flex items-center gap-1.5">
      {onRetry && (
        <Button size="xs" variant="danger" onClick={onRetry}>
          Retry
        </Button>
      )}
      {onDismiss && (
        <Button
          size="icon-sm"
          variant="ghost"
          onClick={onDismiss}
          aria-label="Dismiss error"
          className="text-gap-text hover:bg-gap-soft hover:text-gap-text"
        >
          <X size={14} />
        </Button>
      )}
    </div>
  </div>
);
