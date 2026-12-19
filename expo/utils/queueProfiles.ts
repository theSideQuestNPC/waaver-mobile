import { kvGet, kvSet } from './prefs/kv';

const KEY = 'waaver.queue.profiles.v1';
const ACTIVE_KEY = 'waaver.queue.profiles.active.v1';

export interface QueueProfile {
  id: string;
  name: string;
  maxConcurrent: number;
  mobileData: boolean;
  wifiOnly: boolean;
  createdAt: number;
  updatedAt: number;
}

const DEFAULT_PROFILE: QueueProfile = {
  id: 'default',
  name: 'Default',
  maxConcurrent: 3,
  mobileData: true,
  wifiOnly: false,
  createdAt: 0,
  updatedAt: 0,
};

function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function loadQueueProfiles(): QueueProfile[] {
  try {
    const raw = kvGet(KEY);
    if (!raw) return [DEFAULT_PROFILE];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return [DEFAULT_PROFILE];
    const list = parsed
      .filter((p) => p && typeof p.name === 'string')
      .map((p) => ({
        id: typeof p.id === 'string' ? p.id : uid(),
        name: String(p.name),
        maxConcurrent: Number.isFinite(p.maxConcurrent) ? Math.max(1, Math.floor(p.maxConcurrent)) : 3,
        mobileData: p.mobileData !== false,
        wifiOnly: p.wifiOnly === true,
        createdAt: Number.isFinite(p.createdAt) ? p.createdAt : Date.now(),
        updatedAt: Number.isFinite(p.updatedAt) ? p.updatedAt : Date.now(),
      }));
    if (!list.some((p) => p.id === 'default')) list.unshift(DEFAULT_PROFILE);
    return list;
  } catch {
    return [DEFAULT_PROFILE];
  }
}

function save(list: QueueProfile[]): void {
  try {
    kvSet(KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export function getActiveQueueProfileId(): string {
  try {
    return kvGet(ACTIVE_KEY) || 'default';
  } catch {
    return 'default';
  }
}

export function setActiveQueueProfileId(id: string): void {
  try {
    kvSet(ACTIVE_KEY, id);
  } catch {
    // ignore
  }
}

export function getActiveQueueProfile(): QueueProfile {
  const list = loadQueueProfiles();
  const id = getActiveQueueProfileId();
  return list.find((p) => p.id === id) || list[0] || DEFAULT_PROFILE;
}

export function createQueueProfile(input: Partial<QueueProfile> & { name: string }): QueueProfile {
  const now = Date.now();
  const p: QueueProfile = {
    id: uid(),
    name: input.name,
    maxConcurrent: input.maxConcurrent ?? 3,
    mobileData: input.mobileData !== false,
    wifiOnly: input.wifiOnly === true,
    createdAt: now,
    updatedAt: now,
  };
  const list = loadQueueProfiles();
  list.push(p);
  save(list);
  return p;
}

export function updateQueueProfile(id: string, patch: Partial<QueueProfile>): void {
  const list = loadQueueProfiles();
  const idx = list.findIndex((p) => p.id === id);
  if (idx < 0) return;
  list[idx] = { ...list[idx], ...patch, updatedAt: Date.now() };
  save(list);
}

export function deleteQueueProfile(id: string): void {
  if (id === 'default') return;
  save(loadQueueProfiles().filter((p) => p.id !== id));
  if (getActiveQueueProfileId() === id) setActiveQueueProfileId('default');
}

export function duplicateQueueProfile(id: string): QueueProfile | null {
  const list = loadQueueProfiles();
  const src = list.find((p) => p.id === id);
  if (!src) return null;
  const now = Date.now();
  const copy: QueueProfile = { ...src, id: uid(), name: `${src.name} copy`, createdAt: now, updatedAt: now };
  list.push(copy);
  save(list);
  return copy;
}
