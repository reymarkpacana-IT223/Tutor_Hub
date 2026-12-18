import type { TutorSession } from '@/types/tutoring';
import { toMinutes } from '@/utils/time';

type Slot = Pick<TutorSession, 'id' | 'day' | 'start_time' | 'end_time'>;

/**
 * Returns the first booked session that overlaps the candidate, or null.
 * Two sessions conflict when they are on the same day and one starts before
 * the other ends and ends after the other starts. Touching times
 * (13:00–14:30 and 14:30–16:00) do not conflict.
 */
export function hasConflict<T extends Slot>(candidate: Slot, bookedSessions: T[]): T | null {
  const start = toMinutes(candidate.start_time);
  const end = toMinutes(candidate.end_time);
  for (const other of bookedSessions) {
    if (other.id === candidate.id || other.day !== candidate.day) continue;
    const otherStart = toMinutes(other.start_time);
    const otherEnd = toMinutes(other.end_time);
    if (start < otherEnd && end > otherStart) return other;
  }
  return null;
}
