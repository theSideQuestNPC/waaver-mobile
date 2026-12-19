import { kvGet, kvSet } from './prefs/kv';

const KEY = 'waaver.quick.actions.v1';

export type QuickActionId =
  | 'add-download'
  | 'add-torrent'
  | 'browser'
  | 'search'
  | 'clipboard-history'
  | 'link-inspector'
  | 'download-export'
  | 'stats';

export interface QuickAction {
  id: QuickActionId;
  label: string;
  route: string;
  icon?: string;
}

export const QUICK_ACTION_CATALOG: QuickAction[] = [
  { id: 'add-download', label: 'Add download', route: '/add-download', icon: 'download' },
  { id: 'add-torrent', label: 'Add torrent', route: '/add-torrent', icon: 'download' },
  { id: 'browser', label: 'Browser', route: '/browser', icon: 'browser' },
  { id: 'search', label: 'Search', route: '/(tabs)/search', icon: 'search' },
  { id: 'clipboard-history', label: 'Clipboard history', route: '/clipboard-history', icon: 'copy' },
  { id: 'link-inspector', label: 'Link inspector', route: '/link-inspector', icon: 'search' },
  { id: 'download-export', label: 'Export downloads', route: '/download-export', icon: 'download' },
  { id: 'stats', label: 'Stats', route: '/stats', icon: 'grid' },
];

const DEFAULT_ORDER: QuickActionId[] = ['add-download', 'browser', 'clipboard-history', 'link-inspector'];

export function loadQuickActions(): QuickActionId[] {
  try {
    const raw = kvGet(KEY);
    if (!raw) return [...DEFAULT_ORDER];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...DEFAULT_ORDER];
    const valid = parsed.filter((x) => QUICK_ACTION_CATALOG.some((c) => c.id === x));
    // dedupe
    const seen = new Set<string>();
    const out: QuickActionId[] = [];
    for (const x of valid) {
      if (seen.has(x)) continue;
      seen.add(x);
      out.push(x as QuickActionId);
    }
    return out.length ? out : [...DEFAULT_ORDER];
  } catch {
    return [...DEFAULT_ORDER];
  }
}

export function saveQuickActions(ids: QuickActionId[]): void {
  try {
    kvSet(KEY, JSON.stringify(ids));
  } catch {
    // ignore
  }
}

export function resetQuickActions(): QuickActionId[] {
  const ids = [...DEFAULT_ORDER];
  saveQuickActions(ids);
  return ids;
}

export function quickActionById(id: QuickActionId): QuickAction | undefined {
  return QUICK_ACTION_CATALOG.find((c) => c.id === id);
}
