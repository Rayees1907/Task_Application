import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  Check,
  Clock,
  Coffee,
  Edit2,
  Gamepad2,
  Lock,
  Play,
  Plus,
  RotateCcw,
  Shield,
  Trash2,
} from "lucide-react";
import type { TaskCategory, TimetableSlot } from "@/types";
import { useApp } from "@/store/AppContext";
import {
  formatReadableDate,
  formatTime12h,
  getDateForChallengeDay,
  getTimePartsInTimeZone,
  timeStringToMinutes,
} from "@/lib/date";
import { CATEGORY_COLORS, cn, formatMinutes } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Select } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

const CATEGORIES: TaskCategory[] = [
  "Python",
  "SQL",
  "Django",
  "Project",
  "DevOps",
  "Interview",
  "Career",
];

export const TimetablePage: React.FC = () => {
  const {
    state,
    currentChallengeDay,
    selectedDay,
    setSelectedDay,
    updateTimetableSlot,
    addTimetableSlot,
    deleteTimetableSlot,
    resetDayTimetable,
    updateSettings,
    showToast,
  } = useApp();

  const [now, setNow] = useState(() => new Date());
  const [editSlot, setEditSlot] = useState<TimetableSlot | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [protectedConfirm, setProtectedConfirm] = useState<{
    action: "edit" | "delete";
    slot: TimetableSlot;
  } | null>(null);

  // Edit / Add fields
  const [formTitle, setFormTitle] = useState("");
  const [formStart, setFormStart] = useState("07:00");
  const [formEnd, setFormEnd] = useState("08:00");
  const [formType, setFormType] = useState<"study" | "break">("study");
  const [formCategory, setFormCategory] = useState<TaskCategory>("Python");
  const [formProtected, setFormProtected] = useState(false);

  const notifiedSlotsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const timeParts = useMemo(
    () => getTimePartsInTimeZone(state.settings.timeZone, now),
    [state.settings.timeZone, now]
  );
  const nowMinutes = timeParts.hours * 60 + timeParts.minutes;
  const isTodaySelected = selectedDay === currentChallengeDay;

  const daySlots = useMemo(() => {
    return state.timetable
      .filter((s) => s.day === selectedDay)
      .sort((a, b) => timeStringToMinutes(a.startTime) - timeStringToMinutes(b.startTime));
  }, [state.timetable, selectedDay]);

  const { currentSlot, nextSlot, minutesUntilNext } = useMemo(() => {
    if (!isTodaySelected) return { currentSlot: null, nextSlot: null, minutesUntilNext: null };
    const cur =
      daySlots.find(
        (s) =>
          nowMinutes >= timeStringToMinutes(s.startTime) &&
          nowMinutes < timeStringToMinutes(s.endTime)
      ) ?? null;
    const nxt = daySlots.find((s) => timeStringToMinutes(s.startTime) > nowMinutes) ?? null;
    const minsLeft = nxt ? timeStringToMinutes(nxt.startTime) - nowMinutes : null;
    return { currentSlot: cur, nextSlot: nxt, minutesUntilNext: minsLeft };
  }, [daySlots, isTodaySelected, nowMinutes]);

  // Browser notification scheduler for upcoming activities
  useEffect(() => {
    if (
      !state.settings.notificationsEnabled ||
      !isTodaySelected ||
      !nextSlot ||
      minutesUntilNext === null ||
      typeof Notification === "undefined" ||
      Notification.permission !== "granted"
    ) {
      return;
    }
    if (
      minutesUntilNext <= state.settings.notifyBeforeMinutes &&
      minutesUntilNext >= 0 &&
      !notifiedSlotsRef.current.has(nextSlot.id)
    ) {
      notifiedSlotsRef.current.add(nextSlot.id);
      new Notification(`Upcoming in ${minutesUntilNext}m: ${nextSlot.title}`, {
        body: `${formatTime12h(nextSlot.startTime)} – ${formatTime12h(nextSlot.endTime)}`,
      });
    }
  }, [
    state.settings.notificationsEnabled,
    state.settings.notifyBeforeMinutes,
    isTodaySelected,
    nextSlot,
    minutesUntilNext,
  ]);

  // Study-only totals (breaks & gaming NEVER counted as incomplete learning tasks)
  const studySummary = useMemo(() => {
    const studySlots = daySlots.filter((s) => s.type === "study");
    const completed = studySlots.filter((s) => s.status === "completed").length;
    const totalStudyMinutes = studySlots.reduce(
      (sum, s) =>
        sum + Math.max(0, timeStringToMinutes(s.endTime) - timeStringToMinutes(s.startTime)),
      0
    );
    const completedStudyMinutes = studySlots
      .filter((s) => s.status === "completed")
      .reduce(
        (sum, s) =>
          sum + Math.max(0, timeStringToMinutes(s.endTime) - timeStringToMinutes(s.startTime)),
        0
      );
    return {
      total: studySlots.length,
      completed,
      totalStudyMinutes,
      completedStudyMinutes,
    };
  }, [daySlots]);

  const requestNotifications = async () => {
    if (typeof Notification === "undefined") {
      showToast("Browser notifications are not supported in this environment.");
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === "granted") {
      updateSettings({ notificationsEnabled: true });
      showToast("Timetable notifications enabled.");
    } else {
      showToast("Notification permission denied.");
    }
  };

  const openEditor = (slot: TimetableSlot) => {
    setEditSlot(slot);
    setFormTitle(slot.title);
    setFormStart(slot.startTime);
    setFormEnd(slot.endTime);
    setFormType(slot.type);
    setFormCategory(slot.category ?? "Python");
    setFormProtected(Boolean(slot.protectedBreak));
  };

  const handleSaveSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;
    if (timeStringToMinutes(formEnd) <= timeStringToMinutes(formStart)) {
      showToast("End time must be after start time.");
      return;
    }

    if (editSlot) {
      updateTimetableSlot(editSlot.id, {
        title: formTitle.trim(),
        startTime: formStart,
        endTime: formEnd,
        type: formType,
        category: formType === "study" ? formCategory : undefined,
        protectedBreak: formType === "break" ? formProtected : false,
      });
      setEditSlot(null);
      showToast("Activity updated.");
    } else {
      addTimetableSlot({
        day: selectedDay,
        title: formTitle.trim(),
        startTime: formStart,
        endTime: formEnd,
        type: formType,
        category: formType === "study" ? formCategory : undefined,
        status: "pending",
        protectedBreak: formType === "break" ? formProtected : false,
      });
      setAddOpen(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Status Bar */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <Select
                aria-label="Timetable Day"
                value={selectedDay}
                onChange={(e) => setSelectedDay(Number(e.target.value))}
                className="font-semibold"
              >
                {Array.from({ length: 20 }, (_, i) => i + 1).map((d) => (
                  <option key={d} value={d}>
                    Day {d} —{" "}
                    {formatReadableDate(
                      getDateForChallengeDay(state.settings.challengeStartDate, d)
                    )}
                  </option>
                ))}
              </Select>

              <div className="flex items-center gap-1.5 rounded-lg border border-border bg-background/60 px-3 py-1.5 text-xs font-mono">
                <Clock className="h-3.5 w-3.5 text-primary" />
                <span>{timeParts.formatted}</span>
                <span className="text-muted-foreground">
                  ({state.settings.timeZone === "Asia/Kolkata" ? "IST" : state.settings.timeZone})
                </span>
              </div>

              <Badge variant="secondary">
                Study: {studySummary.completed}/{studySummary.total} blocks (
                {formatMinutes(studySummary.completedStudyMinutes)} /{" "}
                {formatMinutes(studySummary.totalStudyMinutes)})
              </Badge>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" variant="outline" onClick={requestNotifications}>
                <Bell className="h-3.5 w-3.5 mr-1" />
                {state.settings.notificationsEnabled ? "Alerts On" : "Enable Alerts"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => resetDayTimetable(selectedDay)}
              >
                <RotateCcw className="h-3.5 w-3.5 mr-1" />
                Reset Day
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setEditSlot(null);
                  setFormTitle("");
                  setFormStart("22:00");
                  setFormEnd("22:30");
                  setFormType("study");
                  setFormCategory("Python");
                  setFormProtected(false);
                  setAddOpen(true);
                }}
              >
                <Plus className="h-3.5 w-3.5 mr-1" />
                Add Activity
              </Button>
            </div>
          </div>

          {isTodaySelected && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="rounded-lg border border-primary/30 bg-primary/10 px-3.5 py-2.5 text-xs">
                <span className="font-semibold uppercase tracking-wider text-primary">
                  Current Block:{" "}
                </span>
                {currentSlot ? (
                  <span className="font-medium text-foreground">
                    {currentSlot.title} ({formatTime12h(currentSlot.startTime)} –{" "}
                    {formatTime12h(currentSlot.endTime)})
                  </span>
                ) : (
                  <span className="text-muted-foreground">No active block right now</span>
                )}
              </div>

              <div className="rounded-lg border border-border bg-background/50 px-3.5 py-2.5 text-xs">
                <span className="font-semibold uppercase tracking-wider text-muted-foreground">
                  Next Up:{" "}
                </span>
                {nextSlot && minutesUntilNext !== null ? (
                  <span className="font-medium">
                    {nextSlot.title} in{" "}
                    <span className="font-mono text-primary">
                      {formatMinutes(minutesUntilNext)}
                    </span>
                  </span>
                ) : (
                  <span className="text-muted-foreground">No more blocks scheduled today</span>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Vertical Timeline */}
      <div className="relative space-y-2.5 pl-4 sm:pl-6 before:absolute before:left-1.5 sm:before:left-2.5 before:top-3 before:bottom-3 before:w-px before:bg-border">
        {daySlots.map((slot) => {
          const startM = timeStringToMinutes(slot.startTime);
          const endM = timeStringToMinutes(slot.endTime);
          const duration = Math.max(0, endM - startM);
          const isCurrent = isTodaySelected && nowMinutes >= startM && nowMinutes < endM;
          const isUpcoming = isTodaySelected && startM > nowMinutes;
          const isBreak = slot.type === "break";
          const isGaming = slot.title.toLowerCase().includes("gaming");
          const isCompleted = slot.status === "completed";
          const isInProgress = slot.status === "in_progress";

          return (
            <div key={slot.id} className="relative">
              {/* Timeline dot */}
              <span
                className={cn(
                  "absolute -left-[15px] sm:-left-[19px] top-4 h-3 w-3 rounded-full border-2 border-background",
                  isCompleted
                    ? "bg-emerald-400"
                    : isCurrent || isInProgress
                      ? "bg-primary ring-4 ring-primary/20"
                      : isBreak
                        ? "bg-amber-400/70"
                        : "bg-muted-foreground/50"
                )}
              />

              <Card
                className={cn(
                  "transition-colors",
                  isCurrent && "border-primary/70 bg-primary/5",
                  isBreak && !isCurrent && "bg-card/50 border-dashed",
                  isCompleted && "opacity-80"
                )}
              >
                <CardContent className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-muted-foreground">
                        {formatTime12h(slot.startTime)} – {formatTime12h(slot.endTime)}
                      </span>
                      <span className="text-[11px] font-mono text-muted-foreground">
                        ({formatMinutes(duration)})
                      </span>

                      {isCurrent && <Badge>Active Now</Badge>}
                      {!isCurrent && isUpcoming && !isCompleted && (
                        <Badge variant="outline">Upcoming</Badge>
                      )}
                      {isCompleted && (
                        <Badge className="bg-emerald-500/15 text-emerald-400">Completed</Badge>
                      )}
                      {isInProgress && !isCompleted && (
                        <Badge className="bg-sky-500/15 text-sky-400">In Progress</Badge>
                      )}
                      {isBreak ? (
                        <Badge className="bg-amber-500/15 text-amber-400 gap-1">
                          {isGaming ? (
                            <Gamepad2 className="h-3 w-3" />
                          ) : (
                            <Coffee className="h-3 w-3" />
                          )}
                          Break (Not counted as study)
                        </Badge>
                      ) : (
                        slot.category && (
                          <span
                            className={cn(
                              "rounded-md border px-1.5 py-0.5 text-[11px] font-medium",
                              CATEGORY_COLORS[slot.category].badge
                            )}
                          >
                            {slot.category}
                          </span>
                        )
                      )}
                      {slot.protectedBreak && (
                        <span
                          className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-[11px] text-emerald-400"
                          title="Protected rest/gaming break"
                        >
                          <Shield className="h-3 w-3" />
                          Protected
                        </span>
                      )}
                    </div>

                    <div
                      className={cn(
                        "text-sm font-semibold",
                        isCompleted && "line-through text-muted-foreground"
                      )}
                    >
                      {slot.title}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {slot.status !== "in_progress" && slot.status !== "completed" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          updateTimetableSlot(slot.id, {
                            status: "in_progress",
                            startedAt: new Date().toISOString(),
                          })
                        }
                      >
                        <Play className="h-3.5 w-3.5 mr-1" />
                        Start
                      </Button>
                    )}

                    <Button
                      size="sm"
                      variant={isCompleted ? "secondary" : "default"}
                      onClick={() =>
                        updateTimetableSlot(slot.id, {
                          status: isCompleted ? "pending" : "completed",
                          completedAt: isCompleted ? undefined : new Date().toISOString(),
                        })
                      }
                    >
                      <Check className="h-3.5 w-3.5 mr-1" />
                      {isCompleted ? "Reopen" : "Finish"}
                    </Button>

                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      title={slot.protectedBreak ? "Protected break (requires confirm)" : "Edit slot"}
                      onClick={() => {
                        if (slot.protectedBreak) {
                          setProtectedConfirm({ action: "edit", slot });
                        } else {
                          openEditor(slot);
                        }
                      }}
                    >
                      {slot.protectedBreak ? (
                        <Lock className="h-3.5 w-3.5 text-amber-400" />
                      ) : (
                        <Edit2 className="h-3.5 w-3.5" />
                      )}
                    </Button>

                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      title="Delete activity"
                      onClick={() => {
                        if (slot.protectedBreak) {
                          setProtectedConfirm({ action: "delete", slot });
                        } else {
                          deleteTimetableSlot(slot.id);
                        }
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Slot Dialog */}
      <Dialog
        open={addOpen || !!editSlot}
        onOpenChange={(o) => {
          if (!o) {
            setAddOpen(false);
            setEditSlot(null);
          }
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editSlot ? "Edit Activity" : "Add Timetable Activity"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveSlot} className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Activity Name
              </label>
              <Input
                required
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="e.g., Django REST API revision"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  Start Time
                </label>
                <Input
                  type="time"
                  required
                  value={formStart}
                  onChange={(e) => setFormStart(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  End Time
                </label>
                <Input
                  type="time"
                  required
                  value={formEnd}
                  onChange={(e) => setFormEnd(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Type</label>
                <Select
                  className="w-full"
                  value={formType}
                  onChange={(e) => setFormType(e.target.value as "study" | "break")}
                >
                  <option value="study">Study Block</option>
                  <option value="break">Break / Personal</option>
                </Select>
              </div>

              {formType === "study" && (
                <div>
                  <label className="mb-1 block text-xs font-medium text-muted-foreground">
                    Category
                  </label>
                  <Select
                    className="w-full"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as TaskCategory)}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Select>
                </div>
              )}
            </div>

            {formType === "break" && (
              <label className="flex items-center gap-2 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  checked={formProtected}
                  onChange={(e) => setFormProtected(e.target.checked)}
                />
                Protect this break from accidental edits
              </label>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setAddOpen(false);
                  setEditSlot(null);
                }}
              >
                Cancel
              </Button>
              <Button type="submit">{editSlot ? "Save Changes" : "Add Activity"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Protected Break Confirmation */}
      <ConfirmDialog
        open={!!protectedConfirm}
        onOpenChange={(o) => !o && setProtectedConfirm(null)}
        title="Protected Break Warning"
        description={`"${protectedConfirm?.slot.title}" is a protected rest/relaxation break to prevent burnout. Are you sure you want to ${protectedConfirm?.action} it?`}
        confirmLabel={protectedConfirm?.action === "delete" ? "Yes, Delete Break" : "Yes, Edit Break"}
        destructive={protectedConfirm?.action === "delete"}
        onConfirm={() => {
          if (!protectedConfirm) return;
          if (protectedConfirm.action === "delete") {
            deleteTimetableSlot(protectedConfirm.slot.id);
          } else {
            openEditor(protectedConfirm.slot);
          }
        }}
      />
    </div>
  );
};
