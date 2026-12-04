import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import type {
  AppSettings,
  AppState,
  FocusSession,
  InterviewQuestion,
  JobApplication,
  MockInterviewSession,
  MoshLesson,
  NoteItem,
  PageId,
  ProjectMilestone,
  TaskCategory,
  TaskItem,
  TaskStatus,
  TimerState,
  TimetableSlot,
} from "@/types";
import { createInitialAppState } from "@/data/initialSeed";
import { buildRoadmapTasks } from "@/data/roadmapSeed";
import { buildAllDaysTimetable } from "@/data/timetableSeed";
import { loadStateSync, readFromIndexedDB, saveStateSync } from "@/lib/storage";
import { getCurrentChallengeDay, getTodayDateInTimeZone } from "@/lib/date";
import { advanceTimerBySeconds, playTimerChime } from "@/lib/timer";
import { generateId } from "@/lib/utils";

interface AppContextValue {
  state: AppState;
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  selectedDay: number;
  setSelectedDay: (day: number) => void;
  currentChallengeDay: number;
  daysRemaining: number;
  isBeforeStart: boolean;
  isCompletedPeriod: boolean;
  toastMessage: string | null;
  showToast: (msg: string) => void;

  // Tasks
  toggleTaskCompletion: (taskId: string) => void;
  setTaskStatus: (taskId: string, status: TaskStatus) => void;
  undoLastTaskChange: () => void;
  updateTask: (taskId: string, patch: Partial<TaskItem>) => void;
  addTask: (task: Omit<TaskItem, "id" | "order">) => void;
  deleteTask: (taskId: string) => void;
  reorderDayTasks: (day: number, orderedIds: string[]) => void;
  moveUnfinishedTasks: (fromDay: number, toDay: number) => number;
  markCategoryCompleted: (category: TaskCategory, day?: number) => void;
  copyDayChecklist: (fromDay: number, toDay: number) => number;

  // Timetable
  updateTimetableSlot: (slotId: string, patch: Partial<TimetableSlot>) => void;
  addTimetableSlot: (slot: Omit<TimetableSlot, "id">) => void;
  deleteTimetableSlot: (slotId: string) => void;
  resetDayTimetable: (day: number) => void;

  // Mosh Django Lessons
  addMoshLesson: (lesson: Omit<MoshLesson, "id">) => void;
  updateMoshLesson: (id: string, patch: Partial<MoshLesson>) => void;
  deleteMoshLesson: (id: string) => void;

  // Project
  updateProjectMeta: (patch: Partial<Pick<AppState["project"], "name" | "githubUrl" | "deploymentUrl" | "notes">>) => void;
  toggleProjectMilestone: (id: string) => void;
  updateProjectMilestone: (id: string, patch: Partial<ProjectMilestone>) => void;
  addProjectMilestone: (title: string, dueDay: number) => void;
  deleteProjectMilestone: (id: string) => void;

  // Jobs
  addJob: (job: Omit<JobApplication, "id">) => void;
  importJobs: (jobs: JobApplication[]) => void;
  updateJob: (id: string, patch: Partial<JobApplication>) => void;
  deleteJob: (id: string) => void;

  // Interviews
  addInterviewQuestion: (q: Omit<InterviewQuestion, "id" | "createdAt">) => void;
  updateInterviewQuestion: (id: string, patch: Partial<InterviewQuestion>) => void;
  deleteInterviewQuestion: (id: string) => void;
  addMockSession: (s: Omit<MockInterviewSession, "id">) => void;
  deleteMockSession: (id: string) => void;

  // Notes
  addNote: (note: Omit<NoteItem, "id" | "createdAt" | "updatedAt">) => void;
  updateNote: (id: string, patch: Partial<NoteItem>) => void;
  deleteNote: (id: string) => void;

  // Timer
  setTimerMode: (mode: TimerState["mode"], customMinutes?: number, customBreak?: number) => void;
  startTimer: () => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  setTimerLinkedTask: (taskId?: string) => void;
  toggleTimerSound: () => void;
  switchTimerPhase: (phase: "study" | "break") => void;

