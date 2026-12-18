import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
import { createBooking, deleteBooking, fetchBookings, markCheckedIn } from '@/services/bookingsApi';
import type { Booking, NewBooking, TutorSession } from '@/types/tutoring';

export function bookingsKey(userId: string | undefined) {
  return ['bookings', userId] as const;
}

export function useBookings() {
  const { session } = useAuth();
  const userId = session?.user.id;
  return useQuery({
    queryKey: bookingsKey(userId),
    queryFn: fetchBookings,
    enabled: Boolean(userId),
    staleTime: 30_000,
  });
}

/** Map of sessionId -> booking, for quick "is this booked?" checks. */
export function useBookingMap(): Map<number, Booking> {
  const { data } = useBookings();
  return useMemo(() => new Map((data ?? []).map((b) => [b.session_id, b])), [data]);
}

/** The sessions the student booked, in the same shape as the list. */
export function useBookedSessions(sessions: TutorSession[] | undefined): TutorSession[] {
  const map = useBookingMap();
  return useMemo(() => (sessions ?? []).filter((s) => map.has(s.id)), [sessions, map]);
}

function useInvalidateBookings() {
  const queryClient = useQueryClient();
  const { session } = useAuth();
  return () => queryClient.invalidateQueries({ queryKey: bookingsKey(session?.user.id) });
}

export function useBookSession() {
  const invalidate = useInvalidateBookings();
  return useMutation({
    mutationFn: (input: NewBooking) => createBooking(input),
    onSuccess: invalidate,
  });
}

export function useCancelBooking() {
  const invalidate = useInvalidateBookings();
  return useMutation({
    mutationFn: (bookingId: number) => deleteBooking(bookingId),
    onSuccess: invalidate,
  });
}

export function useCheckIn() {
  const invalidate = useInvalidateBookings();
  return useMutation({
    mutationFn: (bookingId: number) => markCheckedIn(bookingId),
    onSuccess: invalidate,
  });
}
