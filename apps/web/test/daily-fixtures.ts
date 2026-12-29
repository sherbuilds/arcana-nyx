// Test doubles for the Daily Draw store: storage, cross-tab storage, locks,
// time and waiting. Not a test file itself (no .test suffix).

import type { StorageLike } from "@/lib/daily/record";
import type { DailyDeps, LockManagerLike } from "@/lib/daily/store";

export type MemoryStorage = StorageLike & { data: Map<string, string> };

export function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  const storage: MemoryStorage = {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
  return storage;
}

/**
 * localStorage shared by several tabs, where each tab reads its own cached
 * copy and sees other tabs' writes only after `propagate()`, as when a
 * browser delivers changes between tabs asynchronously.
 */
export function sharedStorage(initial: Record<string, string> = {}) {
  const backend = new Map(Object.entries(initial));
  const caches: Map<string, string>[] = [];
  return {
    backend,
    tab(): StorageLike {
      const cache = new Map(backend);
      caches.push(cache);
      return {
        getItem: (key) => cache.get(key) ?? null,
        setItem: (key, value) => {
          cache.set(key, value);
          backend.set(key, value);
        },
        removeItem: (key) => {
          cache.delete(key);
          backend.delete(key);
        },
      };
    },
    propagate() {
      for (const cache of caches) {
        cache.clear();
        for (const [key, value] of backend) cache.set(key, value);
      }
    },
  };
}

/** An exclusive lock shared by every tab using this instance. */
export function fakeLocks() {
  let tail: Promise<unknown> = Promise.resolve();
  let grants = 0;
  const locks: LockManagerLike & { grants: () => number } = {
    grants: () => grants,
    request(_name, _options, callback) {
      const run = tail.then(() => {
        grants += 1;
        return callback();
      });
      tail = run.catch(() => undefined);
      return run;
    },
  };
  return locks;
}

/** `sleep` that resolves only when the test releases it. */
export function manualSleep() {
  const waiting: (() => void)[] = [];
  return {
    sleep: () => new Promise<void>((resolve) => waiting.push(resolve)),
    pending: () => waiting.length,
    releaseAll() {
      waiting.splice(0).forEach((resolve) => resolve());
    },
  };
}

/** Lets pending promise callbacks run. */
export const flush = async (rounds = 10) => {
  for (let i = 0; i < rounds; i++) await Promise.resolve();
};

export function deps(overrides: Partial<DailyDeps> = {}): DailyDeps & {
  setNow: (date: Date) => void;
} {
  let now = new Date(2026, 5, 1, 9, 0, 0);
  return {
    storage: memoryStorage(),
    locks: fakeLocks(),
    now: () => now,
    timeZone: () => "Asia/Singapore",
    sleep: async () => undefined,
    ...overrides,
    setNow: (date: Date) => {
      now = date;
    },
  };
}
