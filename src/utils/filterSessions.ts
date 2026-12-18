import type { Category, TutorSession } from '@/types/tutoring';

export type CategoryFilter = Category | 'All';

/**
 * Keeps the sessions whose subject or tutor contains the query (any letter case)
 * and that belong to the selected category. 'All' keeps every category.
 */
export function filterSessions(
  sessions: TutorSession[],
  query: string,
  category: CategoryFilter,
): TutorSession[] {
  const q = query.trim().toLowerCase();
  return sessions.filter((s) => {
    const matchesCategory = category === 'All' || s.category === category;
    const matchesQuery =
      q === '' || s.subject.toLowerCase().includes(q) || s.tutor.toLowerCase().includes(q);
    return matchesCategory && matchesQuery;
  });
}
