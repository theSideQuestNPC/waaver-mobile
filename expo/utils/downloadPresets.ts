import { kvGet, kvSet } from './prefs/kv';

const KEY = 'waaver.download.presets.v1';
const ACTIVE_KEY = 'waaver.download.presets.active.v1';

export interface DownloadPreset {
  id: string;
  name: string;
  parts: number;
  folder: string | null;
  downLimitBps: number;
  createdAt: number;
  updatedAt: number;
}

const DEFAULT_PRESET: DownloadPreset = {
  id: 'default',
  name: 'Default',
  parts: 4,
  folder: null,
  downLimitBps: 0,
  createdAt: 0,
  updatedAt: 0,
};

function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function loadDownloadPresets(): DownloadPreset[] {
  try {
    const raw = kvGet(KEY);
    if (!raw) return [DEFAULT_PRESET];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return [DEFAULT_PRESET];
    const list = parsed
      .filter((p) => p && typeof p.name === 'string')
      .map((p) => ({
        id: typeof p.id === 'string' ? p.id : uid(),
        name: String(p.name),
        parts: Number.isFinite(p.parts) ? p.parts : 4,
        folder: p.folder ?? null,
        downLimitBps: Number.isFinite(p.downLimitBps) ? p.downLimitBps : 0,
        createdAt: Number.isFinite(p.createdAt) ? p.createdAt : Date.now(),
        updatedAt: Number.isFinite(p.updatedAt) ? p.updatedAt : Date.now(),
      }));
    if (!list.some((p) => p.id === 'default')) list.unshift(DEFAULT_PRESET);
    return list;
  } catch {
    return [DEFAULT_PRESET];
  }
}

function save(list: DownloadPreset[]): void {
  try {
    kvSet(KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export function getActivePresetId(): string {
  try {
    return kvGet(ACTIVE_KEY) || 'default';
  } catch {
    return 'default';
  }
}

export function setActivePresetId(id: string): void {
  try {
    kvSet(ACTIVE_KEY, id);
  } catch {
    // ignore
  }
}

export function getActivePreset(): DownloadPreset {
  const list = loadDownloadPresets();
  const id = getActivePresetId();
  return list.find((p) => p.id === id) || list[0] || DEFAULT_PRESET;
}

export function createDownloadPreset(input: Partial<DownloadPreset> & { name: string }): DownloadPreset {
  const now = Date.now();
  const p: DownloadPreset = {
    id: uid(),
    name: input.name,
    parts: input.parts ?? 4,
    folder: input.folder ?? null,
    downLimitBps: input.downLimitBps ?? 0,
    createdAt: now,
    updatedAt: now,
  };
  const list = loadDownloadPresets();
  list.push(p);
  save(list);
  return p;
}

export function updateDownloadPreset(id: string, patch: Partial<DownloadPreset>): DownloadPreset | null {
  const list = loadDownloadPresets();
  const idx = list.findIndex((p) => p.id === id);
  if (idx < 0) return null;
  list[idx] = { ...list[idx], ...patch, updatedAt: Date.now() };
  save(list);
  return list[idx];
}

export function deleteDownloadPreset(id: string): void {
  if (id === 'default') return;
  const list = loadDownloadPresets().filter((p) => p.id !== id);
  save(list);
  if (getActivePresetId() === id) setActivePresetId('default');
}

export function duplicateDownloadPreset(id: string): DownloadPreset | null {
  const list = loadDownloadPresets();
  const src = list.find((p) => p.id === id);
  if (!src) return null;
  const now = Date.now();
  const copy: DownloadPreset = { ...src, id: uid(), name: `${src.name} copy`, createdAt: now, updatedAt: now };
  list.push(copy);
  save(list);
  return copy;
}
