# NEXUS AI — Design System & Redesign Strategy ("The Evidence Atlas")

> Branch: `redesign/v2` · Status: **Awaiting concept selection (Concept A vs Concept B)**  
> Scope: Complete visual, UX, motion, and component-architecture overhaul preserving every existing feature, route, API, SQLite schema, and deterministic backend workflow.

---

## 1. Design Direction — *The Evidence Atlas*

A fine printed atlas crossed with a precision analytics instrument: calm, legible, accountable, and quietly confident. Every number, gap, and recommendation sits next to the exact document, chunk, or formula that produced it.

- **Mood**: Warm paper, crisp ink, hairline rules, editorial margin-note citations, soft layered light, plain English.
- **Anti-patterns rejected**: Abyssal dark mode, neon cyan/violet/amber glows, heavy `backdrop-blur` glassmorphism, purple gradients, emoji icons, repeated uniform card grids, sci-fi jargon, fictional AI personas, decorative particles.
- **Honesty invariant**: Every claim, skill level, and score is labeled **`Calculated`** (deterministic math from explicit formula) or **`Estimated`** (keyword-evidence heuristic / Monte-Carlo range). Nothing in the product predicts hiring. Sample documents are explicitly tagged `SAMPLE DATA`.

---

## 2. Design Intelligence & Tool Availability (Honest Log)

| Tool requested | Status in this session | Usage |
|---|---|---|
| **UI UX Pro Max** | Available (`.agents/skills/ui-ux-pro-max`) | Ran local design-system, typography, chart, UX, style, React, and Three.js queries (`search.py`). Informed asymmetric grid variance, confidence-band accessibility, focus-not-obscured rules, live regions, and Three.js `InstancedMesh` / disposal practices. |
| **Hallmark** | **Unavailable** (not installed, not in Marketplace) | Not used. Direction derives from user brief + UI UX Pro Max guidance. |
| **Stitch** | Installed, **not signed in** (API key missing) | Not used. Can be connected via the Stitch plugin Accounts tab later if desired. |
| **Figma** | **Not installed** (available in Marketplace) | Not used. |
| **Mobbin** | Installed, **not signed in** | Not used. Can be connected via the Mobbin plugin sign-in later if desired. |

---

## 3. Codebase Audit & Baseline Test Results (`redesign/v2`)

### 3.1 Baseline Checks (Actually Executed)
- **Backend pytest** (`backend\.venv\Scripts\python.exe -m pytest -v`): **15 passed, 1 warning in 1.10s** (`StarletteDeprecationWarning: Using httpx with starlette.testclient is deprecated`).
- **Frontend production build** (`npm run build` → `tsc --noEmit && vite build` on current React 18 tree): **FAILED** — 1 TypeScript error:
  - `src/hooks/useVoiceEngine.ts(74,37): error TS2345` (`Uint8Array<ArrayBufferLike>` is not assignable to `Uint8Array<ArrayBuffer>`).

### 3.2 Architecture Map
- **Frontend** (`frontend/`): React 18.3.1, Vite 5.4.0, TypeScript 5.5.4, Tailwind CSS 3.4.10, React Router 6.26.0, Zustand 4.5.4, Framer Motion 11.3.0, Lucide React 0.424.0, Three.js 0.168.0 (`@react-three/fiber` 8.18, `@react-three/drei` 9.122, `@react-three/postprocessing` 2.19.1). No ESLint or unit-test script configured.
  - Routes (`src/main.tsx`):
    - `/` → `CommandCenter.tsx` (dashboard KPIs, voice core, 7-day focus, task CRUD, upload, timeline)
    - `/graph` → `KnowledgeGraph.tsx` (3D R3F scene + 2D Canvas fallback + `NodeInspector`)
    - `/simulate` → `SimulationLab.tsx` (7/30/45/90-day plans, Monte-Carlo p10–p90 bands, formulas, adopt tasks)
    - `/evidence` → `EvidenceExplorer.tsx` (hybrid/vector/BM25 RAG search, claim verification, doc delete, eval run)
    - `/research` → `ResearchRoom.tsx` (SSE 6-node agent pipeline: `intake → research → analyse → plan → verify → report`)
    - `/design` → `DesignShowcase.tsx` (currently showcases old Abyssal dark theme)
