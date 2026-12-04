import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRightLeft,
  Calendar as CalendarIcon,
  Check,
  CheckCheck,
  Copy,
  Edit3,
  GripVertical,
  Kanban,
  List,
  Play,
  Plus,
  Search,
  Timer,
} from "lucide-react";
import type { TaskCategory, TaskItem, TaskPriority, TaskStatus } from "@/types";
import { useApp } from "@/store/AppContext";
import {
  CATEGORY_COLORS,
  cn,
  formatMinutes,
  PRIORITY_COLORS,
  STATUS_LABELS,
} from "@/lib/utils";
import { computeOverdueTasks, computeTaskProgress } from "@/lib/analytics";
import { getDateForChallengeDay, formatReadableDate } from "@/lib/date";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { TaskDetailModal } from "./TaskDetailModal";

const CATEGORIES: TaskCategory[] = [
  "Python",
  "Django",
  "SQL",
  "DevOps",
  "Project",
  "Interview",
  "Career",
];

interface TaskBoardProps {
  mode: "day" | "all";
  day?: number;
  onDayChange?: (day: number) => void;
}

export const TaskBoard: React.FC<TaskBoardProps> = ({ mode, day, onDayChange }) => {
  const {
    state,
    currentChallengeDay,
    toggleTaskCompletion,
    setTaskStatus,
    addTask,
    reorderDayTasks,
    moveUnfinishedTasks,
    markCategoryCompleted,
    copyDayChecklist,
    setTimerLinkedTask,
    setActivePage,
  } = useApp();

  const activeDay = day ?? currentChallengeDay;
  const [viewMode, setViewMode] = useState<"list" | "kanban" | "calendar">("list");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [moveConfirmOpen, setMoveConfirmOpen] = useState(false);
  const [moveTargetDay, setMoveTargetDay] = useState<number>(Math.min(20, activeDay + 1));
  const [copyOpen, setCopyOpen] = useState(false);
  const [copyTargetDay, setCopyTargetDay] = useState<number>(Math.min(20, activeDay + 1));
  const [draggedId, setDraggedId] = useState<string | null>(null);

  // Add task form state
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<TaskCategory>("Python");
  const [newSubcategory, setNewSubcategory] = useState("Custom");
  const [newPriority, setNewPriority] = useState<TaskPriority>("medium");
  const [newMinutes, setNewMinutes] = useState(30);
  const [newDay, setNewDay] = useState(activeDay);

  const editingTask = useMemo(
    () => state.tasks.find((t) => t.id === editingTaskId) ?? null,
    [state.tasks, editingTaskId]
  );

  const overdueTasks = useMemo(
    () => computeOverdueTasks(state.tasks, currentChallengeDay),
    [state.tasks, currentChallengeDay]
  );

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.tasks
      .filter((t) => (mode === "day" ? t.day === activeDay : true))
      .filter((t) => (categoryFilter === "all" ? true : t.category === categoryFilter))
      .filter((t) => (priorityFilter === "all" ? true : t.priority === priorityFilter))
      .filter((t) => (statusFilter === "all" ? true : t.status === statusFilter))
      .filter((t) =>
        q
          ? t.title.toLowerCase().includes(q) ||
            t.subcategory.toLowerCase().includes(q) ||
            t.notes.toLowerCase().includes(q)
          : true
      )
      .sort((a, b) => (a.day !== b.day ? a.day - b.day : a.order - b.order));
  }, [state.tasks, mode, activeDay, categoryFilter, priorityFilter, statusFilter, search]);

  const stats = useMemo(() => computeTaskProgress(filteredTasks), [filteredTasks]);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addTask({
      day: mode === "day" ? activeDay : newDay,
      title: newTitle.trim(),
      category: newCategory,
      subcategory: newSubcategory.trim() || "Custom",
      status: "pending",
      priority: newPriority,
      estimatedMinutes: Math.max(5, newMinutes),
      actualMinutes: 0,
      notes: "",
      resourceLinks: [],
      githubLinks: [],
      subtasks: [],
      confidence: 3,
      needsRevision: false,
    });
    setNewTitle("");
    setAddOpen(false);
  };

  const handleDropOnTask = (targetId: string) => {
    if (!draggedId || draggedId === targetId || mode !== "day") return;
    const dayTasks = state.tasks
      .filter((t) => t.day === activeDay)
      .sort((a, b) => a.order - b.order)
      .map((t) => t.id);
    const fromIdx = dayTasks.indexOf(draggedId);
    const toIdx = dayTasks.indexOf(targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    const next = [...dayTasks];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    reorderDayTasks(activeDay, next);
    setDraggedId(null);
  };

  const renderTaskRow = (task: TaskItem) => {
    const isCompleted = task.status === "completed";
    const catStyle = CATEGORY_COLORS[task.category];
    const doneSub = task.subtasks.filter((s) => s.completed).length;

    return (
      <motion.div
        key={task.id}
        layout="position"
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.14 }}
        draggable={mode === "day" && viewMode === "list"}
        onDragStart={() => setDraggedId(task.id)}
        onDragOver={(e) => e.preventDefault()}
        onDrop={() => handleDropOnTask(task.id)}
        className={cn(
          "group flex items-start gap-3 rounded-xl border border-border/80 bg-card/85 p-3 border-l-4 transition-colors hover:border-border",
          catStyle.border,
          isCompleted && "opacity-75"
        )}
      >
        {mode === "day" && viewMode === "list" && (
          <span
            className="mt-1 cursor-grab text-muted-foreground/40 hover:text-muted-foreground"
            title="Drag to reorder"
          >
            <GripVertical className="h-4 w-4" />
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleTaskCompletion(task.id)}
          aria-label={`Toggle ${task.title}`}
          className={cn(
            "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all",
            isCompleted
              ? "border-emerald-500 bg-emerald-500 text-white scale-105"
              : "border-muted-foreground/40 hover:border-primary"
          )}
        >
          {isCompleted && <Check className="h-3.5 w-3.5 stroke-[3]" />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "text-sm font-medium",
                isCompleted && "line-through text-muted-foreground"
              )}
            >
              {task.title}
            </span>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
            {mode === "all" && (
              <Badge variant="secondary" className="font-mono">
                Day {task.day}
              </Badge>
            )}
            <span className={cn("rounded-md border px-1.5 py-0.5 font-medium", catStyle.badge)}>
              {task.category}
            </span>
            <span className="text-muted-foreground">{task.subcategory}</span>
            <span className={cn("rounded-md border px-1.5 py-0.5 capitalize", PRIORITY_COLORS[task.priority])}>
              {task.priority}
            </span>
            <span className="text-muted-foreground font-mono">
              {formatMinutes(task.estimatedMinutes)} est
              {task.actualMinutes > 0 ? ` · ${formatMinutes(task.actualMinutes)} spent` : ""}
            </span>
            {task.subtasks.length > 0 && (
              <span className="text-muted-foreground">
                · {doneSub}/{task.subtasks.length} subtasks
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <Select
            aria-label={`Status for ${task.title}`}
            value={task.status}
            onChange={(e) => setTaskStatus(task.id, e.target.value as TaskStatus)}
            className="h-7 px-2 text-xs"
          >
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="skipped">Skipped</option>
          </Select>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            title="Start Focus Timer for this task"
            onClick={() => {
              setTimerLinkedTask(task.id);
              setActivePage("timer");
            }}
          >
            <Timer className="h-3.5 w-3.5 text-primary" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            title="Edit task"
            onClick={() => setEditingTaskId(task.id)}
          >
            <Edit3 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Overdue Alert (shown separately when overdue tasks exist) */}
      {overdueTasks.length > 0 && (
        <Card className="border-amber-500/35 bg-amber-500/5">
          <CardContent className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
              <div>
                <div className="text-sm font-semibold text-amber-300">
                  {overdueTasks.length} Overdue Task{overdueTasks.length > 1 ? "s" : ""} from Earlier Days
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  Earliest from Day {overdueTasks[0].day}: {overdueTasks[0].title}
                  {overdueTasks.length > 1 ? ` (+${overdueTasks.length - 1} more)` : ""}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {onDayChange && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onDayChange(overdueTasks[0].day)}
                >
                  Inspect Day {overdueTasks[0].day}
                </Button>
              )}
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setMoveTargetDay(currentChallengeDay);
                  moveUnfinishedTasks(overdueTasks[0].day, currentChallengeDay);
                }}
              >
                Pull Day {overdueTasks[0].day} to Today
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Header Controls & Progress */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              {mode === "day" ? (
                <div className="flex flex-wrap items-center gap-2">
                  <Select
                    aria-label="Select Challenge Day"
                    value={activeDay}
                    onChange={(e) => onDayChange?.(Number(e.target.value))}
                    className="font-semibold"
                  >
                    {Array.from({ length: 20 }, (_, i) => i + 1).map((d) => (
                      <option key={d} value={d}>
                        Day {d} — {formatReadableDate(getDateForChallengeDay(state.settings.challengeStartDate, d))}
                      </option>
                    ))}
                  </Select>
                  <span className="text-sm font-medium text-muted-foreground">
                    {state.dayThemes[activeDay]}
                  </span>
                </div>
              ) : (
                <div className="text-sm font-semibold">
                  All 20-Day Roadmap Tasks ({stats.completed}/{stats.effectiveTotal} completed)
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-border bg-background/60 p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium",
                    viewMode === "list" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
                  )}
                >
                  <List className="h-3.5 w-3.5" />
                  List
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("kanban")}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium",
                    viewMode === "kanban" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
                  )}
                >
                  <Kanban className="h-3.5 w-3.5" />
                  Kanban
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("calendar")}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium",
                    viewMode === "calendar" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="h-3.5 w-3.5" />
                  20-Day Grid
                </button>
              </div>

              <Button size="sm" onClick={() => setAddOpen(true)}>
                <Plus className="h-3.5 w-3.5 mr-1" />
                Add Task
              </Button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                {stats.completed} completed · {stats.inProgress} in progress · {stats.pending} pending
                {stats.skipped > 0 ? ` · ${stats.skipped} skipped` : ""}
              </span>
              <span className="font-semibold text-foreground">{stats.percentage}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-primary transition-all duration-300"
                style={{ width: `${stats.percentage}%` }}
              />
            </div>
          </div>

          {/* Filters & Batch Actions */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks, topics, notes..."
                className="pl-8"
              />
            </div>

            <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              <option value="all">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>

            <Select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
              <option value="all">All Priorities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </Select>

            <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="skipped">Skipped</option>
            </Select>

            {categoryFilter !== "all" && (
              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  markCategoryCompleted(
                    categoryFilter as TaskCategory,
                    mode === "day" ? activeDay : undefined
                  )
                }
              >
                <CheckCheck className="h-3.5 w-3.5 mr-1" />
                Complete {categoryFilter}
              </Button>
            )}

            {mode === "day" && (
              <>
                <Button size="sm" variant="outline" onClick={() => setMoveConfirmOpen(true)}>
                  <ArrowRightLeft className="h-3.5 w-3.5 mr-1" />
                  Move Unfinished
                </Button>
                <Button size="sm" variant="outline" onClick={() => setCopyOpen(true)}>
                  <Copy className="h-3.5 w-3.5 mr-1" />
                  Copy Day
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Views */}
      {viewMode === "list" && (
        <div className="space-y-2">
          {filteredTasks.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-sm text-muted-foreground">
                No tasks match the current filters.
              </CardContent>
            </Card>
          ) : (
            filteredTasks.map(renderTaskRow)
          )}
        </div>
      )}

      {viewMode === "kanban" && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          {(["pending", "in_progress", "completed", "skipped"] as TaskStatus[]).map((col) => {
            const colTasks = filteredTasks.filter((t) => t.status === col);
            return (
              <div
                key={col}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (draggedId) {
                    setTaskStatus(draggedId, col);
                    setDraggedId(null);
                  }
                }}
                className="flex flex-col rounded-xl border border-border bg-card/50 p-3 min-h-[260px]"
              >
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {STATUS_LABELS[col]}
                  </span>
                  <Badge variant="secondary">{colTasks.length}</Badge>
                </div>
                <div className="space-y-2 flex-1">
                  {colTasks.map((t) => (
                    <div
                      key={t.id}
                      draggable
                      onDragStart={() => setDraggedId(t.id)}
                      onClick={() => setEditingTaskId(t.id)}
                      className={cn(
                        "cursor-pointer rounded-lg border border-border bg-card p-2.5 border-l-4 hover:border-primary/50 transition-colors",
                        CATEGORY_COLORS[t.category].border
                      )}
                    >
                      <div
                        className={cn(
                          "text-xs font-medium",
                          t.status === "completed" && "line-through text-muted-foreground"
                        )}
                      >
                        {t.title}
                      </div>
                      <div className="mt-1.5 flex items-center justify-between text-[10px] text-muted-foreground">
                        <span>
                          D{t.day} · {t.category}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleTaskCompletion(t.id);
                          }}
                          className="rounded px-1.5 py-0.5 hover:bg-accent text-foreground"
                        >
                          {t.status === "completed" ? "Reopen" : <Play className="h-3 w-3 inline" />}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {viewMode === "calendar" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {Array.from({ length: 20 }, (_, i) => i + 1).map((d) => {
            const dTasks = state.tasks.filter((t) => t.day === d);
            const dStats = computeTaskProgress(dTasks);
            const dateStr = getDateForChallengeDay(state.settings.challengeStartDate, d);
            const isToday = d === currentChallengeDay;
            return (
              <Card
                key={d}
                onClick={() => {
                  onDayChange?.(d);
                  setViewMode("list");
                }}
                className={cn(
                  "cursor-pointer transition-colors hover:border-primary/60",
                  isToday && "border-primary/80 bg-primary/5"
                )}
              >
                <CardContent className="p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">
                      Day {d} {isToday ? "(Today)" : ""}
                    </span>
                    <span className="text-[11px] font-mono text-muted-foreground">
                      {dStats.percentage}%
                    </span>
                  </div>
                  <div className="text-[11px] text-muted-foreground">{formatReadableDate(dateStr)}</div>
                  <div className="text-xs font-medium line-clamp-2 min-h-[2rem]">
                    {state.dayThemes[d]}
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full bg-emerald-400 transition-all"
                      style={{ width: `${dStats.percentage}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {dStats.completed}/{dStats.effectiveTotal} tasks
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Task Detail Modal */}
      <TaskDetailModal task={editingTask} onClose={() => setEditingTaskId(null)} />

      {/* Add Custom Task Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Custom Task</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddTask} className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Task Title</label>
              <Input
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Practice Django signals & middleware"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Day</label>
                <Select
                  className="w-full"
                  value={mode === "day" ? activeDay : newDay}
                  onChange={(e) => setNewDay(Number(e.target.value))}
                  disabled={mode === "day"}
                >
                  {Array.from({ length: 20 }, (_, i) => i + 1).map((d) => (
                    <option key={d} value={d}>
                      Day {d}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Category</label>
                <Select
                  className="w-full"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as TaskCategory)}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Priority</label>
                <Select
                  className="w-full"
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as TaskPriority)}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Est (min)</label>
                <Input
                  type="number"
                  min={5}
                  value={newMinutes}
                  onChange={(e) => setNewMinutes(Number(e.target.value))}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Subcategory</label>
                <Input
                  value={newSubcategory}
                  onChange={(e) => setNewSubcategory(e.target.value)}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Add Task</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Move Unfinished Tasks Dialog */}
      <Dialog open={moveConfirmOpen} onOpenChange={setMoveConfirmOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Move Unfinished Tasks</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Move all pending and in-progress tasks from Day {activeDay} to another day:
          </p>
          <Select
            className="w-full mt-3"
            value={moveTargetDay}
            onChange={(e) => setMoveTargetDay(Number(e.target.value))}
          >
            {Array.from({ length: 20 }, (_, i) => i + 1)
              .filter((d) => d !== activeDay)
              .map((d) => (
                <option key={d} value={d}>
                  Day {d} — {state.dayThemes[d]}
                </option>
              ))}
          </Select>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setMoveConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                moveUnfinishedTasks(activeDay, moveTargetDay);
                setMoveConfirmOpen(false);
              }}
            >
              Confirm Move
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Copy Day Checklist Dialog */}
      <Dialog open={copyOpen} onOpenChange={setCopyOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Copy Day {activeDay} Checklist</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Clone all tasks from Day {activeDay} into another day as fresh pending tasks:
          </p>
          <Select
            className="w-full mt-3"
            value={copyTargetDay}
            onChange={(e) => setCopyTargetDay(Number(e.target.value))}
          >
            {Array.from({ length: 20 }, (_, i) => i + 1)
              .filter((d) => d !== activeDay)
              .map((d) => (
                <option key={d} value={d}>
                  Day {d} — {state.dayThemes[d]}
                </option>
              ))}
          </Select>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCopyOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                copyDayChecklist(activeDay, copyTargetDay);
                setCopyOpen(false);
              }}
            >
              Copy to Day {copyTargetDay}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
