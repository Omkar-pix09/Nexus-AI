import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, ChevronDown, Search, Upload } from "lucide-react";
import { api, type DashboardResponse, type DocumentSummary, type RoleSummary } from "../lib/api";
import { useStore } from "../lib/store";
import { pct1 } from "../lib/utils";
import { Badge, Button, ErrorBanner, FolioSheet, LoadingState, RunningHead } from "../components/atlas";
import { SkillEvidenceMap } from "../components/atlas/SkillEvidenceMap";

export default function MySkills() {
  const { target, setTarget, tick, refresh } = useStore();
  const navigate = useNavigate();
  const isDemo = (useLocation().state as { workspace?: string } | null)?.workspace === "demo";
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [documents, setDocuments] = useState<DocumentSummary[]>([]);
  const [roles, setRoles] = useState<RoleSummary[]>([]);
  const [role, setRole] = useState(target);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const workspaceDocuments = documents;

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([api.roles(), api.documents()])
      .then(([nextRoles, nextDocuments]) => {
        if (!active) return;
        setRoles(nextRoles);
        setDocuments(nextDocuments);
      })
      .catch((e: Error) => active && setError(e.message || "Couldn't load your workspace."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [tick]);

  useEffect(() => {
    if (!roles.length || roles.some((item) => item.id === role)) return;
    const nextRole = roles.some((item) => item.id === target) ? target : roles[0].id;
    setRole(nextRole);
  }, [roles, role, target]);

  useEffect(() => {
    if (!role || loading) return;
    let active = true;
    setDashboard(null);
    setError("");
    setLoading(true);
    const request = isDemo
      ? api.graph(role).then((graph) => {
          const skillNodes = (graph.nodes ?? []).filter((node: any) => node.type === "skill");
          const rows = skillNodes.map((node: any) => ({
            skill: node.label,
            category: node.group ?? "Skills",
            weight: node.weight ?? 0,
            level: node.level ?? 0,
            evidence_level: node.evidence_level ?? 0,
            bonus: node.bonus ?? 0,
            evidence_count: node.evidence_count ?? 0,
            gap: Boolean(node.gap),
            source: "",
            formula: "",
            recommended_hours: node.hours_7d ?? 0,
            top_evidence: node.evidence_items?.[0]
              ? {
                  doc_id: node.evidence_items[0].doc_id ?? "",
                  doc_name: node.evidence_items[0].doc_name ?? "Sample document",
                  mentions: node.evidence_items[0].mentions ?? 1,
                  snippet: node.evidence_items[0].snippet ?? node.evidence_items[0].text ?? "",
                }
              : null,
          }));
          return {
            target: role,
            target_name: graph.target_name ?? "Selected role",
            coverage: graph.coverage_now ?? 0,
            coverage_after_7d: graph.coverage_after_7d ?? 0,
            coverage_p10_7d: graph.coverage_after_7d ?? 0,
            coverage_p90_7d: graph.coverage_after_7d ?? 0,
            window_hours: 0,
            efficiency: 1,
            documents: new Set(rows.flatMap((row: any) => row.top_evidence ? [row.top_evidence.doc_name] : [])).size,
            documents_summary: [],
            evidence_links: rows.reduce((sum: number, row: any) => sum + row.evidence_count, 0),
            gaps: rows.filter((row: any) => row.gap).map((row: any) => row.skill),
            all_gap_count: rows.filter((row: any) => row.gap).length,
            open_tasks: 0,
            next_action: { summary: "", skills: [], hours: [], allocations: [] },
            skill_rows: rows,
            coverage_formula: "",
            skill_formula: "",
            disclaimer: "",
            llm_live: false,
          } satisfies DashboardResponse;
        })
      : workspaceDocuments.length > 0
        ? api.dashboard(role)
        : Promise.resolve(null);

    request
      .then((data) => { if (active && data) setDashboard(data); })
      .catch((e: Error) => { if (active) setError(e.message || "Couldn't load skill evidence."); })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, [role, isDemo, workspaceDocuments.length, loading, tick]);

  const skills = useMemo(
    () => (dashboard?.skill_rows ?? []).filter((skill) => skill.skill.toLowerCase().includes(query.trim().toLowerCase())),
    [dashboard, query],
  );
  const evidencedCount = dashboard?.skill_rows.filter((skill) => skill.evidence_count > 0).length ?? 0;
  const gapCount = dashboard?.skill_rows.filter((skill) => skill.gap).length ?? 0;


  const uploadResume = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      await api.upload(file);
      refresh();
      const nextDocuments = await api.documents();
      setDocuments(nextDocuments);
      navigate("/skills", { replace: true, state: null });
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "We couldn't upload that resume.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const groupDefinitions = [
    { name: "More mentions", description: "The API found stronger evidence links; review the source.", variant: "proven" as const },
    { name: "Some mentions", description: "The API found relevant evidence links; review the source.", variant: "estimated" as const },
    { name: "No links found", description: "The API returned no evidence links for this skill.", variant: "gap" as const },
  ];

  return (
    <div className="space-y-7 sm:space-y-9">
      <RunningHead
        left={isDemo ? "DEMO VIEW · SAMPLE FILES" : "WORKSPACE · DOCUMENTS RETURNED BY THE APP"}
        right={`${documents.length} ${documents.length === 1 ? "file" : "files"} listed`}
      />
      {error && <ErrorBanner message={error} onDismiss={() => setError("")} />}

      <header className="atlas-grid-12 items-end gap-y-4">
        <div className="col-span-4 md:col-span-5 lg:col-span-8">
          <Badge variant={isDemo ? "neutral" : "proven"}>
            {isDemo ? "Demo view · sample files" : "Workspace results · source separation unverified"}
          </Badge>
          <h1 className="mt-3 font-serif text-[clamp(2.5rem,5vw,4rem)] font-medium leading-tight tracking-[-0.035em] text-ink">My Skills</h1>
          <p className="mt-2 max-w-[68ch] text-base leading-relaxed text-ink-secondary">
            See what this role asks for, which skills listed documents mention, and where more evidence or practice could help.
          </p>
        </div>
        <label className="col-span-4 flex min-h-11 flex-wrap items-center gap-2 text-[13px] text-ink-secondary md:col-span-3 lg:col-span-4 lg:justify-end">
          Target role
          <select
            className="atlas-select min-w-0 flex-1 lg:max-w-[260px]"
            value={role}
            onChange={(event) => { setRole(event.target.value); if (!isDemo) setTarget(event.target.value); }}
            aria-label="Target role"
          >
            {roles.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}
          </select>
        </label>
        {!isDemo && <p role="note" className="border-l-2 border-gap pl-3 text-base leading-relaxed text-ink-secondary">The backend currently returns a shared document corpus; results are not verified as personal-only.</p>}
        {isDemo && (
          <p role="note" className="col-span-4 border-l-2 border-cobalt pl-3 text-base leading-relaxed text-ink-secondary md:col-span-8 lg:col-span-12">
            This view is labeled as sample data. The backend does not yet verify separation from uploaded documents. <button className="font-medium text-cobalt underline underline-offset-2" onClick={() => navigate("/", { replace: true })}>Back to Home</button>
          </p>
        )}
      </header>

      {loading && <LoadingState label={isDemo ? "Loading sample skills…" : "Checking your workspace…"} />}
      {!loading && !error && !isDemo && workspaceDocuments.length === 0 && (
        <FolioSheet className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-7">
          <div><h2 className="font-serif text-2xl font-semibold text-ink">Start with your own resume</h2><p className="mt-1 text-base text-ink-secondary">Uploaded files are listed here, but the backend does not yet isolate them from sample data for scoring.</p></div>
          <Button variant="primary" loading={uploading} onClick={() => fileRef.current?.click()}><Upload size={16} aria-hidden="true" /> Upload my resume</Button>
          <input ref={fileRef} type="file" accept=".pdf,.md,.txt" className="sr-only" aria-label="Choose your resume" onChange={(event) => uploadResume(event.target.files?.[0])} />
        </FolioSheet>
      )}

      {!loading && !error && isDemo && !dashboard && (
        <FolioSheet className="p-6"><h2 className="font-serif text-2xl text-ink">No sample skills are available</h2><p className="mt-2 text-base text-ink-secondary">The demo needs sample workspace data to show this view. Your personal uploads are not used as a substitute.</p></FolioSheet>
      )}

      {dashboard && (
        <>
          <FolioSheet className="atlas-grid-12 items-end gap-y-4 border-l-4 border-proven p-5 sm:p-7">
            <div className="col-span-4 md:col-span-5 lg:col-span-8">
              <p className="atlas-eyebrow">Skills with evidence links{isDemo ? " in sample files" : " in returned documents"}</p>
              <p className="mt-2 font-serif text-4xl font-medium tracking-tight text-ink"><span className="tabular-nums">{evidencedCount} of {dashboard.skill_rows.length}</span> skills</p>
              <p className="mt-1 text-base text-ink-secondary">Estimated role coverage: <span className="font-semibold text-ink">{pct1(dashboard.coverage)}</span>.</p>
              <p className="mt-2 text-[13px] text-ink-secondary">{gapCount} {gapCount === 1 ? "skill needs" : "skills need"} more evidence or practice.</p>
            </div>
            <div className="col-span-4 flex flex-wrap gap-2 md:col-span-3 lg:col-span-4 lg:justify-end">
              {isDemo ? <Button variant="outline" onClick={() => navigate("/", { replace: true })}>Back to Home</Button> : <>
                <Button variant="outline" onClick={() => navigate("/evidence")}>Ask my documents <ArrowRight size={16} aria-hidden="true" /></Button>
                <Button variant="primary" onClick={() => navigate("/simulate")}>Build my plan <ArrowRight size={16} aria-hidden="true" /></Button>
              </>}
            </div>
          </FolioSheet>

          <div className="atlas-grid-12 items-center gap-y-3">
            <label className="relative col-span-4 min-w-0 md:col-span-5 lg:col-span-4">
              <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
              <input className="atlas-input pl-10" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a skill" aria-label="Find a skill" />
            </label>
            <span className="col-span-4 text-[13px] text-ink-secondary md:col-span-3 lg:col-span-8">
              {skills.length} {skills.length === 1 ? "skill" : "skills"} for {dashboard.target_name}
            </span>
          </div>

          <SkillEvidenceMap rows={skills} targetName={dashboard.target_name} isDemo={isDemo} />

          <section aria-labelledby="skill-groups-title" className="space-y-4">
            <div><p className="atlas-eyebrow">The detail behind the map</p><h2 id="skill-groups-title" className="mt-1 font-serif text-3xl font-medium text-ink">Three evidence groups</h2><p className="mt-1 text-base text-ink-secondary">Evidence links can suggest a match; they do not prove what you can do.</p></div>
            <div className="atlas-grid-12 gap-y-6">
              {groupDefinitions.map((group) => {
                const groupedSkills = skills.filter((skill) => group.name === "No links found"
                  ? skill.evidence_count === 0
                  : group.name === "More mentions"
                    ? !isDemo && skill.evidence_count > 0 && skill.evidence_level >= 0.5
                    : skill.evidence_count > 0 && (isDemo || skill.evidence_level < 0.5));
                return (
                  <section key={group.name} className="col-span-4 min-w-0 border-t-2 border-rule pt-4" aria-labelledby={`skill-group-${group.name.toLowerCase()}`}>
                    <header className="mb-3 flex items-start justify-between gap-3">
                      <div><h3 id={`skill-group-${group.name.toLowerCase()}`} className="font-serif text-2xl font-medium text-ink">{group.name}</h3><p className="mt-1 text-[13px] text-ink-secondary">{group.description}</p></div>
                      <Badge variant={group.variant}>{groupedSkills.length}</Badge>
                    </header>
                    {groupedSkills.length ? (
                      <ul className="divide-y divide-rule border-y border-rule">
                                {groupedSkills.map((skill) => (
                          <li key={skill.skill} className="py-2">
                            <details>
                              <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-3 py-2 text-left text-base font-medium text-ink">
                                <span className="break-words">{skill.skill}</span>
                                <ChevronDown size={17} className="shrink-0 text-ink-secondary" aria-hidden="true" />
                              </summary>
                              <div className="space-y-3 pb-2 pt-1">
                                {skill.top_evidence
                                  ? <blockquote className="border-l-2 border-proven pl-4 text-base leading-relaxed text-ink-secondary">“{skill.top_evidence.snippet}”<cite className="mt-2 block text-[13px] not-italic">{skill.top_evidence.doc_name}</cite></blockquote>
                                  : <p className="text-base text-ink-secondary">No supporting sentence was returned for this skill.</p>}
                                <p className="text-[13px] text-ink-secondary">A source mention can help explain a match; it cannot prove your skill level or ability.</p>
                              </div>
                            </details>
                          </li>
                        ))}
                      </ul>
                    ) : <p className="border-y border-rule py-4 text-base text-ink-secondary">No {group.name.toLowerCase()} skills for the current results.</p>}
                  </section>
                );
              })}
            </div>
          </section>

          <details className="rounded-sm border border-rule bg-sheet">
            <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-3 px-4 py-3 text-base font-medium text-ink"><span>How is this calculated?</span><ChevronDown size={16} className="text-ink-muted" aria-hidden="true" /></summary>
            <div className="space-y-3 border-t border-rule px-4 py-4 text-base leading-relaxed text-ink-secondary"><p>We compare this role's skills with mentions in the documents listed for the active workspace. Each skill's status uses the skill level and evidence links returned by the API; a source mention helps explain a match but cannot establish your level or ability.</p><p>“No evidence yet” means no supporting mention was found. It does not mean you lack the skill. Coverage is the role-weighted estimate returned by the service.</p><p>The backend currently returns a shared document corpus. Demo labels do not establish data separation; do not treat these as personal-only scores.</p></div>
          </details>
          {!isDemo && <p className="text-[13px] text-ink-secondary">This is a guide to documented skills, not a prediction of hiring.</p>}
        </>
      )}
    </div>
  );
}
