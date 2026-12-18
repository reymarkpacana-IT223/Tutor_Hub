import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/theme/colors';

export default function SplashScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>TutorHub</Text>
      <Text style={styles.tagline}>Peer tutoring on campus</Text>
      <ActivityIndicator color={colors.amber} style={styles.spinner} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center' },
  logo: { color: colors.white, fontSize: 34, fontWeight: '800' },
  tagline: { color: colors.amber, fontSize: 14, marginTop: 6 },
  spinner: { marginTop: 24 },
});
