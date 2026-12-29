'use client';

import { useSyncExternalStore } from 'react';

// ---------------------------------------------------------------------------
// The reader's feed preferences, kept in this browser's localStorage and shared
// by every component (and every open tab) that uses them.
// ---------------------------------------------------------------------------

export interface Preferences {
  hiddenOutlets: string[];
  hiddenTopics: string[];
}

const STORAGE_KEY = 'lazynews:preferences';
const DEFAULTS: Preferences = { hiddenOutlets: [], hiddenTopics: [] };

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cached: Preferences = DEFAULTS;
// Set when saving fails; from then on the choices live in memory only.
let memoryOnly = false;

const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];

function parse(raw: string | null): Preferences {
  if (!raw) return DEFAULTS;
  try {
    const data = JSON.parse(raw);
    return { hiddenOutlets: strings(data?.hiddenOutlets), hiddenTopics: strings(data?.hiddenTopics) };
  } catch {
    return DEFAULTS;
  }
}

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null; // Storage blocked (private mode, sandboxed iframe)
  }
}

/** The same object until the stored text changes, as useSyncExternalStore needs. */
function getSnapshot(): Preferences {
  if (memoryOnly) return cached;
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cached = parse(raw);
  }
  return cached;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

export function savePreferences(prefs: Preferences) {
  try {
    if (prefs.hiddenOutlets.length || prefs.hiddenTopics.length) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Not saved; the choice still applies until the page is closed.
    memoryOnly = true;
    cached = prefs;
  }
  listeners.forEach((listener) => listener());
}

/** Defaults during server rendering and hydration, then the saved preferences. */
export function usePreferences(): Preferences {
  return useSyncExternalStore(subscribe, getSnapshot, () => DEFAULTS);
}