- **Backend** (`backend/`): FastAPI + SQLite (`./data/nexus.db`) + NumPy + pypdf + httpx.
  - Endpoints (`/api/*` in `app/routers/api.py`): `GET /health`, `GET/POST/DELETE /documents`, `GET /search`, `POST /ask`, `GET /roles`, `POST /simulate`, `GET /graph`, `GET /skills`, `GET/POST /tasks`, `POST /tasks/{id}/complete`, `GET /timeline`, `POST /command`, `GET /dashboard`, `GET /agent/stream` (SSE), `GET /eval/run`.
  - Services: `ingestion`, `embeddings` (offline hash or Gemini), `retrieval` (BM25 + cosine → RRF → rerank), `rag` (citations, abstention, lexical groundedness), `skills` (own-doc evidence only), `graph`, `simulator` (seeded lognormal Monte-Carlo + greedy marginal-gain optimiser), `memory`, `command`, `evaluation`, `llm` (mock | anthropic | gemini).
  - Local SQLite corpus currently holds **5 indexed documents**: `resume.pdf` (4 chunks), `sample_resume.md` (2), `sample_project_report.md` (2), `jd_ai_ml_engineer.md` (1), `jd_fullstack_engineer.md` (1). Note `resume.pdf` is present in local `./data/nexus.db` (not committed sample data).

### 3.3 Key UI / UX / Honesty Findings
1. **Honesty violations**:
   - `KnowledgeGraph.tsx` lines 125–145 fabricate `evidenceList` items (`doc-sample-resume`, `score: 0.94`, `score: 0.88`, `timestamp: "2026-11-02"`), client-side `uncertainty`, and hardcoded `levelAfterPlan` (`+0.38` / `+0.18`). Must be replaced with real backend evidence snippets from `/api/skills` or `/api/graph` and real `/api/simulate` projections.
   - `HeroVoiceOrb.tsx` invents fictional personas (`Dr. Elena Vance`, `Commander Kaelen`, `Synthesizer v2`, `Nexus Core`) and sci-fi copy (`Orb Standby`, `Council Synthesizing…`, `Telemetry Error`, `You (Operator)`).
   - `DesignShowcase.tsx` uses `Math.random()` (`randomizeMetrics`) and unlabelled mock KPI currency metrics.
   - `SonarRadar.tsx` renders fake blips (`Agent-01`, `Vector Cluster`, `Gap Delta`).
2. **Broken / conflicting tokens & styles**:
   - Undefined Tailwind classes used in production pages silently drop styling: `text-ember`, `bg-ember/10`, `border-ember/40`, `text-amber`, `bg-amber/20`, `border-amber/30`, `text-violet`, `animate-ring`.
   - `tokens.css` defines 6 dark elevations + 4 competing neon accents + grain + glow shadows; `index.css` sets `color-scheme: dark`.
3. **Unused / duplicated code & dependencies**:
   - Out of 10 files in `src/components/ds/`, **only `GlassPanel` and `StatusPulse`** are imported outside `DesignShowcase.tsx` (in `KnowledgeGraph.tsx`). The other 8 (`MetricTile`, `ConfidenceBar`, `EvidenceChip`, `AgentAvatar`, `CommandPalette`, `Toast`, `Skeleton`, `SonarRadar`) are effectively unused in the product UI.
   - `src/components/ui.tsx` duplicates primitives from `src/components/ds/`.
   - `useVoice.ts` (used by `VoiceDock.tsx`) and `useVoiceEngine.ts` (used by `HeroVoiceOrb.tsx`) duplicate Web Speech API handling.
   - `NeuralBackground.tsx` runs a 60-particle animation loop on every route with zero informational value.
   - `ResearchRoom.tsx` stores `stop.current` for SSE cancellation but renders no Stop button, has no SSE error state, and no initial empty state.
   - `CommandCenter.tsx` replaces the entire screen with `ErrorNote` when an upload or add-task call fails; Memory Timeline has no empty state.
