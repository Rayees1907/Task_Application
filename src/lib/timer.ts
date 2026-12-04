import type { TimerState } from "@/types";

export interface TimerAdvanceResult {
  nextTimer: TimerState;
  completedPhase?: {
    phase: "study" | "break";
    durationMinutes: number;
    linkedTaskId?: string;
    mode: TimerState["mode"];
  };
}

/**
 * Pure timer progression helper so refresh recovery and unit tests behave identically.
 */
export function advanceTimerBySeconds(
  timer: TimerState,
  elapsedSeconds: number,
  nowMs = Date.now()
): TimerAdvanceResult {
  if (!timer.isRunning || elapsedSeconds <= 0) {
    return { nextTimer: timer };
  }

  const remaining = timer.remainingSeconds - elapsedSeconds;
  if (remaining > 0) {
    return {
      nextTimer: {
        ...timer,
        remainingSeconds: remaining,
        lastTickAt: nowMs,
      },
    };
  }

  // Phase completed
  const completedDuration =
    timer.phase === "study" ? timer.studyMinutes : timer.breakMinutes;
  const nextPhase: "study" | "break" = timer.phase === "study" ? "break" : "study";
  const nextDurationSeconds =
    (nextPhase === "study" ? timer.studyMinutes : timer.breakMinutes) * 60;

  return {
    nextTimer: {
      ...timer,
      phase: nextPhase,
      remainingSeconds: nextDurationSeconds,
      isRunning: false,
      lastTickAt: undefined,
    },
    completedPhase: {
      phase: timer.phase,
      durationMinutes: completedDuration,
      linkedTaskId: timer.linkedTaskId,
      mode: timer.mode,
    },
  };
}

export function playTimerChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + i * 0.14 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.14 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.14);
      osc.stop(ctx.currentTime + i * 0.14 + 0.36);
    });
  } catch {
    // Ignore audio context restriction errors
  }
}