  // Settings & Data Management
  updateSettings: (patch: Partial<AppSettings>) => void;
  importFullState: (newState: AppState) => void;
  resetProgressOnly: () => void;
  resetEntireApp: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => {
    const loaded = loadStateSync();
    // Recover running timer across browser refresh
    if (loaded.timer.isRunning && loaded.timer.lastTickAt) {
      const elapsedSec = Math.floor((Date.now() - loaded.timer.lastTickAt) / 1000);
      if (elapsedSec > 0) {
        const res = advanceTimerBySeconds(loaded.timer, elapsedSec, Date.now());
        loaded.timer = res.nextTimer;
        if (res.completedPhase && res.completedPhase.phase === "study") {
          const today = getTodayDateInTimeZone(loaded.settings.timeZone);
          const session: FocusSession = {
            id: generateId("fs"),
            taskId: res.completedPhase.linkedTaskId,
            category: loaded.tasks.find((t) => t.id === res.completedPhase?.linkedTaskId)?.category,
            mode: res.completedPhase.mode,
            phase: "study",
            durationMinutes: res.completedPhase.durationMinutes,
            startedAt: new Date(
              Date.now() - res.completedPhase.durationMinutes * 60000
            ).toISOString(),
            completedAt: new Date().toISOString(),
            date: today,
          };
          loaded.focusSessions = [session, ...loaded.focusSessions];
          if (res.completedPhase.linkedTaskId) {
            loaded.tasks = loaded.tasks.map((t) =>
              t.id === res.completedPhase?.linkedTaskId
                ? { ...t, actualMinutes: t.actualMinutes + res.completedPhase.durationMinutes }
                : t
            );
          }
        }
      }
    }
    return loaded;
  });

  const challengeInfo = useMemo(
    () => getCurrentChallengeDay(state.settings.challengeStartDate, state.settings.timeZone),
    [state.settings.challengeStartDate, state.settings.timeZone]
  );

  const [activePage, setActivePage] = useState<PageId>("overview");
  const [selectedDay, setSelectedDay] = useState<number>(challengeInfo.currentDay);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | undefined>(undefined);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 3200);
  };

  // IndexedDB hydration fallback if localStorage was empty
  useEffect(() => {
    if (!window.localStorage.getItem("careersprint_state")) {
      void readFromIndexedDB().then((idbState) => {
        if (idbState) {
          setState(idbState);
        }
      });
    }
  }, []);

  // Persist on every state change
  useEffect(() => {
    saveStateSync(state);
  }, [state]);

  // Apply theme class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [state.settings.theme]);

  // Timer tick interval (runs only while timer is active to keep laptop RAM/CPU low)
  useEffect(() => {
    if (!state.timer.isRunning) return;
    const interval = window.setInterval(() => {
      setState((prev) => {
        if (!prev.timer.isRunning) return prev;
        const now = Date.now();
        const elapsed = prev.timer.lastTickAt
          ? Math.max(1, Math.floor((now - prev.timer.lastTickAt) / 1000))
          : 1;
        const { nextTimer, completedPhase } = advanceTimerBySeconds(prev.timer, elapsed, now);

        if (!completedPhase) {
          return { ...prev, timer: nextTimer };
        }

        if (prev.timer.soundEnabled) {
          playTimerChime();
        }
        if (
          prev.settings.notificationsEnabled &&
          typeof Notification !== "undefined" &&
          Notification.permission === "granted"
        ) {
          new Notification("CareerSprint Timer", {
            body:
              completedPhase.phase === "study"
                ? `Study block (${completedPhase.durationMinutes}m) complete! Time for a break.`
                : "Break complete! Ready for the next focus block.",
          });
        }

        const today = getTodayDateInTimeZone(prev.settings.timeZone);
        const newSession: FocusSession = {
          id: generateId("fs"),
          taskId: completedPhase.linkedTaskId,
          category: prev.tasks.find((t) => t.id === completedPhase.linkedTaskId)?.category,
          mode: completedPhase.mode,
          phase: completedPhase.phase,
          durationMinutes: completedPhase.durationMinutes,
          startedAt: new Date(now - completedPhase.durationMinutes * 60000).toISOString(),
          completedAt: new Date(now).toISOString(),
          date: today,
        };

        const updatedTasks =
          completedPhase.phase === "study" && completedPhase.linkedTaskId
            ? prev.tasks.map((t) =>
                t.id === completedPhase.linkedTaskId
                  ? { ...t, actualMinutes: t.actualMinutes + completedPhase.durationMinutes }
                  : t
              )
            : prev.tasks;

        return {
          ...prev,
          timer: nextTimer,
          focusSessions: [newSession, ...prev.focusSessions],
          tasks: updatedTasks,
        };
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [state.timer.isRunning]);

  // Task operations
  const setTaskStatus = (taskId: string, status: TaskStatus) => {
    setState((prev) => {
      const target = prev.tasks.find((t) => t.id === taskId);
      if (!target) return prev;
      const nowIso = new Date().toISOString();
      return {
        ...prev,
        lastUndoTask: {
          taskId,
          previousStatus: target.status,
          previousCompletedAt: target.completedAt,
        },
        tasks: prev.tasks.map((t) => {
          if (t.id !== taskId) return t;
          return {
            ...t,
            status,
            startedAt: status === "in_progress" && !t.startedAt ? nowIso : t.startedAt,
            completedAt: status === "completed" ? nowIso : undefined,
          };
        }),
      };
    });
  };

  const toggleTaskCompletion = (taskId: string) => {
    const target = state.tasks.find((t) => t.id === taskId);
    if (!target) return;
    const nextStatus: TaskStatus = target.status === "completed" ? "pending" : "completed";
    setTaskStatus(taskId, nextStatus);
    if (nextStatus === "completed") {
      showToast(`Completed: ${target.title}`);
    }
  };

  const undoLastTaskChange = () => {
    setState((prev) => {
      if (!prev.lastUndoTask) return prev;
      const { taskId, previousStatus, previousCompletedAt } = prev.lastUndoTask;
      return {
        ...prev,
        lastUndoTask: undefined,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? { ...t, status: previousStatus, completedAt: previousCompletedAt }
            : t
        ),
      };
    });
    showToast("Task status restored.");
  };

  const updateTask = (taskId: string, patch: Partial<TaskItem>) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, ...patch } : t)),
    }));
  };

  const addTask = (task: Omit<TaskItem, "id" | "order">) => {
    setState((prev) => {
      const maxOrder = prev.tasks
        .filter((t) => t.day === task.day)
        .reduce((max, t) => Math.max(max, t.order), 0);
      const newTask: TaskItem = {
        ...task,
        id: generateId("task"),
        order: maxOrder + 1,
        isCustom: true,
      };
      return { ...prev, tasks: [...prev.tasks, newTask] };
    });
    showToast("Task added.");
  };

  const deleteTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
    showToast("Task deleted.");
  };

  const reorderDayTasks = (day: number, orderedIds: string[]) => {
    setState((prev) => {
      const rank = new Map<string, number>();
      orderedIds.forEach((id, i) => rank.set(id, i + 1));
      return {
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.day === day && rank.has(t.id) ? { ...t, order: rank.get(t.id)! } : t
        ),
      };
    });
  };

  const moveUnfinishedTasks = (fromDay: number, toDay: number): number => {
    let moved = 0;
    setState((prev) => {
      const targetMaxOrder = prev.tasks
        .filter((t) => t.day === toDay)
        .reduce((max, t) => Math.max(max, t.order), 0);
      let offset = 1;
      const updated = prev.tasks.map((t) => {
        if (t.day === fromDay && (t.status === "pending" || t.status === "in_progress")) {
          moved += 1;
          return { ...t, day: toDay, order: targetMaxOrder + offset++ };
        }
        return t;
      });
      return { ...prev, tasks: updated };
    });
    if (moved > 0) showToast(`Moved ${moved} unfinished task(s) to Day ${toDay}.`);
    return moved;
  };

  const markCategoryCompleted = (category: TaskCategory, day?: number) => {
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => {
        if (t.category !== category) return t;
        if (day !== undefined && t.day !== day) return t;
        if (t.status === "completed") return t;
        return { ...t, status: "completed", completedAt: nowIso };
      }),
    }));
    showToast(
      day !== undefined
        ? `Marked all Day ${day} ${category} tasks completed.`
        : `Marked all ${category} tasks completed.`
    );
  };

  const copyDayChecklist = (fromDay: number, toDay: number): number => {
    let copied = 0;
    setState((prev) => {
      const sourceTasks = prev.tasks
        .filter((t) => t.day === fromDay)
        .sort((a, b) => a.order - b.order);
      const targetMax = prev.tasks
        .filter((t) => t.day === toDay)
        .reduce((max, t) => Math.max(max, t.order), 0);
      const clones: TaskItem[] = sourceTasks.map((t, idx) => ({
        ...t,
        id: generateId("copy"),
        day: toDay,
        status: "pending",
        actualMinutes: 0,
        startedAt: undefined,
        completedAt: undefined,
        order: targetMax + idx + 1,
        isCustom: true,
        subtasks: t.subtasks.map((s) => ({ ...s, id: generateId("sub"), completed: false })),
      }));
      copied = clones.length;
      return { ...prev, tasks: [...prev.tasks, ...clones] };
    });
    if (copied > 0) showToast(`Copied ${copied} tasks from Day ${fromDay} to Day ${toDay}.`);
    return copied;
  };

  // Timetable operations
  const updateTimetableSlot = (slotId: string, patch: Partial<TimetableSlot>) => {
    setState((prev) => ({
      ...prev,
      timetable: prev.timetable.map((s) => (s.id === slotId ? { ...s, ...patch } : s)),
    }));
  };

  const addTimetableSlot = (slot: Omit<TimetableSlot, "id">) => {
    setState((prev) => ({
      ...prev,
      timetable: [...prev.timetable, { ...slot, id: generateId("tt") }],
    }));
    showToast("Timetable activity added.");
  };

  const deleteTimetableSlot = (slotId: string) => {
    setState((prev) => ({
      ...prev,
      timetable: prev.timetable.filter((s) => s.id !== slotId),
    }));
    showToast("Timetable activity removed.");
  };

  const resetDayTimetable = (day: number) => {
    const freshDay = buildAllDaysTimetable().filter((s) => s.day === day);
    setState((prev) => ({
      ...prev,
      timetable: [...prev.timetable.filter((s) => s.day !== day), ...freshDay],
    }));
    showToast(`Reset Day ${day} timetable to default.`);
  };

  // Mosh lessons
  const addMoshLesson = (lesson: Omit<MoshLesson, "id">) => {
    setState((prev) => ({
      ...prev,
      moshLessons: [...prev.moshLessons, { ...lesson, id: generateId("mosh") }],
    }));
  };

  const updateMoshLesson = (id: string, patch: Partial<MoshLesson>) => {
    setState((prev) => ({
      ...prev,
      moshLessons: prev.moshLessons.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    }));
  };

  const deleteMoshLesson = (id: string) => {
    setState((prev) => ({
      ...prev,
      moshLessons: prev.moshLessons.filter((l) => l.id !== id),
    }));
  };

  // Project
  const updateProjectMeta = (
    patch: Partial<Pick<AppState["project"], "name" | "githubUrl" | "deploymentUrl" | "notes">>
  ) => {
    setState((prev) => ({ ...prev, project: { ...prev.project, ...patch } }));
  };

  const toggleProjectMilestone = (id: string) => {
    setState((prev) => ({
      ...prev,
      project: {
        ...prev.project,
        milestones: prev.project.milestones.map((m) =>
          m.id === id ? { ...m, completed: !m.completed } : m
        ),
      },
    }));
  };

  const updateProjectMilestone = (id: string, patch: Partial<ProjectMilestone>) => {
    setState((prev) => ({
      ...prev,
      project: {
        ...prev.project,
        milestones: prev.project.milestones.map((m) => (m.id === id ? { ...m, ...patch } : m)),
      },
    }));
  };

  const addProjectMilestone = (title: string, dueDay: number) => {
    setState((prev) => ({
      ...prev,
      project: {
        ...prev.project,
        milestones: [
          ...prev.project.milestones,
          { id: generateId("pm"), title, completed: false, dueDay, notes: "" },
        ],
      },
    }));
  };

  const deleteProjectMilestone = (id: string) => {
    setState((prev) => ({
      ...prev,
      project: {
        ...prev.project,
        milestones: prev.project.milestones.filter((m) => m.id !== id),
      },
    }));
  };

  // Jobs
  const addJob = (job: Omit<JobApplication, "id">) => {
    setState((prev) => ({
      ...prev,
      jobs: [{ ...job, id: generateId("job") }, ...prev.jobs],
    }));
    showToast("Application recorded.");
  };

  const importJobs = (jobs: JobApplication[]) => {
    setState((prev) => ({ ...prev, jobs: [...jobs, ...prev.jobs] }));
    showToast(`Imported ${jobs.length} job application(s).`);
  };

  const updateJob = (id: string, patch: Partial<JobApplication>) => {
    setState((prev) => ({
      ...prev,
      jobs: prev.jobs.map((j) => (j.id === id ? { ...j, ...patch } : j)),
    }));
  };

  const deleteJob = (id: string) => {
    setState((prev) => ({
      ...prev,
      jobs: prev.jobs.filter((j) => j.id !== id),
    }));
    showToast("Application deleted.");
  };

  // Interviews
  const addInterviewQuestion = (q: Omit<InterviewQuestion, "id" | "createdAt">) => {
    setState((prev) => ({
      ...prev,
      interviewQuestions: [
        { ...q, id: generateId("iq"), createdAt: new Date().toISOString() },
        ...prev.interviewQuestions,
      ],
    }));
    showToast("Interview question added.");
  };

  const updateInterviewQuestion = (id: string, patch: Partial<InterviewQuestion>) => {
    setState((prev) => ({
      ...prev,
      interviewQuestions: prev.interviewQuestions.map((q) =>
        q.id === id ? { ...q, ...patch } : q
      ),
    }));
  };

  const deleteInterviewQuestion = (id: string) => {
    setState((prev) => ({
      ...prev,
      interviewQuestions: prev.interviewQuestions.filter((q) => q.id !== id),
    }));
  };

  const addMockSession = (s: Omit<MockInterviewSession, "id">) => {
    setState((prev) => ({
      ...prev,
      mockSessions: [{ ...s, id: generateId("mock") }, ...prev.mockSessions],
    }));
    showToast("Mock interview logged.");
  };

  const deleteMockSession = (id: string) => {
    setState((prev) => ({
      ...prev,
      mockSessions: prev.mockSessions.filter((m) => m.id !== id),
    }));
  };

  // Notes
  const addNote = (note: Omit<NoteItem, "id" | "createdAt" | "updatedAt">) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      notes: [
        { ...note, id: generateId("note"), createdAt: now, updatedAt: now },
        ...prev.notes,
      ],
    }));
    showToast("Note created.");
  };

  const updateNote = (id: string, patch: Partial<NoteItem>) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n
      ),
    }));
  };

  const deleteNote = (id: string) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id),
    }));
    showToast("Note deleted.");
  };

  // Timer
  const setTimerMode = (
    mode: TimerState["mode"],
    customMinutes?: number,
    customBreak?: number
  ) => {
    setState((prev) => {
      const studyMinutes =
        mode === "pomodoro"
          ? prev.settings.pomodoroMinutes
          : mode === "deep"
            ? prev.settings.deepWorkMinutes
            : customMinutes ?? prev.timer.studyMinutes;
      const breakMinutes =
        mode === "pomodoro"
          ? prev.settings.pomodoroBreakMinutes
          : mode === "deep"
            ? prev.settings.deepWorkBreakMinutes
            : customBreak ?? prev.timer.breakMinutes;
      return {
        ...prev,
        timer: {
          ...prev.timer,
          mode,
          phase: "study",
          studyMinutes,
          breakMinutes,
          remainingSeconds: studyMinutes * 60,
          isRunning: false,
          lastTickAt: undefined,
        },
      };
    });
  };

  const startTimer = () => {
    setState((prev) => ({
      ...prev,
      timer: { ...prev.timer, isRunning: true, lastTickAt: Date.now() },
    }));
  };

  const pauseTimer = () => {
    setState((prev) => ({
      ...prev,
      timer: { ...prev.timer, isRunning: false, lastTickAt: undefined },
    }));
  };

  const resetTimer = () => {
    setState((prev) => ({
      ...prev,
      timer: {
        ...prev.timer,
        isRunning: false,
        lastTickAt: undefined,
        remainingSeconds:
          (prev.timer.phase === "study" ? prev.timer.studyMinutes : prev.timer.breakMinutes) * 60,
      },
    }));
  };

  const switchTimerPhase = (phase: "study" | "break") => {
    setState((prev) => ({
      ...prev,
      timer: {
        ...prev.timer,
        phase,
        isRunning: false,
        lastTickAt: undefined,
        remainingSeconds:
          (phase === "study" ? prev.timer.studyMinutes : prev.timer.breakMinutes) * 60,
      },
    }));
  };

  const setTimerLinkedTask = (taskId?: string) => {
    setState((prev) => ({
      ...prev,
      timer: { ...prev.timer, linkedTaskId: taskId },
    }));
  };

  const toggleTimerSound = () => {
    setState((prev) => ({
      ...prev,
      timer: { ...prev.timer, soundEnabled: !prev.timer.soundEnabled },
    }));
  };

  // Settings
  const updateSettings = (patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const importFullState = (newState: AppState) => {
    setState(newState);
    showToast("Backup restored successfully.");
  };

  const resetProgressOnly = () => {
    setState((prev) => ({
      ...prev,
      tasks: buildRoadmapTasks(),
      timetable: buildAllDaysTimetable(),
      focusSessions: [],
      project: {
        ...prev.project,
        milestones: prev.project.milestones.map((m) => ({ ...m, completed: false })),
      },
      lastUndoTask: undefined,
    }));
    showToast("Learning & task progress reset.");
  };

  const resetEntireApp = () => {
    const fresh = createInitialAppState();
    setState(fresh);
    setSelectedDay(1);
    showToast("Application reset to factory defaults.");
  };

  return (
    <AppContext.Provider
      value={{
        state,
        activePage,
        setActivePage,
        selectedDay,
        setSelectedDay,
        currentChallengeDay: challengeInfo.currentDay,
        daysRemaining: challengeInfo.daysRemaining,
        isBeforeStart: challengeInfo.isBeforeStart,
        isCompletedPeriod: challengeInfo.isCompletedPeriod,
        toastMessage,
        showToast,
        toggleTaskCompletion,
        setTaskStatus,
        undoLastTaskChange,
        updateTask,
        addTask,
        deleteTask,
        reorderDayTasks,
        moveUnfinishedTasks,
        markCategoryCompleted,
        copyDayChecklist,
        updateTimetableSlot,
        addTimetableSlot,
        deleteTimetableSlot,
        resetDayTimetable,
        addMoshLesson,
        updateMoshLesson,
        deleteMoshLesson,
        updateProjectMeta,
        toggleProjectMilestone,
        updateProjectMilestone,
        addProjectMilestone,
        deleteProjectMilestone,
        addJob,
        importJobs,
        updateJob,
        deleteJob,
        addInterviewQuestion,
        updateInterviewQuestion,
        deleteInterviewQuestion,
        addMockSession,
        deleteMockSession,
        addNote,
        updateNote,
        deleteNote,
        setTimerMode,
        startTimer,
        pauseTimer,
        resetTimer,
        setTimerLinkedTask,
        toggleTimerSound,
        switchTimerPhase,
        updateSettings,
        importFullState,
        resetProgressOnly,
        resetEntireApp,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
