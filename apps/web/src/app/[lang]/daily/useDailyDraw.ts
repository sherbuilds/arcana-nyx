"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  DAILY_KEYS,
  msUntilNextLocalMidnight,
  type DailyDrawRecordV1,
  type DrawCandidate,
} from "@/lib/daily/record";
import {
  browserDeps,
  clearTodayDraw,
  commitDailyDraw,
  loadDailyState,
  type CommitResult,
  type DailyDeps,
  type DailyState,
} from "@/lib/daily/store";

/** Something the view may want to tell the user about. */
export type DailyEvent =
  /** First evaluation after the page loaded. */
  | { type: "loaded"; state: DailyState }
  /** Today's draw appeared from another tab while this one showed the deck. */
  | { type: "drawnElsewhere"; record: DailyDrawRecordV1 }
  /** The local date changed while the page was open. */
  | { type: "newDay" };

// A small margin so the timer fires after midnight, not just before it.
const MIDNIGHT_MARGIN_MS = 500;

/**
 * Today's draw, kept in step with storage. Re-evaluates on `storage` events
 * from other tabs, on focus, when the page becomes visible, and at local
 * midnight while the page stays open.
 */
export function useDailyDraw(
  onEvent: (event: DailyEvent) => void,
  deps?: DailyDeps,
) {
  const [state, setState] = useState<DailyState | null>(null);
  const depsRef = useRef<DailyDeps | null>(deps ?? null);
  const stateRef = useRef<DailyState | null>(null);
  // A draw that could not be saved, shown for the rest of its day.
  const unsavedRef = useRef<DailyDrawRecordV1 | null>(null);
  // Only the newest evaluation is applied; a commit supersedes all earlier ones.
  const sequence = useRef(0);
  // While this tab commits, other evaluations are ignored: the commit's own
  // result decides, and its draw is never mistaken for another tab's.
  const committing = useRef(false);
  const onEventRef = useRef(onEvent);
  useEffect(() => {
    onEventRef.current = onEvent;
  });

  const getDeps = () => (depsRef.current ??= browserDeps());

  const apply = useCallback((incoming: DailyState, fromCommit: boolean) => {
    const unsaved = unsavedRef.current;
    const next =
      !incoming.todayRecord && unsaved?.date === incoming.today
        ? { ...incoming, todayRecord: unsaved }
        : incoming;
    const previous = stateRef.current;
    stateRef.current = next;
    setState(next);

    if (!previous) {
      onEventRef.current({ type: "loaded", state: next });
    } else if (previous.today !== next.today) {
      onEventRef.current({ type: "newDay" });
    } else if (!fromCommit && !previous.todayRecord && next.todayRecord) {
      onEventRef.current({ type: "drawnElsewhere", record: next.todayRecord });
    }
  }, []);

  const refresh = useCallback(async () => {
    const id = ++sequence.current;
    const next = await loadDailyState(getDeps());
    if (id === sequence.current && !committing.current) {
      apply(next, false);
    }
  }, [apply]);

  const commit = useCallback(
    async (candidate: DrawCandidate): Promise<CommitResult> => {
      committing.current = true;
      sequence.current++;
      try {
        const result = await commitDailyDraw(getDeps(), candidate);
        if (result.status === "unsaved") {
          unsavedRef.current = result.record;
        }
        // The commit's own final read is authoritative: discard any
        // evaluation still in flight.
        sequence.current++;
        apply(result.state, true);
        return result;
      } finally {
        committing.current = false;
      }
    },
    [apply],
  );

  const clearToday = useCallback(async () => {
    unsavedRef.current = null;
    sequence.current++;
    apply(await clearTodayDraw(getDeps()), true);
  }, [apply]);

  useEffect(() => {
    void refresh();
    const onStorage = (event: StorageEvent) => {
      if (
        event.key === null ||
        (DAILY_KEYS as readonly string[]).includes(event.key)
      ) {
        void refresh();
      }
    };
    const onFocus = () => void refresh();
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void refresh();
      }
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [refresh]);

  // Re-armed after every evaluation, so it always targets the next midnight.
  useEffect(() => {
    if (!state) {
      return;
    }
    const delay =
      msUntilNextLocalMidnight(getDeps().now()) + MIDNIGHT_MARGIN_MS;
    const timer = window.setTimeout(() => void refresh(), delay);
    return () => window.clearTimeout(timer);
  }, [state, refresh]);

  return { state, commit, clearToday };
}
