import React from "react";
import { FileText, X } from "lucide-react";
import { fmtHours, pct } from "../../lib/utils";
import { Badge, BulletBar, FolioSheet } from "../atlas";
import type { Node3D } from "./types";

interface NodeInspectorProps {
  node: Node3D | null;
  onClose: () => void;
  allNodes?: Node3D[];
}

export const NodeInspector: React.FC<NodeInspectorProps> = ({ node, onClose }) => {
  if (!node) {
    return (
      <FolioSheet className="flex h-full min-h-[280px] flex-col items-center justify-center p-6 text-center">
        <p className="atlas-eyebrow mb-2">Node Inspector</p>
        <h3 className="font-serif text-lg font-medium text-ink">Select any node</h3>
        <p className="mt-2 max-w-[30ch] text-[13px] leading-relaxed text-ink-secondary">
          Click a skill, document, task, or goal node to inspect its real evidence snippets, formula, and calculated 7d/30d projection.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2 font-mono text-[10.5px] text-ink-muted">
          <kbd className="rounded-xs border border-rule-strong bg-paper px-1.5 py-0.5">Drag: orbit</kbd>
          <kbd className="rounded-xs border border-rule-strong bg-paper px-1.5 py-0.5">Scroll: zoom</kbd>
        </div>
      </FolioSheet>
    );
  }

  return (
    <FolioSheet className="flex h-full flex-col overflow-hidden">
      <div className="flex items-start justify-between gap-3 border-b border-rule bg-paper px-4 py-3.5">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant={node.gap ? "gap" : node.type === "goal" ? "ink" : node.type === "evidence" ? "neutral" : "calculated"}>
              {node.gap ? "Critical gap" : node.type}
            </Badge>
            {node.group && <span className="font-mono text-[10.5px] text-ink-muted">{node.group}</span>}
          </div>
          <h2 className="font-serif text-xl font-medium leading-tight text-ink break-words">
            {node.label}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close inspector"
          className="rounded-sm p-1 text-ink-secondary hover:bg-margin hover:text-ink"
        >
          <X size={16} />
        </button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-4 text-[13px]">
        {node.type === "skill" && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-sm border border-rule bg-paper p-3">
                <p className="atlas-eyebrow">Current (est.)</p>
                <p className="mt-1 font-mono text-2xl font-medium text-ink tabular-nums">
                  {pct(node.level)}
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-ink-muted">
                  weight {node.weight.toFixed(2)}
                </p>
              </div>
              <div className="rounded-sm border border-rule bg-paper p-3">
                <p className="atlas-eyebrow">30d proj. (calc.)</p>
                <p className="mt-1 font-mono text-2xl font-medium text-cobalt tabular-nums">
                  {pct(node.level_after_30d ?? node.level)}
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-ink-muted tabular-nums">
                  7d: {pct(node.level_after_7d ?? node.level)} ({fmtHours(node.hours_7d ?? 0)})
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between font-mono text-[10.5px] text-ink-muted">
                <span>Evidence vs 50% threshold</span>
                <span>{pct(node.level)}</span>
              </div>
              <BulletBar value={node.level} gap={node.gap} />
            </div>

            {node.source && (
              <div className="space-y-1 border-t border-rule pt-3">
                <p className="atlas-eyebrow">Derivation</p>
                <p className="text-xs leading-relaxed text-ink-secondary">{node.source}</p>
                {node.formula && (
                  <code className="block rounded-xs bg-margin px-2 py-1.5 font-mono text-[10px] text-ink break-words">
                    {node.formula}
                  </code>
                )}
              </div>
            )}

            {node.prereqs && node.prereqs.length > 0 && (
              <div className="space-y-1.5 border-t border-rule pt-3">
                <p className="atlas-eyebrow">Prerequisites</p>
                <div className="flex flex-wrap gap-1.5">
                  {node.prereqs.map((p) => (
                    <Badge key={p} variant="neutral">
                      {p}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2 border-t border-rule pt-3">
              <p className="atlas-eyebrow">
                Real document evidence ({node.evidenceItems.length})
              </p>
              {node.evidenceItems.length === 0 ? (
                <p className="text-xs text-ink-muted">
                  No mentions found in your uploaded resumes, projects, or notes.
                </p>
              ) : (
                <ul className="space-y-2">
                  {node.evidenceItems.map((ev) => (
                    <li
                      key={`${ev.doc_id}-${ev.mentions}`}
                      className="rounded-sm border border-rule bg-paper p-3 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-[10.5px]">
                        <span className="flex items-center gap-1.5 font-semibold text-ink truncate">
                          <FileText size={12} className="text-cobalt shrink-0" aria-hidden="true" />
                          {ev.doc_name}
                        </span>
                        <span className="text-ink-muted shrink-0 tabular-nums">
                          {ev.mentions} hit{ev.mentions === 1 ? "" : "s"}
                        </span>
                      </div>
                      <p className="text-xs italic leading-relaxed text-ink-secondary">
                        “{ev.snippet}”
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}

        {node.type !== "skill" && (
          <p className="text-xs leading-relaxed text-ink-secondary">
            {node.type === "goal"
              ? "Target role requirement hub. Weights come from backend/data/roles.json."
              : node.type === "evidence"
                ? "Indexed document from your own corpus supplying keyword mentions."
                : "Open task from your queue. Completing it adds a progress bonus to its linked skill."}
          </p>
        )}
      </div>
    </FolioSheet>
  );
};

export default NodeInspector;
