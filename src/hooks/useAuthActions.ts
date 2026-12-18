import { useMutation, useQueryClient } from '@tanstack/react-query';
import { signIn, signOut, signUp } from '@/services/authApi';

type Credentials = { email: string; password: string };

export function useSignIn() {
  return useMutation({ mutationFn: ({ email, password }: Credentials) => signIn(email, password) });
}

export function useSignUp() {
  return useMutation({ mutationFn: ({ email, password }: Credentials) => signUp(email, password) });
}

export function useSignOut() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: signOut,
    // Drop the cached bookings so the next account never sees them.
    onSuccess: () => queryClient.clear(),
  });
}
