import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type ProfileState = {
  photoUri: string | null;
  setPhotoUri: (uri: string | null) => void;
};

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      photoUri: null,
      setPhotoUri: (photoUri) => set({ photoUri }),
    }),
    {
      name: 'tutorhub:profile:v1',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ photoUri: s.photoUri }),
    },
  ),
);
