import { describe, expect, it } from "vitest";
import { buildRoadmapTasks } from "@/data/roadmapSeed";
import { buildAllDaysTimetable } from "@/data/timetableSeed";
import {
  computeCategoryProgress,
  computeDayProgress,
  computeLearningStreak,
  computeOverdueTasks,
  computeTaskProgress,
} from "@/lib/analytics";
import {
  addDaysToDateString,
  diffDaysBetweenDateStrings,
  getChallengeCountdown,
  getCurrentChallengeDay,
  getDateForChallengeDay,
  getTodayDateInTimeZone,
  timeStringToMinutes,
} from "@/lib/date";
import { advanceTimerBySeconds } from "@/lib/timer";
import {
  loadStateSync,
  migrateAppState,
  parseImportedBackup,
  saveStateSync,
  STORAGE_KEY,
} from "@/lib/storage";
import { exportJobsToCsv, parseJobsCsv } from "@/lib/csv";
import { createDefaultSettings, createInitialAppState } from "@/data/initialSeed";
import type { TimerState } from "@/types";

describe("Roadmap & Timetable Seed Integrity", () => {
  it("seeds individual tasks across all 20 days", () => {
    const tasks = buildRoadmapTasks();
    expect(tasks.length).toBeGreaterThan(250);
    for (let d = 1; d <= 20; d++) {
      expect(tasks.some((t) => t.day === d)).toBe(true);
    }
  });

  it("seeds 10 hours of daily study and protected lunch/gaming breaks for all 20 days", () => {
    const slots = buildAllDaysTimetable();
    const day1 = slots.filter((s) => s.day === 1);
    const studyMins = day1
      .filter((s) => s.type === "study")
      .reduce(
        (sum, s) => sum + (timeStringToMinutes(s.endTime) - timeStringToMinutes(s.startTime)),
        0
      );
    expect(studyMins).toBe(600);
    const lunch = day1.find((s) => s.startTime === "12:00" && s.endTime === "14:00");
    const gaming = day1.find((s) => s.startTime === "15:30" && s.endTime === "17:00");
    expect(lunch?.protectedBreak).toBe(true);
    expect(gaming?.protectedBreak).toBe(true);
  });
});

describe("Task Progress & Streak Calculations", () => {
  it("computes completion percentage excluding skipped tasks", () => {
    const tasks = buildRoadmapTasks().slice(0, 4);
    tasks[0].status = "completed";
    tasks[1].status = "completed";
    tasks[2].status = "skipped";
    tasks[3].status = "pending";

    const stats = computeTaskProgress(tasks);
    expect(stats.total).toBe(4);
    expect(stats.effectiveTotal).toBe(3);
    expect(stats.completed).toBe(2);
    expect(stats.percentage).toBe(67);
  });

  it("computes category and day progress accurately", () => {
    const tasks = buildRoadmapTasks();
    const d1Python = tasks.filter((t) => t.day === 1 && t.category === "Python");
    d1Python.forEach((t) => {
      t.status = "completed";
    });
    const d1Stats = computeDayProgress(tasks, 1);
    expect(d1Stats.completed).toBe(d1Python.length);

    const pyStats = computeCategoryProgress(tasks, "Python");
    expect(pyStats.completed).toBe(d1Python.length);
  });

  it("identifies overdue tasks from earlier days", () => {
    const tasks = buildRoadmapTasks();
    const overdue = computeOverdueTasks(tasks, 3);
    expect(overdue.every((t) => t.day < 3)).toBe(true);
    expect(overdue.length).toBe(
      tasks.filter((t) => t.day === 1 || t.day === 2).length
    );
  });

  it("calculates consecutive learning streak", () => {
    const tasks = buildRoadmapTasks();
    tasks.find((t) => t.day === 1)!.status = "completed";
    tasks.find((t) => t.day === 2)!.status = "completed";
    tasks.find((t) => t.day === 3)!.status = "completed";

    const streak = computeLearningStreak(tasks, [], "2026-12-01", 3);
    expect(streak).toBe(3);
  });
});

