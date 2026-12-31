import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-[3px] px-1.5 py-0.5 font-mono text-[10.5px] leading-[1.3] tracking-[0.03em] whitespace-nowrap border",
  {
    variants: {
      variant: {
        neutral: "bg-sheet border-rule-strong text-ink-secondary",
        calculated: "bg-cobalt-soft border-cobalt-rule text-cobalt font-medium",
        estimated: "border-dashed border-rule-strong text-ink-secondary atlas-hatch-ink",
        gap: "bg-gap-soft border-gap-rule text-gap font-medium",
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
