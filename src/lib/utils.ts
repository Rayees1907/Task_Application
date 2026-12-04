import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { TaskCategory, TaskPriority, TaskStatus } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateId(prefix = "id"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export const CATEGORY_COLORS: Record<
  TaskCategory,
  { badge: string; dot: string; hex: string; border: string }
> = {
  Python: {
    badge: "bg-sky-500/15 text-sky-400 border-sky-500/30",
    dot: "bg-sky-400",
    hex: "#38bdf8",
    border: "border-l-sky-400",
  },
  Django: {
    badge: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    dot: "bg-emerald-400",
    hex: "#34d399",
    border: "border-l-emerald-400",
  },
  SQL: {
    badge: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    dot: "bg-amber-400",
    hex: "#fbbf24",
    border: "border-l-amber-400",
  },
  DevOps: {
    badge: "bg-violet-500/15 text-violet-400 border-violet-500/30",
    dot: "bg-violet-400",
    hex: "#a78bfa",
    border: "border-l-violet-400",
  },
  Project: {
    badge: "bg-indigo-500/15 text-indigo-400 border-indigo-500/30",
    dot: "bg-indigo-400",
    hex: "#818cf8",
    border: "border-l-indigo-400",
  },
  Interview: {
    badge: "bg-rose-500/15 text-rose-400 border-rose-500/30",
    dot: "bg-rose-400",
    hex: "#fb7185",
    border: "border-l-rose-400",
  },
  Career: {
    badge: "bg-teal-500/15 text-teal-400 border-teal-500/30",
    dot: "bg-teal-400",
    hex: "#2dd4bf",
    border: "border-l-teal-400",
  },
};

export const PRIORITY_COLORS: Record<TaskPriority, string> = {
  low: "bg-zinc-500/15 text-zinc-400 border-zinc-500/30",
  medium: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  high: "bg-orange-500/15 text-orange-400 border-orange-500/30",
  critical: "bg-red-500/15 text-red-400 border-red-500/30",
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
  pending: "Pending",
  in_progress: "In Progress",
  completed: "Completed",
  skipped: "Skipped",
};

export function formatMinutes(totalMinutes: number): string {
  const mins = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(mins / 60);
  const rem = mins % 60;
  if (hours === 0) return `${rem}m`;
  if (rem === 0) return `${hours}h`;
  return `${hours}h ${rem}m`;
}

export function formatSecondsClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function downloadTextFile(filename: string, content: string, mime = "text/plain") {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
