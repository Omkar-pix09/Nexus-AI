# NEXUS AI — The Evidence Atlas, V3

> **Direction:** Keep the warm-paper atlas and Newsreader voice. Make its evidence bolder, more legible, and unmistakably human. This is a design specification, not approval to build the remaining screens. No commit without explicit approval.

## Design intent

The Evidence Atlas turns the quiet printed atlas into a vivid field guide: large editorial Newsreader headings, confident cobalt actions, teal evidence, warm paper, and measured use of amber, coral, and violet for distinct states. The character comes from typography, asymmetrical composition, source passages, and charts—not gradients, glowing decoration, or repeated boxes.

**Product promise:** Upload your resume, see which job skills you can prove, and get a study plan.

**Evidence honesty:** A document mention is a traceable source, not proof of ability. Never invent evidence, people, scores, progress, responses, or state transitions. Show evidence counts from actual response rows and name the relevant workspace. A role's estimated match is not a hiring prediction.

## Honest tool and library inventory

This implementation environment has file, terminal, and local UI skill tools; it does **not** expose a shadcn MCP, 21st.dev MCP, Hallmark MCP, Unslop MCP, Playwright MCP, Chrome DevTools MCP, or Context7 MCP. No calls to these services were made, and no browser screenshots were captured. The repository has no existing `cmdk`, `sonner`, `recharts`, or `@xyflow/react` packages. Existing `lucide-react` is installed. Existing app primitives live in `src/components/atlas`; there is a duplicate legacy `src/components/ds` tree. These two custom component folders are not evidence of an installed shadcn/ui system.

| Requirement | V3 resolution |
|---|---|
| Base components | Adopt shadcn/ui conventions on Radix primitives; verify the exact generator/MCP before use. Retain and migrate the existing Radix-backed Atlas components deliberately; do not add another base-component system. |
| Icons | Existing `lucide-react` only. |
| Quantitative charts | `recharts` for actual API-provided skill coverage, plan comparisons, and timeline; no illustrative invented metrics. |
| Skill relationship map | `@xyflow/react` for keyboard-readable, left-to-right document → skill → role relationships, using actual graph evidence. Keep a compact semantic list/table alternative and visible node labels. |
| Command palette | `cmdk` for searchable existing app destinations and permitted commands; no fabricated results. |
| Notifications | `sonner`, once, as the sole toast system; no parallel custom notification service. |
| 21st.dev | Use only to fill an identified missing component; restyle it with Atlas tokens and compose from the same base primitives. |
| Hallmark / Unslop | Requested tools; unavailable in this session. Perform a recorded manual design and anti-pattern review rather than claiming either tool was used. |

**Dependency constraint:** Introduce only the libraries justified above for the corresponding screen. Inspect and pin compatible versions with the existing React 18, TypeScript, and Vite stack first. Do not migrate React or duplicate Radix with a second UI system.

## Color by meaning

Requested colors are brand-semantic starting points, **not** universally safe foreground text. Contrast calculations below use WCAG relative luminance and the specified paper background `#F7F4EE`:

| Color | Requested | Contrast vs paper | V3 allowed use |
|---|---:|---:|---|
| Paper | `#F7F4EE` | — | Global canvas. |
| Ink | `#1A1A17` | approximately 15.6:1 | Primary text, readable body copy, strong rules. |
| Action cobalt | `#2743D6` | approximately 6.1:1 | Action text, links, focus indication, active navigation, with a visible action label. White text over cobalt is approximately 6.1:1. |
| Proven teal | `#0F766E` | approximately 5.1:1 | Proven status and readable status text. Pair with the word **Proven**, a check/quote/source marker, and optionally a non-color border. |
| Estimated amber | `#B45309` | approximately 5.1:1 | Estimated or uncertain status and readable status text. Pair with **Estimated**, a dashed border or uncertainty marker; never use status color as the sole distinction. |
| Gap coral | `#C2410C` | approximately 4.3:1 | **Not AA for normal-size text on paper.** Preserve the requested coral hue for icons, chart marks, large text (at least 24 CSS px regular or about 18.7 CSS px bold), or UI decoration; use a visibly darker coral text token `#A83308` (approximately 5.4:1) for smaller labels and paragraphs. Pair with **Missing** and an explicit text/shape distinction. |
| AI-working violet | `#6D28D9` | approximately 6.7:1 | AI-in-progress indicator and readable status text; pair with explicit **Working** / step copy and motion that respects reduced motion. Never imply a live response without a live process. |

