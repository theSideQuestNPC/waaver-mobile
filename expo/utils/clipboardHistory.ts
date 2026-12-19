/** Local clipboard history: persisted list of recently captured clipboard entries. */
import { kvGet, kvSet } from './prefs/kv';

const KEY = 'waaver.clipboard.history.v1';
const LIMIT_KEY = 'waaver.clipboard.history.limit.v1';
const ENABLED_KEY = 'waaver.clipboard.history.enabled.v1';

export interface ClipboardEntry {
  id: string;
  text: string;
  kind: 'url' | 'text';
  createdAt: number;
  lastUsedAt: number;
  count: number;
}

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 500;

function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function isUrl(text: string): boolean {
  try {
    const u = new URL(text.trim());
    return u.protocol === 'http:' || u.protocol === 'https:' || u.protocol === 'magnet:';
  } catch {
    return false;
  }
}

export function getClipboardHistoryEnabled(): boolean {
  try {
    return kvGet(ENABLED_KEY) !== '0';
  } catch {
    return true;
  }
}

export function setClipboardHistoryEnabled(on: boolean): void {
  try {
    kvSet(ENABLED_KEY, on ? '1' : '0');
  } catch {
    // ignore
  }
}

export function getClipboardHistoryLimit(): number {
  try {
    const n = Number(kvGet(LIMIT_KEY));
    if (Number.isFinite(n) && n > 0) return Math.min(MAX_LIMIT, Math.floor(n));
  } catch {
    // ignore
  }
  return DEFAULT_LIMIT;
}

export function setClipboardHistoryLimit(n: number): void {
  const v = Math.max(1, Math.min(MAX_LIMIT, Math.floor(Number.isFinite(n) ? n : DEFAULT_LIMIT)));
  try {
    kvSet(LIMIT_KEY, String(v));
  } catch {
    // ignore
  }
}

export function loadClipboardHistory(): ClipboardEntry[] {
  try {
    const raw = kvGet(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((e) => e && typeof e.text === 'string')
      .map((e) => ({
        id: typeof e.id === 'string' ? e.id : uid(),
        text: String(e.text),
        kind: isUrl(String(e.text)) ? 'url' : 'text',
        createdAt: Number.isFinite(e.createdAt) ? e.createdAt : Date.now(),
        lastUsedAt: Number.isFinite(e.lastUsedAt) ? e.lastUsedAt : Date.now(),
        count: Number.isFinite(e.count) ? e.count : 1,
      }));
  } catch {
    return [];
  }
}

function save(entries: ClipboardEntry[]): void {
  try {
    kvSet(KEY, JSON.stringify(entries));
  } catch {
    // ignore
  }
}

export function addClipboardEntry(text: string): ClipboardEntry | null {
  const trimmed = text?.trim?.() ?? '';
  if (!trimmed) return null;
  if (!getClipboardHistoryEnabled()) return null;
  const limit = getClipboardHistoryLimit();
  const entries = loadClipboardHistory();
  const existing = entries.find((e) => e.text === trimmed);
  let next: ClipboardEntry;
  if (existing) {
    existing.count += 1;
    existing.lastUsedAt = Date.now();
    existing.kind = isUrl(trimmed) ? 'url' : 'text';
    next = existing;
    const rest = entries.filter((e) => e.id !== existing.id);
    save([existing, ...rest].slice(0, limit));
  } else {
    next = {
      id: uid(),
      text: trimmed,
      kind: isUrl(trimmed) ? 'url' : 'text',
      createdAt: Date.now(),
      lastUsedAt: Date.now(),
      count: 1,
    };
    save([next, ...entries].slice(0, limit));
  }
  return next;
}

export function removeClipboardEntry(id: string): void {
  const entries = loadClipboardHistory().filter((e) => e.id !== id);
  save(entries);
}

export function clearClipboardHistory(): void {
  save([]);
}

export function searchClipboardHistory(q: string): ClipboardEntry[] {
  const needle = q.trim().toLowerCase();
  const entries = loadClipboardHistory();
  if (!needle) return entries;
  return entries.filter((e) => e.text.toLowerCase().includes(needle));
}

export function touchClipboardEntry(id: string): void {
  const entries = loadClipboardHistory();
  const e = entries.find((x) => x.id === id);
  if (!e) return;
  e.lastUsedAt = Date.now();
  e.count += 1;
  save(entries);
}
