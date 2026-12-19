import { kvGet, kvSet } from './prefs/kv';

const KEY = 'waaver.filename.templates.v1';
const DEFAULT_KEY = 'waaver.filename.templates.default.v1';

export interface FilenameTemplate {
  id: string;
  name: string;
  pattern: string;
  createdAt: number;
  updatedAt: number;
}

const DEFAULT_TEMPLATES: FilenameTemplate[] = [
  { id: 'default', name: 'Default', pattern: '{name}', createdAt: 0, updatedAt: 0 },
  { id: 'site-date', name: 'Site and date', pattern: '{host}-{date}-{name}', createdAt: 0, updatedAt: 0 },
];

export interface TemplateContext {
  name?: string;
  host?: string;
  date?: string;
  ext?: string;
  size?: number | null;
  id?: string;
}

function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function loadFilenameTemplates(): FilenameTemplate[] {
  try {
    const raw = kvGet(KEY);
    if (!raw) return [...DEFAULT_TEMPLATES];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return [...DEFAULT_TEMPLATES];
    const list = parsed
      .filter((t) => t && typeof t.pattern === 'string')
      .map((t) => ({
        id: typeof t.id === 'string' ? t.id : uid(),
        name: typeof t.name === 'string' ? t.name : 'Template',
        pattern: String(t.pattern),
        createdAt: Number.isFinite(t.createdAt) ? t.createdAt : Date.now(),
        updatedAt: Number.isFinite(t.updatedAt) ? t.updatedAt : Date.now(),
      }));
    if (!list.some((t) => t.id === 'default')) list.unshift(DEFAULT_TEMPLATES[0]);
    return list;
  } catch {
    return [...DEFAULT_TEMPLATES];
  }
}

function save(list: FilenameTemplate[]): void {
  try {
    kvSet(KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export function getDefaultTemplateId(): string {
  try {
    return kvGet(DEFAULT_KEY) || 'default';
  } catch {
    return 'default';
  }
}

export function setDefaultTemplateId(id: string): void {
  try {
    kvSet(DEFAULT_KEY, id);
  } catch {
    // ignore
  }
}

export function getDefaultTemplate(): FilenameTemplate {
  const list = loadFilenameTemplates();
  const id = getDefaultTemplateId();
  return list.find((t) => t.id === id) || list[0] || DEFAULT_TEMPLATES[0];
}

export function createFilenameTemplate(input: { name: string; pattern: string }): FilenameTemplate {
  const now = Date.now();
  const t: FilenameTemplate = { id: uid(), name: input.name, pattern: input.pattern, createdAt: now, updatedAt: now };
  const list = loadFilenameTemplates();
  list.push(t);
  save(list);
  return t;
}

export function updateFilenameTemplate(id: string, patch: Partial<FilenameTemplate>): void {
  const list = loadFilenameTemplates();
  const idx = list.findIndex((t) => t.id === id);
  if (idx < 0) return;
  list[idx] = { ...list[idx], ...patch, updatedAt: Date.now() };
  save(list);
}

export function deleteFilenameTemplate(id: string): void {
  if (id === 'default') return;
  save(loadFilenameTemplates().filter((t) => t.id !== id));
  if (getDefaultTemplateId() === id) setDefaultTemplateId('default');
}

export function sanitizeFileName(name: string): string {
  // Remove path separators and invalid chars for Android/Windows.
  let out = name.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_');
  out = out.replace(/\s+/g, ' ').trim();
  if (out === '' || out === '.' || out === '..') out = 'download';
  // Trim trailing dots/spaces (Windows).
  out = out.replace(/[. ]+$/g, '');
  if (out === '') out = 'download';
  return out;
}

export function renderFilenameTemplate(pattern: string, ctx: TemplateContext): string {
  const date = ctx.date || new Date().toISOString().slice(0, 10);
  const name = ctx.name || 'download';
  const host = ctx.host || '';
  const ext = ctx.ext || '';
  const tokenMap: Record<string, string> = {
    name,
    host,
    date,
    ext: ext.replace(/^\./, ''),
    size: ctx.size != null ? String(ctx.size) : '',
    id: ctx.id || '',
  };
  let out = pattern.replace(/\{(\w+)\}/g, (_m, key) => (tokenMap[key] ?? ''));
  // If no extension preserved, append original ext when missing.
  if (ext && !out.toLowerCase().endsWith(ext.toLowerCase())) {
    // only append if pattern didn't include ext token and original had ext
    if (!pattern.includes('{ext}')) out = `${out}${ext}`;
  }
  out = sanitizeFileName(out);
  return out;
}

export const TEMPLATE_TOKENS = ['{name}', '{host}', '{date}', '{ext}', '{size}', '{id}'];