Contrast is calculated against the specified paper color, not every surface; validate each actual text/background pairing before release. These colors are independent semantic lanes; e.g., AI working is not proof, and amber estimates are not proven skills. Never use color alone to convey meaning (WCAG 2.2 AA, 1.4.3). Use visible labels, icons with accessible names where meaningful, line styles, and/or shapes as appropriate.

### Token architecture

Keep three layers in `frontend/src/styles/tokens.css`:

1. **Primitive:** exact supplied color values and measured, darker text variants.
2. **Semantic:** `--surface-paper`, `--ink-primary`, `--action-primary`, `--status-proven`, `--status-estimated`, `--status-gap`, `--status-gap-text`, `--status-ai`, `--rule-*`.
3. **Component:** button, status marker, chart, skill node, citation, and focus tokens referencing semantic values.

Preserve existing Newsreader, Instrument Sans, and IBM Plex Mono. Avoid inline raw hex and ad hoc page-level palettes. Keep light-paper defaults; a dark theme is not part of this direction.

## Type and information hierarchy

- **Display:** Newsreader, expressive regular/medium, generous line height, big enough to anchor each screen. Home headline 48–72 px fluid; product page headline 40–56 px fluid; section heading 26–36 px; card/row heading at least 20 px.
- **Body:** Instrument Sans, **16 px minimum**, 1.5–1.65 line height. Long explanations measure approximately 60–72 characters.
- **Labels and controls:** **13 px minimum**, with sentence case instead of tiny, widely tracked uppercase as the only label. Increase existing 10–12 px eyebrow, table, and mobile navigation copy. Metadata may be visually secondary but remains at least 13 px when meaningful.
- **Numbers:** IBM Plex Mono/tabular numerals for metrics and chart axes, never at the expense of legibility.
- Lead with plain-language counts (e.g., **“Evidence in your documents for X of Y skills.”**); put estimates and percentages second, labeled as estimated.
- Keep one focal point per screen. Use scale, alignment, and negative space to establish its primacy, then progressively reveal supporting detail.

## Layout system

Use a genuine 12-column responsive content grid, with wide-screen content utilizing available space up to a maximum outer width of 1440 px. The existing fixed 236 px rail counts as reserved viewport width; account for it when calculating actual content columns. At mobile and tablet widths, reflow into 4/8-column subgrids while retaining reading order; do not merely scale down a 12-column desktop composition.

| Viewport | Composition |
|---|---|
| 360 px | Single-column reading flow, adaptive 16–20 px gutters, compact app navigation with readable labels, stacked evidence groups, no horizontal scrolling. Preserve a 16 px body baseline. |
| 768 px | 8-column fluid composition; use two columns only for independent evidence/source regions with enough room. Navigation and controls may wrap without clipping. |
| 1440 px | Full available 12-column asymmetric composition, generous gutters, and purposeful full-width evidence map or chart. Do not cap the whole app at the old 1320 px content width. |

Vary composition by the user task: Home is a large editorial promise plus an active four-step action; My Skills centers on an evidence map and an inspectable three-status comparison; My Plan gives three clear choices then a linear calendar; Ask My Documents is a two-part conversation and source reader; Deep Analysis is a live progress trace followed by a reading brief. Do not reproduce the same three-up card grid for every view.

## Screen specifications and actual-data limits

### Home

- Lead with the approved one-sentence product promise and two visibly different actions: **Upload my resume** (primary) and **Try the demo** (secondary).
- Show four concise first-run steps and one main action for the current state.
- Treat My workspace and Demo workspace as separately identified data sources. UI filtering by filenames is not a trusted scoring boundary. Never describe sample or seed data as personal evidence.
- Include a single short hiring disclaimer: **“This is a guide to your documented skills—not a prediction of whether you'll get hired.”**

### My Skills — evidence map first, optional 3D second

1. Default to an interactive, readable, left-to-right map: **your documents → skills → selected target role**. Use real evidence and role data from the backend, never placeholder/example data in a personal workspace.
2. Keep a semantic keyboard-accessible list or table alternative. On phones, present the same relationships as sequential, labeled source/skill/role groups rather than a compressed or gesture-only canvas.
3. Provide three explicit, consistently ordered skill groups: **Proven**, **Partial**, and **Missing**. Each status has a text label, not a color-only chip. Define thresholds from verified current backend data or product-approved methodology; do not invent a threshold because the visualization needs one.
4. Selecting a skill exposes the **exact source sentence** returned for the evidence, its real document identity, and a link back to the source. If the API returns only excerpts that are not exact source sentences, say that the excerpt is a snippet; do not claim verbatim fidelity.
5. An optional 3D exploration must not replace or block the default 2D graph or accessible alternative.
6. Count distinct evidenced skills against the selected role using only rows from the active workspace. A visual connection means that a real source relation exists.

