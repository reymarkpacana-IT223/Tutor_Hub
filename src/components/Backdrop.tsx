import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '@/theme/colors';

type Props = { variant?: 'light' | 'navy' };

const DOTS = Array.from({ length: 25 }, (_, i) => i);

/** Decorative background: soft circles and a dot grid. Purely visual. */
function Backdrop({ variant = 'light' }: Props) {
  const navy = variant === 'navy';
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, navy ? styles.navyBg : styles.lightBg]}>
      <View style={[styles.circle, styles.topRight, navy ? styles.amberGlow : styles.amberSoft]} />
      <View style={[styles.circle, styles.midLeft, navy ? styles.indigoGlow : styles.navySoft]} />
      <View style={[styles.circle, styles.bottomRight, navy ? styles.indigoGlow : styles.indigoSoft]} />
      <View style={[styles.ring, navy ? styles.ringNavy : styles.ringLight]} />
      <View style={styles.dots}>
        {DOTS.map((d) => (
          <View key={d} style={[styles.dot, navy ? styles.dotNavy : styles.dotLight]} />
        ))}
      </View>
    </View>
  );
}

export default memo(Backdrop);

const styles = StyleSheet.create({
  lightBg: { backgroundColor: colors.background },
  navyBg: { backgroundColor: colors.navy },
  circle: { position: 'absolute', borderRadius: 999 },
  topRight: { width: 280, height: 280, top: -90, right: -110 },
  midLeft: { width: 220, height: 220, top: '38%', left: -130 },
  bottomRight: { width: 320, height: 320, bottom: -140, right: -120 },
  amberSoft: { backgroundColor: 'rgba(245, 158, 11, 0.10)' },
  navySoft: { backgroundColor: 'rgba(30, 27, 75, 0.06)' },
  indigoSoft: { backgroundColor: 'rgba(99, 102, 241, 0.08)' },
  amberGlow: { backgroundColor: 'rgba(245, 158, 11, 0.18)' },
  indigoGlow: { backgroundColor: 'rgba(129, 140, 248, 0.16)' },
  ring: { position: 'absolute', width: 140, height: 140, borderRadius: 70, borderWidth: 18, bottom: 120, left: -40 },
  ringLight: { borderColor: 'rgba(245, 158, 11, 0.08)' },
  ringNavy: { borderColor: 'rgba(255, 255, 255, 0.05)' },
  dots: { position: 'absolute', top: 24, left: 20, width: 90, flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  dot: { width: 5, height: 5, borderRadius: 3 },
  dotLight: { backgroundColor: 'rgba(30, 27, 75, 0.10)' },
  dotNavy: { backgroundColor: 'rgba(255, 255, 255, 0.14)' },
});
