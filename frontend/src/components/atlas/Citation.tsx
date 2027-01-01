import React from "react";
import { cn } from "../../lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "./Popover";

export interface CitationNote {
  id: number | string;
  title: string;
  detail: string;
  source: string;
}

export const CitationRef: React.FC<{
  id: number | string;
  active?: boolean;
  note?: CitationNote;
  onClick?: () => void;
  className?: string;
}> = ({ id, active, note, onClick, className }) => {
  const button = (
    <button
      type="button"
      data-active={active ? "true" : undefined}
      onClick={onClick}
      aria-label={`Citation ${id}${note ? `: ${note.title}` : ""}`}
      className={cn("atlas-cite cursor-pointer", className)}
    >
      [{id}]
    </button>
  );

  if (!note) return button;

  return (
    <Popover>
      <PopoverTrigger asChild>{button}</PopoverTrigger>
      <PopoverContent className="space-y-1.5">
        <div className="flex items-center gap-1.5 font-sans text-[13px] font-semibold text-ink">
          <span className="text-cobalt">[{id}]</span>
          <span>{note.title}</span>
        </div>
        <p className="text-base leading-relaxed text-ink-secondary">{note.detail}</p>
        <p className="border-t border-rule pt-2 font-mono text-[13px] text-ink-secondary break-all">
          {note.source}
        </p>
      </PopoverContent>
    </Popover>
  );
};
