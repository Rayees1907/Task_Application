import React, { useEffect, useState } from "react";
import {
  Activity,
  BarChart3,
  BookOpen,
  Briefcase,
  Calendar as CalendarIcon,
  CheckSquare,
  Clock,
  Code2,
  Container,
  Database,
  Download,
  FileText,
  FolderGit2,
  HelpCircle,
  Keyboard,
  Layers,
  LayoutDashboard,
  Menu,
  MessageSquareCode,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Sun,
  Timer,
  Undo2,
  X,
} from "lucide-react";
import { useApp } from "@/store/AppContext";
import type { PageId } from "@/types";
import { cn, formatSecondsClock } from "@/lib/utils";
import { getTimePartsInTimeZone } from "@/lib/date";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface NavItem {
  id: PageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  group: "Core" | "Learning" | "Execution" | "Tools";
  shortcut?: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, group: "Core", shortcut: "G O" },
  { id: "today", label: "Today's Tasks", icon: CheckSquare, group: "Core", shortcut: "G T" },
  { id: "roadmap", label: "20-Day Roadmap", icon: Layers, group: "Core", shortcut: "G R" },
  { id: "timetable", label: "Daily Timetable", icon: Clock, group: "Core", shortcut: "G D" },

  { id: "python", label: "Python Tracker", icon: Code2, group: "Learning" },
  { id: "django", label: "Django Tracker", icon: BookOpen, group: "Learning" },
  { id: "sql", label: "SQL Tracker", icon: Database, group: "Learning" },
  { id: "devops", label: "DevOps Tracker", icon: Container, group: "Learning" },

  { id: "project", label: "Project Tracker", icon: FolderGit2, group: "Execution" },
  { id: "interviews", label: "Interview Preparation", icon: MessageSquareCode, group: "Execution" },
  { id: "jobs", label: "Job Applications", icon: Briefcase, group: "Execution", shortcut: "G J" },

  { id: "calendar", label: "Calendar", icon: CalendarIcon, group: "Tools" },
  { id: "timer", label: "Focus Timer", icon: Timer, group: "Tools", shortcut: "G F" },
  { id: "notes", label: "Notes", icon: FileText, group: "Tools" },
  { id: "analytics", label: "Analytics", icon: BarChart3, group: "Tools" },
  { id: "settings", label: "Settings", icon: Settings, group: "Tools", shortcut: "G S" },
];

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    state,
    activePage,
    setActivePage,
    currentChallengeDay,
    daysRemaining,
    isBeforeStart,
    toastMessage,
    undoLastTaskChange,
    updateSettings,
    showToast,
  } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [clockText, setClockText] = useState(() =>
    getTimePartsInTimeZone(state.settings.timeZone).formatted
  );
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  const collapsed = state.settings.sidebarCollapsed;

  // Live clock
  useEffect(() => {
    const update = () => {
      setClockText(getTimePartsInTimeZone(state.settings.timeZone).formatted);
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [state.settings.timeZone]);

  // PWA install prompt & online status
  useEffect(() => {
    setIsStandalone(window.matchMedia("(display-mode: standalone)").matches);
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  // Global keyboard shortcuts
  useEffect(() => {
    let gPressed = false;
    let gTimeout: number | undefined;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === "?") {
        e.preventDefault();
        setShortcutsOpen((v) => !v);
        return;
      }

      if (e.key === "[") {
        e.preventDefault();
        updateSettings({ sidebarCollapsed: !state.settings.sidebarCollapsed });
        return;
      }

      if (e.key.toLowerCase() === "g" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        gPressed = true;
        window.clearTimeout(gTimeout);
        gTimeout = window.setTimeout(() => {
          gPressed = false;
        }, 900);
        return;
      }

      if (gPressed) {
        const key = e.key.toLowerCase();
        const map: Record<string, PageId> = {
          o: "overview",
          t: "today",
          r: "roadmap",
          d: "timetable",
          f: "timer",
          j: "jobs",
          s: "settings",
          n: "notes",
          c: "calendar",
          a: "analytics",
          p: "project",
        };
        if (map[key]) {
          e.preventDefault();
          setActivePage(map[key]);
          gPressed = false;
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.clearTimeout(gTimeout);
    };
  }, [setActivePage, state.settings.sidebarCollapsed, updateSettings]);

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const res = await installPrompt.userChoice;
    if (res.outcome === "accepted") {
      setInstallPrompt(null);
      showToast("CareerSprint installed!");
    }
  };

  const activeNav = NAV_ITEMS.find((n) => n.id === activePage) ?? NAV_ITEMS[0];
  const groups: NavItem["group"][] = ["Core", "Learning", "Execution", "Tools"];

  const renderNavLinks = (isMobile = false) => (
    <nav className="flex-1 space-y-4 overflow-y-auto px-2.5 py-3">
      {groups.map((group) => (
        <div key={group}>
          {(!collapsed || isMobile) && (
            <div className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/80">
              {group}
            </div>
          )}
          <div className="space-y-0.5">
            {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActivePage(item.id);
                    if (isMobile) setMobileOpen(false);
                  }}
                  title={collapsed && !isMobile ? item.label : undefined}
                  className={cn(
                    "group flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors",
                    isActive
                      ? "bg-primary/15 text-primary"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0",
                      isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                    )}
                  />
                  {(!collapsed || isMobile) && (
                    <span className="truncate">{item.label}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden md:flex flex-col border-r border-border bg-card/60 backdrop-blur-sm transition-all duration-200 sticky top-0 h-screen shrink-0",
          collapsed ? "w-16" : "w-60"
        )}
      >
        <div className="flex h-14 items-center justify-between border-b border-border px-3">
          {!collapsed && (
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Activity className="h-4 w-4" />
              </div>
              <div className="truncate">
                <div className="text-sm font-bold leading-none tracking-tight">CareerSprint</div>
                <div className="text-[10px] text-muted-foreground mt-0.5">20 Days to Job Ready</div>
              </div>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => updateSettings({ sidebarCollapsed: !collapsed })}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="ml-auto h-7 w-7"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </Button>
        </div>

        {renderNavLinks(false)}

        {!collapsed && (
          <div className="border-t border-border p-3 text-xs">
            <div className="flex items-center justify-between text-muted-foreground">
              <span>{isBeforeStart ? "Starts Tomorrow · D1" : `Day ${currentChallengeDay} / 20`}</span>
              <span className="font-mono text-[11px]">{daysRemaining}d left</span>
            </div>
          </div>
        )}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-64 flex-col border-r border-border bg-card">
            <div className="flex h-14 items-center justify-between border-b border-border px-4">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Activity className="h-4 w-4" />
                </div>
                <span className="text-sm font-bold">CareerSprint</span>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setMobileOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            {renderNavLinks(true)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background/85 px-4 backdrop-blur-md">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="min-w-0">
              <h1 className="truncate text-base font-semibold tracking-tight">
                {activeNav.label}
              </h1>
            </div>
            <span className="hidden sm:inline-flex items-center rounded-md border border-border bg-secondary/70 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              {isBeforeStart ? "Pre-Sprint · Day 1" : `Day ${currentChallengeDay} of 20`}
            </span>
            {!isOnline && (
              <span className="inline-flex items-center rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] text-amber-400">
                Offline Ready
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Active Timer Pill */}
            <button
              onClick={() => setActivePage("timer")}
              className={cn(
                "hidden sm:inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-mono transition-colors",
                state.timer.isRunning
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-400"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              )}
              title="Open Focus Timer"
            >
              <Timer className="h-3.5 w-3.5" />
              <span>{formatSecondsClock(state.timer.remainingSeconds)}</span>
            </button>

            {/* Live Clock */}
            <div className="hidden lg:flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-mono text-muted-foreground">
              <Clock className="h-3.5 w-3.5 text-primary" />
              <span>{clockText}</span>
              <span className="text-[10px] opacity-70">
                {state.settings.timeZone === "Asia/Kolkata" ? "IST" : state.settings.timeZone}
              </span>
            </div>

            {/* Install PWA */}
            {installPrompt && !isStandalone && (
              <Button size="sm" variant="outline" onClick={handleInstallClick} className="gap-1.5">
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Install App</span>
              </Button>
            )}

            {/* Theme toggle */}
            <Button
              variant="ghost"
              size="icon"
              aria-label="Toggle theme"
              onClick={() =>
                updateSettings({
                  theme: state.settings.theme === "dark" ? "light" : "dark",
                })
              }
            >
              {state.settings.theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>

            {/* Keyboard shortcuts */}
            <Button
              variant="ghost"
              size="icon"
              aria-label="Keyboard shortcuts"
              onClick={() => setShortcutsOpen(true)}
              title="Keyboard shortcuts (?)"
            >
              <HelpCircle className="h-4 w-4" />
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Toast Notification with Undo */}
      {toastMessage && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-2.5 text-sm shadow-lg">
          <span>{toastMessage}</span>
          {state.lastUndoTask && (
            <Button size="sm" variant="secondary" onClick={undoLastTaskChange} className="h-7 px-2">
              <Undo2 className="h-3.5 w-3.5 mr-1" />
              Undo
            </Button>
          )}
        </div>
      )}

      {/* Keyboard Shortcuts Dialog */}
      <Dialog open={shortcutsOpen} onOpenChange={setShortcutsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Keyboard className="h-4 w-4 text-primary" />
              Keyboard Shortcuts
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-2 text-sm">
            {[
              ["G then O", "Overview Dashboard"],
              ["G then T", "Today's Tasks"],
              ["G then R", "20-Day Roadmap"],
              ["G then D", "Daily Timetable"],
              ["G then J", "Job Applications"],
              ["G then F", "Focus Timer"],
              ["G then C", "Calendar"],
              ["G then N", "Notes"],
              ["G then A", "Analytics"],
              ["G then S", "Settings"],
              ["[", "Toggle Sidebar Collapse"],
              ["?", "Toggle This Shortcuts Guide"],
            ].map(([key, desc]) => (
              <div
                key={key}
                className="flex items-center justify-between rounded-lg border border-border/60 bg-background/50 px-3 py-1.5"
              >
                <span className="text-muted-foreground">{desc}</span>
                <kbd className="rounded bg-secondary px-2 py-0.5 font-mono text-xs">{key}</kbd>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
