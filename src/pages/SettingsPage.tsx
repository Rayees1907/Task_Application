import React, { useRef, useState } from "react";
import { Download, RotateCcw, ShieldAlert, Upload } from "lucide-react";
import { JOB_CATEGORIES } from "@/data/initialSeed";
import { useApp } from "@/store/AppContext";
import { parseImportedBackup } from "@/lib/storage";
import { computeCategoryProgress, computeTaskProgress } from "@/lib/analytics";
import { downloadTextFile } from "@/lib/utils";
import { getTodayDateInTimeZone } from "@/lib/date";
import type { TaskCategory } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

const TIMEZONES = [
  "Asia/Kolkata",
  "UTC",
  "Europe/London",
  "America/New_York",
  "America/Los_Angeles",
  "Asia/Singapore",
];

export const SettingsPage: React.FC = () => {
  const {
    state,
    updateSettings,
    importFullState,
    resetProgressOnly,
    resetEntireApp,
    setActivePage,
    showToast,
  } = useApp();

  const fileRef = useRef<HTMLInputElement | null>(null);
  const [confirmResetProgress, setConfirmResetProgress] = useState(false);
  const [confirmResetAll, setConfirmResetAll] = useState(false);

  const handleExportJson = () => {
    const today = getTodayDateInTimeZone(state.settings.timeZone);
    downloadTextFile(
      `careersprint-backup-${today}.json`,
      JSON.stringify(state, null, 2),
      "application/json"
    );
    showToast("Full JSON backup downloaded.");
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseImportedBackup(text);
      importFullState(parsed);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to import backup JSON.");
    }
    e.target.value = "";
  };

  const handleExportReport = () => {
    const today = getTodayDateInTimeZone(state.settings.timeZone);
    const overall = computeTaskProgress(state.tasks);
    const cats: TaskCategory[] = ["Python", "Django", "SQL", "DevOps", "Project", "Interview", "Career"];
    const lines = [
      `# CareerSprint — Task Completion Report (${today})`,
      "",
      `- Challenge Start Date: ${state.settings.challengeStartDate}`,
      `- Overall Completion: ${overall.completed}/${overall.effectiveTotal} (${overall.percentage}%)`,
      `- Actual Study Logged: ${overall.actualMinutes} minutes`,
      "",
      "## Category Breakdown",
      ...cats.map((c) => {
        const s = computeCategoryProgress(state.tasks, c);
        return `- **${c}**: ${s.completed}/${s.effectiveTotal} (${s.percentage}%)`;
      }),
      "",
      "## Completed Tasks",
      ...state.tasks
        .filter((t) => t.status === "completed")
        .map((t) => `- [x] Day ${t.day} (${t.category}): ${t.title}`),
    ];
    downloadTextFile(`careersprint-report-${today}.md`, lines.join("\n"), "text/markdown");
    showToast("Completion report exported.");
  };

  return (
    <div className="space-y-5 max-w-4xl">
      {/* General & Schedule */}
      <Card>
        <CardHeader>
          <CardTitle>Challenge & Appearance</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Challenge Start Date
            </label>
            <Input
              type="date"
              value={state.settings.challengeStartDate}
              onChange={(e) =>
                e.target.value && updateSettings({ challengeStartDate: e.target.value })
              }
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Theme</label>
            <Select
              className="w-full"
              value={state.settings.theme}
              onChange={(e) => updateSettings({ theme: e.target.value as "dark" | "light" })}
            >
              <option value="dark">Dark (Default)</option>
              <option value="light">Light</option>
            </Select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Time Zone
            </label>
            <Select
              className="w-full"
              value={state.settings.timeZone}
              onChange={(e) => updateSettings({ timeZone: e.target.value })}
            >
              {TIMEZONES.map((tz) => (
                <option key={tz} value={tz}>
                  {tz === "Asia/Kolkata" ? "Asia/Kolkata (IST)" : tz}
                </option>
              ))}
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Timer & Notifications */}
      <Card>
        <CardHeader>
          <CardTitle>Focus Timer & Notifications</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Pomodoro Study (m)
              </label>
              <Input
                type="number"
                min={5}
                value={state.settings.pomodoroMinutes}
                onChange={(e) =>
                  updateSettings({ pomodoroMinutes: Math.max(1, Number(e.target.value) || 25) })
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Pomodoro Break (m)
              </label>
              <Input
                type="number"
                min={1}
                value={state.settings.pomodoroBreakMinutes}
                onChange={(e) =>
                  updateSettings({
                    pomodoroBreakMinutes: Math.max(1, Number(e.target.value) || 5),
                  })
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Deep Work (m)
              </label>
              <Input
                type="number"
                min={10}
                value={state.settings.deepWorkMinutes}
                onChange={(e) =>
                  updateSettings({ deepWorkMinutes: Math.max(5, Number(e.target.value) || 50) })
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Deep Break (m)
              </label>
              <Input
                type="number"
                min={1}
                value={state.settings.deepWorkBreakMinutes}
                onChange={(e) =>
                  updateSettings({
                    deepWorkBreakMinutes: Math.max(1, Number(e.target.value) || 10),
                  })
                }
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-background/50 p-3">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={state.settings.notificationsEnabled}
                onChange={async (e) => {
                  const want = e.target.checked;
                  if (want && typeof Notification !== "undefined" && Notification.permission !== "granted") {
                    const perm = await Notification.requestPermission();
                    if (perm !== "granted") {
                      showToast("Permission denied in browser.");
                      return;
                    }
                  }
                  updateSettings({ notificationsEnabled: want });
                }}
              />
              Enable browser notifications for upcoming timetable activities
            </label>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-muted-foreground">Notify before (mins):</span>
              <Input
                type="number"
                min={1}
                max={30}
                className="w-16 h-8"
                value={state.settings.notifyBeforeMinutes}
                onChange={(e) =>
                  updateSettings({
                    notifyBeforeMinutes: Math.max(1, Number(e.target.value) || 5),
                  })
                }
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border bg-background/50 p-3">
            <span className="text-sm text-muted-foreground">
              Need to customize daily study or break blocks?
            </span>
            <Button size="sm" variant="outline" onClick={() => setActivePage("timetable")}>
              Open Editable Timetable
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Daily Job Application Targets */}
      <Card>
        <CardHeader>
          <CardTitle>Editable Daily Job Application Targets</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {JOB_CATEGORIES.map((cat) => (
            <div
              key={cat}
              className="flex items-center justify-between gap-3 rounded-lg border border-border/70 bg-background/40 px-3 py-2"
            >
              <span className="text-xs font-medium">{cat}</span>
              <Input
                type="number"
                min={0}
                max={50}
                className="w-16 h-8 text-center"
                value={state.settings.dailyApplicationTargets[cat] ?? 0}
                onChange={(e) =>
                  updateSettings({
                    dailyApplicationTargets: {
                      ...state.settings.dailyApplicationTargets,
                      [cat]: Math.max(0, Number(e.target.value) || 0),
                    },
                  })
                }
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Backup, Export & Reset */}
      <Card>
        <CardHeader>
          <CardTitle>Data Management & Backups</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={handleExportJson}>
              <Download className="h-4 w-4 mr-1.5" />
              Export All Data (JSON)
            </Button>

            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={handleImportJson}
            />
            <Button variant="outline" onClick={() => fileRef.current?.click()}>
              <Upload className="h-4 w-4 mr-1.5" />
              Import JSON Backup
            </Button>

            <Button variant="outline" onClick={handleExportReport}>
              <Download className="h-4 w-4 mr-1.5" />
              Export Completion Report (.md)
            </Button>
          </div>

          <div className="flex flex-wrap gap-2 border-t border-border pt-4">
            <Button variant="secondary" onClick={() => setConfirmResetProgress(true)}>
              <RotateCcw className="h-4 w-4 mr-1.5" />
              Reset Progress Only
            </Button>
            <Button variant="destructive" onClick={() => setConfirmResetAll(true)}>
              <ShieldAlert className="h-4 w-4 mr-1.5" />
              Reset Entire Application
            </Button>
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmResetProgress}
        onOpenChange={setConfirmResetProgress}
        title="Reset Learning Progress?"
        description="This marks all roadmap tasks, timetable blocks, and project milestones back to pending and clears focus sessions, while keeping your notes, jobs, and interview questions."
        confirmLabel="Reset Progress"
        destructive
        onConfirm={resetProgressOnly}
      />

      <ConfirmDialog
        open={confirmResetAll}
        onOpenChange={setConfirmResetAll}
        title="Reset Entire Application?"
        description="This permanently erases all custom tasks, notes, job applications, interview questions, and progress, restoring CareerSprint to factory defaults."
        confirmLabel="Erase Everything"
        destructive
        onConfirm={resetEntireApp}
      />
    </div>
  );
};
