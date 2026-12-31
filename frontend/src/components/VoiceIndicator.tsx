import React from "react";
import { Mic, MicOff, Square } from "lucide-react";
import { cn } from "../lib/utils";
import type { OrbState } from "./voice/VoiceOrbCanvas";

interface VoiceIndicatorProps {
  state: OrbState;
  audioLevel: number;
  size?: "sm" | "md";
  disabled?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
}

/**
 * Light-mode state-driven acoustic ring.
 * Uses subtle scale/ring transitions tied to real audioLevel — zero neon glow or particles.
 */
export const VoiceIndicator: React.FC<VoiceIndicatorProps> = ({
  state,
  audioLevel,
  size = "md",
  disabled = false,
  onClick,
  ariaLabel = "Push to talk",
}) => {
  const isErrorOrStopped = state === "interrupted" || state === "error";
  const isActive = state === "listening" || state === "speaking";
  const scale = isActive ? 1 + Math.min(0.24, audioLevel * 0.24) : state === "thinking" ? 1.04 : 1;

  const box = size === "sm" ? "h-11 w-11" : "h-[72px] w-[72px]";
  const core = size === "sm" ? "h-9 w-9" : "h-11 w-11";
  const iconSize = size === "sm" ? 16 : 18;

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      className={cn(
        "relative grid shrink-0 place-items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer",
        box,
      )}
    >
      {/* Outer hairline halo */}
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-0 rounded-full border transition-transform duration-150 ease-atlas",
          isErrorOrStopped
            ? "border-gap-rule bg-gap-soft"
            : state === "idle"
              ? "border-rule-strong bg-paper"
              : "border-cobalt-rule bg-cobalt-soft",
        )}
        style={{ transform: `scale(${scale})` }}
      />
      {/* Dashed orbital ring (rotates only while thinking) */}
      {size === "md" && (
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-2 rounded-full border border-dashed transition-opacity duration-200",
            isErrorOrStopped
              ? "border-gap/60 opacity-70"
              : "border-cobalt/50 opacity-50",
            state === "thinking" && "animate-[spin_6s_linear_infinite] opacity-90",
          )}
        />
      )}
      {/* Core tactile button */}
      <span
        className={cn(
          "relative z-10 grid place-items-center rounded-full transition-colors duration-150",
          core,
          isErrorOrStopped
            ? "bg-gap text-sheet"
            : "bg-cobalt text-sheet hover:bg-cobalt-hover",
        )}
      >
        {state === "listening" ? (
          <MicOff size={iconSize} />
        ) : state === "speaking" ? (
          <Square size={iconSize - 2} />
        ) : (
          <Mic size={iconSize} />
        )}
      </span>
    </button>
  );
};
