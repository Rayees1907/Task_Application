import React, { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, CheckCircle2, AlertCircle, Briefcase, Clock } from "lucide-react";
import { useApp } from "@/store/AppContext";
import {
  addDaysToDateString,
  diffDaysBetweenDateStrings,
  getTodayDateInTimeZone,
} from "@/lib/date";
import { computeDayProgress } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const CalendarPage: React.FC = () => {
  const {
    state,
    currentChallengeDay,
    setSelectedDay,
    setActivePage,
  } = useApp();

  const todayStr = getTodayDateInTimeZone(state.settings.timeZone);
  const [viewMode, setViewMode] = useState<"month" | "week">("month");
  const [cursorDate, setCursorDate] = useState(() => state.settings.challengeStartDate);

  const [cursorY, cursorM] = cursorDate.split("-").map(Number);

  const calendarDays = useMemo(() => {
    if (viewMode === "week") {
      // Find Sunday..Saturday containing cursorDate
      const [y, m, d] = cursorDate.split("-").map(Number);
      const utc = new Date(Date.UTC(y, m - 1, d));
      const dow = utc.getUTCDay();
      const start = addDaysToDateString(cursorDate, -dow);
      return Array.from({ length: 7 }, (_, i) => addDaysToDateString(start, i));
    }

    // Monthly 6-week grid
    const firstOfMonth = new Date(Date.UTC(cursorY, cursorM - 1, 1));
    const startDow = firstOfMonth.getUTCDay();
    const firstStr = `${cursorY}-${String(cursorM).padStart(2, "0")}-01`;
    const gridStart = addDaysToDateString(firstStr, -startDow);
    return Array.from({ length: 42 }, (_, i) => addDaysToDateString(gridStart, i));
  }, [viewMode, cursorDate, cursorY, cursorM]);

  const monthTitle = useMemo(() => {
    const [y, m] = cursorDate.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, 1));
    return dt.toLocaleDateString("en-US", { timeZone: "UTC", month: "long", year: "numeric" });
  }, [cursorDate]);

  const shiftCursor = (direction: -1 | 1) => {
    if (viewMode === "week") {
      setCursorDate(addDaysToDateString(cursorDate, direction * 7));
    } else {
      const dt = new Date(Date.UTC(cursorY, cursorM - 1 + direction, 1));
      setCursorDate(dt.toISOString().slice(0, 10));
    }
  };

  const openDateDashboard = (challengeDay: number | null) => {
    if (challengeDay !== null) {
      setSelectedDay(challengeDay);
      setActivePage("today");
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <CardTitle className="text-base">{monthTitle}</CardTitle>
            <div className="flex items-center gap-1">
              <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => shiftCursor(-1)}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setCursorDate(todayStr)}
              >
                Today
              </Button>
              <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => shiftCursor(1)}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="inline-flex rounded-lg border border-border bg-background/60 p-0.5 self-start">
            <button
              type="button"
              onClick={() => setViewMode("month")}
              className={cn(
                "rounded-md px-3 py-1 text-xs font-medium",
                viewMode === "month" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
              )}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setViewMode("week")}
              className={cn(
                "rounded-md px-3 py-1 text-xs font-medium",
                viewMode === "week" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
              )}
            >
              Weekly
            </button>
          </div>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-7 gap-1.5 mb-2 text-center text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {calendarDays.map((dateStr) => {
              const offset = diffDaysBetweenDateStrings(state.settings.challengeStartDate, dateStr);
              const challengeDay = offset >= 0 && offset < 20 ? offset + 1 : null;
              const isCurrentMonth = Number(dateStr.split("-")[1]) === cursorM;
              const isToday = dateStr === todayStr;

              const dayStats =
                challengeDay !== null ? computeDayProgress(state.tasks, challengeDay) : null;
              const isCompletedDay = dayStats !== null && dayStats.effectiveTotal > 0 && dayStats.percentage === 100;
              const hasOverdue =
                challengeDay !== null &&
                challengeDay < currentChallengeDay &&
                dayStats !== null &&
                dayStats.pending + dayStats.inProgress > 0;

              const studySlotsCount =
                challengeDay !== null
                  ? state.timetable.filter((s) => s.day === challengeDay && s.type === "study").length
                  : 0;
              const milestonesDue =
                challengeDay !== null
                  ? state.project.milestones.filter((m) => m.dueDay === challengeDay)
                  : [];
              const interviews = state.jobs.filter((j) => j.interviewDate === dateStr);
              const followUps = state.jobs.filter((j) => j.followUpDate === dateStr);

              return (
                <div
                  key={dateStr}
                  onClick={() => openDateDashboard(challengeDay)}
                  className={cn(
                    "min-h-[96px] rounded-xl border p-2 text-xs transition-colors flex flex-col justify-between",
                    challengeDay !== null ? "cursor-pointer hover:border-primary/60" : "opacity-55",
                    isToday
                      ? "border-primary bg-primary/10"
                      : isCompletedDay
                        ? "border-emerald-500/40 bg-emerald-500/5"
                        : "border-border/70 bg-card/60",
                    !isCurrentMonth && viewMode === "month" && "opacity-40"
                  )}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className={cn("font-mono text-[11px]", isToday && "font-bold text-primary")}>
                      {Number(dateStr.split("-")[2])}
                    </span>
                    {challengeDay !== null && (
                      <Badge
                        variant={isCompletedDay ? "default" : "secondary"}
                        className="px-1.5 py-0 text-[10px]"
                      >
                        D{challengeDay}
                      </Badge>
                    )}
                  </div>

                  <div className="mt-1 space-y-1">
                    {dayStats && (
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-muted-foreground">
                          {dayStats.completed}/{dayStats.effectiveTotal} tasks
                        </span>
                        {isCompletedDay && <CheckCircle2 className="h-3 w-3 text-emerald-400" />}
                        {hasOverdue && <AlertCircle className="h-3 w-3 text-amber-400" />}
                      </div>
                    )}

                    {studySlotsCount > 0 && (
                      <div className="hidden sm:flex items-center gap-1 text-[10px] text-muted-foreground">
                        <Clock className="h-2.5 w-2.5 text-primary" />
                        <span>{studySlotsCount} blocks</span>
                      </div>
                    )}

                    {milestonesDue.length > 0 && (
                      <div className="truncate rounded bg-indigo-500/15 px-1 py-0.5 text-[10px] text-indigo-300">
                        Project: {milestonesDue[0].title}
                      </div>
                    )}

                    {interviews.map((iv) => (
                      <div
                        key={iv.id}
                        className="truncate rounded bg-rose-500/20 px-1 py-0.5 text-[10px] text-rose-300 flex items-center gap-1"
                      >
                        <Briefcase className="h-2.5 w-2.5 shrink-0" />
                        <span className="truncate">Interview: {iv.company}</span>
                      </div>
                    ))}

                    {followUps.map((fu) => (
                      <div
                        key={fu.id}
                        className="truncate rounded bg-amber-500/15 px-1 py-0.5 text-[10px] text-amber-300"
                      >
                        Follow-up: {fu.company}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
