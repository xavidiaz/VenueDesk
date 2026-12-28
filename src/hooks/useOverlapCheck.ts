import { useEffect, useRef, useState } from "react";
import { list, type FilterCondition } from "../api/client";
import type { Booking } from "../api/types";

/** Two time ranges overlap when a.start < b.end && b.start < a.end. */
export function rangesOverlap(
  aStart: number,
  aEnd: number,
  bStart: number,
  bEnd: number,
): boolean {
  return aStart < bEnd && bStart < aEnd;
}

export interface UseOverlapCheckParams {
  stageId: string | undefined;
  day: string | undefined;
  startMinute: number | undefined;
  endMinute: number | undefined;
  excludeBookingId?: string;
}

export interface UseOverlapCheckResult {
  overlapping: boolean;
  checking: boolean;
}

export function useOverlapCheck({
  stageId,
  day,
  startMinute,
  endMinute,
  excludeBookingId,
}: UseOverlapCheckParams): UseOverlapCheckResult {
  const [overlapping, setOverlapping] = useState(false);
  const [checking, setChecking] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const abortRef = useRef(false);

  useEffect(() => {
    // Clear any pending debounced call
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    // All four required fields must be present
    if (
      stageId === undefined ||
      day === undefined ||
      startMinute === undefined ||
      endMinute === undefined ||
      !stageId ||
      !day
    ) {
      setOverlapping(false);
      setChecking(false);
      return;
    }

    // Capture values for the closure
    const sId = stageId;
    const d = day;
    const sm = startMinute;
    const em = endMinute;
    const excludeId = excludeBookingId;

    setChecking(true);
    abortRef.current = false;

    timerRef.current = setTimeout(async () => {
      if (abortRef.current) return;

      try {
        const filter: FilterCondition[] = [
          { field: "stage_id", op: "eq", value: sId },
          { field: "day", op: "eq", value: d },
          { field: "state", op: "ne", value: "cancelled" },
        ];

        const bookings = await list<Booking>("venue_bookings_booking", {
          filter,
        });

        if (abortRef.current) return;

        const hasOverlap = bookings.some((b) => {
          if (excludeId && b.id === excludeId) return false;
          return rangesOverlap(sm, em, b.start_minute, b.end_minute);
        });

        setOverlapping(hasOverlap);
      } catch {
        if (!abortRef.current) {
          setOverlapping(false);
        }
      } finally {
        if (!abortRef.current) {
          setChecking(false);
        }
      }
    }, 500);

    return () => {
      abortRef.current = true;
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [stageId, day, startMinute, endMinute, excludeBookingId]);

  return { overlapping, checking };
}
