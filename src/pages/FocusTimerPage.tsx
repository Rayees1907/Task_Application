import React, { useMemo, useState } from "react";
import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { useApp } from "@/store/AppContext";
import {
  addDaysToDateString,
  getTodayDateInTimeZone,
} from "@/lib/date";
import { cn, formatMinutes, formatSecondsClock } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export const FocusTimerPage: React.FC = () => {
  const {
    state,
    setTimerMode,
    startTimer,
    pauseTimer,
    resetTimer,
    setTimerLinkedTask,
    toggleTimerSound,
    switchTimerPhase,
  } = useApp();

  const [customStudy, setCustomStudy] = useState(40);
  const [customBreak, setCustomBreak] = useState(10);
  const [distractionFree, setDistractionFree] = useState(false);

  const { timer } = state;
  const totalPhaseSeconds =
    (timer.phase === "study" ? timer.studyMinutes : timer.breakMinutes) * 60;
  const progressPct =
    totalPhaseSeconds > 0
      ? Math.round(((totalPhaseSeconds - timer.remainingSeconds) / totalPhaseSeconds) * 100)
      : 0;

  const linkedTask = useMemo(
    () => state.tasks.find((t) => t.id === timer.linkedTaskId),
    [state.tasks, timer.linkedTaskId]
  );

  const pendingTasks = useMemo(
    () =>
      state.tasks
        .filter((t) => t.status === "pending" || t.status === "in_progress")
        .sort((a, b) => (a.day !== b.day ? a.day - b.day : a.order - b.order)),
    [state.tasks]
  );

  const todayStr = getTodayDateInTimeZone(state.settings.timeZone);
  const weekCutoff = addDaysToDateString(todayStr, -6);

  const focusStats = useMemo(() => {
    const studySessions = state.focusSessions.filter((s) => s.phase === "study");
    const todayMins = studySessions
      .filter((s) => s.date === todayStr)
      .reduce((sum, s) => sum + s.durationMinutes, 0);
    const weekMins = studySessions
      .filter((s) => s.date >= weekCutoff && s.date <= todayStr)
      .reduce((sum, s) => sum + s.durationMinutes, 0);
    const totalMins = studySessions.reduce((sum, s) => sum + s.durationMinutes, 0);
    return {
      todayMins,
      weekMins,
      totalMins,
      sessionCount: studySessions.length,
    };
  }, [state.focusSessions, todayStr, weekCutoff]);

  const toggleFullscreenMode = async () => {
    const next = !distractionFree;
    setDistractionFree(next);
    try {
      if (next && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      } else if (!next && document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // Distraction-free overlay still works cleanly if browser blocks native fullscreen
    }
  };

  const timerDisplay = (
    <div className="flex flex-col items-center text-center space-y-6">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button
          size="sm"
          variant={timer.mode === "pomodoro" ? "default" : "outline"}
          onClick={() => setTimerMode("pomodoro")}
        >
          Pomodoro (25/5)
        </Button>
        <Button
          size="sm"
          variant={timer.mode === "deep" ? "default" : "outline"}
          onClick={() => setTimerMode("deep")}
        >
          Deep Work (50/10)
        </Button>
        <Button
          size="sm"
          variant={timer.mode === "custom" ? "default" : "outline"}
          onClick={() => setTimerMode("custom", customStudy, customBreak)}
        >
          Custom
        </Button>
      </div>

      {timer.mode === "custom" && (
        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-muted-foreground">Study (m):</span>
            <Input
              type="number"
              min={1}
              max={180}
              value={customStudy}
              onChange={(e) => {
                const v = Math.max(1, Number(e.target.value) || 1);
                setCustomStudy(v);
                setTimerMode("custom", v, customBreak);
              }}
              className="w-16 h-8 text-center"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-muted-foreground">Break (m):</span>
            <Input
              type="number"
              min={1}
              max={60}
              value={customBreak}
              onChange={(e) => {
                const v = Math.max(1, Number(e.target.value) || 1);
                setCustomBreak(v);
                setTimerMode("custom", customStudy, v);
              }}
              className="w-16 h-8 text-center"
            />
          </div>
        </div>
      )}

      {/* Phase Toggle */}
      <div className="inline-flex rounded-lg border border-border bg-background/60 p-1">
        <button
          type="button"
          onClick={() => switchTimerPhase("study")}
          className={cn(
            "rounded-md px-3 py-1 text-xs font-semibold transition-colors",
            timer.phase === "study"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          Study ({timer.studyMinutes}m)
        </button>
        <button
          type="button"
          onClick={() => switchTimerPhase("break")}
          className={cn(
            "rounded-md px-3 py-1 text-xs font-semibold transition-colors",
            timer.phase === "break"
              ? "bg-emerald-500 text-white"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          Break ({timer.breakMinutes}m)
        </button>
      </div>

      {/* Circular Clock */}
      <div className="relative flex h-56 w-56 items-center justify-center rounded-full border-4 border-border bg-card shadow-inner">
        <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 200 200">
          <circle
            cx="100"
            cy="100"
            r="92"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-secondary"
          />
          <circle
            cx="100"
            cy="100"
            r="92"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 92}
            strokeDashoffset={2 * Math.PI * 92 * (1 - progressPct / 100)}
            className={cn(
              "transition-all duration-500",
              timer.phase === "study" ? "text-primary" : "text-emerald-400"
            )}
          />
        </svg>
        <div className="relative z-10 text-center">
          <div className="text-5xl font-bold font-mono tracking-tight">
            {formatSecondsClock(timer.remainingSeconds)}
          </div>
          <div className="mt-1 text-xs uppercase tracking-widest text-muted-foreground">
            {timer.phase === "study" ? "Focus Block" : "Break Time"}
          </div>
        </div>
      </div>

      {/* Linked Task */}
      <div className="w-full max-w-md space-y-1.5 text-left">
        <label className="block text-xs font-medium text-muted-foreground">
          Associate Session With Task (auto-logs actual study time)
        </label>
        <Select
          className="w-full"
          value={timer.linkedTaskId ?? ""}
          onChange={(e) => setTimerLinkedTask(e.target.value || undefined)}
        >
          <option value="">General Study Session (No specific task)</option>
          {pendingTasks.map((t) => (
            <option key={t.id} value={t.id}>
              [Day {t.day} · {t.category}] {t.title}
            </option>
          ))}
        </Select>
        {linkedTask && (
          <div className="text-xs text-muted-foreground">
            Current time logged on task:{" "}
            <span className="font-mono text-foreground">
              {formatMinutes(linkedTask.actualMinutes)}
            </span>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        {timer.isRunning ? (
          <Button size="lg" variant="secondary" onClick={pauseTimer}>
            <Pause className="h-4 w-4 mr-1.5" />
            Pause
          </Button>
        ) : (
          <Button size="lg" onClick={startTimer}>
            <Play className="h-4 w-4 mr-1.5" />
            {timer.remainingSeconds < totalPhaseSeconds ? "Resume" : "Start Focus"}
          </Button>
        )}

        <Button size="lg" variant="outline" onClick={resetTimer}>
          <RotateCcw className="h-4 w-4 mr-1.5" />
          Reset
        </Button>

        <Button
          size="icon"
          variant="outline"
          onClick={toggleTimerSound}
          title={timer.soundEnabled ? "Mute completion chime" : "Enable completion chime"}
        >
          {timer.soundEnabled ? (
            <Volume2 className="h-4 w-4" />
          ) : (
            <VolumeX className="h-4 w-4 text-muted-foreground" />
          )}
        </Button>

        <Button
          size="icon"
          variant="outline"
          onClick={toggleFullscreenMode}
          title="Distraction-free fullscreen focus mode"
        >
          {distractionFree ? (
            <Minimize2 className="h-4 w-4" />
          ) : (
            <Maximize2 className="h-4 w-4" />
          )}
        </Button>
      </div>
    </div>
  );

  if (distractionFree) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background p-6">
        <div className="mb-4 text-xs uppercase tracking-widest text-muted-foreground">
          CareerSprint Distraction-Free Focus Mode
        </div>
        {timerDisplay}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <Card className="lg:col-span-2">
        <CardContent className="p-6">{timerDisplay}</CardContent>
      </Card>

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              Focus Statistics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-border bg-background/50 p-3">
                <div className="text-xs text-muted-foreground">Today</div>
                <div className="mt-1 text-xl font-bold font-mono">
                  {formatMinutes(focusStats.todayMins)}
                </div>
              </div>
              <div className="rounded-lg border border-border bg-background/50 p-3">
                <div className="text-xs text-muted-foreground">Last 7 Days</div>
                <div className="mt-1 text-xl font-bold font-mono">
                  {formatMinutes(focusStats.weekMins)}
                </div>
              </div>
            </div>
            <div className="rounded-lg border border-border bg-background/50 p-3 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Total Completed Focus Blocks</span>
              <Badge variant="secondary">{focusStats.sessionCount}</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              Recent Sessions
            </CardTitle>
          </CardHeader>
          <CardContent>
            {state.focusSessions.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No completed focus sessions yet. Complete a timer block to record study minutes automatically.
              </p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {state.focusSessions.slice(0, 10).map((s) => {
                  const t = state.tasks.find((task) => task.id === s.taskId);
                  return (
                    <div
                      key={s.id}
                      className="flex items-center justify-between rounded-lg border border-border/60 bg-background/40 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-medium truncate">
                          {t ? t.title : s.phase === "study" ? "General Study" : "Break"}
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          {s.date} · {s.mode}
                        </div>
                      </div>
                      <Badge variant="outline" className="font-mono shrink-0">
                        {s.durationMinutes}m
                      </Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
