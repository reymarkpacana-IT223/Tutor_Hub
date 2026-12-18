import { supabase } from '@/services/supabase';
import type { Booking, NewBooking } from '@/types/tutoring';

// No user filter here on purpose: Row Level Security returns only the
// signed-in user's rows (see supabase/schema.sql).
export async function fetchBookings(): Promise<Booking[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .order('created_at', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as Booking[];
}

export async function createBooking(input: NewBooking): Promise<Booking> {
  const { data, error } = await supabase.from('bookings').insert(input).select().single();
  if (error) {
    // 23505 = unique_violation on (user_id, session_id)
    if (error.code === '23505') throw new Error('duplicate key: already booked');
    throw new Error(error.message);
  }
  return data as Booking;
}

export async function deleteBooking(bookingId: number): Promise<void> {
  const { error } = await supabase.from('bookings').delete().eq('id', bookingId);
  if (error) throw new Error(error.message);
}

export async function markCheckedIn(bookingId: number): Promise<Booking> {
  const { data, error } = await supabase
    .from('bookings')
    .update({ checked_in: true })
    .eq('id', bookingId)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as Booking;
}
