import React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "../../lib/utils";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export const DialogContent: React.FC<
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
    title: string;
    description?: string;
    drawer?: boolean;
  }
> = ({ className, children, title, description, drawer = false, ...props }) => (
  <DialogPrimitive.Portal>
    <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-ink/30 backdrop-blur-[1px] data-[state=open]:animate-atlas-in" />
    <DialogPrimitive.Content
      className={cn(
        "fixed z-50 bg-sheet border border-rule-strong shadow-popover text-ink focus:outline-none",
        drawer
          ? "inset-y-0 right-0 w-[min(94vw,440px)] border-y-0 border-r-0 flex flex-col"
          : "left-1/2 top-1/2 w-[min(92vw,600px)] -translate-x-1/2 -translate-y-1/2 rounded-md p-0 max-h-[85vh] overflow-hidden flex flex-col",
        className,
      )}
      {...props}
    >
      <div className="flex items-start justify-between gap-4 border-b border-rule px-5 py-3.5 bg-paper">
        <div className="min-w-0">
          <DialogPrimitive.Title className="font-serif text-lg font-medium leading-tight text-ink">
            {title}
          </DialogPrimitive.Title>
          {description && (
            <DialogPrimitive.Description className="mt-1 text-[13px] leading-relaxed text-ink-secondary">
              {description}
            </DialogPrimitive.Description>
          )}
        </div>
        <DialogPrimitive.Close
          aria-label="Close panel"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-transparent text-ink-secondary hover:border-rule-strong hover:bg-margin hover:text-ink transition-colors"
        >
          <X size={16} />
        </DialogPrimitive.Close>
      </div>
      <div className="flex-1 overflow-y-auto">{children}</div>
    </DialogPrimitive.Content>
  </DialogPrimitive.Portal>
);
