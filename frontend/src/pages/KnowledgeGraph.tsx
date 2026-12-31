import React, { useEffect, useMemo, useState } from "react";
import { RefreshCw, Search } from "lucide-react";
import { api, type Json } from "../lib/api";
import { useStore } from "../lib/store";
import { cn, pct } from "../lib/utils";
import {
  Badge,
  Button,
  ErrorBanner,
  FolioSheet,
  LoadingState,
  RunningHead,
} from "../components/atlas";
import type { Edge3D, GraphData3D, Node3D } from "../components/constellation/types";
import ConstellationScene from "../components/constellation/ConstellationScene";
import CanvasGraphFallback from "../components/constellation/CanvasGraphFallback";
import NodeInspector from "../components/constellation/NodeInspector";

function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

export default function KnowledgeGraph() {
  const { target, tick } = useStore();
  const [rawGraph, setRawGraph] = useState<Json | null>(null);
  const [err, setErr] = useState("");
  const [selectedNode, setSelectedNode] = useState<Node3D | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [timeMorph, setTimeMorph] = useState<number>(0);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [forceFallback, setForceFallback] = useState(false);
  const [fallbackReason, setFallbackReason] = useState("");
  const [currentFps, setCurrentFps] = useState<number>(60);

  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!isWebGLAvailable()) {
      setForceFallback(true);
      setFallbackReason("WebGL unavailable in this browser");
    }
  }, []);

  useEffect(() => {
    setErr("");
    api
      .graph(target)
      .then((res) => {
        setRawGraph(res);
        setSelectedNode(null);
      })
      .catch((e: Error) => setErr(e.message));
  }, [target, tick]);

  const graph3D = useMemo<GraphData3D | null>(() => {
    if (!rawGraph) return null;
    const rawNodes: Json[] = rawGraph.nodes ?? [];
    const count = Math.max(1, rawNodes.length);

    const nodes: Node3D[] = rawNodes.map((n, i) => {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const radius = n.type === "goal" ? 0 : 12 + ((i * 7) % 8);
      return {
        id: n.id,
        type: n.type,
        label: n.label,
        level: n.level ?? 0,
        evidence_level: n.evidence_level,
        bonus: n.bonus,
        levelAfterPlan: n.level_after_30d ?? n.level ?? 0,
        level_after_7d: n.level_after_7d,
        level_after_30d: n.level_after_30d,
        hours_7d: n.hours_7d,
        hours_30d: n.hours_30d,
        weight: n.weight ?? 0,
        gap: n.gap,
        group: n.group,
        evidence_count: n.evidence_count,
        source: n.source,
        formula: n.formula,
        prereqs: n.prereqs ?? [],
        evidenceItems: n.evidence_items ?? [],
        x: n.type === "goal" ? 0 : radius * Math.sin(phi) * Math.cos(theta),
        y: n.type === "goal" ? 0 : radius * Math.cos(phi) * 0.78,
        z: n.type === "goal" ? 0 : radius * Math.sin(phi) * Math.sin(theta),
      };
    });

    const nodeMap = new Map(nodes.map((n) => [n.id, n]));
    const edges: Edge3D[] = (rawGraph.edges ?? []).map((e: Json) => ({
      ...e,
      sourceNode: nodeMap.get(e.source),
      targetNode: nodeMap.get(e.target),
    }));

    return {
      target: rawGraph.target,
      target_name: rawGraph.target_name,
      nodes,
      edges,
      gaps: rawGraph.gaps ?? [],
      coverage_now: rawGraph.coverage_now,
      coverage_after_7d: rawGraph.coverage_after_7d,
      coverage_after_30d: rawGraph.coverage_after_30d,
      projection_source: rawGraph.projection_source,
    };
  }, [rawGraph]);

  const categories = useMemo(() => {
    if (!graph3D) return ["All"];
    const cats = new Set<string>();
    graph3D.nodes.forEach((n) => {
      if (n.group) cats.add(n.group);
      else if (n.type === "goal") cats.add("Goal");
      else if (n.type === "evidence") cats.add("Evidence");
    });
    return ["All", ...Array.from(cats)];
  }, [graph3D]);

  const filteredNodes = useMemo(() => {
    if (!graph3D) return [];
    return graph3D.nodes.filter((n) => {
      const catOk =
        activeCategory === "All" ||
        n.group === activeCategory ||
        (activeCategory === "Goal" && n.type === "goal") ||
        (activeCategory === "Evidence" && n.type === "evidence");
      const qOk =
        !searchQuery.trim() ||
        n.label.toLowerCase().includes(searchQuery.toLowerCase());
      return catOk && qOk;
    });
  }, [graph3D, activeCategory, searchQuery]);

  if (err) {
    return (
      <div className="space-y-4">
        <RunningHead left="Plate 02 · Skill Atlas" />
        <ErrorBanner message={err} onRetry={() => window.location.reload()} />
      </div>
    );
  }

  if (!graph3D) {
    return (
      <div className="space-y-4">
        <RunningHead left="Plate 02 · Skill Atlas" right="Loading graph…" />
        <LoadingState label="Loading real skill graph and document evidence…" />
      </div>
    );
  }

  const morphedCoverage =
    graph3D.coverage_now !== undefined && graph3D.coverage_after_30d !== undefined
      ? graph3D.coverage_now + (graph3D.coverage_after_30d - graph3D.coverage_now) * timeMorph
      : null;

  return (
    <div className="space-y-5">
      {/* Screen-reader table for full graph accessibility */}
      <div className="sr-only">
        <table>
          <caption>Skill atlas nodes for {graph3D.target_name}</caption>
          <thead>
            <tr>
              <th>Node</th>
              <th>Type</th>
              <th>Level</th>
              <th>Gap</th>
            </tr>
          </thead>
          <tbody>
            {graph3D.nodes.map((n) => (
              <tr key={n.id}>
                <td>{n.label}</td>
                <td>{n.type}</td>
                <td>{pct(n.level)}</td>
                <td>{n.gap ? "Gap" : "Ok"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <RunningHead
        left="Plate 02 · Skill Atlas"
        right={`Target: ${graph3D.target_name}`}
      />

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-serif text-[clamp(1.75rem,2.6vw,2.35rem)] font-medium leading-tight tracking-[-0.02em] text-ink">
            Skill Atlas
          </h1>
          <p className="max-w-[62ch] text-[14px] text-ink-secondary">
            Every node and projection comes straight from your backend graph and simulator — drag the time slider to preview calculated 30-day growth.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {!forceFallback && (
            <span className="rounded-sm border border-rule bg-sheet px-2.5 py-1 font-mono text-[11px] text-ink-muted tabular-nums">
              {currentFps} FPS
            </span>
          )}
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setForceFallback((prev) => !prev);
              setFallbackReason(forceFallback ? "" : "Manual 2D mode");
            }}
          >
            <RefreshCw size={13} />
            {forceFallback ? "Enable 3D view" : "Switch to 2D view"}
          </Button>
        </div>
      </header>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
        <div className="min-w-0 space-y-3">
          {/* Controls bar */}
          <FolioSheet className="p-3.5 space-y-3">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="relative flex-1 max-w-sm">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
                <input
                  value={searchQuery}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSearchQuery(val);
                    const match = val.trim()
                      ? graph3D.nodes.find((n) => n.label.toLowerCase().includes(val.toLowerCase()))
                      : null;
                    if (match) setSelectedNode(match);
                  }}
                  placeholder="Find a skill or document…"
                  aria-label="Filter and focus graph nodes"
                  className="atlas-input pl-8 py-1.5 text-xs"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <label htmlFor="atlas-time-slider" className="atlas-eyebrow whitespace-nowrap">
                  Time projection
                </label>
                <span className={cn("font-mono text-[11px]", timeMorph === 0 ? "text-cobalt font-semibold" : "text-ink-muted")}>
                  Now
                </span>
                <input
                  id="atlas-time-slider"
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={timeMorph}
                  onChange={(e) => setTimeMorph(Number(e.target.value))}
                  className="atlas-range w-32 sm:w-40"
                />
                <span className={cn("font-mono text-[11px]", timeMorph === 1 ? "text-cobalt font-semibold" : "text-ink-muted")}>
                  +30d (calc.)
                </span>
                {morphedCoverage !== null && (
                  <Badge variant="calculated" className="tabular-nums">
                    {pct(morphedCoverage)}
                  </Badge>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={cn(
                    "shrink-0 rounded-sm border px-2.5 py-1 font-mono text-[10.5px] transition-colors",
                    activeCategory === cat
                      ? "border-cobalt bg-cobalt-soft font-semibold text-cobalt"
                      : "border-rule bg-paper text-ink-secondary hover:border-rule-strong hover:text-ink",
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </FolioSheet>

          {/* Viewport */}
          <FolioSheet className="relative h-[460px] sm:h-[540px] w-full overflow-hidden bg-paper">
            {forceFallback ? (
              <CanvasGraphFallback
                nodes={filteredNodes}
                edges={graph3D.edges}
                selectedNode={selectedNode}
                onSelectNode={setSelectedNode}
                reason={fallbackReason}
              />
            ) : (
              <ConstellationScene
                nodes={filteredNodes}
                edges={graph3D.edges}
                timeMorph={timeMorph}
                hoveredId={hoveredId}
                selectedNode={selectedNode}
                onHover={setHoveredId}
                onSelect={setSelectedNode}
                reducedMotion={reducedMotion}
                onFpsUpdate={setCurrentFps}
                onLowFpsTrigger={(fps) => {
                  setForceFallback(true);
                  setFallbackReason(`Switched automatically at ${fps} FPS`);
                }}
              />
            )}

            <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-3 rounded-sm border border-rule-strong bg-sheet/95 px-3 py-1.5 font-mono text-[10.5px] text-ink-secondary shadow-sm">
                <span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-ink" /> Goal</span>
                <span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-cobalt" /> Skill</span>
                <span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-gap" /> Gap</span>
                <span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-ink-muted" /> Document</span>
              </div>
              <span className="rounded-sm border border-rule-strong bg-sheet/95 px-2.5 py-1 font-mono text-[10.5px] text-ink-muted tabular-nums">
                {filteredNodes.length} / {graph3D.nodes.length} nodes
              </span>
            </div>
          </FolioSheet>
        </div>

        {/* Right Inspector & Gaps */}
        <div className="space-y-4">
          <NodeInspector node={selectedNode} onClose={() => setSelectedNode(null)} />

          <FolioSheet inset className="p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="atlas-eyebrow text-gap">Critical gaps ({graph3D.gaps.length})</span>
              <span className="font-mono text-[10px] text-ink-muted">Click to inspect</span>
            </div>
            {graph3D.gaps.length === 0 ? (
              <p className="text-xs text-ink-secondary">No critical gaps detected for this role.</p>
            ) : (
              <div className="space-y-1.5">
                {graph3D.gaps.map((label) => {
                  const n = graph3D.nodes.find((x) => x.label === label);
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => n && setSelectedNode(n)}
                      className="flex w-full items-center justify-between rounded-sm border border-gap-rule bg-gap-soft px-3 py-1.5 text-left text-xs font-medium text-ink transition-colors hover:border-gap"
                    >
                      <span className="truncate">{label}</span>
                      <span className="font-mono text-[10.5px] text-gap shrink-0 ml-2 tabular-nums">
                        {n ? pct(n.level) : "GAP"}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </FolioSheet>
        </div>
      </div>
    </div>
  );
}
