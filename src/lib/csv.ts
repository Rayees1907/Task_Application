import { JOB_CATEGORIES } from "@/data/initialSeed";
import type { JobApplication, JobCategory, JobStatus } from "@/types";
import { generateId } from "./utils";

const CSV_HEADERS = [
  "Company",
  "Job Title",
  "Category",
  "Location",
  "Experience",
  "Status",
  "Applied Date",
  "Deadline",
  "Follow-up Date",
  "Interview Date",
  "Salary/Stipend",
  "Recruiter Contact",
  "URL",
  "Matching Skills",
  "Description",
  "Notes",
] as const;

function escapeCsvCell(val: string | undefined): string {
  const s = val ?? "";
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportJobsToCsv(jobs: JobApplication[]): string {
  const lines = [CSV_HEADERS.join(",")];
  for (const job of jobs) {
    lines.push(
      [
        escapeCsvCell(job.company),
        escapeCsvCell(job.title),
        escapeCsvCell(job.category),
        escapeCsvCell(job.location),
        escapeCsvCell(job.experience),
        escapeCsvCell(job.status),
        escapeCsvCell(job.appliedDate),
        escapeCsvCell(job.deadline),
        escapeCsvCell(job.followUpDate),
        escapeCsvCell(job.interviewDate),
        escapeCsvCell(job.salary),
        escapeCsvCell(job.recruiterContact),
        escapeCsvCell(job.url),
        escapeCsvCell(job.matchingSkills.join("; ")),
        escapeCsvCell(job.description),
        escapeCsvCell(job.notes),
      ].join(",")
    );
  }
  return lines.join("\n");
}

function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(cell.trim());
        cell = "";
      } else if (ch === "\r") {
        // ignore
      } else if (ch === "\n") {
        row.push(cell.trim());
        if (row.some((c) => c.length > 0)) rows.push(row);
        row = [];
        cell = "";
      } else {
        cell += ch;
      }
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    if (row.some((c) => c.length > 0)) rows.push(row);
  }
  return rows;
}

const VALID_STATUSES: JobStatus[] = [
  "Saved",
  "Applied",
  "Assessment",
  "Interview Scheduled",
  "Interview Completed",
  "Offer Received",
  "Rejected",
  "No Response",
  "Expired",
];

export function parseJobsCsv(csvText: string, defaultDate: string): JobApplication[] {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) return [];

  const headerMap = new Map<string, number>();
  rows[0].forEach((h, idx) => headerMap.set(h.toLowerCase(), idx));

  const getCol = (r: string[], ...names: string[]) => {
    for (const n of names) {
      const idx = headerMap.get(n.toLowerCase());
      if (idx !== undefined && r[idx] !== undefined) return r[idx];
    }
    return "";
  };

  const imported: JobApplication[] = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const company = getCol(r, "company", "company name");
    const title = getCol(r, "job title", "title", "role");
    if (!company && !title) continue;

    const rawCat = getCol(r, "category", "job category");
    const matchedCat =
      JOB_CATEGORIES.find((c) => c.toLowerCase() === rawCat.toLowerCase()) ??
      JOB_CATEGORIES[0];

    const rawStatus = getCol(r, "status");
    const matchedStatus =
      VALID_STATUSES.find((s) => s.toLowerCase() === rawStatus.toLowerCase()) ?? "Applied";

    const skillsRaw = getCol(r, "matching skills", "skills");
    const matchingSkills = skillsRaw
      ? skillsRaw
          .split(/[;|,]/)
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    imported.push({
      id: generateId("job"),
      company: company || "Unknown Company",
      title: title || "Software Role",
      category: matchedCat as JobCategory,
      location: getCol(r, "location"),
      experience: getCol(r, "experience", "experience requirements"),
      status: matchedStatus,
      appliedDate: getCol(r, "applied date", "application date") || defaultDate,
      deadline: getCol(r, "deadline", "application deadline") || undefined,
      followUpDate: getCol(r, "follow-up date", "followup date") || undefined,
      interviewDate: getCol(r, "interview date") || undefined,
      salary: getCol(r, "salary/stipend", "salary", "stipend") || undefined,
      recruiterContact: getCol(r, "recruiter contact", "recruiter") || undefined,
      url: getCol(r, "url", "job application url", "link"),
      matchingSkills,
      description: getCol(r, "description", "job description"),
      notes: getCol(r, "notes"),
    });
  }

  return imported;
}
