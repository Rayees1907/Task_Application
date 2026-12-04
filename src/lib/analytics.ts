import type { FocusSession, TaskCategory, TaskItem, TimetableSlot } from "@/types";
import { CHALLENGE_DAYS, getDateForChallengeDay, timeStringToMinutes } from "./date";

export interface ProgressStats {
  total: number;
  effectiveTotal: number;
  completed: number;
  inProgress: number;
  pending: number;
  skipped: number;
  percentage: number;
  estimatedMinutes: number;
  actualMinutes: number;
}

export function computeTaskProgress(tasks: TaskItem[]): ProgressStats {
  const total = tasks.length;
  let completed = 0;
  let inProgress = 0;
  let pending = 0;
  let skipped = 0;
  let estimatedMinutes = 0;
  let actualMinutes = 0;

  for (const t of tasks) {
    if (t.status === "completed") completed += 1;
    else if (t.status === "in_progress") inProgress += 1;
    else if (t.status === "skipped") skipped += 1;
    else pending += 1;

    estimatedMinutes += t.estimatedMinutes;
    actualMinutes += t.actualMinutes;
  }

  const effectiveTotal = total - skipped;
  const percentage = effectiveTotal > 0 ? Math.round((completed / effectiveTotal) * 100) : 0;

  return {
    total,
    effectiveTotal,
    completed,
    inProgress,
    pending,
    skipped,
    percentage,
    estimatedMinutes,
    actualMinutes,
  };
}

export function computeCategoryProgress(
  tasks: TaskItem[],
  category: TaskCategory
): ProgressStats {
  return computeTaskProgress(tasks.filter((t) => t.category === category));
}

export function computeDayProgress(tasks: TaskItem[], day: number): ProgressStats {
  return computeTaskProgress(tasks.filter((t) => t.day === day));
}

export function computeOverdueTasks(tasks: TaskItem[], currentDay: number): TaskItem[] {
  return tasks.filter(
    (t) => t.day < currentDay && (t.status === "pending" || t.status === "in_progress")
  );
}

export function computeLearningStreak(
  tasks: TaskItem[],
  focusSessions: FocusSession[],
  challengeStartDate: string,
  currentDay: number
): number {
  const activeDates = new Set<string>();
  for (const s of focusSessions) {
    if (s.phase === "study" && s.durationMinutes > 0) {
      activeDates.add(s.date);
    }
  }

  const activeDays = new Set<number>();
  for (const t of tasks) {
    if (t.status === "completed") {
      activeDays.add(t.day);
    }
  }
  for (let d = 1; d <= CHALLENGE_DAYS; d++) {
    const dateStr = getDateForChallengeDay(challengeStartDate, d);
    if (activeDates.has(dateStr)) {
      activeDays.add(d);
    }
  }

  let streak = 0;
  // If today (currentDay) has activity, count backwards from currentDay.
  // Otherwise, if yesterday (currentDay - 1) has activity, streak is still alive from yesterday.
  let cursor = activeDays.has(currentDay) ? currentDay : currentDay - 1;
  while (cursor >= 1 && activeDays.has(cursor)) {
    streak += 1;
    cursor -= 1;
  }
  return streak;
}

export function computeStudyHours(
  tasks: TaskItem[],
  focusSessions: FocusSession[],
  timetable: TimetableSlot[],
  currentDay?: number
): {
  todayActualMinutes: number;
  totalActualMinutes: number;
  todayPlannedMinutes: number;
  totalPlannedMinutes: number;
} {
  // Use actualMinutes from tasks + any completed study timetable slots not already covered,
  // or focusSessions logged for study. To avoid double-counting when focus timer updates task.actualMinutes,
  // focusSessions store session logs (with optional taskId). Task.actualMinutes is incremented when focus finishes,
  // while unlinked focus sessions also exist in focusSessions.
  // So total actual study minutes = sum(focusSessions study minutes) + sum(manual task actualMinutes beyond focusSessions).
  const focusByTask = new Map<string, number>();
  let unlinkedFocusMinutes = 0;
  let todayFocusMinutes = 0;

  for (const fs of focusSessions) {
    if (fs.phase !== "study") continue;
    if (fs.taskId) {
      focusByTask.set(fs.taskId, (focusByTask.get(fs.taskId) ?? 0) + fs.durationMinutes);
    } else {
      unlinkedFocusMinutes += fs.durationMinutes;
    }
  }

  let taskActualTotal = 0;
  let todayTaskActual = 0;
  for (const t of tasks) {
    const val = Math.max(t.actualMinutes, focusByTask.get(t.id) ?? 0);
    taskActualTotal += val;
    if (currentDay !== undefined && t.day === currentDay) {
      todayTaskActual += val;
    }
  }

  // Timetable completed study slots that have duration
  let completedTimetableToday = 0;
  let completedTimetableTotal = 0;
  let todayPlannedMinutes = 0;
  let totalPlannedMinutes = 0;

  for (const slot of timetable) {
    if (slot.type !== "study") continue;
    const dur = Math.max(0, timeStringToMinutes(slot.endTime) - timeStringToMinutes(slot.startTime));
    totalPlannedMinutes += dur;
    if (currentDay !== undefined && slot.day === currentDay) {
      todayPlannedMinutes += dur;
    }
    if (slot.status === "completed") {
      completedTimetableTotal += dur;
      if (currentDay !== undefined && slot.day === currentDay) {
        completedTimetableToday += dur;
      }
    }
  }

  // Today's focus sessions mapped by challenge date? If currentDay provided, include unlinked focus sessions from today
  const totalActualMinutes = Math.max(
    taskActualTotal + unlinkedFocusMinutes,
    completedTimetableTotal
  );
  const todayActualMinutes = Math.max(todayTaskActual + todayFocusMinutes, completedTimetableToday);

  return {
    todayActualMinutes,
    totalActualMinutes,
    todayPlannedMinutes,
    totalPlannedMinutes,
  };
}

export function getMotivationalMessage(
  overallPct: number,
  todayPct: number,
  streak: number,
  currentDay: number
): string {
  if (overallPct >= 90) {
    return "Final stretch! Your consistency across the 20-day sprint puts you ahead of most candidates.";
  }
  if (todayPct === 100) {
    return `Day ${currentDay} cleared 100%! Protect your rest and stay sharp for tomorrow.`;
  }
  if (streak >= 5) {
    return `${streak}-day streak active. Momentum compounds — keep ticking off high-impact tasks.`;
  }
  if (overallPct >= 50) {
    return "Past the halfway mark! Keep turning daily study blocks into shipped code and applications.";
  }
  if (todayPct > 0) {
    return `Solid progress on Day ${currentDay}. Stay locked into the current block and build momentum.`;
  }
  return `Day ${currentDay} is ready. Start with one focused 25-minute block and build from there.`;
}
