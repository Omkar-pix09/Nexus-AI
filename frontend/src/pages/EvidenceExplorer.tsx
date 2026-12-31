import React, { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { Search, Trash2, Upload } from "lucide-react";
import { api, type DocumentSummary, type Json } from "../lib/api";
import { useStore } from "../lib/store";
import { cn, pct } from "../lib/utils";
import {
  Badge,
  Button,
  EmptyState,
  ErrorBanner,
  FolioSheet,
  LoadingState,
  RunningHead,
  SectionHeading,
} from "../components/atlas";

const MODES = [
  ["hybrid_rerank", "Hybrid + rerank"],
  ["hybrid", "Hybrid (RRF)"],
  ["vector", "Vector only"],
  ["keyword", "Keyword (BM25)"],
];

export default function EvidenceExplorer() {
  const { tick, refresh } = useStore();
  const loc = useLocation();
  const prefill = (loc.state as { prefillQuery?: string } | null)?.prefillQuery ?? "";

  const [q, setQ] = useState(prefill);
  const [mode, setMode] = useState("hybrid_rerank");
  const [ans, setAns] = useState<Json | null>(null);
  const [docs, setDocs] = useState<DocumentSummary[]>([]);
  const [focusIdx, setFocusIdx] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [ev, setEv] = useState<Json | null>(null);
  const [evBusy, setEvBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);
  const passageRefs = useRef<Array<HTMLLIElement | null>>([]);

  useEffect(() => {
    api
      .documents()
      .then(setDocs)
      .catch((e: Error) => setErr(e.message));
  }, [tick]);

  const ask = useCallback(
    async (questionOverride?: string) => {
      const text = (questionOverride ?? q).trim();
      if (!text) return;
      setBusy(true);
      setErr("");
      setFocusIdx(null);
      try {
        const res = await api.ask(text, mode);
        setAns(res);
      } catch (e: unknown) {
        setErr(e instanceof Error ? e.message : "Query failed.");
      } finally {
        setBusy(false);
      }
    },
    [q, mode],
  );

  // If navigated from SmartSearch with a prefilled query, run it automatically
  useEffect(() => {
    if (prefill) {
      setQ(prefill);
      ask(prefill);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefill]);

  const focusCitation = (idx: number) => {
    setFocusIdx(idx);
    passageRefs.current[idx]?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const handleUpload = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    setErr("");
    try {
      await api.upload(file);
      refresh();
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const runEval = async () => {
    setEvBusy(true);
    setErr("");
    try {
      setEv(await api.evalRun());
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Evaluation run failed.");
    } finally {
      setEvBusy(false);
    }
  };

  const groundedScore: number | null = ans?.groundedness?.score ?? null;

  return (
    <div className="space-y-6">
      <RunningHead left="Plate 04 · Evidence Explorer" right={`${docs.length} indexed documents`} />

      <header className="space-y-1.5">
        <h1 className="font-serif text-[clamp(1.75rem,2.6vw,2.35rem)] font-medium leading-tight tracking-[-0.02em] text-ink">
          Evidence Explorer
        </h1>
        <p className="max-w-[66ch] text-[14.5px] text-ink-secondary">
          Ask questions grounded strictly in your uploaded documents. Click any inline citation badge to highlight and scroll directly to the supporting source passage.
        </p>
      </header>

      {/* Search bar */}
      <FolioSheet className="p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask();
          }}
          className="grid gap-2.5 sm:grid-cols-[1fr_190px_auto]"
        >
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
            <input
              className="atlas-input pl-9"
              placeholder="Ask your documents… e.g. Which database did the project use?"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Question for your documents"
            />
          </div>
          <select
            className="atlas-select w-full"
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            aria-label="Retrieval mode"
          >
            {MODES.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
          <Button type="submit" variant="primary" loading={busy}>
            Ask
          </Button>
        </form>
      </FolioSheet>

      {err && <ErrorBanner message={err} onDismiss={() => setErr("")} />}
      {busy && <LoadingState label="Retrieving and verifying source passages…" />}

      {!ans && !busy && (
        <EmptyState
          title="Ask a question to inspect citations"
          description="Try asking “Which database did the placement project use?” or “What evaluation metrics were reported?”. Weakly supported questions are abstained automatically."
          action={
            <div className="flex flex-wrap gap-2">
              {[
                "Which database did the placement project use?",
                "How was retrieval evaluated?",
              ].map((prompt) => (
                <Button
                  key={prompt}
                  size="xs"
                  variant="outline"
                  onClick={() => {
                    setQ(prompt);
                    ask(prompt);
                  }}
                >
                  {prompt}
                </Button>
              ))}
            </div>
          }
        />
      )}

      {/* Answer + Source Passages asymmetric spread */}
      {ans && !busy && (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] xl:items-start">
          <FolioSheet className="p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink pb-2.5">
              <h2 className="font-serif text-xl font-medium text-ink">
                {ans.abstained ? "Insufficient evidence" : "Grounded answer"}
              </h2>
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant="neutral">Engine: {ans.engine}</Badge>
                <Badge variant="neutral">{ans.mode}</Badge>
                {groundedScore !== null && (
                  <Badge variant={groundedScore >= 0.7 ? "calculated" : "gap"}>
                    {pct(groundedScore)} token support
                  </Badge>
                )}
              </div>
            </div>

            <p
              className={cn(
                "text-[15.5px] leading-relaxed",
                ans.abstained ? "text-gap font-medium" : "text-ink",
              )}
            >
              {String(ans.answer)
                .split(/(\[\d+\])/)
                .map((part: string, i: number) => {
                  const m = part.match(/^\[(\d+)\]$/);
                  if (!m) return <span key={i}>{part}</span>;
                  const idx = Number(m[1]) - 1;
                  return (
                    <button
                      key={i}
                      type="button"
                      data-active={focusIdx === idx ? "true" : undefined}
                      onClick={() => focusCitation(idx)}
                      aria-label={`Highlight source passage ${m[1]}`}
                      className="atlas-cite cursor-pointer"
                    >
                      [{m[1]}]
                    </button>
                  );
                })}
            </p>

            {ans.groundedness?.claims?.length > 0 && (
              <div className="border-t border-rule pt-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="atlas-eyebrow">
                    Claim-level lexical verification ({ans.groundedness.claims.length})
                  </span>
                  <Badge variant="calculated">Calculated</Badge>
                </div>
                <ul className="divide-y divide-rule text-xs">
                  {ans.groundedness.claims.map((c: Json, i: number) => (
                    <li key={i} className="flex items-start gap-2.5 py-2.5">
                      <Badge
                        variant={c.supported ? "calculated" : "gap"}
                        className="mt-0.5 shrink-0"
                      >
                        {c.supported ? "Supported" : "Weak"}
                      </Badge>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="leading-relaxed text-ink">“{c.sentence}”</p>
                        <p className="font-mono text-[10.5px] text-ink-muted tabular-nums">
                          {pct(c.support)} content-token overlap with cited source
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </FolioSheet>

          {/* Source Passages */}
          <section className="space-y-3" aria-label="Source passages">
            <SectionHeading
              title="Source passages"
              meta={<span className="font-mono text-[11px] text-ink-muted">{ans.sources.length} retrieved</span>}
            />
            <ul className="space-y-3">
              {ans.sources.map((s: Json, i: number) => {
                const isFocused = focusIdx === i;
                return (
                  <li
                    key={s.chunk_id}
                    ref={(el) => {
                      passageRefs.current[i] = el;
                    }}
                    className={cn(
                      "rounded-md border p-4 transition-colors duration-200",
                      isFocused
                        ? "border-cobalt bg-cobalt-soft/75 shadow-sheet"
                        : "border-rule bg-sheet",
                    )}
                  >
                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                      <span className={cn("font-semibold", isFocused ? "text-cobalt" : "text-ink")}>
                        [{i + 1}] {s.doc_name} · p{s.page}
                      </span>
                      <span className="text-ink-muted tabular-nums">
                        relevance {Number(s.relevance).toFixed(2)}
                      </span>
                    </div>
                    <p className="whitespace-pre-line text-[13px] leading-relaxed text-ink-secondary">
                      {String(s.text).slice(0, 520)}
                    </p>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      )}

      {/* Documents Corpus + Retrieval Evaluation */}
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="space-y-3">
          <SectionHeading
            title="Indexed documents"
            meta={
              <>
                <input
                  ref={fileRef}
                  type="file"
                  hidden
                  accept=".pdf,.md,.txt"
                  onChange={(e) => handleUpload(e.target.files?.[0])}
                />
                <Button size="xs" variant="outline" loading={uploading} onClick={() => fileRef.current?.click()}>
                  <Upload size={12} /> Upload
                </Button>
              </>
            }
          />
          <FolioSheet className="overflow-hidden">
            {docs.length === 0 ? (
              <div className="p-4">
                <EmptyState
                  title="No documents indexed"
                  description="Upload a PDF, Markdown, or text file to ground search and skill estimates."
                />
              </div>
            ) : (
              <ul className="divide-y divide-rule text-[13px]">
                {docs.map((d) => (
                  <li key={d.id} className="flex items-center gap-3 px-4 py-2.5">
                    <span className="min-w-0 flex-1 truncate font-medium text-ink">{d.name}</span>
                    <Badge variant="neutral">{d.kind}</Badge>
                    <span className="font-mono text-[11px] text-ink-muted tabular-nums shrink-0">
                      {d.n_chunks} ch
                    </span>
                    <button
                      type="button"
                      aria-label={`Delete ${d.name}`}
                      onClick={async () => {
                        try {
                          await api.removeDoc(d.id);
                          refresh();
                        } catch (e: unknown) {
                          setErr(e instanceof Error ? e.message : "Delete failed.");
                        }
                      }}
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

        <section className="space-y-3">
          <SectionHeading
            title="Retrieval benchmark"
            meta={
              <Button size="xs" variant="primary" loading={evBusy} onClick={runEval}>
                Run evaluation
              </Button>
            }
          />
          <FolioSheet className="p-4 space-y-3">
            {!ev ? (
              <p className="text-[13px] leading-relaxed text-ink-secondary">
                Compare vector, BM25 keyword, hybrid RRF, and hybrid+rerank against the shipped evaluation set (runs locally in milliseconds).
              </p>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-[13px]">
                    <thead>
                      <tr className="border-b border-ink text-left font-mono text-[10px] uppercase tracking-[0.08em] text-ink-muted">
                        <th className="py-2 pr-3 font-medium">Mode</th>
                        <th className="py-2 px-3 font-medium">Recall@{ev.k}</th>
                        <th className="py-2 px-3 font-medium">MRR</th>
                        <th className="py-2 pl-3 font-medium text-right">Latency</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-rule font-mono text-xs tabular-nums">
                      {Object.entries(ev.retrieval).map(([m, r]: [string, any]) => (
                        <tr key={m}>
                          <td className="py-2 pr-3 font-sans font-medium text-ink">{m}</td>
                          <td className="py-2 px-3">{r.recall_at_k}</td>
                          <td className="py-2 px-3">{r.mrr}</td>
                          <td className="py-2 pl-3 text-right text-ink-muted">{r.avg_latency_ms} ms</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="border-t border-rule pt-2 font-mono text-[11px] text-ink-muted">
                  Groundedness avg {ev.groundedness_avg} · abstained on{" "}
                  {Math.round((ev.abstention_rate_on_unanswerable ?? 0) * 100)}% unanswerable · {ev.n_cases} labelled cases (small demo set)
                </p>
              </>
            )}
          </FolioSheet>
        </section>
      </div>
    </div>
  );
}
