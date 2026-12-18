import { DAYS, type Day } from '@/types/tutoring';
import { toMinutes } from '@/utils/time';

type HasSchedule = { day: Day; start_time: string };

export type DaySection<T> = { title: Day; data: T[] };

/** Groups items by weekday (Mon → Sat) and sorts each day by start time. */
export function groupByDay<T extends HasSchedule>(items: T[]): DaySection<T>[] {
  return DAYS.map((day) => ({
    title: day,
    data: items
      .filter((i) => i.day === day)
      .sort((a, b) => toMinutes(a.start_time) - toMinutes(b.start_time)),
  })).filter((section) => section.data.length > 0);
}
