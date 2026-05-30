import type { HistoryEntry } from "../types";

const KEY = "ai-image-match-pro:history";
const MAX = 25;

export function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as HistoryEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(entries: HistoryEntry[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(entries.slice(0, MAX)));
  } catch {
    /* ignore quota errors */
  }
}

export function pushHistory(entry: HistoryEntry): HistoryEntry[] {
  const current = loadHistory();
  const next = [entry, ...current].slice(0, MAX);
  saveHistory(next);
  return next;
}

export function clearHistory(): void {
  localStorage.removeItem(KEY);
}
