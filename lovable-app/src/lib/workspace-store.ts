// Saved tasks for the Workspace. Stored only in this browser's localStorage:
// no account, no server, no sync.
import { useSyncExternalStore } from "react";

export const WORKSPACE_STORAGE_KEY = "aicyclopedia.workspace.v1";
export const MAX_TASK_LENGTH = 400;
export const MAX_NOTE_LENGTH = 600;

export interface SavedTask {
  id: string;
  text: string;
  note: string;
  savedAt: string;
}

const EMPTY: readonly SavedTask[] = Object.freeze([]);
const listeners = new Set<() => void>();
let cacheRaw: string | null | undefined;
let cacheValue: readonly SavedTask[] = EMPTY;

function isSavedTask(value: unknown): value is SavedTask {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v["id"] === "string" &&
    typeof v["text"] === "string" &&
    typeof v["note"] === "string" &&
    typeof v["savedAt"] === "string"
  );
}

function read(): readonly SavedTask[] {
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(WORKSPACE_STORAGE_KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cacheRaw) return cacheValue;
  cacheRaw = raw;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    cacheValue = Array.isArray(parsed) ? parsed.filter(isSavedTask) : EMPTY;
  } catch {
    cacheValue = EMPTY;
  }
  return cacheValue;
}

function write(tasks: readonly SavedTask[]): boolean {
  try {
    if (tasks.length === 0) window.localStorage.removeItem(WORKSPACE_STORAGE_KEY);
    else window.localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    return false;
  }
  listeners.forEach((listener) => listener());
  return true;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export type SaveResult = "saved" | "duplicate" | "empty" | "unavailable";

export function saveTask(text: string, note = ""): SaveResult {
  const clean = text.trim().replace(/\s+/g, " ").slice(0, MAX_TASK_LENGTH);
  if (clean === "") return "empty";
  const current = read();
  if (current.some((t) => t.text.toLowerCase() === clean.toLowerCase())) return "duplicate";
  const task: SavedTask = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    text: clean,
    note: note.trim().slice(0, MAX_NOTE_LENGTH),
    savedAt: new Date().toISOString(),
  };
  return write([task, ...current]) ? "saved" : "unavailable";
}

export function deleteTask(id: string): void {
  write(read().filter((t) => t.id !== id));
}

export function clearTasks(): void {
  write([]);
}

/** Saved tasks, newest first. Empty during server render and until the browser has loaded. */
export function useSavedTasks(): readonly SavedTask[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}
