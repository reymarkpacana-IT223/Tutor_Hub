import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Backdrop from '@/components/Backdrop';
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
      <Backdrop variant="navy" />
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <Image source={require('../../assets/splash-icon.png')} style={styles.logo} />
          <Text style={styles.title}>TutorHub</Text>
          <Text style={styles.subtitle}>Sign in to book a peer tutor.</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Welcome back</Text>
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
            <Text style={styles.linkText}>
              New here? <Text style={styles.linkStrong}>Create an account</Text>
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.navy },
  container: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  hero: { alignItems: 'center', marginBottom: 24 },
  logo: { width: 84, height: 84 },
  title: { fontSize: 34, fontWeight: '800', color: colors.white, marginTop: 4 },
  subtitle: { fontSize: 15, color: '#C7D2FE', marginTop: 4 },
  card: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 22,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 20, shadowOffset: { width: 0, height: 10 } },
      android: { elevation: 8 },
      default: {},
    }),
  },
  cardTitle: { fontSize: 20, fontWeight: '800', color: colors.navy, marginBottom: 18 },
  row: { flexDirection: 'row', marginTop: 6 },
  link: { marginTop: 18, alignItems: 'center', padding: 6 },
  linkText: { color: colors.muted },
  linkStrong: { color: colors.navy, fontWeight: '800' },
});