### My Plan

- Show three plain-language, comparable plan choices side by side at desktop and as a stacked, selectable sequence on mobile. Derive all numbers from actual simulation results. Clearly mark the recommendation only when the API identifies one; accompany it with a one-line reason grounded in real output.
- State the schedule the user chose and a **likely range** in everyday language. Keep the hiring note short and singular.
- Under the choices, show a chronological **week-by-week timeline** using actual allocations. Offer a clearly named action to turn a selected, real plan into tasks. Confirm only after writes succeed; show recoverable partial failure rather than claiming nonexistent tasks.
- Use Recharts for real comparisons and timeline chart data, with a readable text/table equivalent and named units.

### Ask My Documents

- Keep an actual question/answer transcript as the main focus, with numbered citation controls adjacent to relevant passages.
- Pair it with a source panel showing the actual returned source excerpt and highlighting the actual supported words. Do not fabricate highlighting if offsets or exact matching spans are unavailable.
- Stack conversation and source content in a useful reading order on narrow screens; citation controls work via keyboard and have labels.
- Present retrieved evidence separately from generated response text. Show the backend's real empty/abstention, request failure, and success behavior.

### Deep Analysis

- Render only live steps/events returned by the existing agent stream and include the actual current step label. Do not synthesize a progress timeline if no process is running.
- End on the actual readable decision brief returned by the agent. Distinguish incomplete/cancelled/error stream states from a completed brief.
- On phones, let the step timeline read vertically and keep the decision brief in the natural document flow. Respect reduced-motion preferences.

### All-screen state contract

Every production screen handles **loading, empty, recoverable error, and confirmed success** separately. These are states driven by actual APIs/actions—not decorative mock cards or hard-coded dataset demos. If a screen has no persisted write, its success state refers only to a real completed query or analysis. Keep page context in place on recoverable errors, expose errors to assistive technology, and provide an actionable recovery path.

## Libraries, ownership, and component-system constraint

A single shadcn/ui-style component system, implemented with Radix UI primitives, owns controls, dialogs, disclosures, and accessibility. The current Atlas UI components are not shadcn components; gradually consolidate their useful behavior into the approved Radix/shadcn-style base instead of adding components in parallel. Use Lucide for icons; Recharts for quantitative data visualizations only; `@xyflow/react` for the default skill relationship map; `cmdk` for the application search palette; `sonner` for a single notification service. Each library has one distinct job. Do not introduce Chakra, MUI, Ant Design, Mantine, a second graph/chart system, or a parallel toast implementation.

The requested shadcn MCP, 21st.dev MCP, Hallmark, and Unslop are unavailable in this session; use existing project-local tools and validate future installs against the actual package/docs before implementation. Do not install packages or redesign backend schemas as part of this specification-only checkpoint.

## Quality gates

- **WCAG 2.2 AA:** 4.5:1 minimum normal-text contrast; 3:1 for meaningful UI boundaries/graphics where required. Verify the real foreground/background pair, visible non-color status labels, focus visibility, semantic roles, keyboard operation, and 200% text zoom/reflow.
- **Minimum type:** 16 px body, 13 px labels/controls; do not allow a responsive breakpoint to drop these minimums.
- **Target size:** honor WCAG 2.2 minimum target sizing and the applicable spacing exceptions; prefer generous 40–44 px hit areas for primary actions and frequently used controls.
- **Responsive screenshots:** capture each requested screen at **360 px, 768 px, and 1440 px**, with the real app and actual available API state. Verify no horizontal overflow. Also test 200% text zoom and `prefers-reduced-motion`.
- **Screenshots are evidence, not promises:** no screenshots were captured in this session. Playwright MCP/Chrome DevTools MCP were unavailable; no local Playwright package was detected.
- **Tool review:** since Hallmark and Unslop are unavailable, manually check for generic repeated card grids, fake data, weak hierarchy, off-token colors, undersized text, awkward responsive wraps, and color-only status.
- **Approval/commit boundary:** spec work can be reviewed separately. Stop for approval before implementing the remaining screens, installing new libraries, changing backend/API/data provenance, taking a commit, or pushing.

## Change history

- **V2:** Warm editorial Evidence Atlas foundation documented in the prior specification.
- **V3:** Warm paper and Newsreader retained; semantic colors now include vivid teal/coral/violet status lanes, while inadequate small-text coral uses a measured darker text token. Body and labels are larger; the layout is a 12-column responsive atlas with specific 360/768/1440 targets. Screens are purpose-shaped and actual-evidence-first. This document does not approve implementation of the remaining screens.
