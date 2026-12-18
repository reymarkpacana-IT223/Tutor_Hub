import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import Backdrop from '@/components/Backdrop';
import { colors } from '@/theme/colors';

export default function SplashScreen() {
  return (
    <View style={styles.container}>
      <Backdrop variant="navy" />
      <Image source={require('../../assets/splash-icon.png')} style={styles.logo} />
      <Text style={styles.title}>TutorHub</Text>
      <Text style={styles.tagline}>Peer tutoring on campus</Text>
      <ActivityIndicator color={colors.amber} style={styles.spinner} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 110, height: 110 },
  title: { color: colors.white, fontSize: 34, fontWeight: '800', marginTop: 8 },
  tagline: { color: colors.amber, fontSize: 14, marginTop: 6 },
  spinner: { marginTop: 24 },
});
