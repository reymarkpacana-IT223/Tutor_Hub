import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/** sessionId -> scheduled notification id */
type ReminderState = {
  reminders: Record<number, string>;
  add: (sessionId: number, notificationId: string) => void;
  remove: (sessionId: number) => void;
};

export const useReminderStore = create<ReminderState>()(
  persist(
    (set) => ({
      reminders: {},
      add: (sessionId, notificationId) =>
        set((s) => ({ reminders: { ...s.reminders, [sessionId]: notificationId } })),
      remove: (sessionId) =>
        set((s) => {
          const next = { ...s.reminders };
          delete next[sessionId];
          return { reminders: next };
        }),
    }),
    {
      name: 'tutorhub:reminders:v1',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ reminders: s.reminders }),
    },
  ),
);
