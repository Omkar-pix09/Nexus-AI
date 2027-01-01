import React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { cn } from "../../lib/utils";

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;

export const PopoverContent: React.FC<
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>
> = ({ className, align = "start", sideOffset = 6, ...props }) => (
  <PopoverPrimitive.Portal>
    <PopoverPrimitive.Content
      align={align}
      sideOffset={sideOffset}
      className={cn(
        "z-50 w-[min(90vw,24rem)] rounded-md border border-rule-strong bg-sheet p-4 text-base text-ink shadow-popover focus:outline-none animate-atlas-in",
        className,
      )}
      {...props}
    />
  </PopoverPrimitive.Portal>
);

export const TooltipProvider = TooltipPrimitive.Provider;
export const Tooltip = TooltipPrimitive.Root;
export const TooltipTrigger = TooltipPrimitive.Trigger;

export const TooltipContent: React.FC<
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
> = ({ className, sideOffset = 6, ...props }) => (
  <TooltipPrimitive.Portal>
    <TooltipPrimitive.Content
      sideOffset={sideOffset}
      className={cn(
        "z-50 max-w-xs rounded-sm border border-rule-strong bg-ink px-3 py-2 font-sans text-[13px] leading-snug text-paper shadow-popover",
        className,
      )}
      {...props}
    />
  </TooltipPrimitive.Portal>
);
