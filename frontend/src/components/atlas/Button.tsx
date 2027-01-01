import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "../../lib/utils";

const buttonVariants = cva(
  "inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-sm font-sans text-sm font-medium transition-colors duration-[120ms] ease-atlas disabled:pointer-events-none disabled:opacity-45 cursor-pointer select-none",
  {
    variants: {
      variant: {
        primary: "bg-cobalt text-sheet border border-cobalt hover:bg-cobalt-hover hover:border-cobalt-hover",
        outline: "bg-sheet text-ink border border-rule-strong hover:border-ink hover:bg-paper",
        ghost: "bg-transparent text-ink-secondary border border-transparent hover:bg-margin hover:text-ink",
        cobaltGhost: "bg-cobalt-soft text-cobalt border border-cobalt-rule hover:bg-cobalt hover:text-sheet",
        danger: "bg-gap-soft text-gap-text border border-gap-rule hover:bg-gap-accent hover:text-sheet",
        link: "bg-transparent text-cobalt border-0 underline underline-offset-4 hover:text-cobalt-hover p-0 h-auto",
      },
      size: {
        xs: "min-h-9 px-3 text-[13px]",
        sm: "min-h-10 px-3.5 text-[13px]",
        md: "min-h-11 px-4 text-sm",
        lg: "min-h-12 px-5 text-base",
        icon: "h-11 w-11 p-0",
        "icon-sm": "h-10 w-10 p-0",
      },
    },
    defaultVariants: {
      variant: "outline",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, loading, children, disabled, type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {loading && <Loader2 size={14} className="animate-spin shrink-0" aria-hidden="true" />}
      {children}
    </button>
  ),
);
Button.displayName = "Button";

export { buttonVariants };
