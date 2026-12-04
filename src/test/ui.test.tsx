import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import App from "@/App";
import { NAV_ITEMS } from "@/components/layout/AppShell";

describe("CareerSprint UI Integration", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("renders Overview and navigates across all 16 sidebar pages without crashing", () => {
    render(<App />);
    expect(screen.getByText("CareerSprint")).toBeInTheDocument();
    expect(screen.getByText("Challenge Ends In")).toBeInTheDocument();

    for (const item of NAV_ITEMS) {
      const buttons = screen.getAllByRole("button", { name: item.label });
      fireEvent.click(buttons[0]);
      expect(screen.getByRole("heading", { name: item.label })).toBeInTheDocument();
    }
  });

  it("completes a task, adds a custom task, and persists state across remount", () => {
    const { unmount } = render(<App />);

    fireEvent.click(screen.getAllByRole("button", { name: "Today's Tasks" })[0]);
    const firstToggle = screen.getByLabelText(
      "Toggle Revise lists, tuples, sets and dictionaries."
    );
    fireEvent.click(firstToggle);
    expect(screen.getByText(/Completed: Revise lists/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Add Task/i }));
    fireEvent.change(
      screen.getByPlaceholderText(/Practice Django signals/i),
      { target: { value: "Verify persistent custom task" } }
    );
    fireEvent.click(screen.getAllByRole("button", { name: "Add Task" }).at(-1)!);
    expect(screen.getByText("Verify persistent custom task")).toBeInTheDocument();

    // Unmount and remount to simulate browser reload
    unmount();
    render(<App />);
    fireEvent.click(screen.getAllByRole("button", { name: "Today's Tasks" })[0]);
    expect(screen.getByText("Verify persistent custom task")).toBeInTheDocument();
    const persistedTitle = screen.getByText("Revise lists, tuples, sets and dictionaries.");
    expect(persistedTitle.className).toContain("line-through");
  });

  it("controls Focus Timer, logs Mosh Django lesson, and toggles theme in Settings", () => {
    render(<App />);

    // Timer
    fireEvent.click(screen.getAllByRole("button", { name: "Focus Timer" })[0]);
    expect(screen.getAllByText("25:00").length).toBeGreaterThanOrEqual(1);
    fireEvent.click(screen.getByRole("button", { name: /Start Focus/i }));
    expect(screen.getByRole("button", { name: /Pause/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Reset/i }));
    expect(screen.getAllByText("25:00").length).toBeGreaterThanOrEqual(1);

    // Django Mosh Course Tracker
    fireEvent.click(screen.getAllByRole("button", { name: "Django Tracker" })[0]);
    fireEvent.click(screen.getByRole("button", { name: /Mosh Course Tracker/i }));
    fireEvent.change(screen.getByPlaceholderText("Lesson name"), {
      target: { value: "Creating Your First App" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Add Lesson/i }));
    expect(screen.getByText("Creating Your First App")).toBeInTheDocument();

    // Settings theme toggle
    fireEvent.click(screen.getAllByRole("button", { name: "Settings" })[0]);
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    fireEvent.click(screen.getByLabelText("Toggle theme"));
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });
});
