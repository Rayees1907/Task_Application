# CareerSprint — 20 Days to Job Ready

A personal 20-day job preparation, learning roadmap, daily timetable, project tracker, focus timer, and job application dashboard built with React, TypeScript, Vite, Tailwind CSS, Recharts, and Framer Motion.

Works 100% locally offline as an installable Progressive Web App (PWA) with zero external database or paid APIs required.

## Features

- **Overview Dashboard**: Challenge countdown (days, hours, minutes), start date picker, live IST schedule status, learning streak, category progress rings, and real-data productivity charts.
- **Complete 20-Day Roadmap**: Every topic and practical exercise across Days 1–20 stored as an individual checkable task with priorities, subtasks, resource links, GitHub links, drag-and-drop reordering, Kanban, and 20-day grid views.
- **Daily Timetable (IST)**: Prepopulated 10h study + breaks schedule across all 20 days, live clock, active block highlighting, protected lunch (12–2 PM) & gaming (3:30–5 PM) breaks, and optional browser notifications.
- **Subject Trackers**: Dedicated Python, Django (with customizable Mosh course tracker), SQL, and DevOps trackers with confidence ratings and revision flags.
- **Capstone Project & Job Applications**: Track the Django Job Application Tracker milestones plus daily job application targets (up to 40/day), interview dates, follow-up reminders, and CSV import/export.
- **Focus Timer, Notes, Calendar, Analytics & Settings**: Persistent Pomodoro/Deep Work/Custom timer, Markdown notes with syntax-highlighted code blocks, interactive monthly/weekly calendar, real-data analytics, and JSON backup/restore.

## Local Development

```bash
npm install
npm run dev
```

## Testing & Production Build

```bash
npm test
npm run build
npm run preview
```

## Docker Deployment

```bash
docker compose up -d --build
```

The production Nginx SPA container serves the app on `http://localhost:8080`.

## Vercel Deployment

The repository includes [vercel.json](vercel.json) configured for Vite + SPA routing and PWA service worker cache headers:

1. Push the repository to GitHub/GitLab/Bitbucket and import it in Vercel (or run `npx vercel` from the project root).
2. Vercel automatically runs `npm run build` and serves `dist/`.
3. To install as a desktop PWA on CachyOS (Chromium / Brave / Chrome), open the deployed Vercel URL or `npm run preview` URL and click **Install App** in the header or browser address bar.
