import React, { useMemo } from "react";
import { Html } from "@react-three/drei";
import { cn, pct } from "../../lib/utils";
import type { Node3D } from "./types";

interface ConstellationLabelsProps {
  nodes: Node3D[];
  hoveredId: string | null;
  selectedId: string | null;
  cameraDistance: number;
}

export const ConstellationLabels: React.FC<ConstellationLabelsProps> = ({
  nodes,
  hoveredId,
  selectedId,
  cameraDistance,
}) => {
  const visibleNodes = useMemo(() => {
    return nodes.filter((n) => {
      if (n.id === hoveredId || n.id === selectedId) return true;
      if (n.type === "goal") return true;
      if (cameraDistance < 38) {
        if (n.gap) return true;
        if (n.type === "skill" && n.weight >= 0.6) return true;
      }
      return false;
    });
  }, [nodes, hoveredId, selectedId, cameraDistance]);

  return (
    <group>
      {visibleNodes.map((n) => {
        const active = n.id === hoveredId || n.id === selectedId;
        return (
          <Html
            key={n.id}
            position={[n.x, n.y + 1.15, n.z]}
            center
            distanceFactor={26}
            className="pointer-events-none select-none"
          >
            <div
              className={cn(
                "flex items-center gap-1.5 whitespace-nowrap rounded-[3px] border px-2 py-0.5 font-mono text-[10.5px] shadow-sm transition-transform duration-150",
                active ? "scale-110 border-cobalt bg-sheet text-ink" : "bg-sheet/95",
                !active && n.gap && "border-gap-rule text-gap",
                !active && n.type === "goal" && "border-ink bg-ink text-paper",
                !active && n.type === "evidence" && "border-rule-strong text-ink-secondary",
                !active && n.type === "skill" && !n.gap && "border-cobalt-rule text-cobalt",
              )}
            >
              <span className="font-medium">{n.label}</span>
              {n.type === "skill" && (
                <span className="opacity-80 tabular-nums">{pct(n.level)}</span>
              )}
            </div>
          </Html>
        );
      })}
    </group>
  );
};

export default ConstellationLabels;
