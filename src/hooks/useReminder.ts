import { cancelReminder, scheduleReminder, type PermissionState } from '@/services/device';
import { useReminderStore } from '@/store/useReminderStore';
import type { TutorSession } from '@/types/tutoring';

export type ReminderOutcome =
  | { kind: 'scheduled' }
  | { kind: 'canceled' }
  | { kind: 'refused'; state: PermissionState };

/** "Remind me" toggles: the first tap schedules, the second tap cancels. */
export function useReminder(session: TutorSession | undefined) {
  const notificationId = useReminderStore((s) => (session ? s.reminders[session.id] : undefined));
  const add = useReminderStore((s) => s.add);
  const remove = useReminderStore((s) => s.remove);

  async function toggle(): Promise<ReminderOutcome> {
    if (!session) return { kind: 'refused', state: 'denied' };
    if (notificationId) {
      await cancelReminder(notificationId);
      remove(session.id);
      return { kind: 'canceled' };
    }
    const result = await scheduleReminder(session.subject, session.room);
    if (result.kind === 'permission') return { kind: 'refused', state: result.state };
    add(session.id, result.id);
    return { kind: 'scheduled' };
  }

  return { isSet: Boolean(notificationId), toggle };
}
