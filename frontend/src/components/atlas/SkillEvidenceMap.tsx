import React, { useMemo, useState } from "react";
import { ArrowRight, FileText, Network, X } from "lucide-react";
import { cn } from "../../lib/utils";
import { Badge } from "./Badge";
import type { DashboardSkillRow } from "../../lib/api";

export type EvidenceGroup = "Proven" | "Partial" | "Missing";
type EvidenceNode = { id: string; label: string; group: EvidenceGroup; row: DashboardSkillRow };

export function classifyEvidence(row: DashboardSkillRow, exactSentence: boolean): EvidenceGroup {
  if (row.evidence_count < 1) return "Missing";
  if (exactSentence && row.evidence_level >= 0.5) return "Proven";
  return "Partial";
}

const VISUAL: Record<EvidenceGroup, { color: string; label: string; description: string }> = {
  Proven: { color: "var(--status-proven)", label: "Source sentence and role evidence", description: "A source sentence helps explain this result; it cannot prove your level or ability by itself." },
  Partial: { color: "var(--status-estimated)", label: "Evidence found; needs review", description: "This skill has a document link, but this view cannot verify an exact source sentence." },
  Missing: { color: "var(--status-gap)", label: "No supporting source found", description: "No source sentence is available for this skill in the active workspace." },
};

