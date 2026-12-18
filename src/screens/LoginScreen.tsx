import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import FormField from '@/components/FormField';
import PrimaryButton from '@/components/PrimaryButton';
import { useSignIn } from '@/hooks/useAuthActions';
import type { AuthScreenProps } from '@/navigation/types';
import { colors } from '@/theme/colors';
import { friendlyError } from '@/utils/errors';
import { validateEmail, validatePassword } from '@/utils/validation';

export default function LoginScreen({ navigation }: AuthScreenProps<'Login'>) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const signIn = useSignIn();

  function submit() {
    const next = { email: validateEmail(email), password: validatePassword(password) };
    setErrors(next);
    if (next.email || next.password) return;
    signIn.mutate({ email: email.trim(), password });
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>TutorHub</Text>
        <Text style={styles.subtitle}>Sign in to book a peer tutor.</Text>
        <FormField
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@ustp.edu.ph"
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          error={errors.email}
        />
        <FormField
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="At least 6 characters"
          secureTextEntry
          error={errors.password ?? (signIn.error ? friendlyError(signIn.error) : undefined)}
        />
        <View style={styles.row}>
          <PrimaryButton title="Log in" onPress={submit} loading={signIn.isPending} />
        </View>
        <Pressable onPress={() => navigation.navigate('Register')} style={styles.link}>
          <Text style={styles.linkText}>New here? Create an account</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  title: { fontSize: 34, fontWeight: '800', color: colors.navy },
  subtitle: { fontSize: 15, color: colors.muted, marginTop: 4, marginBottom: 28 },
  row: { flexDirection: 'row', marginTop: 8 },
  link: { marginTop: 20, alignItems: 'center', padding: 8 },
  linkText: { color: colors.navy, fontWeight: '600' },
});
