import React from "react";
import { motion } from "framer-motion";
import { AppProvider, useApp } from "@/store/AppContext";
import { AppShell } from "@/components/layout/AppShell";
import { OverviewPage } from "@/pages/OverviewPage";
import { TodayTasksPage } from "@/pages/TodayTasksPage";
import { RoadmapPage } from "@/pages/RoadmapPage";
import { TimetablePage } from "@/pages/TimetablePage";
import { LearningTrackerPage } from "@/pages/LearningTrackerPage";
import { ProjectTrackerPage } from "@/pages/ProjectTrackerPage";
import { InterviewPrepPage } from "@/pages/InterviewPrepPage";
import { JobApplicationsPage } from "@/pages/JobApplicationsPage";
import { CalendarPage } from "@/pages/CalendarPage";
import { FocusTimerPage } from "@/pages/FocusTimerPage";
import { NotesPage } from "@/pages/NotesPage";
import { AnalyticsPage } from "@/pages/AnalyticsPage";
import { SettingsPage } from "@/pages/SettingsPage";

const PageRouter: React.FC = () => {
  const { activePage } = useApp();

  const renderPage = () => {
    switch (activePage) {
      case "overview":
        return <OverviewPage />;
      case "today":
        return <TodayTasksPage />;
      case "roadmap":
        return <RoadmapPage />;
      case "timetable":
        return <TimetablePage />;
      case "python":
        return <LearningTrackerPage subject="Python" />;
      case "django":
        return <LearningTrackerPage subject="Django" />;
      case "sql":
        return <LearningTrackerPage subject="SQL" />;
      case "devops":
        return <LearningTrackerPage subject="DevOps" />;
      case "project":
        return <ProjectTrackerPage />;
      case "interviews":
        return <InterviewPrepPage />;
      case "jobs":
        return <JobApplicationsPage />;
      case "calendar":
        return <CalendarPage />;
      case "timer":
        return <FocusTimerPage />;
      case "notes":
        return <NotesPage />;
      case "analytics":
        return <AnalyticsPage />;
      case "settings":
        return <SettingsPage />;
    }
  };

  return (
    <motion.div
      key={activePage}
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.14 }}
    >
      {renderPage()}
    </motion.div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppShell>
        <PageRouter />
      </AppShell>
    </AppProvider>
  );
}

export default App;
