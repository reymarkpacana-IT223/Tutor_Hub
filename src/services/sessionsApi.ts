import { supabase } from '@/services/supabase';
import type { TutorSession } from '@/types/tutoring';

export async function fetchSessions(): Promise<TutorSession[]> {
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .order('id', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as TutorSession[];
}
