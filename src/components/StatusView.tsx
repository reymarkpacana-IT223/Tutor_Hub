import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Backdrop from '@/components/Backdrop';
import PrimaryButton from '@/components/PrimaryButton';
import { colors } from '@/theme/colors';

type Props =
  | { kind: 'loading'; message?: string }
  | { kind: 'error'; message: string; onRetry: () => void }
  | { kind: 'empty'; message: string };

export default function StatusView(props: Props) {
  return (
    <View style={styles.container}>
      <Backdrop />
      {props.kind === 'loading' ? (
        <ActivityIndicator size="large" color={colors.navy} />
      ) : (
        <View style={[styles.iconBubble, props.kind === 'error' && styles.errorBubble]}>
          <Ionicons
            name={props.kind === 'error' ? 'cloud-offline-outline' : 'search-outline'}
            size={34}
            color={props.kind === 'error' ? colors.danger : colors.navy}
          />
        </View>
      )}
      <Text style={[styles.message, props.kind === 'error' && styles.error]}>
        {props.kind === 'loading' ? (props.message ?? 'Loading…') : props.message}
      </Text>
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
  iconBubble: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.indigoSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBubble: { backgroundColor: colors.dangerSoft },
  message: { marginTop: 14, fontSize: 15, color: colors.muted, textAlign: 'center' },
  error: { color: colors.danger },
  button: { flexDirection: 'row', marginTop: 18, width: 160 },
});
