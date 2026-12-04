import React, { useState } from "react";
import { useApp } from "@/store/AppContext";
import { TaskBoard } from "@/components/tasks/TaskBoard";
import { computeDayProgress } from "@/lib/analytics";
import { formatReadableDate, getDateForChallengeDay } from "@/lib/date";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const RoadmapPage: React.FC = () => {
  const { state, currentChallengeDay, selectedDay, setSelectedDay } = useApp();
  const [scope, setScope] = useState<"all" | "day">("all");

  return (
    <div className="space-y-4">
      {/* 20-Day Pill Strip */}
      <Card>
        <CardContent className="p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              20-Day Sprint Navigator
            </span>
            <div className="flex gap-1.5">
              <Button
                size="sm"
                variant={scope === "all" ? "default" : "outline"}
                onClick={() => setScope("all")}
              >
                All 20 Days
              </Button>
              <Button
                size="sm"
                variant={scope === "day" ? "default" : "outline"}
                onClick={() => setScope("day")}
              >
                Day {selectedDay} Focus
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-10 gap-1.5">
            {Array.from({ length: 20 }, (_, i) => i + 1).map((d) => {
              const stats = computeDayProgress(state.tasks, d);
              const isSelected = scope === "day" && selectedDay === d;
              const isToday = d === currentChallengeDay;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setSelectedDay(d);
                    setScope("day");
                  }}
                  title={`Day ${d} (${formatReadableDate(
                    getDateForChallengeDay(state.settings.challengeStartDate, d)
                  )}): ${state.dayThemes[d]}`}
                  className={cn(
                    "flex flex-col items-center rounded-lg border px-2 py-1.5 text-xs transition-colors",
                    isSelected
                      ? "border-primary bg-primary/15 text-primary font-semibold"
                      : isToday
                        ? "border-emerald-500/50 bg-emerald-500/10"
                        : "border-border/70 hover:border-border bg-background/50"
                  )}
                >
                  <span>D{d}</span>
                  <span className="text-[10px] font-mono text-muted-foreground">
                    {stats.percentage}%
                  </span>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <TaskBoard
        mode={scope}
        day={selectedDay}
        onDayChange={(d) => {
          setSelectedDay(d);
          setScope("day");
        }}
      />
    </div>
  );
};