export function SkillEvidenceMap({ rows, targetName, isDemo }: { rows: DashboardSkillRow[]; targetName: string; isDemo: boolean }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const nodes = useMemo<EvidenceNode[]>(() => rows.map((row, index) => {
    const id = `skill-${index}`;
    return { id, label: row.skill, group: isDemo ? (row.evidence_count > 0 ? "Partial" : "Missing") : row.evidence_count > 0 ? "Partial" : "Missing", row };
  }), [rows, isDemo]);
  const selected = nodes.find((node) => node.id === selectedId) ?? null;
  const grouped = useMemo(() => Object.fromEntries((Object.keys(VISUAL) as EvidenceGroup[]).map((group) => [group, nodes.filter((node) => node.group === group)])) as Record<EvidenceGroup, EvidenceNode[]>, [nodes]);
  const sourceCount = new Set(nodes.filter((node) => node.row.top_evidence).map((node) => node.row.top_evidence!.doc_id || node.row.top_evidence!.doc_name)).size;
  const sourceWidth = `${Math.min(100, sourceCount * 20)}%`;
  const skillWidth = `${Math.min(100, (nodes.length / 8) * 100)}%`;

  return <section aria-labelledby="evidence-map-title" className="space-y-4">
    <div className="atlas-grid-12 items-end gap-y-3"><div className="col-span-4 md:col-span-5 lg:col-span-8"><p className="atlas-eyebrow">Explore your evidence</p><h2 id="evidence-map-title" className="mt-1 font-serif text-3xl font-medium tracking-tight text-ink">Your documents → skills → {targetName}</h2><p className="mt-2 text-base text-ink-secondary">Follow a line from a source to a skill to see what supports the role.</p></div><Badge className="col-span-4 w-fit md:col-span-3 lg:col-span-4 lg:justify-self-end" variant={isDemo ? "neutral" : "proven"}>{isDemo ? "Demo · sample sources only" : "My workspace · your uploads only"}</Badge></div>

    <div className="overflow-x-auto rounded-sm border border-rule bg-sheet p-4 sm:p-6" aria-label="Document evidence relationship map. A separate accessible skill relationship list follows.">
      <div className="min-w-[760px]">
        <div className="mb-5 grid grid-cols-[minmax(0,1fr)_2.5rem_minmax(0,1fr)_2.5rem_minmax(0,1fr)] items-center gap-2">
          <div><p className="text-[13px] font-semibold text-ink-secondary">SOURCE</p><div className="mt-2 h-1 rounded bg-ink-muted" style={{ width: sourceWidth }} /></div><div className="flex justify-center text-cobalt"><ArrowRight size={19}/></div>
          <div><p className="text-[13px] font-semibold text-ink-secondary">SKILL</p><div className="mt-2 h-1 rounded bg-proven" style={{ width: skillWidth }} /></div><div className="flex justify-center text-cobalt"><ArrowRight size={19}/></div>
          <div><p className="text-[13px] font-semibold text-ink-secondary">TARGET ROLE</p><div className="mt-2 h-1 w-full rounded bg-cobalt"/></div>
        </div>
        {!nodes.length ? <p className="rounded-sm border border-dashed border-rule-strong p-5 text-base text-ink-secondary">No role skills were returned. Try another target role or check back after your files are ready.</p> : <div className="grid grid-cols-[minmax(0,1fr)_2.5rem_minmax(0,1fr)_2.5rem_minmax(0,1fr)] items-start gap-2">
          <div className="space-y-2">
            {nodes.some((node) => node.row.top_evidence) ? nodes.filter((node) => node.row.top_evidence).map((node) => <div key={`doc-${node.id}`} className="min-h-12 rounded-sm border border-rule bg-paper p-3 text-base text-ink-secondary"><FileText size={15} className="mr-2 inline text-ink-muted" aria-hidden="true"/><span className="break-words">{node.row.top_evidence?.doc_name}</span></div>) : <p className="rounded-sm border border-dashed border-rule p-3 text-base text-ink-secondary">No source documents linked to these skills yet.</p>}
          </div>
          <div className="flex flex-col items-center gap-4 pt-4" aria-hidden="true">{nodes.filter((node) => node.row.top_evidence).map((node) => <ArrowRight key={node.id} size={17} className="text-ink-muted"/>)}</div>
          <ul className="space-y-1">
            {nodes.map((node) => { const visual = VISUAL[node.group]; const selected = selectedId === node.id; return <li key={node.id}><button type="button" aria-pressed={selected} aria-label={`${node.row.skill}, ${node.group}. ${visual.label}. Inspect evidence.`} onClick={() => setSelectedId(selected ? null : node.id)} className={cn("flex min-h-12 w-full items-start gap-2.5 rounded-sm border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt", selected ? "border-cobalt bg-cobalt-soft" : "border-transparent hover:border-rule hover:bg-paper")}><span className="mt-1 h-3 w-3 shrink-0 rounded-full border-2" style={{ borderColor: visual.color, backgroundColor: node.group === "Missing" ? "transparent" : visual.color }} aria-hidden="true"/><span className="min-w-0"><span className="block break-words text-base font-medium text-ink">{node.row.skill}</span><span className="mt-1 block text-[13px] text-ink-secondary">{node.group}{node.row.top_evidence ? ` · ${node.row.evidence_count} source${node.row.evidence_count === 1 ? "" : "s"}` : " · No source found"}</span></span></button></li>; })}
          </ul>
          <div className="flex flex-col items-center gap-4 pt-4" aria-hidden="true">{nodes.map((node) => <ArrowRight key={node.id} size={17} className="text-cobalt"/>)}</div>
          <div className="min-w-0 rounded-sm border-2 border-cobalt bg-cobalt-soft p-4" aria-label={`Target role: ${targetName}`}><Network size={18} className="text-cobalt" aria-hidden="true"/><p className="mt-3 break-words font-serif text-lg font-semibold text-ink">{targetName}</p><p className="mt-2 text-base leading-relaxed text-ink-secondary">Selected target role requirements.</p></div>
        </div>}
      </div>
    </div>

    <details className="rounded-sm border border-rule bg-sheet">
      <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-3 px-4 py-3 text-base font-medium text-ink">
        <span>Read the skill connections as a list</span>
        <span className="text-[13px] font-normal text-ink-secondary">Accessible map alternative</span>
      </summary>
      <ul aria-label="Skill relationship list" className="space-y-1 border-t border-rule px-4 py-3">
        {nodes.map((node) => <li key={`relation-${node.id}`}><button type="button" onClick={() => setSelectedId(node.id)} className="flex min-h-11 w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-sm px-2 py-1 text-left text-base text-ink-secondary hover:bg-paper" aria-label={`${node.row.top_evidence?.doc_name ?? "No document source"} supports ${node.row.skill} for ${targetName}. Open evidence.`}><span className="flex items-center gap-1"><FileText size={14} aria-hidden="true"/>{node.row.top_evidence?.doc_name ?? "No document source"}</span><ArrowRight size={14} className={node.row.top_evidence ? "text-cobalt" : "invisible"} aria-hidden="true"/><span className="font-semibold text-ink">{node.row.skill}</span><ArrowRight size={14} className="text-cobalt" aria-hidden="true"/><span>{targetName}</span></button></li>)}
      </ul>
    </details>
    <div className="flex flex-wrap gap-2" aria-label="Skill evidence categories">{(Object.keys(VISUAL) as EvidenceGroup[]).map((group) => <Badge variant={group === "Proven" ? "proven" : group === "Partial" ? "estimated" : "gap"} key={group}>{group}: {grouped[group].length}</Badge>)}</div>

    {selected && <div className="rounded-sm border-l-4 bg-sheet p-5" style={{ borderLeftColor: VISUAL[selected.group].color }} role="region" aria-labelledby="selected-evidence-title"><div className="flex items-start justify-between gap-3"><div><Badge variant={selected.group === "Proven" ? "proven" : selected.group === "Partial" ? "estimated" : "gap"}>{selected.group}</Badge><h3 id="selected-evidence-title" className="mt-3 font-serif text-2xl font-medium text-ink">{selected.row.skill}</h3></div><button type="button" onClick={() => setSelectedId(null)} className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-rule text-ink-secondary hover:bg-paper" aria-label="Close skill evidence"><X size={17} aria-hidden="true"/></button></div>{selected.row.top_evidence ? <blockquote className="mt-4 border-l-2 border-proven pl-4 text-base leading-relaxed text-ink"><p>“{selected.row.top_evidence.snippet}”</p><cite className="mt-3 block not-italic text-[13px] text-ink-secondary"><FileText className="mr-1.5 inline" size={14} aria-hidden="true"/>{selected.row.top_evidence.doc_name}</cite></blockquote> : <p className="mt-4 text-base leading-relaxed text-ink-secondary">No source sentence was returned for this skill in {isDemo ? "the sample files" : "your uploads"}. That does not mean you don't have the skill.</p>}<p className="mt-3 text-[13px] text-ink-secondary">{VISUAL[selected.group].description}</p></div>}
  </section>;
}
