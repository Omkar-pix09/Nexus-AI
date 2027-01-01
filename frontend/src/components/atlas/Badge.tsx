import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

const badgeVariants = cva(
  "inline-flex min-h-7 items-center gap-1 rounded-[3px] px-2 py-1 font-sans text-[13px] leading-tight whitespace-nowrap border",
  {
    variants: {
      variant: {
        neutral: "bg-sheet border-rule-strong text-ink-secondary",
        calculated: "bg-cobalt-soft border-cobalt-rule text-cobalt font-medium",
        proven: "bg-proven-soft border-proven-rule text-proven font-medium",
        estimated: "bg-estimated-soft border-estimated-rule text-estimated font-medium",
        gap: "bg-gap-soft border-gap-rule text-gap font-medium",
        working: "bg-working-soft border-working-rule text-working font-medium",
        ink: "bg-ink border-ink text-paper",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export const Badge: React.FC<BadgeProps> = ({ className, variant, ...props }) => (
  <span className={cn(badgeVariants({ variant }), className)} {...props} />
);
