import React, { useMemo, useState } from "react";
import { Check, ExternalLink, FolderGit2, Globe, Plus, Trash2 } from "lucide-react";
import { useApp } from "@/store/AppContext";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ProgressRing } from "@/components/ui/progress-ring";

export const ProjectTrackerPage: React.FC = () => {
  const {
    state,
    updateProjectMeta,
    toggleProjectMilestone,
    updateProjectMilestone,
    addProjectMilestone,
    deleteProjectMilestone,
  } = useApp();

  const [newMilestoneTitle, setNewMilestoneTitle] = useState("");
  const [newDueDay, setNewDueDay] = useState(19);

  const { project } = state;

  const stats = useMemo(() => {
    const total = project.milestones.length;
    const completed = project.milestones.filter((m) => m.completed).length;
    const pending = total - completed;
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, pending, pct };
  }, [project.milestones]);

  const projectTasks = useMemo(
    () => state.tasks.filter((t) => t.category === "Project"),
    [state.tasks]
  );

  const handleAddMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMilestoneTitle.trim()) return;
    addProjectMilestone(newMilestoneTitle.trim(), newDueDay);
    setNewMilestoneTitle("");
  };

  return (
    <div className="space-y-5">
      {/* Project Header */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FolderGit2 className="h-4 w-4 text-indigo-400" />
              Capstone Project Metadata
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Project Title
              </label>
              <Input
                value={project.name}
                onChange={(e) => updateProjectMeta({ name: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  GitHub Repository URL
                </label>
                <div className="flex gap-1.5">
                  <Input
                    value={project.githubUrl}
                    onChange={(e) => updateProjectMeta({ githubUrl: e.target.value })}
                    placeholder="https://github.com/username/job-tracker"
                  />
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border hover:bg-accent"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  Live Deployment URL
                </label>
                <div className="flex gap-1.5">
                  <Input
                    value={project.deploymentUrl}
                    onChange={(e) => updateProjectMeta({ deploymentUrl: e.target.value })}
                    placeholder="https://tracker.yourdomain.com"
                  />
                  {project.deploymentUrl && (
                    <a
                      href={project.deploymentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border hover:bg-accent"
                    >
                      <Globe className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Architecture & Deployment Notes
              </label>
              <Textarea
                rows={3}
                value={project.notes}
                onChange={(e) => updateProjectMeta({ notes: e.target.value })}
                placeholder="Database schema decisions, Docker/Nginx notes, EC2 setup, test coverage..."
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex flex-col items-center justify-center text-center h-full space-y-3">
            <ProgressRing
              value={stats.pct}
              size={104}
              strokeWidth={8}
              colorClass="text-indigo-400"
            />
            <div>
              <div className="text-base font-bold">
                {stats.completed} / {stats.total} Milestones
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">
                {stats.pending} pending milestone{stats.pending === 1 ? "" : "s"}
              </div>
            </div>
            <div className="w-full rounded-lg border border-border/70 bg-background/50 p-2.5 text-xs text-muted-foreground">
              Roadmap Project Tasks:{" "}
              <span className="font-semibold text-foreground">
                {projectTasks.filter((t) => t.status === "completed").length}/{projectTasks.length}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Milestones List */}
      <Card>
        <CardHeader>
          <CardTitle>Project Milestones</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleAddMilestone} className="flex flex-col sm:flex-row gap-2">
            <Input
              value={newMilestoneTitle}
              onChange={(e) => setNewMilestoneTitle(e.target.value)}
              placeholder="Add custom project milestone..."
              className="flex-1"
            />
            <Select
              value={newDueDay}
              onChange={(e) => setNewDueDay(Number(e.target.value))}
            >
              {Array.from({ length: 20 }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d}>
                  Target Day {d}
                </option>
              ))}
            </Select>
            <Button type="submit">
              <Plus className="h-4 w-4 mr-1" />
              Add Milestone
            </Button>
          </form>

          <div className="space-y-2">
            {project.milestones.map((m) => (
              <div
                key={m.id}
                className={cn(
                  "flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-border/80 bg-background/50 p-3",
                  m.completed && "opacity-75"
                )}
              >
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => toggleProjectMilestone(m.id)}
                    className={cn(
                      "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border",
                      m.completed
                        ? "border-emerald-500 bg-emerald-500 text-white"
                        : "border-muted-foreground/40 hover:border-primary"
                    )}
                  >
                    {m.completed && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                  </button>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "text-sm font-medium",
                          m.completed && "line-through text-muted-foreground"
                        )}
                      >
                        {m.title}
                      </span>
                      <Badge variant="secondary" className="font-mono">
                        Day {m.dueDay}
                      </Badge>
                    </div>
                    <Input
                      value={m.notes}
                      onChange={(e) => updateProjectMilestone(m.id, { notes: e.target.value })}
                      placeholder="Milestone notes or PR/commit reference..."
                      className="h-7 text-xs bg-transparent"
                    />
                  </div>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7 text-muted-foreground hover:text-destructive self-end sm:self-center"
                  onClick={() => deleteProjectMilestone(m.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
