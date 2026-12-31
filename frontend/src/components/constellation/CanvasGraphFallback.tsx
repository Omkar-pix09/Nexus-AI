import React, { useEffect, useRef } from "react";
import type { Node3D } from "./types";

export interface CanvasGraphFallbackProps {
  nodes: Node3D[];
  edges: Array<{ source: string; target: string; type: string; weight: number }>;
  selectedNode: Node3D | null;
  onSelectNode: (n: Node3D | null) => void;
  reason?: string;
}

const COLORS: Record<string, string> = {
  goal: "#1A1A17",
  skill: "#2743D6",
  evidence: "#646158",
  task: "#4A4942",
};

/** Clean warm-paper 2D force-directed graph fallback when WebGL is disabled or toggled off */
export const CanvasGraphFallback: React.FC<CanvasGraphFallbackProps> = ({
  nodes,
  edges,
  selectedNode,
  onSelectNode,
  reason,
}) => {
  const cv = useRef<HTMLCanvasElement>(null);
  const simNodes = useRef<Array<Node3D & { px: number; py: number; vx: number; vy: number }>>([]);

  useEffect(() => {
    const c = cv.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const W = c.clientWidth || 720;
    const H = c.clientHeight || 520;
    c.width = W * dpr;
    c.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    simNodes.current = nodes.map((n, i) => {
      const ang = (i / Math.max(1, nodes.length)) * Math.PI * 2;
      const dist = n.type === "goal" ? 0 : n.type === "skill" ? 130 : 210;
      return {
        ...n,
        px: W / 2 + Math.cos(ang) * dist,
        py: H / 2 + Math.sin(ang) * dist,
        vx: 0,
        vy: 0,
      };
    });

    const byId = new Map(simNodes.current.map((n) => [n.id, n]));
    const links = edges
      .map((e) => ({ a: byId.get(e.source), b: byId.get(e.target), t: e.type }))
      .filter((l): l is { a: any; b: any; t: string } => Boolean(l.a && l.b));

    let raf = 0;
    let steps = 0;

    const r = (n: Node3D) => (n.type === "goal" ? 18 : n.type === "skill" ? 7 + n.level * 8 : 6);

    const draw = () => {
      if (steps < 120) {
        for (let i = 0; i < simNodes.current.length; i++) {
          for (let j = i + 1; j < simNodes.current.length; j++) {
            const a = simNodes.current[i];
            const b = simNodes.current[j];
            let dx = a.px - b.px;
            let dy = a.py - b.py;
            const d2 = dx * dx + dy * dy + 60;
            const d = Math.sqrt(d2);
            const f = 2200 / d2;
            dx /= d;
            dy /= d;
            a.vx += dx * f;
            a.vy += dy * f;
            b.vx -= dx * f;
            b.vy -= dy * f;
          }
        }
        for (const l of links) {
          const dx = l.b.px - l.a.px;
          const dy = l.b.py - l.a.py;
          const d = Math.hypot(dx, dy) || 1;
          const rest = l.t === "evidences" ? 110 : l.t === "required" ? 145 : 95;
          const f = (d - rest) * 0.015;
          l.a.vx += (dx / d) * f;
          l.a.vy += (dy / d) * f;
          l.b.vx -= (dx / d) * f;
          l.b.vy -= (dy / d) * f;
        }
        for (const n of simNodes.current) {
          n.vx += (W / 2 - n.px) * 0.004;
          n.vy += (H / 2 - n.py) * 0.004;
          n.vx *= 0.84;
          n.vy *= 0.84;
          n.px = Math.max(36, Math.min(W - 36, n.px + n.vx));
          n.py = Math.max(36, Math.min(H - 36, n.py + n.vy));
        }
        steps++;
      }

      ctx.fillStyle = "#F7F4EE";
      ctx.fillRect(0, 0, W, H);

      for (const l of links) {
        ctx.beginPath();
        ctx.moveTo(l.a.px, l.a.py);
        ctx.lineTo(l.b.px, l.b.py);
        ctx.strokeStyle = l.t === "evidences" ? "rgba(39,67,214,0.35)" : "rgba(196,188,174,0.85)";
        ctx.lineWidth = l.t === "evidences" ? 1.2 : 0.9;
        ctx.stroke();
      }

      for (const n of simNodes.current) {
        const rad = r(n);
        ctx.beginPath();
        ctx.arc(n.px, n.py, rad, 0, Math.PI * 2);
        ctx.fillStyle = n.gap ? "#B23A32" : COLORS[n.type] ?? "#2743D6";
        ctx.fill();
        if (selectedNode?.id === n.id) {
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = "#1A1A17";
          ctx.stroke();
        }
        ctx.font = n.type === "goal" ? "600 11px 'IBM Plex Mono'" : "500 10px 'IBM Plex Mono'";
        ctx.fillStyle = n.gap ? "#B23A32" : "#1A1A17";
        ctx.textAlign = "center";
        ctx.fillText(n.label, n.px, n.py - rad - 5);
      }

      if (steps < 120) raf = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(raf);
  }, [nodes, edges, selectedNode]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const hit = simNodes.current.find((n) => Math.hypot(n.px - mx, n.py - my) <= 18);
    onSelectNode(hit ?? null);
  };

  return (
    <div className="relative h-full w-full bg-paper">
      <canvas ref={cv} onClick={handleClick} className="h-full w-full cursor-pointer" />
      {reason && (
        <div className="absolute left-3 top-3 rounded-sm border border-rule-strong bg-sheet px-2.5 py-1 font-mono text-[10.5px] text-ink-secondary">
          2D View · {reason}
        </div>
      )}
    </div>
  );
};

export default CanvasGraphFallback;