4. **Opportunities (Motion, 3D, AI Interaction)**:
   - **Lazy-load 3D route** (`KnowledgeGraph`) via `React.lazy` + `Suspense` — cuts ~1 MB+ from initial bundle (current scratch build emits a single `1,519 kB` chunk).
   - **Reframe 3D Knowledge Graph in warm daylight**: `#F7F4EE` paper stage, subtle ink/hairline edges, soft cobalt spheres for grounded skills, muted red rings for gaps, optional camera-fly on node click, proper `geometry/material/texture.dispose()` on unmount, no neon bloom.
   - **State-driven voice interaction**: Single consolidated `useVoiceSession` hook powering both Command Center and secondary-route dock; crisp 5-state motion (`idle`, `listening`, `thinking`, `speaking`, `interrupted`) with instant Escape / speech barge-in (< 200 ms).
   - **GSAP + Framer Motion discipline**: Use CSS transitions for 120–200 ms control states, GSAP (or Framer Motion) for choreographed page entry / row expansion / timeline reveal only, always gated behind `prefers-reduced-motion: reduce`.

---

## 4. Stack Decision Test Results

We tested **React 19.3.1 + compatible Three.js + Astryx** inside an isolated scratch copy of `frontend/` (leaving `frontend/package.json` and `frontend/node_modules` intact while awaiting your decision):

| Package | Tested Version | Notes |
|---|---|---|
| `react` / `react-dom` | `19.3.1` | Installed cleanly |
| `@react-three/fiber` | `9.8.2` | React 19 compatible |
| `@react-three/drei` | `10.7.9` | Drops legacy `@react-spring/three@9.7.5` React 18 pin |
| `@react-three/postprocessing` | `3.2.2` | React 19 compatible |
| `three` / `@types/three` | `0.175.0` | Installed cleanly |
| `zustand` | `5.0.3` | Matches `drei@10` peer |
| `@astryxdesign/core` / `@astryxdesign/theme-neutral` | `0.7.36` | Requires `react >= 19`, `@stylexjs/stylex ^0.19.0` |
| `@stylexjs/stylex` | `0.19.2` | Installed cleanly |

- **Clean install (`npm install --no-audit --no-fund`)**: **PASSED** (`added 208 packages`, 0 peer dependency conflicts). *(Note: upgrading in-place against old `node_modules` fails with `ERESOLVE` on stale `@react-spring/three@9.7.5` from `drei@9.122.0`; a clean lockfile resolution succeeds.)*
- **`npx vite build`**: **PASSED** (`VITE_EXIT=0`, 2,513 modules transformed, built in 31.85s; JS `1,519.76 kB` / gzip `437.97 kB`, CSS `41.70 kB`).
- **`npx tsc --noEmit`**: **FAILED (`TSC_EXIT=2`)** with 3 minor, 1-line errors:
  1. `src/hooks/useVoiceEngine.ts(74,37)` — *pre-existing* `Uint8Array<ArrayBufferLike>` typing error.
  2. `src/components/constellation/FlowingEdgeParticles.tsx(116,14)` — missing `args` prop required by R3F 9's `<bufferAttribute>` type.
  3. `src/pages/ResearchRoom.tsx(17,16)` — React 19 `useRef<(() => void) | undefined>(undefined)` requires an initial argument.

**Recommendation**: Because clean install + Vite bundle succeeded and only 3 one-line type annotations fail (1 pre-existing), **we can fix those 3 lines and adopt React 19 + Astryx + R3F 9** once you approve. If you prefer strictly zero major React/R3F migration, **stay on React 18 + shadcn/ui (Radix primitives)** with our Evidence Atlas tokens.

---

## 5. Design Tokens

### 5.1 Color System (WCAG 2.2 AA verified targets)

