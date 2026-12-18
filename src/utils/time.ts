import { DAYS, type Day } from '@/types/tutoring';

/** '15:30' -> 930 (minutes since midnight) */
export function toMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

/** '15:30' -> '3:30 PM' */
export function formatTime(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function formatSchedule(day: Day, start: string, end?: string): string {
  return end ? `${day} ${formatTime(start)} – ${formatTime(end)}` : `${day} ${formatTime(start)}`;
}

export function dayIndex(day: Day): number {
  return DAYS.indexOf(day);
}
