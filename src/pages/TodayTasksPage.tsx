import React from "react";
import { useApp } from "@/store/AppContext";
import { TaskBoard } from "@/components/tasks/TaskBoard";

export const TodayTasksPage: React.FC = () => {
  const { selectedDay, setSelectedDay } = useApp();
  return <TaskBoard mode="day" day={selectedDay} onDayChange={setSelectedDay} />;
};
