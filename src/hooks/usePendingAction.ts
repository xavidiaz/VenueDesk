import { useCallback, useEffect, useRef, useState } from "react";

/** Default undo delay in milliseconds. */
export const UNDO_DELAY_MS = 3000;

export interface PendingAction {
  bookingId: string;
  action: string;
  label: string;
  performerName: string;
}

export interface UsePendingActionOptions {
  /** Called after a successful commit (e.g. to refresh the list). */
  onCommitted?: (committed: { bookingId: string; action: string }) => void;
  /** Timer delay in ms. Default 3000. Injectable for tests (NFR-001). */
  delay?: number;
}

export interface UsePendingActionResult {
  /** Current pending action, or null. */
  pending: PendingAction | null;
  /** Error message from a failed commit, or null. */
  error: string | null;
  /** Start a pending action. If another is pending, commits it first. Same card → ignored (D-001). */
  startAction: (
    bookingId: string,
    action: string,
    label: string,
    performerName: string,
    commitFn: () => Promise<void>,
  ) => void;
  /** Cancel the pending action (undo). */
  undo: () => void;
  /** Commit immediately (navigate-away, pull-to-refresh). */
  commitNow: () => Promise<void>;
}

export function usePendingAction(
  options: UsePendingActionOptions = {},
): UsePendingActionResult {
  const { onCommitted, delay = UNDO_DELAY_MS } = options;

  const [pending, setPending] = useState<PendingAction | null>(null);
  const [error, setError] = useState<string | null>(null);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const commitFnRef = useRef<(() => Promise<void>) | null>(null);
  const commitChainRef = useRef<Promise<void>>(Promise.resolve());
  const onCommittedRef = useRef(onCommitted);
  onCommittedRef.current = onCommitted;

  // Keep pending in a ref so callbacks see latest value without re-creating.
  const pendingRef = useRef<PendingAction | null>(null);
  pendingRef.current = pending;

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const doCommit = useCallback(() => {
    const fn = commitFnRef.current;
    const snap = pendingRef.current;
    if (!fn || !snap) return Promise.resolve();

    commitFnRef.current = null;
    clearTimer();
    setPending(null);

    const work = async () => {
      try {
        await fn();
        setError(null);
        onCommittedRef.current?.({ bookingId: snap.bookingId, action: snap.action });
      } catch (e: unknown) {
        const msg =
          e instanceof Error ? e.message : "Action failed";
        setError(msg);
      }
    };

    // Serialize commits (EC-005): chain onto previous.
    const chained = commitChainRef.current.then(work);
    commitChainRef.current = chained.catch(() => {});
    return chained;
  }, [clearTimer]);

  const undo = useCallback(() => {
    clearTimer();
    commitFnRef.current = null;
    setPending(null);
    setError(null);
  }, [clearTimer]);

  const commitNow = useCallback((): Promise<void> => {
    if (!pendingRef.current) return Promise.resolve();
    return doCommit();
  }, [doCommit]);

  const startAction = useCallback(
    (
    bookingId: string,
      action: string,
      label: string,
      performerName: string,
      commitFn: () => Promise<void>,
    ) => {
      // Same card re-swipe → ignore (D-001 / EC-001)
      if (pendingRef.current?.bookingId === bookingId) return;

      // Another card pending → commit it first (FR-006)
      if (pendingRef.current) {
        doCommit();
      }

      const newPending: PendingAction = {
        bookingId,
        action,
        label,
        performerName,
      };
      commitFnRef.current = commitFn;
      setPending(newPending);
      setError(null);

      clearTimer();
      timerRef.current = setTimeout(() => {
        doCommit();
      }, delay);
    },
    [delay, doCommit, clearTimer],
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearTimer();
    };
  }, [clearTimer]);

  return { pending, error, startAction, undo, commitNow };
}