describe("Date & Countdown Calculations", () => {
  it("defaults challenge start date to tomorrow in IST and marks pre-start status", () => {
    const settings = createDefaultSettings();
    const todayIst = getTodayDateInTimeZone("Asia/Kolkata");
    const tomorrowIst = addDaysToDateString(todayIst, 1);
    expect(settings.challengeStartDate).toBe(tomorrowIst);

    const preStart = getCurrentChallengeDay(tomorrowIst, "Asia/Kolkata");
    expect(preStart.isBeforeStart).toBe(true);
    expect(preStart.currentDay).toBe(1);
    expect(preStart.daysRemaining).toBe(20);
  });

  it("computes challenge day and remaining days from start date", () => {
    const now = new Date("2026-12-05T10:00:00+05:30");
    const info = getCurrentChallengeDay("2026-12-01", "Asia/Kolkata", now);
    expect(info.currentDay).toBe(5);
    expect(info.daysRemaining).toBe(15);
    expect(info.isBeforeStart).toBe(false);
    expect(info.endDate).toBe("2026-12-20");
  });

  it("handles date arithmetic and countdown cleanly", () => {
    expect(addDaysToDateString("2026-12-01", 19)).toBe("2026-12-20");
    expect(getDateForChallengeDay("2026-12-01", 1)).toBe("2026-12-01");
    expect(diffDaysBetweenDateStrings("2026-12-01", "2026-12-20")).toBe(19);

    const now = new Date("2026-12-20T22:59:00+05:30");
    const cd = getChallengeCountdown("2026-12-01", "Asia/Kolkata", now);
    expect(cd.days).toBe(0);
    expect(cd.hours).toBe(1);
    expect(cd.minutes).toBe(0);
    expect(cd.ended).toBe(false);
  });
});

describe("Timer Logic", () => {
  it("decrements remaining seconds while running", () => {
    const timer: TimerState = {
      mode: "pomodoro",
      phase: "study",
      studyMinutes: 25,
      breakMinutes: 5,
      remainingSeconds: 1500,
      isRunning: true,
      soundEnabled: true,
    };
    const res = advanceTimerBySeconds(timer, 120, 10000);
    expect(res.nextTimer.remainingSeconds).toBe(1380);
    expect(res.completedPhase).toBeUndefined();
  });

  it("transitions from study to break on completion and emits completedPhase", () => {
    const timer: TimerState = {
      mode: "pomodoro",
      phase: "study",
      studyMinutes: 25,
      breakMinutes: 5,
      remainingSeconds: 10,
      isRunning: true,
      linkedTaskId: "d1-t1",
      soundEnabled: true,
    };
    const res = advanceTimerBySeconds(timer, 15, 20000);
    expect(res.completedPhase).toEqual({
      phase: "study",
      durationMinutes: 25,
      linkedTaskId: "d1-t1",
      mode: "pomodoro",
    });
    expect(res.nextTimer.phase).toBe("break");
    expect(res.nextTimer.remainingSeconds).toBe(300);
    expect(res.nextTimer.isRunning).toBe(false);
  });
});

describe("Persistence, Migration & CSV", () => {
  it("persists and loads state via storage abstraction", () => {
    const mem = new Map<string, string>();
    const fakeStorage = {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => {
        mem.set(k, v);
      },
    };
    const state = createInitialAppState();
    state.tasks[0].status = "completed";
    expect(saveStateSync(state, fakeStorage)).toBe(true);
    expect(mem.has(STORAGE_KEY)).toBe(true);

    const restored = loadStateSync(fakeStorage);
    expect(restored.tasks[0].status).toBe("completed");
  });

  it("migrates partial backups without losing defaults and validates JSON import", () => {
    const migrated = migrateAppState({ settings: { theme: "light" } });
    expect(migrated.settings.theme).toBe("light");
    expect(migrated.tasks.length).toBeGreaterThan(250);
    expect(() => parseImportedBackup("{}")).toThrow();
  });

  it("exports and imports job applications via CSV roundtrip", () => {
    const csv = exportJobsToCsv([
      {
        id: "j1",
        company: "Acme Corp, Inc.",
        title: "Python Backend Developer",
        category: "Python Developer / Backend Developer",
        location: "Bengaluru",
        experience: "0-2 yrs",
        description: "Build Django APIs",
        url: "https://example.com",
        matchingSkills: ["Python", "Django", "Docker"],
        appliedDate: "2026-12-04",
        status: "Applied",
        notes: "Referred",
      },
    ]);
    const parsed = parseJobsCsv(csv, "2026-12-04");
    expect(parsed).toHaveLength(1);
    expect(parsed[0].company).toBe("Acme Corp, Inc.");
    expect(parsed[0].matchingSkills).toEqual(["Python", "Django", "Docker"]);
  });
});
