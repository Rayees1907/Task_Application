import React, { useEffect, useState } from "react";
import { Plus, Trash2, ExternalLink, GitBranch, CheckSquare, Square } from "lucide-react";
import type { TaskCategory, TaskItem, TaskPriority, TaskStatus } from "@/types";
import { useApp } from "@/store/AppContext";
import { generateId } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";

interface TaskDetailModalProps {
  task: TaskItem | null;
  onClose: () => void;
}

const CATEGORIES: TaskCategory[] = [
  "Python",
  "Django",
  "SQL",
  "DevOps",
  "Project",
  "Interview",
  "Career",
];

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({ task, onClose }) => {
  const { updateTask, setTaskStatus, deleteTask } = useApp();
  const [title, setTitle] = useState("");
  const [day, setDay] = useState(1);
  const [category, setCategory] = useState<TaskCategory>("Python");
  const [subcategory, setSubcategory] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [status, setStatus] = useState<TaskStatus>("pending");
  const [estimatedMinutes, setEstimatedMinutes] = useState(30);
  const [actualMinutes, setActualMinutes] = useState(0);
  const [notes, setNotes] = useState("");
  const [newResource, setNewResource] = useState("");
  const [newGithub, setNewGithub] = useState("");
  const [newSubtask, setNewSubtask] = useState("");

  useEffect(() => {
    if (!task) return;
    setTitle(task.title);
    setDay(task.day);
    setCategory(task.category);
    setSubcategory(task.subcategory);
    setPriority(task.priority);
    setStatus(task.status);
    setEstimatedMinutes(task.estimatedMinutes);
    setActualMinutes(task.actualMinutes);
    setNotes(task.notes);
  }, [task]);

  if (!task) return null;

  const handleSave = () => {
    updateTask(task.id, {
      title: title.trim() || task.title,
      day,
      category,
      subcategory: subcategory.trim(),
      priority,
      estimatedMinutes: Math.max(0, Number(estimatedMinutes) || 0),
      actualMinutes: Math.max(0, Number(actualMinutes) || 0),
      notes,
    });
    if (status !== task.status) {
      setTaskStatus(task.id, status);
    }
    onClose();
  };

  const addResourceLink = () => {
    const trimmed = newResource.trim();
    if (!trimmed) return;
    updateTask(task.id, { resourceLinks: [...task.resourceLinks, trimmed] });
    setNewResource("");
  };

  const addGithubLink = () => {
    const trimmed = newGithub.trim();
    if (!trimmed) return;
    updateTask(task.id, { githubLinks: [...task.githubLinks, trimmed] });
    setNewGithub("");
  };

  const addSubtask = () => {
    const trimmed = newSubtask.trim();
    if (!trimmed) return;
    updateTask(task.id, {
      subtasks: [...task.subtasks, { id: generateId("sub"), title: trimmed, completed: false }],
    });
    setNewSubtask("");
  };

  return (
    <Dialog open={!!task} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Task Details</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Title</label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Day</label>
              <Select
                className="w-full"
                value={day}
                onChange={(e) => setDay(Number(e.target.value))}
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
                value={category}
                onChange={(e) => setCategory(e.target.value as TaskCategory)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Priority</label>
              <Select
                className="w-full"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Status</label>
              <Select
                className="w-full"
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
              >
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="skipped">Skipped</option>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Subcategory</label>
              <Input value={subcategory} onChange={(e) => setSubcategory(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Estimated (mins)
              </label>
              <Input
                type="number"
                min={0}
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Actual Spent (mins)
              </label>
              <Input
                type="number"
                min={0}
                value={actualMinutes}
                onChange={(e) => setActualMinutes(Number(e.target.value))}
              />
            </div>
          </div>

          {(task.startedAt || task.completedAt) && (
            <div className="flex flex-wrap gap-4 rounded-lg border border-border/70 bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
              {task.startedAt && (
                <span>Started: {new Date(task.startedAt).toLocaleString()}</span>
              )}
              {task.completedAt && (
                <span>Completed: {new Date(task.completedAt).toLocaleString()}</span>
              )}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Personal Notes</label>
            <Textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Write commands, key takeaways, or blockers..."
            />
          </div>

          {/* Subtasks */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">Subtasks</label>
            <div className="space-y-1.5 mb-2">
              {task.subtasks.map((sub) => (
                <div
                  key={sub.id}
                  className="flex items-center justify-between rounded-md border border-border/60 px-2.5 py-1.5 text-sm"
                >
                  <button
                    type="button"
                    onClick={() =>
                      updateTask(task.id, {
                        subtasks: task.subtasks.map((s) =>
                          s.id === sub.id ? { ...s, completed: !s.completed } : s
                        ),
                      })
                    }
                    className="flex items-center gap-2 text-left flex-1"
                  >
                    {sub.completed ? (
                      <CheckSquare className="h-4 w-4 text-emerald-400 shrink-0" />
                    ) : (
                      <Square className="h-4 w-4 text-muted-foreground shrink-0" />
                    )}
                    <span className={sub.completed ? "line-through text-muted-foreground" : ""}>
                      {sub.title}
                    </span>
                  </button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-muted-foreground hover:text-destructive"
                    onClick={() =>
                      updateTask(task.id, {
                        subtasks: task.subtasks.filter((s) => s.id !== sub.id),
                      })
                    }
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                placeholder="Add a subtask..."
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSubtask())}
              />
              <Button type="button" variant="secondary" onClick={addSubtask}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Resource & GitHub Links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Learning Resource Links
              </label>
              <div className="space-y-1 mb-1.5">
                {task.resourceLinks.map((url, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs gap-1">
                    <a
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 text-primary hover:underline truncate"
                    >
                      <ExternalLink className="h-3 w-3 shrink-0" />
                      <span className="truncate">{url}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        updateTask(task.id, {
                          resourceLinks: task.resourceLinks.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-1.5">
                <Input
                  value={newResource}
                  onChange={(e) => setNewResource(e.target.value)}
                  placeholder="https://docs..."
                />
                <Button type="button" size="sm" variant="secondary" onClick={addResourceLink}>
                  Add
                </Button>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                GitHub Repository Links
              </label>
              <div className="space-y-1 mb-1.5">
                {task.githubLinks.map((url, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs gap-1">
                    <a
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 text-emerald-400 hover:underline truncate"
                    >
                      <GitBranch className="h-3 w-3 shrink-0" />
                      <span className="truncate">{url}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        updateTask(task.id, {
                          githubLinks: task.githubLinks.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-1.5">
                <Input
                  value={newGithub}
                  onChange={(e) => setNewGithub(e.target.value)}
                  placeholder="https://github.com/..."
                />
                <Button type="button" size="sm" variant="secondary" onClick={addGithubLink}>
                  Add
                </Button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-border pt-3">
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => {
                deleteTask(task.id);
                onClose();
              }}
            >
              <Trash2 className="h-3.5 w-3.5 mr-1" />
              Delete Task
            </Button>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="button" onClick={handleSave}>
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
