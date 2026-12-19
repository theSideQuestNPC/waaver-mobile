import { kvGet, kvSet } from './prefs/kv';

const KEY = 'waaver.site.download.rules.v1';

export interface SiteDownloadRule {
  id: string;
  origin: string; // normalized origin, e.g. https://example.com
  enabled: boolean;
  parts?: number;
  presetId?: string | null;
  folder?: string | null;
  createdAt: number;
  updatedAt: number;
}

function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function normalizeOrigin(input: string): string | null {
  const raw = input.trim();
  if (!raw) return null;
  try {
    let url = raw;
    if (!/^[a-z]+:\/\//i.test(url)) url = `https://${url}`;
    const u = new URL(url);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    return `${u.protocol}//${u.host}`;
  } catch {
    return null;
  }
}

export function loadSiteDownloadRules(): SiteDownloadRule[] {
  try {
    const raw = kvGet(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((r) => r && typeof r.origin === 'string')
      .map((r) => ({
        id: typeof r.id === 'string' ? r.id : uid(),
        origin: String(r.origin),
        enabled: r.enabled !== false,
        parts: Number.isFinite(r.parts) ? r.parts : undefined,
        presetId: r.presetId ?? null,
        folder: r.folder ?? null,
        createdAt: Number.isFinite(r.createdAt) ? r.createdAt : Date.now(),
        updatedAt: Number.isFinite(r.updatedAt) ? r.updatedAt : Date.now(),
      }));
  } catch {
    return [];
  }
}

function save(list: SiteDownloadRule[]): void {
  try {
    kvSet(KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export function addSiteDownloadRule(input: Partial<SiteDownloadRule> & { origin: string }): SiteDownloadRule | null {
  const origin = normalizeOrigin(input.origin);
  if (!origin) return null;
  const now = Date.now();
  const rule: SiteDownloadRule = {
    id: uid(),
    origin,
    enabled: input.enabled !== false,
    parts: input.parts,
    presetId: input.presetId ?? null,
    folder: input.folder ?? null,
    createdAt: now,
    updatedAt: now,
  };
  const list = loadSiteDownloadRules();
  // replace existing rule for same origin
  const idx = list.findIndex((r) => r.origin === origin);
  if (idx >= 0) list[idx] = { ...list[idx], ...rule, id: list[idx].id, createdAt: list[idx].createdAt };
  else list.push(rule);
  save(list);
  return rule;
}

export function updateSiteDownloadRule(id: string, patch: Partial<SiteDownloadRule>): void {
  const list = loadSiteDownloadRules();
  const idx = list.findIndex((r) => r.id === id);
  if (idx < 0) return;
  list[idx] = { ...list[idx], ...patch, updatedAt: Date.now() };
  save(list);
}

export function removeSiteDownloadRule(id: string): void {
  save(loadSiteDownloadRules().filter((r) => r.id !== id));
}

export function matchSiteDownloadRule(url: string): SiteDownloadRule | null {
  let origin: string | null = null;
  try {
    const u = new URL(url);
    origin = `${u.protocol}//${u.host}`;
  } catch {
    const n = normalizeOrigin(url);
    origin = n;
  }
  if (!origin) return null;
  const rules = loadSiteDownloadRules().filter((r) => r.enabled);
  // exact origin match first, then host suffix
  let best: SiteDownloadRule | null = null;
  for (const r of rules) {
    if (r.origin === origin) { best = r; break; }
  }
  if (best) return best;
  try {
    const host = new URL(origin).host;
    for (const r of rules) {
      const rhost = new URL(r.origin).host;
      if (host === rhost || host.endsWith(`.${rhost}`)) {
        if (!best) best = r;
      }
    }
  } catch {
    // ignore
  }
  return best;
}
