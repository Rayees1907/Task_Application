import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  Check,
  Edit3,
  MessageSquareCode,
  Plus,
  RotateCcw,
  Star,
  Trash2,
} from "lucide-react";
import type { InterviewCategory, TaskCategory } from "@/types";
import { useApp } from "@/store/AppContext";
import { computeTaskProgress } from "@/lib/analytics";
import { CATEGORY_COLORS, cn, formatMinutes } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ProgressRing } from "@/components/ui/progress-ring";
import { TaskDetailModal } from "@/components/tasks/TaskDetailModal";

interface LearningTrackerPageProps {
  subject: Extract<TaskCategory, "Python" | "Django" | "SQL" | "DevOps">;
}

const SUBJECT_INTERVIEW_MAP: Record<
  LearningTrackerPageProps["subject"],
  InterviewCategory[]
> = {
  Python: ["Python"],
  Django: ["Django", "Django REST Framework"],
  SQL: ["SQL"],
  DevOps: ["Linux", "Networking", "Git", "Docker", "Jenkins", "GitHub Actions", "AWS", "Terraform", "Ansible", "Kubernetes"],
};

export const LearningTrackerPage: React.FC<LearningTrackerPageProps> = ({ subject }) => {
  const {
    state,
    toggleTaskCompletion,
    updateTask,
    addMoshLesson,
    updateMoshLesson,
    deleteMoshLesson,
    setActivePage,
  } = useApp();

  const [tab, setTab] = useState<"topics" | "exercises" | "revision" | "interviews" | "mosh">("topics");
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  // Mosh manual lesson form
  const [moshSection, setMoshSection] = useState("");
  const [moshTitle, setMoshTitle] = useState("");
  const [moshDuration, setMoshDuration] = useState(15);

  const subjectTasks = useMemo(
    () =>
      state.tasks
        .filter((t) => t.category === subject)
        .sort((a, b) => (a.day !== b.day ? a.day - b.day : a.order - b.order)),
    [state.tasks, subject]
  );

  const stats = useMemo(() => computeTaskProgress(subjectTasks), [subjectTasks]);

  const practicalExercises = useMemo(
    () =>
      subjectTasks.filter((t) =>
        /(solve|build|create|configure|write|design|troubleshoot|push|resolve|practice|assessment)/i.test(
          t.title
        )
      ),
    [subjectTasks]
  );

  const revisionTopics = useMemo(
    () => subjectTasks.filter((t) => t.needsRevision || t.confidence <= 2),
    [subjectTasks]
  );

  const subjectQuestions = useMemo(
    () =>
      state.interviewQuestions.filter((q) =>
        SUBJECT_INTERVIEW_MAP[subject].includes(q.category)
      ),
    [state.interviewQuestions, subject]
  );

  const filteredList = useMemo(() => {
    const base =
      tab === "exercises"
        ? practicalExercises
        : tab === "revision"
          ? revisionTopics
          : subjectTasks;
    const q = search.trim().toLowerCase();
    return q
      ? base.filter(
          (t) =>
            t.title.toLowerCase().includes(q) ||
            t.subcategory.toLowerCase().includes(q) ||
            t.notes.toLowerCase().includes(q)
        )
      : base;
  }, [tab, practicalExercises, revisionTopics, subjectTasks, search]);

  const editingTask = useMemo(
    () => state.tasks.find((t) => t.id === editingTaskId) ?? null,
    [state.tasks, editingTaskId]
  );

  const moshStats = useMemo(() => {
    const total = state.moshLessons.length;
    const completed = state.moshLessons.filter((l) => l.completed).length;
    const totalMins = state.moshLessons.reduce((sum, l) => sum + l.durationMinutes, 0);
    const doneMins = state.moshLessons
      .filter((l) => l.completed)
      .reduce((sum, l) => sum + l.durationMinutes, 0);
    return {
      total,
      completed,
      pct: total > 0 ? Math.round((completed / total) * 100) : 0,
      totalMins,
      doneMins,
    };
  }, [state.moshLessons]);

  const handleAddMosh = (e: React.FormEvent) => {
    e.preventDefault();
    if (!moshTitle.trim()) return;
    addMoshLesson({
      section: moshSection.trim() || "General",
      title: moshTitle.trim(),
      durationMinutes: Math.max(1, Number(moshDuration) || 10),
      completed: false,
      notes: "",
    });
    setMoshTitle("");
  };

  const colorStyle = CATEGORY_COLORS[subject];

  return (
    <div className="space-y-4">
      {/* Top KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <Card className="col-span-2 lg:col-span-1">
          <CardContent className="p-4 flex items-center gap-3">
            <ProgressRing
              value={stats.percentage}
              size={60}
              strokeWidth={5}
              colorClass={
                subject === "Python"
                  ? "text-sky-400"
                  : subject === "Django"
                    ? "text-emerald-400"
                    : subject === "SQL"
                      ? "text-amber-400"
                      : "text-violet-400"
              }
            />
            <div>
              <div className="text-sm font-bold">{subject}</div>
              <div className="text-xs text-muted-foreground">Overall Mastery</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground">Total Topics</div>
            <div className="mt-1 text-2xl font-bold">{stats.effectiveTotal}</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground">Completed</div>
            <div className="mt-1 text-2xl font-bold text-emerald-400">{stats.completed}</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground">Remaining</div>
            <div className="mt-1 text-2xl font-bold text-amber-400">
              {stats.pending + stats.inProgress}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground">Time Spent</div>
            <div className="mt-1 text-2xl font-bold font-mono">
              {formatMinutes(stats.actualMinutes)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-border bg-card p-1">
          <button
            type="button"
            onClick={() => setTab("topics")}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
              tab === "topics" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            All Topics ({subjectTasks.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("exercises")}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
              tab === "exercises"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Practical Exercises ({practicalExercises.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("revision")}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
              tab === "revision"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Needs Revision ({revisionTopics.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("interviews")}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
              tab === "interviews"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Interview Qs ({subjectQuestions.length})
          </button>
          {subject === "Django" && (
            <button
              type="button"
              onClick={() => setTab("mosh")}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                tab === "mosh"
                  ? "bg-emerald-500 text-white"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Mosh Course Tracker ({moshStats.completed}/{moshStats.total})
            </button>
          )}
        </div>

        {tab !== "mosh" && tab !== "interviews" && (
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${subject} topics...`}
            className="w-full sm:w-64"
          />
        )}
      </div>

      {/* Mosh Course Tracker (Django Only) */}
      {tab === "mosh" && subject === "Django" && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-emerald-400" />
                  Mosh Django Course Tracker (Customizable Structure)
                </span>
                <Badge variant="secondary">
                  {moshStats.completed}/{moshStats.total} lessons · {formatMinutes(moshStats.doneMins)} /{" "}
                  {formatMinutes(moshStats.totalMins)}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full bg-emerald-400 transition-all duration-300"
                  style={{ width: `${moshStats.pct}%` }}
                />
              </div>

              <form onSubmit={handleAddMosh} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <Input
                  className="sm:col-span-3"
                  value={moshSection}
                  onChange={(e) => setMoshSection(e.target.value)}
                  placeholder="Section (e.g., Django ORM)"
                />
                <Input
                  required
                  className="sm:col-span-5"
                  value={moshTitle}
                  onChange={(e) => setMoshTitle(e.target.value)}
                  placeholder="Lesson name"
                />
                <Input
                  type="number"
                  min={1}
                  className="sm:col-span-2"
                  value={moshDuration}
                  onChange={(e) => setMoshDuration(Number(e.target.value))}
                  placeholder="Mins"
                />
                <Button type="submit" className="sm:col-span-2">
                  <Plus className="h-4 w-4 mr-1" />
                  Add Lesson
                </Button>
              </form>

              {state.moshLessons.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                  No lessons added yet. Enter your Mosh Django sections, lesson names, and video durations above to track progress accurately without predefined lesson numbers.
                </div>
              ) : (
                <div className="space-y-2">
                  {state.moshLessons.map((lesson) => (
                    <div
                      key={lesson.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border border-border/70 bg-background/50 p-3"
                    >
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            updateMoshLesson(lesson.id, { completed: !lesson.completed })
                          }
                          className={cn(
                            "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border",
                            lesson.completed
                              ? "border-emerald-500 bg-emerald-500 text-white"
                              : "border-muted-foreground/40"
                          )}
                        >
                          {lesson.completed && <Check className="h-3.5 w-3.5" />}
                        </button>
                        <div>
                          <div
                            className={cn(
                              "text-sm font-medium",
                              lesson.completed && "line-through text-muted-foreground"
                            )}
                          >
                            {lesson.title}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {lesson.section} · {lesson.durationMinutes}m
                          </div>
                        </div>
                      </div>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7 text-muted-foreground hover:text-destructive self-end sm:self-center"
                        onClick={() => deleteMoshLesson(lesson.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Linked Interview Questions */}
      {tab === "interviews" && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <MessageSquareCode className="h-4 w-4 text-rose-400" />
              {subject} Interview Questions
            </CardTitle>
            <Button size="sm" variant="outline" onClick={() => setActivePage("interviews")}>
              Manage All Questions
            </Button>
          </CardHeader>
          <CardContent>
            {subjectQuestions.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                No {subject} interview questions saved yet. Open Interview Preparation to add questions and answers.
              </div>
            ) : (
              <div className="space-y-2.5">
                {subjectQuestions.map((q) => (
                  <div
                    key={q.id}
                    className="rounded-lg border border-border/70 bg-background/50 p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold">{q.question}</span>
                      <Badge variant="outline">{q.category}</Badge>
                    </div>
                    {q.answer && (
                      <p className="text-xs text-muted-foreground whitespace-pre-wrap">{q.answer}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Topic-wise Checklist */}
      {tab !== "mosh" && tab !== "interviews" && (
        <div className="space-y-2">
          {filteredList.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-sm text-muted-foreground">
                No topics in this view.
              </CardContent>
            </Card>
          ) : (
            filteredList.map((task) => {
              const isDone = task.status === "completed";
              return (
                <Card
                  key={task.id}
                  className={cn("border-l-4", colorStyle.border, isDone && "opacity-75")}
                >
                  <CardContent className="p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => toggleTaskCompletion(task.id)}
                        className={cn(
                          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                          isDone
                            ? "border-emerald-500 bg-emerald-500 text-white"
                            : "border-muted-foreground/40 hover:border-primary"
                        )}
                      >
                        {isDone && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      </button>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div
                          className={cn(
                            "text-sm font-medium",
                            isDone && "line-through text-muted-foreground"
                          )}
                        >
                          {task.title}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                          <Badge variant="secondary" className="font-mono">
                            Day {task.day}
                          </Badge>
                          <span>{task.subcategory}</span>
                          {task.actualMinutes > 0 && (
                            <span className="font-mono">{formatMinutes(task.actualMinutes)} spent</span>
                          )}
                          {task.notes && (
                            <span className="text-foreground/80 truncate max-w-xs">
                              · Note: {task.notes}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {/* Confidence 1..5 */}
                      <div className="flex items-center gap-0.5" title="Confidence rating (1–5)">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            aria-label={`Confidence ${n}`}
                            onClick={() => updateTask(task.id, { confidence: n })}
                            className="p-0.5"
                          >
                            <Star
                              className={cn(
                                "h-3.5 w-3.5",
                                n <= task.confidence
                                  ? "fill-amber-400 text-amber-400"
                                  : "text-muted-foreground/40"
                              )}
                            />
                          </button>
                        ))}
                      </div>

                      <Button
                        size="sm"
                        variant={task.needsRevision ? "destructive" : "outline"}
                        className="h-7 px-2 text-xs"
                        onClick={() =>
                          updateTask(task.id, { needsRevision: !task.needsRevision })
                        }
                        title="Flag for revision"
                      >
                        {task.needsRevision ? (
                          <>
                            <AlertCircle className="h-3 w-3 mr-1" />
                            Revise
                          </>
                        ) : (
                          <>
                            <RotateCcw className="h-3 w-3 mr-1" />
                            Flag
                          </>
                        )}
                      </Button>

                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7"
                        onClick={() => setEditingTaskId(task.id)}
                        title="Edit notes & details"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      )}

      <TaskDetailModal task={editingTask} onClose={() => setEditingTaskId(null)} />
    </div>
  );
};
