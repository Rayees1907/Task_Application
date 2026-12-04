import React, { useMemo, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Flag,
  Layers,
  Mic,
  Plus,
  RotateCw,
  Star,
  Trash2,
} from "lucide-react";
import type { InterviewCategory } from "@/types";
import { INTERVIEW_CATEGORIES } from "@/data/initialSeed";
import { useApp } from "@/store/AppContext";
import { getTodayDateInTimeZone } from "@/lib/date";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export const InterviewPrepPage: React.FC = () => {
  const {
    state,
    addInterviewQuestion,
    updateInterviewQuestion,
    deleteInterviewQuestion,
    addMockSession,
    deleteMockSession,
  } = useApp();

  const todayStr = getTodayDateInTimeZone(state.settings.timeZone);
  const [selectedCat, setSelectedCat] = useState<InterviewCategory | "All">("All");
  const [mode, setMode] = useState<"bank" | "flashcards" | "mocks">("bank");
  const [onlyFlagged, setOnlyFlagged] = useState(false);

  // New question form
  const [qCategory, setQCategory] = useState<InterviewCategory>("Python");
  const [qText, setQText] = useState("");
  const [qAnswer, setQAnswer] = useState("");

  // Flashcards state
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Mock session form
  const [mockTitle, setMockTitle] = useState("");
  const [mockCategory, setMockCategory] = useState<InterviewCategory | "Mixed">("Mixed");
  const [mockDate, setMockDate] = useState(todayStr);
  const [mockMinutes, setMockMinutes] = useState(45);
  const [mockScore, setMockScore] = useState(7);
  const [mockNotes, setMockNotes] = useState("");

  const filteredQuestions = useMemo(() => {
    return state.interviewQuestions
      .filter((q) => (selectedCat === "All" ? true : q.category === selectedCat))
      .filter((q) => (onlyFlagged ? q.flagged : true));
  }, [state.interviewQuestions, selectedCat, onlyFlagged]);

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qText.trim()) return;
    addInterviewQuestion({
      category: qCategory,
      question: qText.trim(),
      answer: qAnswer.trim(),
      revised: false,
      confidence: 3,
      flagged: false,
    });
    setQText("");
    setQAnswer("");
  };

  const handleAddMock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mockTitle.trim()) return;
    addMockSession({
      title: mockTitle.trim(),
      category: mockCategory,
      date: mockDate,
      durationMinutes: Math.max(5, mockMinutes),
      score: Math.min(10, Math.max(1, mockScore)),
      notes: mockNotes.trim(),
    });
    setMockTitle("");
    setMockNotes("");
  };

  const currentCard =
    filteredQuestions.length > 0
      ? filteredQuestions[cardIndex % filteredQuestions.length]
      : null;

  return (
    <div className="space-y-4">
      {/* Top Category Strip & Mode Switch */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              <Button
                size="sm"
                variant={mode === "bank" ? "default" : "outline"}
                onClick={() => setMode("bank")}
              >
                Question Bank ({state.interviewQuestions.length})
              </Button>
              <Button
                size="sm"
                variant={mode === "flashcards" ? "default" : "outline"}
                onClick={() => {
                  setMode("flashcards");
                  setCardIndex(0);
                  setFlipped(false);
                }}
              >
                <Layers className="h-3.5 w-3.5 mr-1" />
                Flashcard Mode
              </Button>
              <Button
                size="sm"
                variant={mode === "mocks" ? "default" : "outline"}
                onClick={() => setMode("mocks")}
              >
                <Mic className="h-3.5 w-3.5 mr-1" />
                Mock Interviews ({state.mockSessions.length})
              </Button>
            </div>

            {mode !== "mocks" && (
              <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyFlagged}
                  onChange={(e) => setOnlyFlagged(e.target.checked)}
                />
                Flagged for revision only
              </label>
            )}
          </div>

          {mode !== "mocks" && (
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedCat("All")}
                className={cn(
                  "rounded-md border px-2.5 py-1 text-xs font-medium",
                  selectedCat === "All"
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-border text-muted-foreground hover:text-foreground"
                )}
              >
                All ({state.interviewQuestions.length})
              </button>
              {INTERVIEW_CATEGORIES.map((cat) => {
                const count = state.interviewQuestions.filter((q) => q.category === cat).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCat(cat);
                      setQCategory(cat);
                    }}
                    className={cn(
                      "rounded-md border px-2.5 py-1 text-xs font-medium",
                      selectedCat === cat
                        ? "border-primary bg-primary/15 text-primary"
                        : "border-border text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Question Bank */}
      {mode === "bank" && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Add Interview Question</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddQuestion} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <Select
                    value={qCategory}
                    onChange={(e) => setQCategory(e.target.value as InterviewCategory)}
                  >
                    {INTERVIEW_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Select>
                  <Input
                    required
                    className="sm:col-span-3"
                    value={qText}
                    onChange={(e) => setQText(e.target.value)}
                    placeholder="Enter question (e.g., Explain GIL and how multiprocessing bypasses it)"
                  />
                </div>
                <Textarea
                  rows={2}
                  value={qAnswer}
                  onChange={(e) => setQAnswer(e.target.value)}
                  placeholder="Write your crisp interview answer..."
                />
                <div className="flex justify-end">
                  <Button type="submit" size="sm">
                    <Plus className="h-4 w-4 mr-1" />
                    Add Question
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {filteredQuestions.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-sm text-muted-foreground">
                No questions in this filter yet. Add your first interview Q&amp;A above.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2.5">
              {filteredQuestions.map((q) => (
                <Card key={q.id}>
                  <CardContent className="p-4 space-y-2.5">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div className="space-y-1 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="secondary">{q.category}</Badge>
                          {q.revised && (
                            <Badge className="bg-emerald-500/15 text-emerald-400">Revised</Badge>
                          )}
                          {q.flagged && (
                            <Badge className="bg-rose-500/15 text-rose-400">Flagged</Badge>
                          )}
                        </div>
                        <div className="text-sm font-semibold">{q.question}</div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <button
                              key={n}
                              type="button"
                              onClick={() => updateInterviewQuestion(q.id, { confidence: n })}
                            >
                              <Star
                                className={cn(
                                  "h-3.5 w-3.5",
                                  n <= q.confidence
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-muted-foreground/40"
                                )}
                              />
                            </button>
                          ))}
                        </div>
                        <Button
                          size="sm"
                          variant={q.revised ? "default" : "outline"}
                          className="h-7 px-2 text-xs"
                          onClick={() => updateInterviewQuestion(q.id, { revised: !q.revised })}
                        >
                          <Check className="h-3 w-3 mr-1" />
                          Revised
                        </Button>
                        <Button
                          size="icon"
                          variant={q.flagged ? "destructive" : "ghost"}
                          className="h-7 w-7"
                          onClick={() => updateInterviewQuestion(q.id, { flagged: !q.flagged })}
                          title="Flag difficult question"
                        >
                          <Flag className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7 text-muted-foreground hover:text-destructive"
                          onClick={() => deleteInterviewQuestion(q.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>

                    <Textarea
                      rows={2}
                      value={q.answer}
                      onChange={(e) => updateInterviewQuestion(q.id, { answer: e.target.value })}
                      placeholder="Write or refine answer..."
                      className="text-xs"
                    />
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Flashcard Mode */}
      {mode === "flashcards" && (
        <Card>
          <CardContent className="p-6">
            {!currentCard ? (
              <div className="p-8 text-center text-sm text-muted-foreground">
                Add questions in Question Bank first to practice with flashcards.
              </div>
            ) : (
              <div className="max-w-xl mx-auto space-y-5 text-center">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <Badge variant="secondary">{currentCard.category}</Badge>
                  <span className="font-mono">
                    Card {(cardIndex % filteredQuestions.length) + 1} of {filteredQuestions.length}
                  </span>
                </div>

                <div
                  onClick={() => setFlipped((f) => !f)}
                  className="cursor-pointer min-h-[200px] flex flex-col items-center justify-center rounded-2xl border border-border bg-background/60 p-6 transition-colors hover:border-primary/50"
                >
                  <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2">
                    {flipped ? "Answer" : "Question (Click to flip)"}
                  </div>
                  <div className="text-base font-medium whitespace-pre-wrap">
                    {flipped
                      ? currentCard.answer || "No answer written yet."
                      : currentCard.question}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setCardIndex((i) => (i - 1 + filteredQuestions.length) % filteredQuestions.length);
                      setFlipped(false);
                    }}
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Prev
                  </Button>
                  <Button variant="secondary" onClick={() => setFlipped((f) => !f)}>
                    <RotateCw className="h-4 w-4 mr-1" />
                    Flip Card
                  </Button>
                  <Button
                    variant={currentCard.revised ? "default" : "outline"}
                    onClick={() =>
                      updateInterviewQuestion(currentCard.id, { revised: !currentCard.revised })
                    }
                  >
                    <Check className="h-4 w-4 mr-1" />
                    {currentCard.revised ? "Revised" : "Mark Revised"}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setCardIndex((i) => (i + 1) % filteredQuestions.length);
                      setFlipped(false);
                    }}
                  >
                    Next
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Mock Interview Session Tracker */}
      {mode === "mocks" && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Log Mock Interview Session</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddMock} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <Input
                    required
                    className="sm:col-span-2"
                    value={mockTitle}
                    onChange={(e) => setMockTitle(e.target.value)}
                    placeholder="e.g., Django & DevOps Scenario Mock"
                  />
                  <Select
                    value={mockCategory}
                    onChange={(e) =>
                      setMockCategory(e.target.value as InterviewCategory | "Mixed")
                    }
                  >
                    <option value="Mixed">Mixed</option>
                    {INTERVIEW_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Select>
                  <Input type="date" value={mockDate} onChange={(e) => setMockDate(e.target.value)} />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="mb-1 block text-xs text-muted-foreground">Duration (mins)</label>
                    <Input
                      type="number"
                      min={5}
                      value={mockMinutes}
                      onChange={(e) => setMockMinutes(Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-muted-foreground">Self Score (1–10)</label>
                    <Input
                      type="number"
                      min={1}
                      max={10}
                      value={mockScore}
                      onChange={(e) => setMockScore(Number(e.target.value))}
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="mb-1 block text-xs text-muted-foreground">Feedback & Weak Areas</label>
                    <Input
                      value={mockNotes}
                      onChange={(e) => setMockNotes(e.target.value)}
                      placeholder="Notes on improvement..."
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button type="submit" size="sm">
                    <Plus className="h-4 w-4 mr-1" />
                    Log Mock Session
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-2">
            {state.mockSessions.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center text-sm text-muted-foreground">
                  No mock interview sessions logged yet.
                </CardContent>
              </Card>
            ) : (
              state.mockSessions.map((m) => (
                <Card key={m.id}>
                  <CardContent className="p-3.5 flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold">{m.title}</span>
                        <Badge variant="secondary">{m.category}</Badge>
                        <Badge variant="outline" className="font-mono">
                          Score: {m.score}/10
                        </Badge>
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {m.date} · {m.durationMinutes} mins {m.notes ? `· ${m.notes}` : ""}
                      </div>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 text-muted-foreground hover:text-destructive"
                      onClick={() => deleteMockSession(m.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
