import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  FileSearch,
  FlaskConical,
  LayoutDashboard,
  MessageSquare,
  Network,
  Palette,
  Search,
} from "lucide-react";
import { api, type Json, type SuggestionItem } from "../lib/api";
import { useStore } from "../lib/store";
import { Dialog, DialogContent, EmptyState, ErrorBanner, LoadingState } from "./atlas";

const ROUTES = [
  { to: "/", label: "Command Center", desc: "Overview, voice input, and weekly focus", icon: LayoutDashboard },
  { to: "/graph", label: "Skill Atlas", desc: "Interactive skill graph and document links", icon: Network },
  { to: "/simulate", label: "Simulation Lab", desc: "Compare 7, 30, 45, and 90-day study plans", icon: FlaskConical },
  { to: "/evidence", label: "Evidence Explorer", desc: "Search documents and verify claims", icon: FileSearch },
  { to: "/research", label: "Research Room", desc: "Step-by-step agent analysis with live trace", icon: MessageSquare },
  { to: "/design", label: "Design System", desc: "Tokens, components, and demo states", icon: Palette },
];

export const SmartSearch: React.FC = () => {
  const { searchOpen, setSearchOpen, target } = useStore();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<Json[]>([]);
  const [suggestions, setSuggestions] = useState<SuggestionItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(!searchOpen);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen, setSearchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    api
      .suggestions(target)
      .then((res) => setSuggestions(res.suggestions))
      .catch(() => setSuggestions([]));
  }, [searchOpen, target]);

  useEffect(() => {
    if (!searchOpen) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setHits([]);
      setErr("");
      setBusy(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setBusy(true);
      setErr("");
      api
        .search(trimmed, "hybrid_rerank", 5)
        .then((res) => setHits(res))
        .catch((e: Error) => setErr(e.message))
        .finally(() => setBusy(false));
    }, 220);
    return () => window.clearTimeout(timer);
  }, [query, searchOpen]);

  const go = (to: string, state?: unknown) => {
    setSearchOpen(false);
    setQuery("");
    navigate(to, state ? { state } : undefined);
  };

  const filteredRoutes = ROUTES.filter((r) =>
    !query.trim()
      ? true
      : r.label.toLowerCase().includes(query.toLowerCase()) ||
        r.desc.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
      <DialogContent
        title="Search documents & jump"
        description="Uses hybrid BM25 + vector search on your indexed corpus."
      >
        <div className="border-b border-rule bg-sheet px-4 py-3">
          <div className="flex items-center gap-2.5 rounded-sm border border-rule-strong bg-paper px-3 py-2 focus-within:border-cobalt focus-within:shadow-[0_0_0_3px_var(--accent-cobalt-soft)]">
            <Search size={16} className="shrink-0 text-ink-muted" aria-hidden="true" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search passages (e.g. MongoDB, Docker, RAG) or pages…"
              aria-label="Search documents and pages"
              className="w-full min-w-0 bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
            />
            <kbd className="hidden sm:inline-block rounded-[3px] border border-rule-strong bg-sheet px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
              ESC
            </kbd>
          </div>
        </div>

        <div className="divide-y divide-rule p-2">
          {err && (
            <div className="p-2">
              <ErrorBanner message={err} onDismiss={() => setErr("")} />
            </div>
          )}

          {busy && (
            <div className="px-3">
              <LoadingState label="Searching indexed passages…" />
            </div>
          )}

          {!busy && query.trim().length >= 2 && (
            <section className="py-2" aria-label="Document search results">
              <p className="atlas-eyebrow px-3 pb-1.5">Passages ({hits.length})</p>
              {hits.length === 0 ? (
                <div className="px-3 py-1">
                  <EmptyState
                    title="No matching passages"
                    description="Try another keyword or upload more documents in the Command Center."
                  />
                </div>
              ) : (
                <ul className="space-y-1 px-1">
                  {hits.map((h) => (
                    <li key={h.chunk_id}>
                      <button
                        type="button"
                        onClick={() => go("/evidence", { prefillQuery: query.trim() })}
                        className="w-full rounded-sm px-3 py-2 text-left transition-colors hover:bg-margin"
                      >
                        <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] text-ink-muted">
                          <span className="truncate font-medium text-cobalt">
                            {h.doc_name} · p{h.page}
                          </span>
                          <span className="shrink-0 tabular-nums">
                            rel {Number(h.relevance ?? 0).toFixed(2)}
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-[12.5px] leading-snug text-ink-secondary">
                          {h.text}
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {!query.trim() && suggestions.length > 0 && (
            <section className="py-2" aria-label="Suggested prompts">
              <p className="atlas-eyebrow px-3 pb-1.5">Suggested from your gaps</p>
              <ul className="space-y-1 px-1">
                {suggestions.map((s) => (
                  <li key={s.prompt}>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        navigate("/evidence", { state: { prefillQuery: s.prompt } });
                      }}
                      className="flex w-full items-center justify-between gap-3 rounded-sm px-3 py-2 text-left transition-colors hover:bg-margin"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium text-ink">{s.label}</p>
                        <p className="truncate font-mono text-[10.5px] text-ink-muted">{s.source}</p>
                      </div>
                      <ArrowRight size={14} className="shrink-0 text-ink-muted" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="py-2" aria-label="Pages">
            <p className="atlas-eyebrow px-3 pb-1.5">Pages</p>
            <ul className="space-y-0.5 px-1">
              {filteredRoutes.map(({ to, label, desc, icon: Icon }) => (
                <li key={to}>
                  <button
                    type="button"
                    onClick={() => go(to)}
                    className="flex w-full items-center gap-3 rounded-sm px-3 py-2 text-left transition-colors hover:bg-margin"
                  >
                    <Icon size={16} className="shrink-0 text-ink-secondary" aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium text-ink">{label}</p>
                      <p className="truncate text-xs text-ink-muted">{desc}</p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
};
