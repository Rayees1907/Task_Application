import React, { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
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
  computeTaskProgress,
} from "@/lib/analytics";
import { JOB_CATEGORIES } from "@/data/initialSeed";
import type { TaskCategory } from "@/types";
import { CATEGORY_COLORS, cn, formatMinutes } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const TASK_CATEGORIES: TaskCategory[] = [
  "Python",
  "Django",
  "SQL",
  "DevOps",
  "Project",
  "Interview",
  "Career",
];

const PIE_COLORS = [
  "#6366f1",
  "#10b981",
  "#38bdf8",
  "#f59e0b",
  "#a78bfa",
  "#fb7185",
  "#2dd4bf",
  "#94a3b8",
  "#64748b",
];

export const AnalyticsPage: React.FC = () => {
  const { state, currentChallengeDay } = useApp();
  const [scope, setScope] = useState<"daily" | "weekly" | "overall">("overall");

  const scopedTasks = useMemo(() => {
    if (scope === "daily") {
      return state.tasks.filter((t) => t.day === currentChallengeDay);
    }
    if (scope === "weekly") {
      const startDay = Math.max(1, currentChallengeDay - 6);
      return state.tasks.filter((t) => t.day >= startDay && t.day <= currentChallengeDay);
    }
    return state.tasks;
  }, [state.tasks, scope, currentChallengeDay]);

  const overallProgress = useMemo(() => computeTaskProgress(scopedTasks), [scopedTasks]);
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

  const categoryData = useMemo(() => {
    return TASK_CATEGORIES.map((cat) => {
      const stats = computeCategoryProgress(scopedTasks, cat);
      return {
        name: cat,
        completed: stats.completed,
        total: stats.effectiveTotal,
        pct: stats.percentage,
        plannedHours: Number((stats.estimatedMinutes / 60).toFixed(2)),
        actualHours: Number((stats.actualMinutes / 60).toFixed(2)),
        color: CATEGORY_COLORS[cat].hex,
      };
    });
  }, [scopedTasks]);

  const dailyData = useMemo(() => {
    const days =
      scope === "daily"
        ? [currentChallengeDay]
        : scope === "weekly"
          ? Array.from(
              { length: currentChallengeDay - Math.max(1, currentChallengeDay - 6) + 1 },
              (_, i) => Math.max(1, currentChallengeDay - 6) + i
            )
          : Array.from({ length: 20 }, (_, i) => i + 1);

    return days.map((d) => {
      const p = computeDayProgress(state.tasks, d);
      return {
        name: `D${d}`,
        completed: p.completed,
        remaining: p.pending + p.inProgress,
        pct: p.percentage,
      };
    });
  }, [state.tasks, scope, currentChallengeDay]);

  const weeklyData = useMemo(() => {
    const weeks = [
      { name: "Week 1 (D1–7)", days: [1, 2, 3, 4, 5, 6, 7] },
      { name: "Week 2 (D8–14)", days: [8, 9, 10, 11, 12, 13, 14] },
      { name: "Week 3 (D15–20)", days: [15, 16, 17, 18, 19, 20] },
    ];
    return weeks.map((w) => {
      const p = computeTaskProgress(state.tasks.filter((t) => w.days.includes(t.day)));
      return {
        name: w.name,
        completed: p.completed,
        total: p.effectiveTotal,
        pct: p.percentage,
      };
    });
  }, [state.tasks]);

  const jobsByCategory = useMemo(() => {
    return JOB_CATEGORIES.map((cat) => ({
      name: cat.split("/")[0].trim(),
      count: state.jobs.filter((j) => j.category === cat).length,
    }));
  }, [state.jobs]);

  const jobsByStatus = useMemo(() => {
    const map = new Map<string, number>();
    for (const j of state.jobs) {
      map.set(j.status, (map.get(j.status) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [state.jobs]);

  const interviewConversion = useMemo(() => {
    const applied = state.jobs.filter((j) => j.status !== "Saved").length;
    const reachedInterview = state.jobs.filter((j) =>
      ["Interview Scheduled", "Interview Completed", "Offer Received"].includes(j.status)
    ).length;
    const offers = state.jobs.filter((j) => j.status === "Offer Received").length;
    return {
      applied,
      reachedInterview,
      offers,
      rate: applied > 0 ? Math.round((reachedInterview / applied) * 100) : 0,
    };
  }, [state.jobs]);

  return (
    <div className="space-y-4">
      {/* Scope Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-border bg-card p-1">
          {(["daily", "weekly", "overall"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setScope(s)}
              className={cn(
                "rounded-lg px-3.5 py-1.5 text-xs font-medium capitalize",
                scope === s
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {s === "daily"
                ? `Today (Day ${currentChallengeDay})`
                : s === "weekly"
                  ? "Last 7 Days"
                  : "Overall (20 Days)"}
            </button>
          ))}
        </div>
        <div className="text-xs text-muted-foreground">
          All analytics are computed strictly from recorded tasks, focus sessions, and applications.
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground">Completion Rate</div>
            <div className="mt-1 text-2xl font-bold">{overallProgress.percentage}%</div>
            <div className="text-[11px] text-muted-foreground">
              {overallProgress.completed}/{overallProgress.effectiveTotal} tasks
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground">Actual Study Time</div>
            <div className="mt-1 text-2xl font-bold font-mono">
              {formatMinutes(overallProgress.actualMinutes)}
            </div>
            <div className="text-[11px] text-muted-foreground">
              Planned: {formatMinutes(overallProgress.estimatedMinutes)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground">Learning Streak</div>
            <div className="mt-1 text-2xl font-bold">{streak} days</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground">Applications Logged</div>
            <div className="mt-1 text-2xl font-bold">{interviewConversion.applied}</div>
          </CardContent>
        </Card>
        <Card className="col-span-2 lg:col-span-1">
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground">Interview Conversion</div>
            <div className="mt-1 text-2xl font-bold text-emerald-400">
              {interviewConversion.rate}%
            </div>
            <div className="text-[11px] text-muted-foreground">
              {interviewConversion.reachedInterview} interviews · {interviewConversion.offers} offers
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Daily Task Completion</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyData}>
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
                <Bar dataKey="completed" stackId="a" fill="#10b981" name="Completed" />
                <Bar dataKey="remaining" stackId="a" fill="#334155" name="Remaining" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Subject-Wise Completion (%)</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    borderColor: "hsl(var(--border))",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="pct" name="Completion %" radius={[4, 4, 0, 0]}>
                  {categoryData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Planned vs Actual Study Hours by Category</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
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
                <Bar dataKey="plannedHours" fill="#475569" name="Planned (hrs)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="actualHours" fill="#6366f1" name="Actual (hrs)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Weekly Productivity Overview</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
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
                <Bar dataKey="completed" fill="#34d399" name="Completed Tasks" radius={[4, 4, 0, 0]} />
                <Bar dataKey="total" fill="#334155" name="Total Tasks" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Job Applications by Category</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {state.jobs.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                No job applications logged yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={jobsByCategory} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={130}
                    tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      borderColor: "hsl(var(--border))",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="count" fill="#2dd4bf" name="Applications" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Application Status Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {jobsByStatus.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                No application status data yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={jobsByStatus}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={82}
                    paddingAngle={2}
                  >
                    {jobsByStatus.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      borderColor: "hsl(var(--border))",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
