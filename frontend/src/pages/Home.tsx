import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Check, ChevronDown, FileText, Upload, X } from "lucide-react";
import { api, type DashboardResponse, type DocumentSummary, type RoleSummary } from "../lib/api";
import { useStore } from "../lib/store";
import { cn, pct1 } from "../lib/utils";
import { Button, ErrorBanner, FolioSheet, LoadingState, RunningHead } from "../components/atlas";

const STEPS = ["Upload your resume", "Choose a target role", "See strengths and gaps", "Choose a study plan"];

export default function Home() {
  const { target, setTarget, tick, refresh } = useStore();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [roles, setRoles] = useState<RoleSummary[]>([]);
  const [documents, setDocuments] = useState<DocumentSummary[]>([]);
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let alive = true;
    Promise.all([api.roles(), api.documents()]).then(([nextRoles, nextDocuments]) => {
      if (!alive) return;
      setRoles(nextRoles);
      setDocuments(nextDocuments.filter((document) => !/^(sample_|jd_)/i.test(document.name)));
      if (nextRoles.length && !nextRoles.some((role) => role.id === target)) setTarget(nextRoles[0].id);
    }).catch((e: Error) => alive && setError(e.message || "Couldn't load your workspace."));
    return () => { alive = false; };
  }, [tick, target, setTarget]);

  useEffect(() => {
    if (!target || documents.length === 0) { setDashboard(null); return; }
    let alive = true;
    api.dashboard(target).then((data) => alive && setDashboard(data)).catch((e: Error) => alive && setError(e.message));
    return () => { alive = false; };
  }, [target, tick, documents.length]);


  const firstRunStep = documents.length === 0 ? 0 : !target ? 1 : dashboard ? 3 : 2;

  const uploadResume = async (file?: File) => {
    if (!file) return;
    setError(""); setNotice(""); setUploading(true);
    try {
      const result = await api.upload(file) as { person_mismatch?: boolean; warning?: string };
      if (result.person_mismatch) setNotice(result.warning || "This resume may belong to someone else. Check the file before using it in your results.");
      else setNotice(`“${file.name}” was uploaded. Workspace ownership checks are not available yet.`);
      refresh();
      const next = await api.documents();
      setDocuments(next.filter((document) => !/^(sample_|jd_)/i.test(document.name)));
    } catch (e: unknown) { setError(e instanceof Error ? e.message : "We couldn't upload that resume."); }
    finally { setUploading(false); if (fileRef.current) fileRef.current.value = ""; }
  };

  const removeDocument = async (document: DocumentSummary) => {
    setRemoving(document.id); setError(""); setNotice("");
    try {
      await api.removeDoc(document.id);
      setDocuments((current) => current.filter((item) => item.id !== document.id));
      setDashboard(null); refresh(); setNotice(`“${document.name}” was removed from My workspace.`);
    } catch (e: unknown) { setError(e instanceof Error ? e.message : "We couldn't remove that file."); }
    finally { setRemoving(""); }
  };

  return (
    <div className="space-y-7 sm:space-y-9">
      <RunningHead left="NEXUS AI · YOUR WORKSPACE" right="A clearer next step for your career" />
      {error && <ErrorBanner message={error} onDismiss={() => setError("")} />}
      {notice && <div role="status" className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-cobalt-rule bg-cobalt-soft px-4 py-3 text-sm text-ink"><span>{notice}</span><button type="button" aria-label="Dismiss message" onClick={() => setNotice("")} className="rounded-sm p-1 hover:bg-sheet"><X size={16} /></button></div>}

      <section className="atlas-grid-12 items-center gap-y-8" aria-labelledby="home-title">
        <div className="col-span-4 space-y-5 md:col-span-5 lg:col-span-7">
          <p className="atlas-eyebrow text-cobalt">Your skills, backed by your own experience</p>
          <h1 id="home-title" className="max-w-[760px] font-serif text-[clamp(2.3rem,5.6vw,4.5rem)] font-medium leading-[1.03] tracking-[-0.04em] text-ink">Upload your resume, see which job skills you can prove, and get a study plan.</h1>
          <p className="max-w-[58ch] text-base leading-relaxed text-ink-secondary">NEXUS connects a role's skills to evidence in your documents, then helps you decide what to learn next. Your experience stays yours; unsupported claims stay visible as gaps.</p>
          <div className="flex flex-wrap gap-3">
            <Button variant="primary" size="lg" loading={uploading} onClick={() => fileRef.current?.click()}><Upload size={16} aria-hidden="true" /> Upload my resume</Button>
            <Button variant="outline" size="lg" onClick={() => navigate("/skills", { state: { workspace: "demo" } })}>Try the demo <ArrowRight size={16} aria-hidden="true" /></Button>
            <input ref={fileRef} className="sr-only" type="file" accept=".pdf,.md,.txt" aria-label="Choose a resume file to upload" onChange={(event) => uploadResume(event.target.files?.[0])} />
          </div>
          <p className="max-w-[65ch] text-[13px] leading-relaxed text-ink-muted">This is a guide to your documented skills—not a prediction of whether you'll get hired.</p>
        </div>

        <FolioSheet className="col-span-4 overflow-hidden border-t-4 border-cobalt p-5 sm:p-6 md:col-span-3 lg:col-span-5">
          <div className="flex items-center justify-between gap-3 border-b border-rule pb-4">
            <div><p className="atlas-eyebrow">Get started</p><h2 className="mt-1 text-lg font-semibold text-ink">Four steps to a focused plan</h2></div>
            <span className="rounded-sm border border-rule bg-paper px-2 py-1 font-mono text-[13px] text-ink-secondary">{Math.min(firstRunStep + 1, 4)} of 4</span>
          </div>
          <ol className="mt-5 space-y-0" aria-label="Your four-step journey">
            {STEPS.map((label, index) => {
              const completed = index < firstRunStep;
              const current = index === firstRunStep;
              return <li key={label} aria-current={current ? "step" : undefined} className="relative flex min-h-12 items-start gap-3 pb-4 last:pb-0">
                {index < STEPS.length - 1 && <span aria-hidden="true" className={cn("absolute left-[13px] top-7 h-[calc(100%-8px)] w-px", completed ? "bg-cobalt" : "bg-rule")} />}
                <span className={cn("relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-[13px]",  completed ? "border-cobalt bg-cobalt text-sheet" : current ? "border-cobalt bg-cobalt-soft font-semibold text-cobalt" : "border-rule-strong bg-sheet text-ink-muted")}>{completed ? <Check size={14} aria-hidden="true" /> : index + 1}</span>
                <span className={cn("pt-1 text-base", current ? "font-semibold text-ink" : completed ? "text-ink-secondary" : "text-ink-muted")}>{label}{current && <span className="ml-2 text-[13px] font-normal text-cobalt">Up next</span>}</span>
              </li>;
            })}
          </ol>
          {documents.length > 0 && dashboard && <div className="mt-5 border-t border-rule pt-4"><p className="font-sans text-[13px] text-ink-secondary">{dashboard.skill_rows.filter((row) => row.evidence_count > 0).length} of {dashboard.skill_rows.length} skills with document evidence</p><Button className="mt-3 w-full" variant="outline" onClick={() => navigate("/skills")}>See my skills <ArrowRight size={14} aria-hidden="true" /></Button></div>}
        </FolioSheet>
      </section>

      <div className="atlas-grid-12" aria-label="How NEXUS works">
        {[
          ["01", "Start with your documents", "Add your resume and project files. Your uploads stay separate from the sample demo."],
          ["02", "See evidence, not guesses", "Choose a role to see skills supported by your files—and the skills with no evidence yet."],
          ["03", "Turn gaps into a plan", "Pick a realistic learning schedule that focuses on the role you chose."],
        ].map(([number, title, description]) => <FolioSheet key={number} className="p-5 md:col-span-2 lg:col-span-4"><p className="font-mono text-[13px] text-cobalt">{number}</p><h2 className="mt-3 text-lg font-semibold text-ink">{title}</h2><p className="mt-2 text-base leading-relaxed text-ink-secondary">{description}</p></FolioSheet>)}
      </div>

      <section aria-labelledby="workspace-title" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="atlas-eyebrow">Separate by design</p><h2 id="workspace-title" className="mt-1 font-serif text-3xl font-medium text-ink">Your files, your evidence</h2></div><Link to="/skills" className="inline-flex min-h-11 items-center gap-1 text-base font-medium text-cobalt underline-offset-4 hover:underline">Go to My Skills <ArrowRight size={14} aria-hidden="true" /></Link></div>
        <div className="grid gap-4 lg:grid-cols-2">
          <FolioSheet className="p-5 sm:p-6"><div className="flex items-start justify-between gap-3"><div><p className="atlas-eyebrow">My workspace</p><h3 className="mt-1 text-xl font-semibold text-ink">Your uploads only</h3></div><FileText size={18} className="text-cobalt" aria-hidden="true" /></div><p className="mt-2 text-base text-ink-secondary">Only the files listed here count toward your personal skill evidence.</p>
            {documents.length ? <ul className="mt-4 divide-y divide-rule">{documents.map((document) => <li key={document.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><span className="flex min-w-0 items-center gap-2 text-base font-medium text-ink"><FileText size={15} className="shrink-0 text-ink-muted" aria-hidden="true" /><span className="truncate">{document.name}</span></span><button type="button" disabled={removing === document.id} onClick={() => removeDocument(document)} className="inline-flex min-h-11 items-center gap-1.5 rounded-sm px-3 text-[13px] font-medium text-gap transition-colors hover:bg-gap-soft disabled:opacity-50" aria-label={`Remove ${document.name}`}><X size={14} aria-hidden="true" />{removing === document.id ? "Removing…" : "Remove"}</button></li>)}</ul> : <div className="mt-4 rounded-sm border border-dashed border-rule-strong bg-paper px-4 py-4"><p className="text-base font-semibold text-ink">No personal files yet</p><p className="mt-1 text-base text-ink-secondary">Upload your resume to start building your own evidence.</p><Button className="mt-3" size="sm" variant="outline" loading={uploading} onClick={() => fileRef.current?.click()}><Upload size={14} aria-hidden="true" /> Upload my resume</Button></div>}
          </FolioSheet>
          <FolioSheet className="border-dashed p-5 sm:p-6"><p className="atlas-eyebrow">Demo workspace</p><h3 className="mt-1 text-xl font-semibold text-ink">Explore with sample files</h3><p className="mt-2 text-base leading-relaxed text-ink-secondary">See example skills and a sample plan before you add any files. Demo files never appear in My workspace or count toward your personal results.</p><Button className="mt-4" variant="outline" onClick={() => navigate("/skills", { state: { workspace: "demo" } })}>Explore demo skills <ArrowRight size={14} aria-hidden="true" /></Button></FolioSheet>
        </div>
      </section>

      {dashboard && documents.length > 0 && <section aria-label="Your current role"><FolioSheet className="flex flex-wrap items-center justify-between gap-4 p-5"><div><p className="atlas-eyebrow">My current role</p><p className="mt-1 text-lg font-semibold text-ink">{dashboard.target_name}</p><p className="mt-1 text-base text-ink-secondary">Current API result: evidence links for {dashboard.skill_rows.filter((row) => row.evidence_count > 0).length} of {dashboard.skill_rows.length} skills. <span className="font-mono">{pct1(dashboard.coverage)}</span> estimated coverage.</p></div><label className="flex min-h-11 items-center gap-2 text-[13px] font-medium text-ink-secondary">Change role <span className="sr-only">for your skills review</span><span className="relative"><select value={target} onChange={(event) => setTarget(event.target.value)} className="atlas-select min-w-48 appearance-none pr-8" aria-label="Choose your target role">{roles.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}</select><ChevronDown size={14} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true" /></span></label></FolioSheet></section>}

      {documents.length > 0 && !dashboard && !error && <LoadingState label="Checking documents against this role…" />}
      {documents.length > 0 && error && <p role="note" className="text-[13px] text-ink-secondary">Skill counts are unavailable until the workspace and evidence checks complete. No score is shown.</p>}
    </div>
  );
}