| Token | Hex | Usage | Contrast vs `#F7F4EE` |
|---|---|---|---|
| `--surface-paper` | `#F7F4EE` | Primary canvas background | — |
| `--surface-sheet` | `#FFFDF9` | Elevated folio plates, inputs, active tabs | — |
| `--surface-margin` | `#EFEAE0` | Margin-note rail, recessed tracks, table header wash | — |
| `--surface-inset` | `#E7E1D5` | Hover washes, pressed chips, disabled surface | — |
| `--ink-primary` | `#1A1A17` | Headlines, body text, primary numbers, strong rules | ~15.8:1 (AAA) |
| `--ink-secondary` | `#4A4942` | Subheads, secondary prose, table labels | ~7.8:1 (AAA) |
| `--ink-muted` | `#646158` | Eyebrows, running headers, formulas, placeholders | ~5.5:1 (AA) |
| `--rule-subtle` | `#DDD7CA` | Horizontal dividers, grid hairlines | — |
| `--rule-strong` | `#C4BCAE` | Control borders, ledger separators, dashed bands | — |
| `--accent-cobalt` | `#2743D6` | Primary actions, focus rings, active nav, `[Calculated]` bars, citations | ~6.4:1 (AA) |
| `--accent-cobalt-hover` | `#1E35B0` | Primary hover/pressed state | ~8.2:1 (AAA) |
| `--accent-cobalt-soft` | `#E9EEFC` | Citation pills, active margin note wash, voice ring halo | — |
| `--accent-cobalt-rule` | `#BAC6F5` | Calculated badge & citation pill hairline | — |
| `--status-gap` | `#B23A32` | **ONLY for capability gaps, errors, and barge-in stop** | ~5.6:1 (AA) |
| `--status-gap-soft` | `#F7E9E7` | Gap chip & inline error wash | — |
| `--status-gap-rule` | `#E2BDB9` | Gap chip & error border | — |

### 5.2 Semantic Encoding (Never Hue Alone)
- **`Calculated`**: Solid cobalt fill (`#2743D6`) + hairline cobalt badge `[Calculated]`.
- **`Estimated`**: Diagonal hatch fill (cobalt 14% / 4% over paper) + dashed border + `[Estimated]`.
- **`Gap` / `Error`**: Muted red (`#B23A32`) + plain label `[Gap · 0%]` or error message with recovery action.
- **`Evidence Citation`**: Inline superscript cobalt bracket `[n]` linked directly to the margin note / passage.

### 5.3 Typography
| Role | Family | Specs |
|---|---|---|
| Display / Plate Headlines | **`Newsreader`** (optical-size serif) | Weights 400 / 500 / 600, italic accents; `letter-spacing: -0.025em`; `line-height: 1.08–1.18` |
| UI / Body / Controls | **`Instrument Sans`** | Weights 400 / 500 / 600 / 700; body `14–15px` (`line-height: 1.55`); max measure `60–68ch` |
| Numbers / Citations / Code | **`IBM Plex Mono`** | Weights 400 / 500 / 600; **`font-variant-numeric: tabular-nums`**; eyebrows `10.5–11px` uppercase, `0.08–0.1em` tracking |

Fluid headline clamp: `clamp(1.75rem, 2.8vw + 0.8rem, 2.5rem)`.

### 5.4 Spacing, Radius & Soft Light Elevation
- **Spacing scale (4px / 8px base)**: `4, 8, 12, 16, 20, 24, 32, 40, 48, 64px`.
- **Border radius** (crisp editorial precision): `--radius-xs: 2px` (chart bars), `--radius-sm: 4px` (buttons, badges, inputs, folio rows), `--radius-md: 6px` (sheets, voice instrument), `--radius-pill: 9999px` (mic trigger, status dot).
- **Elevation** (soft warm light, zero dark heavy shadows):
  - Flat canvas: `#F7F4EE`, no shadow.
  - Folio sheet: `#FFFDF9`, `1px solid #DDD7CA`, `0 1px 2px rgba(26,26,23,0.04), 0 8px 24px -12px rgba(26,26,23,0.08)`.
  - Popover / Dialog: `#FFFDF9`, `1px solid #C4BCAE`, `0 16px 40px -16px rgba(26,26,23,0.18)`.

---

## 6. Grid, Layout & Responsive Breakpoints

