/**
 * Favourite and recently used tools. Kept only in this browser's localStorage, next to the
 * language and theme preferences: nothing is sent anywhere, and only tool ids are stored (never
 * anything typed into a tool).
 */
import { getTool } from '../registry';
import { readPref, writePref } from './storage';

export const FAVORITES_KEY = 'nguh.favorites';
export const RECENT_KEY = 'nguh.recent';
export const RECENT_MAX = 6;

/** Reads a stored id list; unknown or no-longer-available tools are dropped. */
function readList(key: string): string[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(readPref(key) ?? '[]');
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  const seen = new Set<string>();
  return parsed.filter(
    (id): id is string =>
      typeof id === 'string' &&
      getTool(id)?.status === 'available' &&
      !seen.has(id) &&
      !!seen.add(id),
  );
}

function writeList(key: string, ids: readonly string[]): void {
  writePref(key, JSON.stringify(ids));
}

export function getFavorites(): string[] {
  return readList(FAVORITES_KEY);
}

export function isFavorite(id: string): boolean {
  return getFavorites().includes(id);
}

/** Adds or removes a favourite. Returns true when the tool is now a favourite. */
export function toggleFavorite(id: string): boolean {
  const list = getFavorites();
  const on = !list.includes(id);
  writeList(FAVORITES_KEY, on ? [...list, id] : list.filter((x) => x !== id));
  return on;
}

/** Most recently opened first. */
export function getRecent(): string[] {
  return readList(RECENT_KEY);
}

export function recordVisit(id: string): void {
  if (getTool(id)?.status !== 'available') return;
  writeList(RECENT_KEY, [id, ...getRecent().filter((x) => x !== id)].slice(0, RECENT_MAX));
}

export function clearRecent(): void {
  writeList(RECENT_KEY, []);
}
