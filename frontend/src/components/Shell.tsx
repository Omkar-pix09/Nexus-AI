import React, { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  Bot,
  FileSearch,
  FlaskConical,
  LayoutDashboard,
  MessageSquare,
  Network,
  Palette,
  Search,
} from "lucide-react";
import { api, type HealthResponse, type RoleSummary } from "../lib/api";
import { useStore } from "../lib/store";
import { cn } from "../lib/utils";
import { Button, StatusDot, TooltipProvider } from "./atlas";
import { SmartSearch } from "./SmartSearch";
import { AssistantPanel } from "./AssistantPanel";

const NAV = [
  { to: "/", num: "01", label: "Command Center", short: "Home", icon: LayoutDashboard },
  { to: "/graph", num: "02", label: "Skill Atlas", short: "Atlas", icon: Network },
  { to: "/simulate", num: "03", label: "Simulation Lab", short: "Simulate", icon: FlaskConical },
  { to: "/evidence", num: "04", label: "Evidence Explorer", short: "Evidence", icon: FileSearch },
  { to: "/research", num: "05", label: "Research Room", short: "Research", icon: Bot },
  { to: "/design", num: "06", label: "Design System", short: "System", icon: Palette },
];

export default function Shell() {
  const { target, setTarget, tick, setSearchOpen, setAssistantOpen } = useStore();
  const [roles, setRoles] = useState<RoleSummary[]>([]);
  const [health, setHealth] = useState<HealthResponse | null>(null);

  useEffect(() => {
    api
      .roles()
      .then(setRoles)
      .catch(() => {});
  }, [tick]);

  useEffect(() => {
    api
      .health()
      .then(setHealth)
      .catch(() => setHealth({ status: "down" }));
  }, [tick]);

  const statusTone =
    health?.status === "ok" ? (health.llm_live ? "cobalt" : "neutral") : health ? "gap" : "neutral";
  const statusLabel =
    health?.status === "ok"
      ? health.llm_live
        ? `Live LLM (${health.llm_provider})`
        : "Offline mode (no LLM key)"
      : health
        ? "API unreachable"
        : "Checking API…";

  return (
    <TooltipProvider delayDuration={200}>
      <div className="min-h-screen bg-paper text-ink">
        {/* Skip link for keyboard accessibility */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-cobalt focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-sheet"
        >
          Skip to main content
        </a>

        {/* Desktop slim editorial folio index rail */}
        <aside
          aria-label="Primary navigation"
          className="fixed inset-y-0 left-0 z-30 hidden w-[236px] flex-col justify-between border-r border-rule bg-paper px-4 py-6 lg:flex"
        >
          <div>
            <div className="flex items-baseline justify-between border-b border-ink pb-4">
              <span className="font-serif text-[21px] font-semibold tracking-[-0.025em] text-ink">
                NEXUS
              </span>
              <span className="font-mono text-[10px] tracking-[0.08em] text-ink-muted">
                ATLAS v2
              </span>
            </div>

            <nav className="mt-5 space-y-1">
              {NAV.map(({ to, num, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === "/"}
                  className={({ isActive }) =>
                    cn(
                      "grid grid-cols-[24px_1fr] items-center rounded-sm border-l-2 px-2.5 py-2 text-[13.5px] transition-colors duration-[120ms]",
                      isActive
                        ? "border-cobalt bg-sheet font-semibold text-ink shadow-[0_1px_0_var(--rule-subtle)]"
                        : "border-transparent text-ink-secondary hover:bg-margin hover:text-ink",
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        className={cn(
                          "font-mono text-[11px]",
                          isActive ? "text-cobalt" : "text-ink-muted",
                        )}
                      >
                        {num}
                      </span>
                      <span className="truncate">{label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </nav>

            <div className="mt-6 space-y-2 border-t border-rule pt-4">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="flex w-full items-center justify-between gap-2 rounded-sm border border-rule-strong bg-sheet px-2.5 py-1.5 text-[12.5px] text-ink-secondary transition-colors hover:border-ink hover:text-ink"
              >
                <span className="flex items-center gap-2">
                  <Search size={14} aria-hidden="true" />
                  Search
                </span>
                <kbd className="rounded-[2px] border border-rule bg-paper px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
                  ⌘K
                </kbd>
              </button>

              <Button
                variant="cobaltGhost"
                size="sm"
                className="w-full justify-start"
                onClick={() => setAssistantOpen(true)}
              >
                <MessageSquare size={14} aria-hidden="true" />
                Assistant
              </Button>
            </div>
          </div>

          <div className="space-y-3 border-t border-rule pt-4">
            <div>
              <label htmlFor="target-role-desktop" className="atlas-eyebrow mb-1.5 block">
                Target role
              </label>
              <select
                id="target-role-desktop"
                className="atlas-select w-full"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
              >
                {roles.length === 0 ? (
                  <option value={target}>Loading roles…</option>
                ) : (
                  roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="flex items-center gap-2 font-mono text-[11px] text-ink-muted">
              <StatusDot tone={statusTone} />
              <span className="truncate">{statusLabel}</span>
            </div>
          </div>
        </aside>

        {/* Mobile & Tablet top header */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-rule bg-sheet/95 px-4 py-2.5 backdrop-blur-sm lg:hidden">
          <div className="flex items-baseline gap-2 min-w-0">
            <span className="font-serif text-lg font-semibold tracking-[-0.02em] text-ink">
              NEXUS
            </span>
            <StatusDot tone={statusTone} className="mb-0.5" />
          </div>

          <div className="flex items-center gap-1.5 min-w-0">
            <label htmlFor="target-role-mobile" className="sr-only">
              Target role
            </label>
            <select
              id="target-role-mobile"
              className="atlas-select max-w-[140px] sm:max-w-[200px] truncate text-xs py-1.5"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
            >
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
            <Button
              size="icon-sm"
              variant="outline"
              onClick={() => setSearchOpen(true)}
              aria-label="Open smart search"
            >
              <Search size={14} />
            </Button>
            <Button
              size="icon-sm"
              variant="primary"
              onClick={() => setAssistantOpen(true)}
              aria-label="Open assistant"
            >
              <MessageSquare size={14} />
            </Button>
          </div>
        </header>

        {/* Main content area */}
        <main
          id="main-content"
          className="min-w-0 px-4 pb-24 pt-5 sm:px-6 lg:ml-[236px] lg:px-8 lg:pb-14 lg:pt-7"
        >
          <div className="mx-auto max-w-[1320px]">
            <Outlet />
          </div>
        </main>

        {/* Mobile & Tablet labeled bottom tab bar */}
        <nav
          aria-label="Mobile primary navigation"
          className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-rule-strong bg-sheet px-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 lg:hidden"
        >
          {NAV.slice(0, 5).map(({ to, short, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                cn(
                  "flex flex-col items-center justify-center gap-0.5 rounded-sm py-1 font-mono text-[10px] transition-colors",
                  isActive ? "text-cobalt font-semibold" : "text-ink-muted hover:text-ink",
                )
              }
            >
              <Icon size={17} aria-hidden="true" />
              <span>{short}</span>
            </NavLink>
          ))}
        </nav>

        <SmartSearch />
        <AssistantPanel />
      </div>
    </TooltipProvider>
  );
}
