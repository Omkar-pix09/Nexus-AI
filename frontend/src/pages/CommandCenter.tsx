import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as Collapsible from "@radix-ui/react-collapsible";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Plus,
  Send,
  Trash2,
  Upload,
} from "lucide-react";
import {
  api,
  type DashboardResponse,
  type SuggestionItem,
  type TaskRecord,
  type TimelineEvent,
} from "../lib/api";
import { useStore } from "../lib/store";
import { useVoiceEngine } from "../hooks/useVoiceEngine";
import { cn, fmtHours, formatEventPayload, formatRelativeTime, pct, pct1 } from "../lib/utils";
import {
  Badge,
  BulletBar,
  Button,
  CitationRef,
  CoverageBar,
  EmptyState,
  ErrorBanner,
  FolioSheet,
  KpiLedger,
  LoadingState,
  RunningHead,
  SectionHeading,
  SkeletonLines,
  StatusDot,
  type CitationNote,
} from "../components/atlas";
import { VoiceIndicator } from "../components/VoiceIndicator";

const VOICE_STATUS: Record<string, string> = {
  idle: "Ready · Hold Space or click the mic, or type below.",
  listening: "Listening… speak naturally.",
  thinking: "Checking your indexed documents and formulas…",
  speaking: "Reading reply aloud — speak or press Escape to stop.",
  interrupted: "Interrupted — ready for your next command.",
  error: "Voice unavailable — type your command instead.",
};

