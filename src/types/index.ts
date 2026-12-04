export const SCHEMA_VERSION = 1;

export type PageId =
  | "overview"
  | "today"
  | "roadmap"
  | "timetable"
  | "python"
  | "django"
  | "sql"
  | "devops"
  | "project"
  | "interviews"
  | "jobs"
  | "calendar"
  | "timer"
  | "notes"
  | "analytics"
  | "settings";

export type TaskCategory =
  | "Python"
  | "SQL"
  | "Django"
  | "DevOps"
  | "Project"
  | "Interview"
  | "Career";

export type TaskStatus = "pending" | "in_progress" | "completed" | "skipped";

export type TaskPriority = "low" | "medium" | "high" | "critical";

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface TaskItem {
  id: string;
  day: number;
  title: string;
  category: TaskCategory;
  subcategory: string;
  status: TaskStatus;
  priority: TaskPriority;
  estimatedMinutes: number;
  actualMinutes: number;
  startedAt?: string;
  completedAt?: string;
  notes: string;
  resourceLinks: string[];
  githubLinks: string[];
  subtasks: SubTask[];
  order: number;
  confidence: number;
  needsRevision: boolean;
  isCustom?: boolean;
}

export interface TimetableSlot {
  id: string;
  day: number;
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  title: string;
  type: "study" | "break";
  category?: TaskCategory;
  status: "pending" | "in_progress" | "completed";
  protectedBreak?: boolean;
  startedAt?: string;
  completedAt?: string;
}

export interface MoshLesson {
  id: string;
  section: string;
  title: string;
  durationMinutes: number;
  completed: boolean;
  notes: string;
}

export interface ProjectMilestone {
  id: string;
  title: string;
  completed: boolean;
  dueDay: number;
  notes: string;
}

export interface ProjectData {
  name: string;
  githubUrl: string;
  deploymentUrl: string;
  notes: string;
  milestones: ProjectMilestone[];
}

export type JobCategory =
  | "Software Engineer / Associate Software Engineer"
  | "Python Developer / Backend Developer"
  | "Python Full Stack Developer"
  | "DevOps Engineer / Intern"
  | "Cloud Engineer / Cloud Support"
  | "Linux / System Administrator"
  | "Technical / Application Support";

export type JobStatus =
  | "Saved"
  | "Applied"
  | "Assessment"
  | "Interview Scheduled"
  | "Interview Completed"
  | "Offer Received"
  | "Rejected"
  | "No Response"
  | "Expired";

export interface JobApplication {
  id: string;
  company: string;
  title: string;
  category: JobCategory;
  location: string;
  experience: string;
  description: string;
  url: string;
  matchingSkills: string[];
  appliedDate: string; // YYYY-MM-DD
  deadline?: string;
  salary?: string;
  recruiterContact?: string;
  followUpDate?: string;
  interviewDate?: string;
  status: JobStatus;
  notes: string;
}

export type InterviewCategory =
  | "Python"
  | "Django"
  | "Django REST Framework"
  | "SQL"
  | "Linux"
  | "Networking"
  | "Git"
  | "Docker"
  | "Jenkins"
  | "GitHub Actions"
  | "AWS"
  | "Terraform"
  | "Ansible"
  | "Kubernetes"
  | "HR Questions";

export interface InterviewQuestion {
  id: string;
  category: InterviewCategory;
  question: string;
  answer: string;
  revised: boolean;
  confidence: number; // 1..5
  flagged: boolean;
  createdAt: string;
}

export interface MockInterviewSession {
  id: string;
  title: string;
  category: InterviewCategory | "Mixed";
  date: string;
  durationMinutes: number;
  score: number; // 1..10
  notes: string;
}

export interface FocusSession {
  id: string;
  taskId?: string;
  category?: TaskCategory;
  mode: "pomodoro" | "deep" | "custom";
  phase: "study" | "break";
  durationMinutes: number;
  startedAt: string;
  completedAt: string;
  date: string; // YYYY-MM-DD
}

export interface TimerState {
  mode: "pomodoro" | "deep" | "custom";
  phase: "study" | "break";
  studyMinutes: number;
  breakMinutes: number;
  remainingSeconds: number;
  isRunning: boolean;
  lastTickAt?: number;
  linkedTaskId?: string;
  soundEnabled: boolean;
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  pinned: boolean;
  linkedTaskId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AppSettings {
  challengeStartDate: string; // YYYY-MM-DD
  theme: "dark" | "light";
  timeZone: string;
  sidebarCollapsed: boolean;
  notificationsEnabled: boolean;
  notifyBeforeMinutes: number;
  pomodoroMinutes: number;
  pomodoroBreakMinutes: number;
  deepWorkMinutes: number;
  deepWorkBreakMinutes: number;
  dailyApplicationTargets: Record<JobCategory, number>;
}

export interface UndoTaskSnapshot {
  taskId: string;
  previousStatus: TaskStatus;
  previousCompletedAt?: string;
}

export interface AppState {
  schemaVersion: number;
  tasks: TaskItem[];
  dayThemes: Record<number, string>;
  timetable: TimetableSlot[];
  moshLessons: MoshLesson[];
  project: ProjectData;
  jobs: JobApplication[];
  interviewQuestions: InterviewQuestion[];
  mockSessions: MockInterviewSession[];
  focusSessions: FocusSession[];
  timer: TimerState;
  notes: NoteItem[];
  settings: AppSettings;
  lastUndoTask?: UndoTaskSnapshot;
}
