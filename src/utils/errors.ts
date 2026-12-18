/** Turns any backend error into a sentence that is safe to show the user. */
export function friendlyError(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error ?? '');
  const text = raw.toLowerCase();
  if (text.includes('supabase is not configured'))
    return 'The app is missing its Supabase keys. Add them to .env and restart Expo.';
  if (text.includes('invalid login credentials')) return 'Wrong email or password.';
  if (text.includes('already registered')) return 'An account with this email already exists.';
  if (text.includes('email not confirmed')) return 'Please confirm your email first, then log in.';
  if (text.includes('duplicate key') || text.includes('bookings_user_id_session_id_key'))
    return 'You already booked this session.';
  if (text.includes('network') || text.includes('fetch'))
    return "Can't reach the server. Check your connection and try again.";
  if (text.includes('rate limit')) return 'Too many tries. Please wait a minute and try again.';
  return 'Something went wrong. Please try again.';
}
