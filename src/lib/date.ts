export const CHALLENGE_DAYS = 20;

export function getTodayDateInTimeZone(timeZone = "Asia/Kolkata", now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const map: Record<string, string> = {};
  for (const part of parts) {
    map[part.type] = part.value;
  }
  return `${map.year}-${map.month}-${map.day}`;
}

export function getTimePartsInTimeZone(
  timeZone = "Asia/Kolkata",
  now = new Date()
): { hours: number; minutes: number; seconds: number; formatted: string; dateStr: string } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(now);
  const map: Record<string, string> = {};
  for (const p of parts) map[p.type] = p.value;
  const hours = Number(map.hour === "24" ? "0" : map.hour);
  const minutes = Number(map.minute);
  const seconds = Number(map.second);
  const dateStr = `${map.year}-${map.month}-${map.day}`;
  const ampm = hours >= 12 ? "PM" : "AM";
  const h12 = hours % 12 === 0 ? 12 : hours % 12;
  const formatted = `${String(h12).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(
    seconds
  ).padStart(2, "0")} ${ampm}`;
  return { hours, minutes, seconds, formatted, dateStr };
}

export function addDaysToDateString(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d + days));
  return utc.toISOString().slice(0, 10);
}

export function diffDaysBetweenDateStrings(fromDateStr: string, toDateStr: string): number {
  const [fy, fm, fd] = fromDateStr.split("-").map(Number);
  const [ty, tm, td] = toDateStr.split("-").map(Number);
  const fromUtc = Date.UTC(fy, fm - 1, fd);
  const toUtc = Date.UTC(ty, tm - 1, td);
  return Math.round((toUtc - fromUtc) / (24 * 60 * 60 * 1000));
}

export function getDateForChallengeDay(startDateStr: string, day: number): string {
  return addDaysToDateString(startDateStr, day - 1);
}

export function getCurrentChallengeDay(
  startDateStr: string,
  timeZone = "Asia/Kolkata",
  now = new Date()
): {
  currentDay: number;
  rawDayOffset: number;
  daysRemaining: number;
  isBeforeStart: boolean;
  isCompletedPeriod: boolean;
  endDate: string;
} {
  const todayStr = getTodayDateInTimeZone(timeZone, now);
  const diff = diffDaysBetweenDateStrings(startDateStr, todayStr);
  const rawDay = diff + 1;
  const isBeforeStart = rawDay < 1;
  const isCompletedPeriod = rawDay > CHALLENGE_DAYS;
  const currentDay = Math.min(CHALLENGE_DAYS, Math.max(1, rawDay));
  const daysRemaining = isBeforeStart
    ? CHALLENGE_DAYS
    : Math.max(0, CHALLENGE_DAYS - rawDay);
  const endDate = addDaysToDateString(startDateStr, CHALLENGE_DAYS - 1);

  return {
    currentDay,
    rawDayOffset: rawDay,
    daysRemaining,
    isBeforeStart,
    isCompletedPeriod,
    endDate,
  };
}

export function getChallengeCountdown(
  startDateStr: string,
  timeZone = "Asia/Kolkata",
  now = new Date()
): { days: number; hours: number; minutes: number; ended: boolean } {
  const endDateStr = addDaysToDateString(startDateStr, CHALLENGE_DAYS - 1);
  const { hours: curH, minutes: curM, dateStr: todayStr } = getTimePartsInTimeZone(timeZone, now);
  const dayDiff = diffDaysBetweenDateStrings(todayStr, endDateStr);
  // End of day 20 at 23:59
  const totalMinutesRemaining = dayDiff * 24 * 60 + (23 * 60 + 59 - (curH * 60 + curM));
  if (totalMinutesRemaining <= 0) {
    return { days: 0, hours: 0, minutes: 0, ended: true };
  }
  const days = Math.floor(totalMinutesRemaining / (24 * 60));
  const remAfterDays = totalMinutesRemaining % (24 * 60);
  const hours = Math.floor(remAfterDays / 60);
  const minutes = remAfterDays % 60;
  return { days, hours, minutes, ended: false };
}

export function timeStringToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function formatTime12h(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${ampm}`;
}

export function formatReadableDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
