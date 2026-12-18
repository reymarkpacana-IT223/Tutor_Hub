import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { CategoryFilter } from '@/utils/filterSessions';

type FilterState = {
  query: string;
  category: CategoryFilter;
  setQuery: (query: string) => void;
  setCategory: (category: CategoryFilter) => void;
  clear: () => void;
};

export const useFilterStore = create<FilterState>()(
  persist(
    (set) => ({
      query: '',
      category: 'All',
      setQuery: (query) => set({ query }),
      setCategory: (category) => set({ category }),
      clear: () => set({ query: '', category: 'All' }),
    }),
    {
      name: 'tutorhub:filter:v1',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ query: s.query, category: s.category }),
    },
  ),
);
