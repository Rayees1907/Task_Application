import React, { useMemo, useRef, useState } from "react";
import {
  Bell,
  Briefcase,
  Download,
  Edit3,
  ExternalLink,
  Plus,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import type { JobApplication, JobCategory, JobStatus } from "@/types";
import { JOB_CATEGORIES } from "@/data/initialSeed";
import { useApp } from "@/store/AppContext";
import { exportJobsToCsv, parseJobsCsv } from "@/lib/csv";
import { getTodayDateInTimeZone } from "@/lib/date";
import { cn, downloadTextFile } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const JOB_STATUSES: JobStatus[] = [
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

const STATUS_STYLE: Record<JobStatus, string> = {
  Saved: "bg-zinc-500/15 text-zinc-400 border-zinc-500/30",
  Applied: "bg-sky-500/15 text-sky-400 border-sky-500/30",
  Assessment: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  "Interview Scheduled": "bg-violet-500/15 text-violet-400 border-violet-500/30",
  "Interview Completed": "bg-indigo-500/15 text-indigo-400 border-indigo-500/30",
  "Offer Received": "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  Rejected: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  "No Response": "bg-slate-500/15 text-slate-400 border-slate-500/30",
  Expired: "bg-neutral-500/15 text-neutral-400 border-neutral-500/30",
};

export const JobApplicationsPage: React.FC = () => {
  const { state, addJob, importJobs, updateJob, deleteJob, showToast } = useApp();
  const todayStr = getTodayDateInTimeZone(state.settings.timeZone);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form state
  const [company, setCompany] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<JobCategory>(JOB_CATEGORIES[0]);
  const [location, setLocation] = useState("");
  const [experience, setExperience] = useState("");
  const [description, setDescription] = useState("");
  const [url, setUrl] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [appliedDate, setAppliedDate] = useState(todayStr);
  const [deadline, setDeadline] = useState("");
  const [salary, setSalary] = useState("");
  const [recruiterContact, setRecruiterContact] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [interviewDate, setInterviewDate] = useState("");
  const [status, setStatus] = useState<JobStatus>("Applied");
  const [notes, setNotes] = useState("");

  const resetForm = () => {
    setEditingId(null);
    setCompany("");
    setTitle("");
    setCategory(JOB_CATEGORIES[0]);
    setLocation("");
    setExperience("");
    setDescription("");
    setUrl("");
    setSkillsText("");
    setAppliedDate(todayStr);
    setDeadline("");
    setSalary("");
    setRecruiterContact("");
    setFollowUpDate("");
    setInterviewDate("");
    setStatus("Applied");
    setNotes("");
  };

  const openEdit = (job: JobApplication) => {
    setEditingId(job.id);
    setCompany(job.company);
    setTitle(job.title);
    setCategory(job.category);
    setLocation(job.location);
    setExperience(job.experience);
    setDescription(job.description);
    setUrl(job.url);
    setSkillsText(job.matchingSkills.join(", "));
    setAppliedDate(job.appliedDate);
    setDeadline(job.deadline ?? "");
    setSalary(job.salary ?? "");
    setRecruiterContact(job.recruiterContact ?? "");
    setFollowUpDate(job.followUpDate ?? "");
    setInterviewDate(job.interviewDate ?? "");
    setStatus(job.status);
    setNotes(job.notes);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !title.trim()) return;
    const payload: Omit<JobApplication, "id"> = {
      company: company.trim(),
      title: title.trim(),
      category,
      location: location.trim(),
      experience: experience.trim(),
      description: description.trim(),
      url: url.trim(),
      matchingSkills: skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      appliedDate,
      deadline: deadline || undefined,
      salary: salary.trim() || undefined,
      recruiterContact: recruiterContact.trim() || undefined,
      followUpDate: followUpDate || undefined,
      interviewDate: interviewDate || undefined,
      status,
      notes: notes.trim(),
    };
    if (editingId) {
      updateJob(editingId, payload);
      showToast("Application updated.");
    } else {
      addJob(payload);
    }
    setModalOpen(false);
    resetForm();
  };

  const handleCsvExport = () => {
    const csv = exportJobsToCsv(state.jobs);
    downloadTextFile(`careersprint-jobs-${todayStr}.csv`, csv, "text/csv");
  };

  const handleCsvImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = parseJobsCsv(text, todayStr);
    if (parsed.length === 0) {
      showToast("No valid rows found in CSV.");
    } else {
      importJobs(parsed);
    }
    e.target.value = "";
  };

  const stats = useMemo(() => {
    const appliedToday = state.jobs.filter(
      (j) => j.appliedDate === todayStr && j.status !== "Saved"
    );
    const totalApplied = state.jobs.filter((j) => j.status !== "Saved").length;
    const interviews = state.jobs.filter((j) =>
      ["Interview Scheduled", "Interview Completed", "Offer Received"].includes(j.status)
    ).length;
    const offers = state.jobs.filter((j) => j.status === "Offer Received").length;
    const conversionPct =
      totalApplied > 0 ? Math.round((interviews / totalApplied) * 100) : 0;
    const dailyTargetTotal = Object.values(state.settings.dailyApplicationTargets).reduce(
      (a, b) => a + b,
      0
    );

    const followUpsDue = state.jobs.filter(
      (j) =>
        j.followUpDate &&
        j.followUpDate <= todayStr &&
        !["Offer Received", "Rejected", "Expired"].includes(j.status)
    );

    const upcomingInterviews = state.jobs.filter(
      (j) => j.interviewDate && j.interviewDate >= todayStr
    );

    return {
      appliedTodayCount: appliedToday.length,
      totalApplied,
      interviews,
      offers,
      conversionPct,
      dailyTargetTotal,
      followUpsDue,
      upcomingInterviews,
    };
  }, [state.jobs, state.settings.dailyApplicationTargets, todayStr]);

  const filteredJobs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.jobs
      .filter((j) => (statusFilter === "all" ? true : j.status === statusFilter))
      .filter((j) => (categoryFilter === "all" ? true : j.category === categoryFilter))
      .filter((j) =>
        q
          ? j.company.toLowerCase().includes(q) ||
            j.title.toLowerCase().includes(q) ||
            j.location.toLowerCase().includes(q) ||
            j.matchingSkills.some((s) => s.toLowerCase().includes(q))
          : true
      );
  }, [state.jobs, statusFilter, categoryFilter, search]);

  return (
    <div className="space-y-4">
      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground">Today&apos;s Applications</div>
            <div className="mt-1 text-2xl font-bold">
              {stats.appliedTodayCount} / {stats.dailyTargetTotal}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground">Total Applied</div>
            <div className="mt-1 text-2xl font-bold">{stats.totalApplied}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground">Interviews</div>
            <div className="mt-1 text-2xl font-bold text-violet-400">{stats.interviews}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground">Conversion Rate</div>
            <div className="mt-1 text-2xl font-bold text-emerald-400">{stats.conversionPct}%</div>
          </CardContent>
        </Card>
        <Card className="col-span-2 lg:col-span-1">
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground">Offers Received</div>
            <div className="mt-1 text-2xl font-bold text-teal-400">{stats.offers}</div>
          </CardContent>
        </Card>
      </div>

      {/* Category Daily Targets */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Today&apos;s Category Targets</span>
            <span className="text-xs font-normal text-muted-foreground">
              Target up to {stats.dailyTargetTotal}/day (editable in Settings)
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {JOB_CATEGORIES.map((cat) => {
              const target = state.settings.dailyApplicationTargets[cat] ?? 0;
              const todayCount = state.jobs.filter(
                (j) => j.category === cat && j.appliedDate === todayStr && j.status !== "Saved"
              ).length;
              const pct = target > 0 ? Math.min(100, Math.round((todayCount / target) * 100)) : 0;
              return (
                <div
                  key={cat}
                  className="rounded-lg border border-border/70 bg-background/50 p-2.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium truncate" title={cat}>
                      {cat}
                    </span>
                    <span className="font-mono shrink-0">
                      {todayCount}/{target}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full bg-teal-400 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Reminders: Follow-ups & Interviews */}
      {(stats.followUpsDue.length > 0 || stats.upcomingInterviews.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {stats.followUpsDue.length > 0 && (
            <Card className="border-amber-500/35 bg-amber-500/5">
              <CardContent className="p-3.5 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                  <Bell className="h-3.5 w-3.5" />
                  Follow-up Reminders Due ({stats.followUpsDue.length})
                </div>
                {stats.followUpsDue.slice(0, 4).map((j) => (
                  <div key={j.id} className="text-xs text-muted-foreground">
                    • <span className="text-foreground font-medium">{j.company}</span> — {j.title} (due{" "}
                    {j.followUpDate})
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {stats.upcomingInterviews.length > 0 && (
            <Card className="border-violet-500/35 bg-violet-500/5">
              <CardContent className="p-3.5 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-violet-300">
                  <Briefcase className="h-3.5 w-3.5" />
                  Upcoming Interviews ({stats.upcomingInterviews.length})
                </div>
                {stats.upcomingInterviews.slice(0, 4).map((j) => (
                  <div key={j.id} className="text-xs text-muted-foreground">
                    • <span className="text-foreground font-medium">{j.company}</span> — {j.title} (
                    {j.interviewDate})
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative min-w-[200px] flex-1 max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search company, role, skills..."
              className="pl-8"
            />
          </div>
          <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            <option value="all">All Categories</option>
            {JOB_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Statuses</option>
            {JOB_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={handleCsvImport}
          />
          <Button size="sm" variant="outline" onClick={() => fileInputRef.current?.click()}>
            <Upload className="h-3.5 w-3.5 mr-1" />
            Import CSV
          </Button>
          <Button size="sm" variant="outline" onClick={handleCsvExport}>
            <Download className="h-3.5 w-3.5 mr-1" />
            Export CSV
          </Button>
          <Button
            size="sm"
            onClick={() => {
              resetForm();
              setModalOpen(true);
            }}
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            Log Application
          </Button>
        </div>
      </div>

      {/* Applications List */}
      {filteredJobs.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center text-sm text-muted-foreground">
            No job applications recorded yet. Click &quot;Log Application&quot; or import a CSV of your applications.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2.5">
          {filteredJobs.map((job) => (
            <Card key={job.id}>
              <CardContent className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold">{job.company}</span>
                    <span className="text-sm text-muted-foreground">— {job.title}</span>
                    <span
                      className={cn(
                        "rounded-md border px-2 py-0.5 text-[11px] font-medium",
                        STATUS_STYLE[job.status]
                      )}
                    >
                      {job.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <Badge variant="secondary">{job.category}</Badge>
                    {job.location && <span>{job.location}</span>}
                    {job.experience && <span>· {job.experience}</span>}
                    {job.salary && <span>· {job.salary}</span>}
                    <span className="font-mono">· Applied {job.appliedDate}</span>
                    {job.followUpDate && <span className="font-mono">· Follow-up {job.followUpDate}</span>}
                    {job.interviewDate && (
                      <span className="font-mono text-violet-400">
                        · Interview {job.interviewDate}
                      </span>
                    )}
                  </div>

                  {job.matchingSkills.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {job.matchingSkills.map((sk, idx) => (
                        <span
                          key={idx}
                          className="rounded bg-secondary px-1.5 py-0.5 text-[10px] text-secondary-foreground"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <Select
                    aria-label={`Status for ${job.company}`}
                    value={job.status}
                    onChange={(e) => updateJob(job.id, { status: e.target.value as JobStatus })}
                    className="h-8 text-xs"
                  >
                    {JOB_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </Select>

                  {job.url && (
                    <a
                      href={job.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border hover:bg-accent"
                      title="Open job posting"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}

                  <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => openEdit(job)}>
                    <Edit3 className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    onClick={() => deleteJob(job.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Dialog
        open={modalOpen}
        onOpenChange={(o) => {
          setModalOpen(o);
          if (!o) resetForm();
        }}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Job Application" : "Log Job Application"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  Company Name *
                </label>
                <Input required value={company} onChange={(e) => setCompany(e.target.value)} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  Job Title *
                </label>
                <Input required value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  Job Category
                </label>
                <Select
                  className="w-full"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as JobCategory)}
                >
                  {JOB_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Status</label>
                <Select
                  className="w-full"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as JobStatus)}
                >
                  {JOB_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Location</label>
                <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Bengaluru / Remote" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Experience</label>
                <Input value={experience} onChange={(e) => setExperience(e.target.value)} placeholder="0-2 yrs" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  Salary / Stipend
                </label>
                <Input value={salary} onChange={(e) => setSalary(e.target.value)} placeholder="6 LPA" />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Applied Date</label>
                <Input type="date" value={appliedDate} onChange={(e) => setAppliedDate(e.target.value)} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Deadline</label>
                <Input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Follow-up</label>
                <Input type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Interview Date</label>
                <Input type="date" value={interviewDate} onChange={(e) => setInterviewDate(e.target.value)} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  Application URL
                </label>
                <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  Recruiter Contact
                </label>
                <Input value={recruiterContact} onChange={(e) => setRecruiterContact(e.target.value)} placeholder="Email / LinkedIn" />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Matching Skills (comma-separated)
              </label>
              <Input
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder="Python, Django, DRF, PostgreSQL, Docker, AWS"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">
                Job Description
              </label>
              <Textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted-foreground">Notes</label>
              <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editingId ? "Save Changes" : "Save Application"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
