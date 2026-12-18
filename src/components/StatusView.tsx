import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import PrimaryButton from '@/components/PrimaryButton';
import { colors } from '@/theme/colors';

type Props =
  | { kind: 'loading'; message?: string }
  | { kind: 'error'; message: string; onRetry: () => void }
  | { kind: 'empty'; message: string };

export default function StatusView(props: Props) {
  return (
    <View style={styles.container}>
      {props.kind === 'loading' ? (
        <>
          <ActivityIndicator size="large" color={colors.navy} />
          <Text style={styles.message}>{props.message ?? 'Loading…'}</Text>
        </>
      ) : (
        <Text style={[styles.message, props.kind === 'error' && styles.error]}>{props.message}</Text>
      )}
      {props.kind === 'error' ? (
        <View style={styles.button}>
          <PrimaryButton title="Retry" onPress={props.onRetry} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  message: { marginTop: 12, fontSize: 15, color: colors.muted, textAlign: 'center' },
  error: { color: colors.danger },
  button: { flexDirection: 'row', marginTop: 16, width: 160 },
});
