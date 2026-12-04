import type { TaskCategory, TimetableSlot } from "@/types";
import { CHALLENGE_DAYS } from "@/lib/date";

export interface DailySlotTemplate {
  key: string;
  startTime: string;
  endTime: string;
  title: string;
  type: "study" | "break";
  category?: TaskCategory;
  protectedBreak?: boolean;
}

export const DEFAULT_TIMETABLE_TEMPLATE: DailySlotTemplate[] = [
  {
    key: "s1",
    startTime: "07:00",
    endTime: "08:30",
    title: "Python learning and coding practice",
    type: "study",
    category: "Python",
  },
  {
    key: "s2",
    startTime: "08:30",
    endTime: "09:00",
    title: "SQL practice",
    type: "study",
    category: "SQL",
  },
  {
    key: "s3",
    startTime: "09:00",
    endTime: "09:30",
    title: "Breakfast break",
    type: "break",
  },
  {
    key: "s4",
    startTime: "09:30",
    endTime: "11:30",
    title: "Mosh Django course",
    type: "study",
    category: "Django",
  },
  {
    key: "s5",
    startTime: "11:30",
    endTime: "12:00",
    title: "Django practical exercises",
    type: "study",
    category: "Django",
  },
  {
    key: "s6",
    startTime: "12:00",
    endTime: "14:00",
    title: "Lunch and rest",
    type: "break",
    protectedBreak: true,
  },
  {
    key: "s7",
    startTime: "14:00",
    endTime: "15:30",
    title: "Django hands-on project",
    type: "study",
    category: "Project",
  },
  {
    key: "s8",
    startTime: "15:30",
    endTime: "17:00",
    title: "Gaming and relaxation",
    type: "break",
    protectedBreak: true,
  },
  {
    key: "s9",
    startTime: "17:00",
    endTime: "19:00",
    title: "DevOps hands-on revision",
    type: "study",
    category: "DevOps",
  },
  {
    key: "s10",
    startTime: "19:00",
    endTime: "20:00",
    title: "Dinner and personal time",
    type: "break",
  },
  {
    key: "s11",
    startTime: "20:00",
    endTime: "21:00",
    title: "Interview preparation",
    type: "study",
    category: "Interview",
  },
  {
    key: "s12",
    startTime: "21:00",
    endTime: "22:00",
    title: "Job applications",
    type: "study",
    category: "Career",
  },
];

export function buildAllDaysTimetable(): TimetableSlot[] {
  const slots: TimetableSlot[] = [];
  for (let day = 1; day <= CHALLENGE_DAYS; day++) {
    for (const tpl of DEFAULT_TIMETABLE_TEMPLATE) {
      slots.push({
        id: `tt-d${day}-${tpl.key}`,
        day,
        startTime: tpl.startTime,
        endTime: tpl.endTime,
        title: tpl.title,
        type: tpl.type,
        category: tpl.category,
        status: "pending",
        protectedBreak: tpl.protectedBreak,
      });
    }
  }
  return slots;
}