export default function CommandCenter() {
  const { target, tick, refresh } = useStore();
  const navigate = useNavigate();

  const [d, setD] = useState<DashboardResponse | null>(null);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [suggestions, setSuggestions] = useState<SuggestionItem[]>([]);

  const [loadErr, setLoadErr] = useState("");
  const [actionErr, setActionErr] = useState("");
  const [notice, setNotice] = useState("");
  const [uploading, setUploading] = useState(false);

  const [activeCite, setActiveCite] = useState<number>(1);
  const [expandedSkill, setExpandedSkill] = useState<string | null>(null);
  const [showAllSkills, setShowAllSkills] = useState(false);
  const [mobileNotesOpen, setMobileNotesOpen] = useState(false);

  // Task form state
  const [taskTitle, setTaskTitle] = useState("");
  const [taskSkill, setTaskSkill] = useState("");
  const [taskHours, setTaskHours] = useState("3");
  const [addingTask, setAddingTask] = useState(false);

  // Voice & command state
  const [cmdText, setCmdText] = useState("");
  const [cmdBusy, setCmdBusy] = useState(false);
  const [lastExchange, setLastExchange] = useState<{
    role: "you" | "assistant";
    text: string;
    intent?: string;
    navigate?: string | null;
    data?: unknown;
  } | null>(null);

  const fileRef = useRef<HTMLInputElement>(null);
  const voiceRef = useRef<ReturnType<typeof useVoiceEngine> | null>(null);

  const loadData = useCallback(() => {
    setLoadErr("");
    Promise.all([
      api.dashboard(target),
      api.tasks(),
      api.timeline(),
      api.suggestions(target),
    ])
      .then(([dash, tsk, tl, sug]) => {
        setD(dash);
        setTasks(tsk);
        setTimeline(tl);
        setSuggestions(sug.suggestions);
        setTaskSkill((s) => s || dash.next_action.skills[0] || dash.skill_rows[0]?.skill || "");
      })
      .catch((e: Error) => setLoadErr(e.message || "Could not load Command Center data."));
  }, [target]);

  useEffect(() => {
    loadData();
  }, [loadData, tick]);

  const runCommand = useCallback(
    async (raw: string) => {
      const q = raw.trim();
      if (!q) return;
      setCmdText("");
      setActionErr("");
      setCmdBusy(true);
      setLastExchange({ role: "you", text: q });
      voiceRef.current?.setThinking({ name: "Assistant", role: "Evidence query", state: "thinking" });
      try {
        const res = await api.command(q, target);
        setLastExchange({
          role: "assistant",
          text: res.reply,
          intent: res.intent,
          navigate: res.navigate,
          data: res,
        });
        voiceRef.current?.speak(res.reply, {
          name: "Assistant",
          role: "Evidence-grounded reply",
          state: "nominal",
        });
        if (res.intent === "progress") refresh();
      } catch (e: unknown) {
        setActionErr(e instanceof Error ? e.message : "Command failed.");
        voiceRef.current?.setError();
      } finally {
        setCmdBusy(false);
      }
    },
    [target, refresh],
  );

  const voice = useVoiceEngine({
    onFinalTranscript: runCommand,
  });
  voiceRef.current = voice;

  // Keyboard shortcuts: Space push-to-talk (when not typing in a field), Escape barge-in
  useEffect(() => {
    let holding = false;
    const onDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select" || tag === "button") return;
      if (e.code === "Space" && !e.repeat && !holding) {
        e.preventDefault();
        holding = true;
        voiceRef.current?.startListening();
      } else if (e.key === "Escape" && voiceRef.current?.orbState === "speaking") {
        e.preventDefault();
        voiceRef.current?.interrupt();
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.code === "Space" && holding) {
        holding = false;
        voiceRef.current?.stopListening();
      }
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, []);

  const marginNotes = useMemo<CitationNote[]>(() => {
    if (!d) return [];
    const docNames = d.documents_summary.map((x) => `${x.name} (${x.n_chunks})`).join(", ");
    return [
      {
        id: 1,
        title: "Coverage formula",
        detail: `Weighted average of estimated skill levels across required skills: ${d.coverage_formula}.`,
        source: "backend/app/services/simulator.py · coverage()",
      },
      {
        id: 2,
        title: "Gap threshold",
        detail: "A required skill is marked as a gap when role weight >= 0.50 and estimated level < 0.50.",
        source: "backend/app/services/graph.py · build()",
      },
      {
        id: 3,
        title: `Indexed corpus (${d.documents} docs)`,
        detail: docNames || "No documents indexed yet. Upload PDF, MD, or TXT files.",
        source: "SQLite · documents & chunks tables",
      },
      {
        id: 4,
        title: "7-day study window",
        detail: `Greedy marginal-gain allocation over 7 days x 3 h/day x ${Math.round(d.efficiency * 100)}% efficiency = ${d.window_hours} productive hours.`,
        source: "backend/app/services/simulator.py · optimise()",
      },
      {
        id: 5,
        title: "Skill level heuristic",
        detail: `Estimated from own documents only (resume, project, notes) — never job descriptions: ${d.skill_formula}.`,
        source: "backend/app/services/skills.py · levels()",
      },
    ];
  }, [d]);

  const handleUpload = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    setActionErr("");
    setNotice("");
    try {
      await api.upload(file);
      setNotice(`Indexed "${file.name}". Skill levels and citations refreshed.`);
      refresh();
    } catch (e: unknown) {
      setActionErr(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleAddTask = async (title: string, skill: string, hours: number) => {
    if (!title.trim() || !skill.trim()) {
      setActionErr("Enter both a task title and a valid skill name.");
      return;
    }
    setAddingTask(true);
    setActionErr("");
    setNotice("");
    try {
      await api.addTask(title.trim(), skill.trim(), hours > 0 ? hours : 2);
      setTaskTitle("");
      setNotice(`Added task for ${skill.trim()}.`);
      refresh();
    } catch (e: unknown) {
      setActionErr(e instanceof Error ? e.message : "Could not add task.");
    } finally {
      setAddingTask(false);
    }
  };

  const handleAdoptWeek = async () => {
    if (!d || d.next_action.allocations.length === 0) return;
    setAddingTask(true);
    setActionErr("");
    try {
      const top = d.next_action.allocations.slice(0, 3);
      for (const a of top) {
        await api.addTask(`Weekly focus: ${a.skill}`, a.skill, Math.max(1, Math.round(a.hours)));
      }
      setNotice(`Added ${top.length} tasks from the 7-day calculated allocation.`);
      refresh();
    } catch (e: unknown) {
      setActionErr(e instanceof Error ? e.message : "Failed to adopt weekly plan.");
    } finally {
      setAddingTask(false);
    }
  };

  const handleCompleteTask = async (id: string) => {
    setActionErr("");
    try {
      await api.completeTask(id);
      refresh();
    } catch (e: unknown) {
      setActionErr(e instanceof Error ? e.message : "Could not complete task.");
    }
  };

  const handleDeleteTask = async (id: string) => {
    setActionErr("");
    try {
      await api.deleteTask(id);
      refresh();
    } catch (e: unknown) {
      setActionErr(e instanceof Error ? e.message : "Could not remove task.");
    }
  };

  if (loadErr) {
    return (
      <div className="space-y-4">
        <RunningHead left="Plate 01 · Command Center" />
        <ErrorBanner message={loadErr} onRetry={loadData} />
      </div>
    );
  }

  if (!d) {
    return (
      <div className="space-y-6">
        <RunningHead left="Plate 01 · Command Center" right="Loading data…" />
        <SkeletonLines rows={3} className="max-w-xl" />
        <LoadingState label="Loading dashboard metrics, skill evidence, and tasks…" />
      </div>
    );
  }

  const hasSampleDocs = d.documents_summary.some((doc) => doc.name.startsWith("sample_") || doc.name.startsWith("jd_"));
  const visibleRows = showAllSkills ? d.skill_rows : d.skill_rows.slice(0, 8);

  return (
    <div className="space-y-6">
      <RunningHead
        left="Plate 01 · Command Center"
        right={
          <span className="flex items-center gap-2">
            <span>Target: {d.target_name}</span>
            {hasSampleDocs && <Badge variant="neutral">Includes Sample Data</Badge>}
          </span>
        }
      />

      {actionErr && (
        <ErrorBanner message={actionErr} onDismiss={() => setActionErr("")} />
      )}
      {notice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-sm border border-cobalt-rule bg-cobalt-soft px-4 py-2.5 text-[13px] text-ink"
        >
          <span>{notice}</span>
          <Button size="xs" variant="ghost" onClick={() => setNotice("")}>
            Dismiss
          </Button>
        </div>
      )}

      {/* Asymmetric editorial spread: Primary Plate + Margin-Note Citation Rail */}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px] xl:items-start">
        {/* LEFT: Primary Plate */}
        <div className="min-w-0 space-y-7">
          {/* Editorial Headline */}
          <header className="space-y-2.5">
            <h1 className="font-serif text-[clamp(1.85rem,3vw,2.6rem)] font-medium leading-[1.08] tracking-[-0.025em] text-ink">
              Your evidence covers{" "}
              <span className="italic font-normal text-cobalt tabular-nums">
                {pct1(d.coverage)}
              </span>{" "}
              of this role.
              <CitationRef
                id={1}
                active={activeCite === 1}
                note={marginNotes[0]}
                onClick={() => setActiveCite(1)}
              />
            </h1>
            <p className="max-w-[64ch] text-[14.5px] leading-relaxed text-ink-secondary">
              Skill levels are estimated strictly from your own uploaded resumes, projects, and notes — never job descriptions. Coverage tracks documented skill match, not hiring probability.
            </p>
          </header>

          {/* Unified Coverage Plate (no repeated card grid) */}
          <FolioSheet className="overflow-hidden">
            <div className="flex flex-wrap items-end justify-between gap-4 px-5 pt-5 pb-4">
              <div>
                <div className="mb-1.5 flex items-center gap-2">
                  <span className="atlas-eyebrow">Estimated skill coverage</span>
                  <Badge variant="estimated">Estimated</Badge>
                </div>
                <div className="font-mono text-4xl font-medium leading-none tracking-[-0.03em] text-ink tabular-nums">
                  {pct1(d.coverage)}
                </div>
              </div>
              <div className="text-left sm:text-right">
                <div className="mb-1 flex items-center gap-1.5 sm:justify-end">
                  <span className="atlas-eyebrow">7-day calculated potential</span>
                  <Badge variant="calculated">Calculated</Badge>
                </div>
                <div className="font-mono text-sm text-ink-secondary tabular-nums">
                  {pct1(d.coverage_after_7d)} · range {pct(d.coverage_p10_7d)}–{pct(d.coverage_p90_7d)}
                  <CitationRef
                    id={4}
                    active={activeCite === 4}
                    note={marginNotes[3]}
                    onClick={() => setActiveCite(4)}
                  />
                </div>
              </div>
            </div>

            <div className="px-5 pb-5">
              <CoverageBar
                value={d.coverage}
                projected={d.coverage_after_7d}
                low={d.coverage_p10_7d}
                high={d.coverage_p90_7d}
              />
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-ink-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <i className="inline-block h-2.5 w-2.5 rounded-[2px] bg-cobalt" aria-hidden="true" />
                  Current evidence ({pct1(d.coverage)}, est.)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <i className="inline-block h-2.5 w-2.5 rounded-[2px] border border-dashed border-cobalt atlas-hatch" aria-hidden="true" />
                  7-day window ({d.window_hours}h, calc. · p10–p90 est.)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <i className="inline-block h-2.5 w-2.5 rounded-[2px] bg-gap" aria-hidden="true" />
                  Critical gap below 50%
                </span>
              </div>
            </div>

            <KpiLedger
              items={[
                {
                  label: (
                    <>
                      Critical gaps
                      <CitationRef id={2} active={activeCite === 2} note={marginNotes[1]} onClick={() => setActiveCite(2)} />
                    </>
                  ),
                  value: d.all_gap_count,
                  sub: "weight >= 0.5, level < 50%",
                  isGap: d.all_gap_count > 0,
                },
                {
                  label: (
                    <>
                      Docs indexed
                      <CitationRef id={3} active={activeCite === 3} note={marginNotes[2]} onClick={() => setActiveCite(3)} />
                    </>
                  ),
                  value: d.documents,
                  sub: `${d.evidence_links} skill evidence links`,
                },
                {
                  label: "Open tasks",
                  value: d.open_tasks,
                  sub: "completing raises skill bonus",
                },
                {
                  label: "7-day budget",
                  value: `${d.window_hours}h`,
                  sub: `7d x 3h x ${Math.round(d.efficiency * 100)}% eff.`,
                },
              ]}
            />
          </FolioSheet>

          {/* Voice & Prompt Bar (grounded, light-mode, zero sci-fi personas) */}
          <FolioSheet className="p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-medium text-ink">
                <StatusDot
                  tone={
                    voice.orbState === "error" || voice.orbState === "interrupted"
                      ? "gap"
                      : voice.orbState === "idle"
                        ? "neutral"
                        : "cobalt"
                  }
                  pulse={voice.orbState === "listening" || voice.orbState === "thinking"}
                />
                <span>Voice &amp; text command</span>
              </div>
              <span className="font-mono text-[10.5px] text-ink-muted">
                {VOICE_STATUS[voice.orbState] ?? VOICE_STATUS.idle}
              </span>
            </div>

            {voice.micPermissionDenied && (
              <ErrorBanner
                message="Microphone access was denied. Text commands below still have full access to your documents and simulator."
              />
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                runCommand(cmdText);
              }}
              className="flex items-center gap-3"
            >
              <VoiceIndicator
                size="sm"
                state={voice.orbState}
                audioLevel={voice.audioLevel}
                ariaLabel={
                  voice.orbState === "listening"
                    ? "Stop listening"
                    : voice.orbState === "speaking"
                      ? "Stop speaking"
                      : "Start voice input"
                }
                onClick={() => {
                  if (voice.orbState === "speaking") voice.interrupt();
                  else voice.toggleListening();
                }}
              />
              <input
                value={cmdText}
                onChange={(e) => setCmdText(e.target.value)}
                placeholder="Ask your documents or simulate: “Plan 30 days focusing on LLMs”"
                aria-label="Voice or text command input"
                className="atlas-input flex-1 min-w-0"
              />
              <Button type="submit" variant="primary" size="md" loading={cmdBusy} aria-label="Run command">
                <Send size={14} />
                <span className="hidden sm:inline">Run</span>
              </Button>
            </form>

            {voice.orbState === "listening" && (
              <p className="rounded-sm border border-dashed border-cobalt-rule bg-cobalt-soft/50 px-3 py-2 text-[13px] italic text-ink-secondary" aria-live="polite">
                {voice.transcript || "Listening for speech…"}
              </p>
            )}

            {lastExchange && (
              <div
                aria-live="polite"
                className={cn(
                  "rounded-sm border px-3.5 py-2.5 text-[13px] leading-relaxed",
                  lastExchange.role === "you"
                    ? "border-cobalt-rule bg-cobalt-soft/60 text-ink"
                    : "border-rule bg-paper text-ink",
                )}
              >
                <div className="mb-1 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                  <span>{lastExchange.role === "you" ? "You asked" : "API response"}</span>
                  {lastExchange.intent && <Badge variant="calculated">{lastExchange.intent}</Badge>}
                </div>
                <p>{lastExchange.text}</p>
                {lastExchange.navigate && (
                  <button
                    type="button"
                    onClick={() => navigate(lastExchange.navigate!, { state: { command: lastExchange.data } })}
                    className="mt-1.5 inline-flex items-center gap-1 font-mono text-[11px] font-medium text-cobalt underline underline-offset-4 hover:text-cobalt-hover"
                  >
                    Open {lastExchange.navigate.replace("/", "") || "home"}
                    <ArrowRight size={12} aria-hidden="true" />
                  </button>
                )}
              </div>
            )}

            {suggestions.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {suggestions.slice(0, 4).map((s) => (
                  <button
                    key={s.prompt}
                    type="button"
                    onClick={() => runCommand(s.prompt)}
                    title={s.source}
                    className="rounded-sm border border-rule-strong bg-paper px-2.5 py-1 text-xs text-ink-secondary transition-colors hover:border-cobalt hover:bg-cobalt-soft/50 hover:text-cobalt"
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            )}
          </FolioSheet>

          {/* 7-Day Recommended Focus & Skill Ledger */}
          <section className="space-y-3" aria-label="Skill coverage ledger">
            <SectionHeading
              title={
                <>
                  Skill matrix &amp; gap ledger
                  <CitationRef id={5} active={activeCite === 5} note={marginNotes[4]} onClick={() => setActiveCite(5)} />
                </>
              }
              meta={
                <Button size="xs" variant="outline" onClick={() => navigate("/simulate")}>
                  Simulation Lab
                  <ArrowRight size={12} aria-hidden="true" />
                </Button>
              }
            />

            <FolioSheet className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] border-collapse text-[13px]">
                  <thead>
                    <tr className="border-b border-ink bg-margin/70 text-left font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted">
                      <th className="px-4 py-2.5 font-medium">Skill</th>
                      <th className="px-3 py-2.5 font-medium">Weight</th>
                      <th className="px-3 py-2.5 font-medium w-[170px]">Evidence vs 50%</th>
                      <th className="px-3 py-2.5 font-medium">7d rec.</th>
                      <th className="px-4 py-2.5 font-medium text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleRows.map((row) => {
                      const isOpen = expandedSkill === row.skill;
                      return (
                        <React.Fragment key={row.skill}>
                          <tr
                            onClick={() => setExpandedSkill(isOpen ? null : row.skill)}
                            className={cn(
                              "cursor-pointer border-b border-rule transition-colors hover:bg-paper",
                              isOpen && "bg-cobalt-soft/45",
                            )}
                          >
                            <td className="px-4 py-2.5 font-medium text-ink">
                              <div className="flex items-center gap-2">
                                {isOpen ? (
                                  <ChevronUp size={13} className="text-cobalt shrink-0" aria-hidden="true" />
                                ) : (
                                  <ChevronDown size={13} className="text-ink-muted shrink-0" aria-hidden="true" />
                                )}
                                <span>{row.skill}</span>
                              </div>
                            </td>
                            <td className="px-3 py-2.5 font-mono text-xs text-ink-secondary tabular-nums">
                              {row.weight.toFixed(2)}
                            </td>
                            <td className="px-3 py-2.5">
                              <BulletBar value={row.level} gap={row.gap} />
                            </td>
                            <td className="px-3 py-2.5 font-mono text-xs text-ink tabular-nums">
                              {row.recommended_hours > 0 ? fmtHours(row.recommended_hours) : "—"}
                            </td>
                            <td className="px-4 py-2.5 text-right">
                              {row.gap ? (
                                <Badge variant="gap">Gap · {pct(row.level)}</Badge>
                              ) : (
                                <Badge variant="estimated">Est · {pct(row.level)}</Badge>
                              )}
                            </td>
                          </tr>
                          {isOpen && (
                            <tr className="border-b border-rule bg-paper">
                              <td colSpan={5} className="px-6 py-3 text-xs leading-relaxed text-ink-secondary">
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                  <div className="space-y-1 max-w-[65ch]">
                                    <p>
                                      <strong className="text-ink">Source:</strong> {row.source}
                                    </p>
                                    {row.top_evidence ? (
                                      <p className="border-l-2 border-cobalt-rule pl-2.5 italic">
                                        “{row.top_evidence.snippet}” —{" "}
                                        <span className="font-mono not-italic text-ink-muted">
                                          {row.top_evidence.doc_name} ({row.top_evidence.mentions} mention{row.top_evidence.mentions === 1 ? "" : "s"})
                                        </span>
                                      </p>
                                    ) : (
                                      <p className="text-ink-muted">
                                        No mentions in your uploaded resumes, projects, or notes yet.
                                      </p>
                                    )}
                                  </div>
                                  <Button
                                    size="xs"
                                    variant="outline"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleAddTask(
                                        `Study ${row.skill}`,
                                        row.skill,
                                        Math.max(1, Math.round(row.recommended_hours || 3)),
                                      );
                                    }}
                                  >
                                    <Plus size={12} /> Add task
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {d.skill_rows.length > 8 && (
                <div className="flex items-center justify-between border-t border-rule bg-paper/60 px-4 py-2 text-xs">
                  <span className="font-mono text-ink-muted">
                    Showing {visibleRows.length} of {d.skill_rows.length} required skills
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAllSkills((v) => !v)}
                    className="font-mono text-[11px] font-medium text-cobalt underline underline-offset-4 hover:text-cobalt-hover"
                  >
                    {showAllSkills ? "Show fewer" : `Show all ${d.skill_rows.length}`}
                  </button>
                </div>
              )}
            </FolioSheet>
          </section>

          {/* Tasks linked to skill map */}
          <section className="space-y-3" aria-label="Tasks">
            <SectionHeading
              title="Tasks linked to your skill map"
              meta={
                d.next_action.allocations.length > 0 && (
                  <Button size="xs" variant="primary" loading={addingTask} onClick={handleAdoptWeek}>
                    Adopt 7-day focus (3 tasks)
                  </Button>
                )
              }
            />

            <FolioSheet className="p-4 space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAddTask(taskTitle, taskSkill, Number(taskHours));
                }}
                className="grid gap-2 sm:grid-cols-[1fr_180px_76px_auto]"
              >
                <input
                  className="atlas-input"
                  placeholder="Task title (e.g. Build RAG eval script)"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  aria-label="Task title"
                />
                <input
                  className="atlas-input"
                  placeholder="Skill (e.g. LLMs)"
                  value={taskSkill}
                  onChange={(e) => setTaskSkill(e.target.value)}
                  aria-label="Skill name"
                  list="atlas-skill-options"
                />
                <datalist id="atlas-skill-options">
                  {d.skill_rows.map((r) => (
                    <option key={r.skill} value={r.skill} />
                  ))}
                </datalist>
                <input
                  type="number"
                  min={0.5}
                  max={40}
                  step={0.5}
                  className="atlas-input font-mono tabular-nums"
                  value={taskHours}
                  onChange={(e) => setTaskHours(e.target.value)}
                  aria-label="Estimated hours"
                />
                <Button type="submit" variant="outline" loading={addingTask}>
                  <Plus size={14} /> Add
                </Button>
              </form>

              {tasks.length === 0 ? (
                <EmptyState
                  title="No tasks yet"
                  description="Adopt the calculated 7-day focus above, add a row from the skill ledger, or adopt a plan in the Simulation Lab. Completing a task recalculates your estimated skill coverage."
                  action={
                    <Button size="sm" variant="outline" onClick={() => navigate("/simulate")}>
                      Open Simulation Lab
                    </Button>
                  }
                />
              ) : (
                <ul className="divide-y divide-rule">
                  {tasks.slice(0, 10).map((t) => (
                    <li key={t.id} className="flex items-center gap-3 py-2.5 text-[13.5px]">
                      <button
                        type="button"
                        disabled={!!t.done}
                        onClick={() => handleCompleteTask(t.id)}
                        aria-label={t.done ? `${t.title} completed` : `Complete ${t.title}`}
                        className="shrink-0 text-ink-secondary hover:text-cobalt disabled:text-cobalt"
                      >
                        {t.done ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                      </button>
                      <span className={cn("min-w-0 flex-1 truncate", t.done && "line-through text-ink-muted")}>
                        {t.title}
                      </span>
                      <span className="hidden sm:inline font-mono text-[11px] text-ink-muted tabular-nums">
                        {t.skill} · {t.hours}h
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteTask(t.id)}
                        aria-label={`Remove ${t.title}`}
                        className="p-1 text-ink-muted hover:text-gap transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </FolioSheet>
          </section>
        </div>

        {/* RIGHT: Pinned Margin-Note Citation Rail (collapsible on < xl) */}
        <aside aria-label="Margin notes, evidence upload, and activity" className="space-y-5 xl:sticky xl:top-6">
          {/* Mobile/tablet collapsible wrapper for citations */}
          <Collapsible.Root open={mobileNotesOpen} onOpenChange={setMobileNotesOpen} className="xl:hidden">
            <Collapsible.Trigger className="flex w-full items-center justify-between rounded-md border border-rule-strong bg-margin px-4 py-3 font-mono text-[11px] uppercase tracking-[0.08em] text-ink">
              <span>Margin Notes &amp; Sources [1–5]</span>
              <ChevronDown
                size={15}
                className={cn("transition-transform", mobileNotesOpen && "rotate-180")}
                aria-hidden="true"
              />
            </Collapsible.Trigger>
            <Collapsible.Content className="mt-2 rounded-md border border-rule bg-margin p-4 space-y-3">
              {marginNotes.map((n) => (
                <article
                  key={n.id}
                  className={cn(
                    "border-l-2 pl-3 text-xs leading-relaxed text-ink-secondary",
                    activeCite === n.id ? "border-cobalt" : "border-rule-strong",
                  )}
                >
                  <p className="font-mono text-[11px] font-semibold text-ink">
                    <span className="text-cobalt">[{n.id}]</span> {n.title}
                  </p>
                  <p className="mt-0.5">{n.detail}</p>
                  <p className="mt-1 font-mono text-[10px] text-ink-muted break-all">{n.source}</p>
                </article>
              ))}
            </Collapsible.Content>
          </Collapsible.Root>

          {/* Desktop always-visible margin rail */}
          <FolioSheet inset className="hidden xl:block p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-rule-strong pb-2.5 font-mono text-[11px] uppercase tracking-[0.1em] text-ink-muted">
              <span>Margin notes</span>
              <span>[1–5]</span>
            </div>
            <div className="space-y-3.5">
              {marginNotes.map((n) => (
                <article
                  key={n.id}
                  onClick={() => setActiveCite(n.id as number)}
                  className={cn(
                    "cursor-pointer border-l-2 pl-3 py-1 text-xs leading-relaxed text-ink-secondary transition-colors",
                    activeCite === n.id
                      ? "border-cobalt bg-cobalt-soft/80 pr-2 rounded-r-sm"
                      : "border-rule-strong hover:border-ink",
                  )}
                >
                  <p className="font-mono text-[11px] font-semibold text-ink">
                    <span className="text-cobalt">[{n.id}]</span> {n.title}
                  </p>
                  <p className="mt-0.5">{n.detail}</p>
                  <p className="mt-1 font-mono text-[10px] text-ink-muted break-all">{n.source}</p>
                </article>
              ))}
            </div>
          </FolioSheet>

          {/* Evidence upload plate */}
          <FolioSheet className="p-4 space-y-2.5 border-dashed border-rule-strong">
            <span className="atlas-eyebrow">Add evidence</span>
            <p className="text-xs leading-relaxed text-ink-secondary">
              Upload PDF, MD, or TXT. Include “resume”, “project”, or “jd” in the filename so it is classified accurately.
            </p>
            <input
              ref={fileRef}
              type="file"
              hidden
              accept=".pdf,.md,.txt"
              onChange={(e) => handleUpload(e.target.files?.[0])}
            />
            <Button
              variant="outline"
              size="sm"
              loading={uploading}
              onClick={() => fileRef.current?.click()}
              className="w-full"
            >
              <Upload size={14} aria-hidden="true" />
              {uploading ? "Indexing document…" : "Upload document"}
            </Button>
          </FolioSheet>

          {/* Memory timeline */}
          <FolioSheet className="p-4 space-y-2.5">
            <div className="flex items-center justify-between border-b border-rule pb-2">
              <span className="atlas-eyebrow">Activity log</span>
              <span className="font-mono text-[10px] text-ink-muted tabular-nums">
                {timeline.length} events
              </span>
            </div>
            {timeline.length === 0 ? (
              <p className="py-2 text-xs text-ink-muted">
                No recorded events yet. Uploads and completed tasks appear here.
              </p>
            ) : (
              <ul className="divide-y divide-rule text-xs">
                {timeline.slice(0, 6).map((e) => (
                  <li key={e.id} className="py-2 space-y-0.5">
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-ink-muted">
                      <span className="uppercase">{e.kind.replace(/_/g, " ")}</span>
                      <span className="tabular-nums">{formatRelativeTime(e.ts)}</span>
                    </div>
                    <p className="text-ink-secondary leading-snug break-words">
                      {formatEventPayload(e.kind, e.payload)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </FolioSheet>

          {/* Honest scope disclaimer */}
          <p className="border-t border-rule pt-3 text-[11.5px] leading-relaxed text-ink-secondary">
            <strong className="text-ink">Scope &amp; limits:</strong> Coverage estimates reflect keyword evidence only and never predict hiring or selection outcomes.
          </p>
        </aside>
      </div>
    </div>
  );
}
