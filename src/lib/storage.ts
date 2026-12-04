import { SCHEMA_VERSION, type AppState } from "@/types";
import { createDefaultSettings, createInitialAppState } from "@/data/initialSeed";

export const STORAGE_KEY = "careersprint_state";
const IDB_NAME = "careersprint_idb";
const IDB_STORE = "kv";
const IDB_KEY = "app_state";

export function migrateAppState(raw: unknown): AppState {
  const base = createInitialAppState();
  if (!raw || typeof raw !== "object") {
    return base;
  }

  const candidate = raw as Partial<AppState> & { schemaVersion?: number };
  const mergedSettings = {
    ...createDefaultSettings(),
    ...(candidate.settings ?? {}),
    dailyApplicationTargets: {
      ...base.settings.dailyApplicationTargets,
      ...(candidate.settings?.dailyApplicationTargets ?? {}),
    },
  };

  return {
    schemaVersion: SCHEMA_VERSION,
    tasks: Array.isArray(candidate.tasks) && candidate.tasks.length > 0 ? candidate.tasks : base.tasks,
    dayThemes: candidate.dayThemes ?? base.dayThemes,
    timetable:
      Array.isArray(candidate.timetable) && candidate.timetable.length > 0
        ? candidate.timetable
        : base.timetable,
    moshLessons: Array.isArray(candidate.moshLessons) ? candidate.moshLessons : base.moshLessons,
    project: candidate.project
      ? {
          ...base.project,
          ...candidate.project,
          milestones: Array.isArray(candidate.project.milestones)
            ? candidate.project.milestones
            : base.project.milestones,
        }
      : base.project,
    jobs: Array.isArray(candidate.jobs) ? candidate.jobs : base.jobs,
    interviewQuestions: Array.isArray(candidate.interviewQuestions)
      ? candidate.interviewQuestions
      : base.interviewQuestions,
    mockSessions: Array.isArray(candidate.mockSessions) ? candidate.mockSessions : base.mockSessions,
    focusSessions: Array.isArray(candidate.focusSessions)
      ? candidate.focusSessions
      : base.focusSessions,
    timer: candidate.timer ? { ...base.timer, ...candidate.timer } : base.timer,
    notes: Array.isArray(candidate.notes) ? candidate.notes : base.notes,
    settings: mergedSettings,
    lastUndoTask: candidate.lastUndoTask,
  };
}

export function loadStateSync(storage: Pick<Storage, "getItem"> = window.localStorage): AppState {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return createInitialAppState();
    const parsed = JSON.parse(raw);
    return migrateAppState(parsed);
  } catch {
    return createInitialAppState();
  }
}

export function saveStateSync(
  state: AppState,
  storage: Pick<Storage, "setItem"> = window.localStorage
): boolean {
  try {
    const payload = JSON.stringify(state);
    storage.setItem(STORAGE_KEY, payload);
    void writeToIndexedDB(state);
    return true;
  } catch {
    return false;
  }
}

export async function writeToIndexedDB(state: AppState): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  try {
    await new Promise<void>((resolve, reject) => {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).put(state, IDB_KEY);
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onerror = () => {
          db.close();
          reject(tx.error);
        };
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    // IndexedDB may be unavailable in private browsing or jsdom
  }
}

export async function readFromIndexedDB(): Promise<AppState | null> {
  if (typeof indexedDB === "undefined") return null;
  try {
    return await new Promise<AppState | null>((resolve) => {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction(IDB_STORE, "readonly");
        const getReq = tx.objectStore(IDB_STORE).get(IDB_KEY);
        getReq.onsuccess = () => {
          db.close();
          if (getReq.result) {
            resolve(migrateAppState(getReq.result));
          } else {
            resolve(null);
          }
        };
        getReq.onerror = () => {
          db.close();
          resolve(null);
        };
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export function parseImportedBackup(jsonText: string): AppState {
  const parsed = JSON.parse(jsonText);
  if (!parsed || typeof parsed !== "object") {
    throw new Error("Invalid backup file format.");
  }
  if (!("tasks" in parsed) && !("settings" in parsed)) {
    throw new Error("Backup JSON does not look like a CareerSprint export.");
  }
  return migrateAppState(parsed);
}
