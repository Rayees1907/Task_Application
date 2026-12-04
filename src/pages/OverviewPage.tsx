import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Flame,
  FolderGit2,
  Sparkles,
  Target,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useApp } from "@/store/AppContext";
import {
  computeCategoryProgress,
  computeDayProgress,
  computeLearningStreak,
  computeStudyHours,
  computeTaskProgress,
  getMotivationalMessage,
} from "@/lib/analytics";
import {
  diffDaysBetweenDateStrings,
  formatReadableDate,
  formatTime12h,
  getChallengeCountdown,
  getDateForChallengeDay,
  getTimePartsInTimeZone,
  getTodayDateInTimeZone,
  timeStringToMinutes,
} from "@/lib/date";
import { formatMinutes } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProgressRing } from "@/components/ui/progress-ring";
import { Badge } from "@/components/ui/badge";

export const OverviewPage: React.FC = () => {
  const {
    state,
    currentChallengeDay,
    daysRemaining,
    isBeforeStart,
    isCompletedPeriod,
    setActivePage,
    setSelectedDay,
    updateSettings,
  } = useApp();

  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const countdown = useMemo(
    () => getChallengeCountdown(state.settings.challengeStartDate, state.settings.timeZone, now),
    [state.settings.challengeStartDate, state.settings.timeZone, now]
  );

  const overallStats = useMemo(() => computeTaskProgress(state.tasks), [state.tasks]);
  const todayStats = useMemo(
    () => computeDayProgress(state.tasks, currentChallengeDay),
    [state.tasks, currentChallengeDay]
  );

  const pythonStats = useMemo(() => computeCategoryProgress(state.tasks, "Python"), [state.tasks]);
  const djangoStats = useMemo(() => computeCategoryProgress(state.tasks, "Django"), [state.tasks]);
  const sqlStats = useMemo(() => computeCategoryProgress(state.tasks, "SQL"), [state.tasks]);
  const devopsStats = useMemo(() => computeCategoryProgress(state.tasks, "DevOps"), [state.tasks]);

  const projectProgress = useMemo(() => {
    const total = state.project.milestones.length;
    const done = state.project.milestones.filter((m) => m.completed).length;
    return total > 0 ? Math.round((done / total) * 100) : 0;
  }, [state.project.milestones]);

  const streak = useMemo(
    () =>
      computeLearningStreak(
        state.tasks,
        state.focusSessions,
        state.settings.challengeStartDate,
        currentChallengeDay
      ),
    [state.tasks, state.focusSessions, state.settings.challengeStartDate, currentChallengeDay]
  );

  const studyHours = useMemo(
    () =>
      computeStudyHours(
        state.tasks,
        state.focusSessions,
        state.timetable,
        currentChallengeDay
      ),
    [state.tasks, state.focusSessions, state.timetable, currentChallengeDay]
  );

  // Current & Next scheduled timetable slot for today
  const { currentSlot, nextSlot } = useMemo(() => {
    const { hours, minutes } = getTimePartsInTimeZone(state.settings.timeZone, now);
    const nowMins = hours * 60 + minutes;
    const todaySlots = state.timetable
      .filter((s) => s.day === currentChallengeDay)
      .sort((a, b) => timeStringToMinutes(a.startTime) - timeStringToMinutes(b.startTime));

    const cur = todaySlots.find(
      (s) =>
        nowMins >= timeStringToMinutes(s.startTime) &&
        nowMins < timeStringToMinutes(s.endTime)
    );
    const nxt = todaySlots.find((s) => timeStringToMinutes(s.startTime) > nowMins);
    return { currentSlot: cur ?? null, nextSlot: nxt ?? null };
  }, [state.timetable, currentChallengeDay, state.settings.timeZone, now]);

  // Job stats & upcoming interviews
  const todayStr = getTodayDateInTimeZone(state.settings.timeZone, now);
  const jobStats = useMemo(() => {
    const total = state.jobs.length;
    const appliedToday = state.jobs.filter((j) => j.appliedDate === todayStr && j.status !== "Saved").length;
    const interviews = state.jobs.filter(
      (j) =>
        j.status === "Interview Scheduled" ||
        (j.interviewDate && j.interviewDate >= todayStr)
    );
    const dailyTargetTotal = Object.values(state.settings.dailyApplicationTargets).reduce(
      (a, b) => a + b,
      0
    );
    return { total, appliedToday, dailyTargetTotal, interviews };
  }, [state.jobs, todayStr, state.settings.dailyApplicationTargets]);

  // Daily task completion chart (Days 1..20)
  const dailyChartData = useMemo(() => {
    return Array.from({ length: 20 }, (_, i) => {
      const day = i + 1;
      const stats = computeDayProgress(state.tasks, day);
      return {
        name: `D${day}`,
        completed: stats.completed,
        pending: stats.pending + stats.inProgress,
        pct: stats.percentage,
      };
    });
  }, [state.tasks]);

  // Weekly productivity chart (Week 1: D1-7, Week 2: D8-14, Week 3: D15-20)
  const weeklyChartData = useMemo(() => {
    const weeks = [
      { label: "Week 1 (D1–7)", days: [1, 2, 3, 4, 5, 6, 7] },
      { label: "Week 2 (D8–14)", days: [8, 9, 10, 11, 12, 13, 14] },
      { label: "Week 3 (D15–20)", days: [15, 16, 17, 18, 19, 20] },
    ];
    return weeks.map((w) => {
      const tasks = state.tasks.filter((t) => w.days.includes(t.day));
      const p = computeTaskProgress(tasks);
      return {
        name: w.label,
        completed: p.completed,
        total: p.effectiveTotal,
        hours: Number((p.actualMinutes / 60).toFixed(1)),
      };
    });
  }, [state.tasks]);

  const motivation = getMotivationalMessage(
    overallStats.percentage,
    todayStats.percentage,
    streak,
    currentChallengeDay
  );

  const challengeEndDate = getDateForChallengeDay(state.settings.challengeStartDate, 20);

  return (
    <div className="space-y-5">
      {/* Top Hero Banner: Challenge Status + Prominent Countdown + Start Date Picker */}
      <Card className="border-primary/25 bg-gradient-to-br from-card via-card to-primary/5">
        <CardContent className="p-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="bg-primary/20 text-primary">
                  {isBeforeStart
                    ? (() => {
                        const daysUntil = diffDaysBetweenDateStrings(
                          todayStr,
                          state.settings.challengeStartDate
                        );
                        return daysUntil === 1
                          ? "Starts Tomorrow (Day 1)"
                          : `Starts in ${daysUntil} Days`;
                      })()
                    : isCompletedPeriod
                      ? "20-Day Window Complete"
                      : `Day ${currentChallengeDay} of 20`}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {formatReadableDate(state.settings.challengeStartDate)} →{" "}
                  {formatReadableDate(challengeEndDate)}
                </span>
              </div>
              <h2 className="text-xl font-bold tracking-tight">
                {state.dayThemes[currentChallengeDay]}
              </h2>
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary shrink-0" />
                <span>{motivation}</span>
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {/* Prominent Countdown */}
              <div className="rounded-xl border border-border bg-background/70 px-4 py-2.5">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Challenge Ends In
                </div>
                <div className="mt-1 flex items-baseline gap-3 font-mono">
                  <div>
                    <span className="text-2xl font-bold text-primary">{countdown.days}</span>
                    <span className="ml-0.5 text-xs text-muted-foreground">d</span>
                  </div>
                  <div>
                    <span className="text-2xl font-bold">{String(countdown.hours).padStart(2, "0")}</span>
                    <span className="ml-0.5 text-xs text-muted-foreground">h</span>
                  </div>
                  <div>
                    <span className="text-2xl font-bold">{String(countdown.minutes).padStart(2, "0")}</span>
                    <span className="ml-0.5 text-xs text-muted-foreground">m</span>
                  </div>
                </div>
              </div>

              {/* Start Date Picker */}
              <div className="rounded-xl border border-border bg-background/70 px-3.5 py-2">
                <label
                  htmlFor="challenge-start-date"
                  className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1"
                >
                  Start Date
                </label>
                <Input
                  id="challenge-start-date"
                  type="date"
                  value={state.settings.challengeStartDate}
                  onChange={(e) => {
                    if (e.target.value) {
                      updateSettings({ challengeStartDate: e.target.value });
                    }
                  }}
                  className="h-8 w-auto text-xs font-mono"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Primary KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-muted-foreground">Roadmap Overall</div>
              <div className="mt-1 text-2xl font-bold">{overallStats.percentage}%</div>
              <div className="text-[11px] text-muted-foreground">
                {overallStats.completed}/{overallStats.effectiveTotal} tasks
              </div>
            </div>
            <ProgressRing value={overallStats.percentage} size={58} strokeWidth={5} />
          </CardContent>
        </Card>

        <Card
          className="cursor-pointer hover:border-primary/50 transition-colors"
          onClick={() => {
            setSelectedDay(currentChallengeDay);
            setActivePage("today");
          }}
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-muted-foreground">Today&apos;s Tasks</div>
              <div className="mt-1 text-2xl font-bold">
                {todayStats.completed}/{todayStats.effectiveTotal}
              </div>
              <div className="text-[11px] text-muted-foreground">
                {todayStats.pending + todayStats.inProgress} pending
              </div>
            </div>
            <CheckCircle2 className="h-8 w-8 text-emerald-400/80" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-muted-foreground">Study Hours</div>
              <div className="mt-1 text-2xl font-bold">
                {formatMinutes(studyHours.totalActualMinutes)}
              </div>
              <div className="text-[11px] text-muted-foreground">
                Today: {formatMinutes(studyHours.todayActualMinutes)}
              </div>
            </div>
            <Clock className="h-8 w-8 text-sky-400/80" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-muted-foreground">Learning Streak</div>
              <div className="mt-1 text-2xl font-bold">{streak}d</div>
              <div className="text-[11px] text-muted-foreground">{daysRemaining} days remaining</div>
            </div>
            <Flame className="h-8 w-8 text-orange-400/80" />
          </CardContent>
        </Card>

        <Card
          className="col-span-2 lg:col-span-1 cursor-pointer hover:border-primary/50 transition-colors"
          onClick={() => setActivePage("jobs")}
        >
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-xs text-muted-foreground">Applications Today</div>
              <div className="mt-1 text-2xl font-bold">
                {jobStats.appliedToday}/{jobStats.dailyTargetTotal}
              </div>
              <div className="text-[11px] text-muted-foreground">
                Total tracked: {jobStats.total}
              </div>
            </div>
            <Briefcase className="h-8 w-8 text-teal-400/80" />
          </CardContent>
        </Card>
      </div>

      {/* Live Timetable + Project + Upcoming Interviews */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              Live Schedule
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={() => setActivePage("timetable")}>
              Timetable <ArrowRight className="h-3.5 w-3.5 ml-1" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="rounded-lg border border-primary/30 bg-primary/10 p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-primary">
                Current Scheduled Activity
              </div>
              {currentSlot ? (
                <div className="mt-1">
                  <div className="text-sm font-semibold">{currentSlot.title}</div>
                  <div className="text-xs text-muted-foreground font-mono mt-0.5">
                    {formatTime12h(currentSlot.startTime)} – {formatTime12h(currentSlot.endTime)}
                  </div>
                </div>
              ) : (
                <div className="mt-1 text-xs text-muted-foreground">
                  Outside active 07:00 AM – 10:00 PM schedule window.
                </div>
              )}
            </div>

            <div className="rounded-lg border border-border bg-background/50 p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Next Scheduled Activity
              </div>
              {nextSlot ? (
                <div className="mt-1">
                  <div className="text-sm font-medium">{nextSlot.title}</div>
                  <div className="text-xs text-muted-foreground font-mono mt-0.5">
                    Starts {formatTime12h(nextSlot.startTime)}
                  </div>
                </div>
              ) : (
                <div className="mt-1 text-xs text-muted-foreground">
                  All blocks for today finished. Rest well!
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card
          className="cursor-pointer hover:border-primary/50 transition-colors"
          onClick={() => setActivePage("project")}
        >
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <FolderGit2 className="h-4 w-4 text-indigo-400" />
              Main Project
            </CardTitle>
            <Badge variant="secondary">{projectProgress}%</Badge>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <div className="text-sm font-semibold">{state.project.name}</div>
              <div className="text-xs text-muted-foreground mt-0.5">
                {state.project.milestones.filter((m) => m.completed).length} of{" "}
                {state.project.milestones.length} milestones completed
              </div>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full bg-indigo-400 transition-all duration-300"
                style={{ width: `${projectProgress}%` }}
              />
            </div>
            <div className="space-y-1">
              {state.project.milestones
                .filter((m) => !m.completed)
                .slice(0, 3)
                .map((m) => (
                  <div key={m.id} className="flex items-center justify-between text-xs">
                    <span className="truncate text-muted-foreground">• {m.title}</span>
                    <span className="font-mono text-[10px] text-muted-foreground">D{m.dueDay}</span>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-rose-400" />
              Upcoming Interviews
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={() => setActivePage("jobs")}>
              View All <ArrowRight className="h-3.5 w-3.5 ml-1" />
            </Button>
          </CardHeader>
          <CardContent>
            {jobStats.interviews.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                No upcoming interviews scheduled yet. Keep applying and logging responses in Job Applications.
              </div>
            ) : (
              <div className="space-y-2">
                {jobStats.interviews.slice(0, 4).map((job) => (
                  <div
                    key={job.id}
                    className="flex items-center justify-between rounded-lg border border-border/70 bg-background/50 p-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold truncate">{job.company}</div>
                      <div className="text-muted-foreground truncate">{job.title}</div>
                    </div>
                    <Badge variant="outline" className="shrink-0 font-mono">
                      {job.interviewDate ?? "Scheduled"}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Subject Progress Rings */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          {
            label: "Python",
            stats: pythonStats,
            color: "text-sky-400",
            page: "python" as const,
          },
          {
            label: "Django",
            stats: djangoStats,
            color: "text-emerald-400",
            page: "django" as const,
          },
          {
            label: "SQL",
            stats: sqlStats,
            color: "text-amber-400",
            page: "sql" as const,
          },
          {
            label: "DevOps",
            stats: devopsStats,
            color: "text-violet-400",
            page: "devops" as const,
          },
        ].map((item) => (
          <Card
            key={item.label}
            onClick={() => setActivePage(item.page)}
            className="cursor-pointer hover:border-primary/50 transition-colors"
          >
            <CardContent className="p-4 flex items-center gap-4">
              <ProgressRing
                value={item.stats.percentage}
                size={62}
                strokeWidth={5}
                colorClass={item.color}
              />
              <div>
                <div className="text-sm font-semibold">{item.label}</div>
                <div className="text-xs text-muted-foreground">
                  {item.stats.completed}/{item.stats.effectiveTotal} topics
                </div>
                <div className="text-[11px] text-muted-foreground font-mono mt-0.5">
                  {formatMinutes(item.stats.actualMinutes)} spent
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts: Daily Task Completion & Weekly Productivity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-4 w-4 text-primary" />
              Daily Task Completion (Days 1–20)
            </CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    borderColor: "hsl(var(--border))",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="completed" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} name="Completed" />
                <Bar dataKey="pending" stackId="a" fill="#334155" radius={[4, 4, 0, 0]} name="Remaining" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-amber-400" />
              Weekly Productivity
            </CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    borderColor: "hsl(var(--border))",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="completed" fill="#6366f1" radius={[4, 4, 0, 0]} name="Completed Tasks" />
                <Bar dataKey="total" fill="#334155" radius={[4, 4, 0, 0]} name="Total Tasks" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
