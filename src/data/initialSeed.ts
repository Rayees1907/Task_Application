import {
  SCHEMA_VERSION,
  type AppSettings,
  type AppState,
  type InterviewCategory,
  type JobCategory,
  type ProjectMilestone,
} from "@/types";
import { addDaysToDateString, getTodayDateInTimeZone } from "@/lib/date";
import { buildRoadmapTasks, DAY_THEMES } from "./roadmapSeed";
import { buildAllDaysTimetable } from "./timetableSeed";

export const JOB_CATEGORIES: JobCategory[] = [
  "Software Engineer / Associate Software Engineer",
  "Python Developer / Backend Developer",
  "Python Full Stack Developer",
  "DevOps Engineer / Intern",
  "Cloud Engineer / Cloud Support",
  "Linux / System Administrator",
  "Technical / Application Support",
];

export const DEFAULT_JOB_TARGETS: Record<JobCategory, number> = {
  "Software Engineer / Associate Software Engineer": 8,
  "Python Developer / Backend Developer": 8,
  "Python Full Stack Developer": 4,
  "DevOps Engineer / Intern": 6,
  "Cloud Engineer / Cloud Support": 4,
  "Linux / System Administrator": 4,
  "Technical / Application Support": 6,
};

export const INTERVIEW_CATEGORIES: InterviewCategory[] = [
  "Python",
  "Django",
  "Django REST Framework",
  "SQL",
  "Linux",
  "Networking",
  "Git",
  "Docker",
  "Jenkins",
  "GitHub Actions",
  "AWS",
  "Terraform",
  "Ansible",
  "Kubernetes",
  "HR Questions",
];

export const DEFAULT_PROJECT_MILESTONES: ProjectMilestone[] = [
  { id: "pm-1", title: "Requirements and database design", completed: false, dueDay: 11, notes: "" },
  { id: "pm-2", title: "Django project setup", completed: false, dueDay: 11, notes: "" },
  { id: "pm-3", title: "Models and migrations", completed: false, dueDay: 11, notes: "" },
  { id: "pm-4", title: "Authentication", completed: false, dueDay: 12, notes: "" },
  { id: "pm-5", title: "CRUD operations", completed: false, dueDay: 13, notes: "" },
  { id: "pm-6", title: "Frontend templates", completed: false, dueDay: 14, notes: "" },
  { id: "pm-7", title: "REST APIs", completed: false, dueDay: 15, notes: "" },
  { id: "pm-8", title: "PostgreSQL integration", completed: false, dueDay: 15, notes: "" },
  { id: "pm-9", title: "Testing", completed: false, dueDay: 16, notes: "" },
  { id: "pm-10", title: "Dockerization", completed: false, dueDay: 16, notes: "" },
  { id: "pm-11", title: "Nginx and Gunicorn configuration", completed: false, dueDay: 17, notes: "" },
  { id: "pm-12", title: "CI/CD pipeline", completed: false, dueDay: 18, notes: "" },
  { id: "pm-13", title: "Security scanning", completed: false, dueDay: 18, notes: "" },
  { id: "pm-14", title: "Deployment", completed: false, dueDay: 18, notes: "" },
  { id: "pm-15", title: "Documentation", completed: false, dueDay: 19, notes: "" },
  { id: "pm-16", title: "Portfolio integration", completed: false, dueDay: 19, notes: "" },
];

export function createDefaultSettings(): AppSettings {
  return {
    challengeStartDate: addDaysToDateString(getTodayDateInTimeZone("Asia/Kolkata"), 1),
    theme: "dark",
    timeZone: "Asia/Kolkata",
    sidebarCollapsed: false,
    notificationsEnabled: false,
    notifyBeforeMinutes: 5,
    pomodoroMinutes: 25,
    pomodoroBreakMinutes: 5,
    deepWorkMinutes: 50,
    deepWorkBreakMinutes: 10,
    dailyApplicationTargets: { ...DEFAULT_JOB_TARGETS },
  };
}

export function createInitialAppState(): AppState {
  const settings = createDefaultSettings();
  return {
    schemaVersion: SCHEMA_VERSION,
    tasks: buildRoadmapTasks(),
    dayThemes: { ...DAY_THEMES },
    timetable: buildAllDaysTimetable(),
    moshLessons: [],
    project: {
      name: "Job Application Tracker (Django)",
      githubUrl: "",
      deploymentUrl: "",
      notes: "",
      milestones: DEFAULT_PROJECT_MILESTONES.map((m) => ({ ...m })),
    },
    jobs: [],
    interviewQuestions: [],
    mockSessions: [],
    focusSessions: [],
    timer: {
      mode: "pomodoro",
      phase: "study",
      studyMinutes: settings.pomodoroMinutes,
      breakMinutes: settings.pomodoroBreakMinutes,
      remainingSeconds: settings.pomodoroMinutes * 60,
      isRunning: false,
      soundEnabled: true,
    },
    notes: [],
    settings,
  };
}
