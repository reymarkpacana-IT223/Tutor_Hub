import { useQuery } from '@tanstack/react-query';
import { fetchSessions } from '@/services/sessionsApi';

export const sessionsKey = ['sessions'] as const;

export function useSessions() {
  return useQuery({
    queryKey: sessionsKey,
    queryFn: fetchSessions,
    staleTime: 5 * 60_000,
  });
}

export function useSession(sessionId: number) {
  const query = useSessions();
  return { ...query, session: query.data?.find((s) => s.id === sessionId) };
}
