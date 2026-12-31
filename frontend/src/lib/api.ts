export type Json = Record<string, any>;

async function req<T = any>(path: string, init?: RequestInit): Promise<T> {
  const r = await fetch(`/api${path}`, init);
  if (!r.ok) {
    const detail = (await r.json().catch(() => ({ detail: r.statusText }))).detail ?? r.statusText;
    throw new Error(typeof detail === "string" ? detail : JSON.stringify(detail));
  }
  return r.json();
}

const post = (p: string, body: unknown) =>
  req(p, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

export interface HealthResponse {
  status: string;
  llm_provider?: string;
  llm_live?: boolean;
  embed_provider?: string;
}

export interface RoleSummary {
  id: string;
  name: string;
}

export interface DocumentSummary {
  id: string;
  name: string;
  kind: string;
  n_chunks: number;
  created_at?: number;
}

export interface EvidenceItem {
  doc_id: string;
  doc_name: string;
  mentions: number;
  snippet: string;
}

export interface DashboardSkillRow {
  skill: string;
  category: string;
  weight: number;
  level: number;
  evidence_level: number;
  bonus: number;
  evidence_count: number;
  gap: boolean;
  source: string;
  formula: string;
  recommended_hours: number;
  top_evidence: EvidenceItem | null;
}

export interface DashboardResponse {
  target: string;
  target_name: string;
  coverage: number;
  coverage_after_7d: number;
  coverage_p10_7d: number;
  coverage_p90_7d: number;
  window_hours: number;
  efficiency: number;
  documents: number;
  documents_summary: DocumentSummary[];
  evidence_links: number;
  gaps: string[];
  all_gap_count: number;
  open_tasks: number;
  next_action: {
    summary: string;
    skills: string[];
    hours: number[];
    allocations: Array<{ skill: string; hours: number; level: number; gap: boolean }>;
  };
  skill_rows: DashboardSkillRow[];
  coverage_formula: string;
  skill_formula: string;
  disclaimer: string;
  llm_live: boolean;
}

export interface SuggestionItem {
  label: string;
  prompt: string;
  kind: "simulate" | "graph" | "progress" | "ask";
  source: string;
}

export interface SuggestionsResponse {
  target: string;
  target_name: string;
  suggestions: SuggestionItem[];
}

export interface TaskRecord {
  id: string;
  title: string;
  skill: string;
  hours: number;
  done: number;
  created_at?: number;
  done_at?: number;
}

export interface TimelineEvent {
  id: number;
  ts: number;
  kind: string;
  payload: string;
}

export const api = {
  health: () => req<HealthResponse>("/health"),
  dashboard: (target: string) => req<DashboardResponse>(`/dashboard?target=${encodeURIComponent(target)}`),
  suggestions: (target: string) => req<SuggestionsResponse>(`/suggestions?target=${encodeURIComponent(target)}`),
  roles: () => req<RoleSummary[]>("/roles"),
  documents: () => req<DocumentSummary[]>("/documents"),
  upload: (file: File) => {
    const f = new FormData();
    f.append("file", file);
    return req("/documents", { method: "POST", body: f });
  },
  removeDoc: (id: string) => req(`/documents/${id}`, { method: "DELETE" }),
  search: (q: string, mode: string, k = 6) =>
    req<Json[]>(`/search?q=${encodeURIComponent(q)}&mode=${encodeURIComponent(mode)}&k=${k}`),
  ask: (question: string, mode: string, k = 5) => post("/ask", { question, mode, k }),
  simulate: (body: Json) => post("/simulate", body),
  graph: (target: string) => req(`/graph?target=${encodeURIComponent(target)}`),
  skills: () => req<Json[]>("/skills"),
  tasks: () => req<TaskRecord[]>("/tasks"),
  addTask: (title: string, skill: string, hours: number) => post("/tasks", { title, skill, hours }),
  completeTask: (id: string) => post(`/tasks/${id}/complete`, {}),
  deleteTask: (id: string) => req(`/tasks/${id}`, { method: "DELETE" }),
  timeline: () => req<TimelineEvent[]>("/timeline"),
  command: (text: string, target: string) => post("/command", { text, target }),
  evalRun: () => req("/eval/run"),
};

export function streamAgent(
  question: string,
  target: string,
  days: number,
  onEvent: (e: Json) => void,
  onEnd: () => void,
  onError?: (err: string) => void,
) {
  let closed = false;
  const es = new EventSource(
    `/api/agent/stream?question=${encodeURIComponent(question)}&target=${encodeURIComponent(target)}&days=${days}`,
  );
  es.onmessage = (m) => {
    try {
      onEvent(JSON.parse(m.data));
    } catch {
      onError?.("Received malformed event from the agent stream.");
    }
  };
  es.addEventListener("end", () => {
    closed = true;
    es.close();
    onEnd();
  });
  es.onerror = () => {
    if (!closed) {
      closed = true;
      es.close();
      onError?.("Connection to the research stream ended unexpectedly. Check that the backend API is running.");
      onEnd();
    }
  };
  return () => {
    closed = true;
    es.close();
  };
}
