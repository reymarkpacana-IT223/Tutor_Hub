import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import FormField from '@/components/FormField';
import PrimaryButton from '@/components/PrimaryButton';
import { useSignUp } from '@/hooks/useAuthActions';
import type { AuthScreenProps } from '@/navigation/types';
import { colors } from '@/theme/colors';
import { friendlyError } from '@/utils/errors';
import { validateConfirm, validateEmail, validatePassword } from '@/utils/validation';

type Errors = { email?: string; password?: string; confirm?: string };

export default function RegisterScreen({ navigation }: AuthScreenProps<'Register'>) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const signUp = useSignUp();

  function submit() {
    const next: Errors = {
      email: validateEmail(email),
      password: validatePassword(password),
      confirm: validateConfirm(password, confirm),
    };
    setErrors(next);
    if (next.email || next.password || next.confirm) return;
    signUp.mutate(
      { email: email.trim(), password },
      {
        onSuccess: (signedIn) => {
          // When signed in, the RootNavigator switches to the app by itself.
          if (!signedIn) {
            Alert.alert('Check your email', 'Confirm your email address, then log in.');
            navigation.goBack();
          }
        },
      },
    );
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.subtitle}>Create a TutorHub account with your school email.</Text>
        <FormField
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@ustp.edu.ph"
          autoCapitalize="none"
          keyboardType="email-address"
          error={errors.email}
        />
        <FormField
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="At least 6 characters"
          error={errors.password}
        />
        <FormField
          label="Confirm password"
          value={confirm}
          onChangeText={setConfirm}
          secureTextEntry
          error={errors.confirm}
        />
        {signUp.error ? <Text style={styles.error}>{friendlyError(signUp.error)}</Text> : null}
        <View style={styles.row}>
          <PrimaryButton title="Create account" onPress={submit} loading={signUp.isPending} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { flexGrow: 1, padding: 24 },
  subtitle: { fontSize: 15, color: colors.muted, marginBottom: 24 },
  error: { color: colors.danger, marginBottom: 12 },
  row: { flexDirection: 'row', marginTop: 8 },
});