- **Breakpoints**: `390px` (mobile), `768px` (tablet), `1024px` (compact desktop), `1440px` (wide desktop / atlas spread).
- **Asymmetric composition**: Content flows in hairline-ruled editorial plates and data ledgers rather than repeated equal card grids.
- **Sticky safety (WCAG 2.2 Focus Not Obscured)**: Apply `scroll-padding-top` and bottom padding matching fixed bars/docks so focused elements are never covered.
- **Touch targets**: Minimum `40×40px`–`44×44px` hit area on mobile controls.
- **No horizontal overflow**: Tables become stacked hairline rows or horizontally scrollable containers with sticky first column on `< 768px`.

---

## 7. Motion System (State-Only)

| Token | Duration | Easing | Allowed Use |
|---|---|---|---|
| `--motion-instant` | `120ms` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | Button hover, row highlight, citation pill focus |
| `--motion-state` | `200ms` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | Voice state transitions, tab indicator, inline row expand |
| `--motion-reveal` | `320ms` | `cubic-bezier(0.16, 1, 0.3, 1)` | Page entrance, margin-note slide, coverage bar fill |

- **GSAP / Framer Motion rules**: Transform and opacity only. No bounce/overshoot on analytical tables. No continuous background loops (`NeuralBackground` removed). All animations gated by `@media (prefers-reduced-motion: reduce)` (`transition-duration: 0.01ms !important`, immediate final state).
- **3D motion** (`KnowledgeGraph`): Smooth camera fly-to on explicit selection only; zero continuous particle shimmer when reduced motion is enabled; WebGL disposal on unmount; instant 2D Canvas fallback.

---

## 8. Global Rules (Mandatory)

1. No generic AI dashboard look, purple gradients, emoji icons (Lucide SVG only), or repeated card grids.
2. No fake data, invented personas, fabricated evidence scores, or invented AI replies. Label sample files `SAMPLE DATA`.
3. Every numeric claim and score must trace to its source document, chunk, or formula, labeled `Calculated` or `Estimated`. Never predict hiring.
4. Glass, glow, and particles only where they add functional meaning (never decorative chrome).
5. Plain English across all labels, buttons, empty states, loading states, and inline errors.
6. WCAG 2.2 AA contrast (`>= 4.5:1` text, `>= 3:1` UI boundaries), full keyboard navigation, visible `:focus-visible` cobalt rings, semantic landmarks, `aria-live="polite"` captions, `prefers-reduced-motion`.
7. Preserve all routes, APIs, SQLite schemas, and existing backend workflows.
8. Never claim a build, test, or check passed unless it was actually executed.
9. Never commit or push without explicit user approval.

---

## 9. Two Command Center Mockups (Desktop 1440px & Mobile 390px)

Interactive HTML prototypes live in `docs/mockups/` using real metrics from `./data/nexus.db` (`AI/ML Engineer (Fresher)`, `44.8%` estimated coverage, `5` critical gaps, `5` indexed docs, `39` evidence links, `16.8h` 7-day window):

- **Comparator Gallery**: [`docs/mockups/index.html`](./mockups/index.html)
- **Concept A — *The Monograph***: [`docs/mockups/command-center-monograph.html`](./mockups/command-center-monograph.html)  
  Slim left folio index rail + wide serif-led reading plate + dedicated right margin-note citation rail (`[1–5]`), calm inline voice bar, mobile bottom tabs with collapsible citation drawer.
- **Concept B — *The Workbench***: [`docs/mockups/command-center-workbench.html`](./mockups/command-center-workbench.html)  
  Clean top hairline command bar (maximizes horizontal space) + split desk with stateful Voice & Prompt Studio on the left and elevated Live Skill Matrix folio on the right, mobile segmented tabs (`Overview / Voice / Tasks`) with bottom voice dock.

---

## 10. Next Step (Paused for Your Choice)

Reply with:
1. **Layout concept**: **A (*The Monograph*)** or **B (*The Workbench*)** (or any hybrid tweaks).
2. **Component stack**: **React 19 + Astryx + R3F 9** (fixing the 3 one-line TS issues) or **React 18 + shadcn/ui (Radix)**.
