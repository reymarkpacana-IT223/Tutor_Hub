import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/theme/colors';
import type { TutorSession } from '@/types/tutoring';
import { formatSchedule } from '@/utils/time';

type Props = {
  session: TutorSession;
  booked: boolean;
  onPress: (sessionId: number) => void;
  checkedIn?: boolean;
  conflict?: boolean;
};

function SessionCard({ session, booked, onPress, checkedIn = false, conflict = false }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${session.subject}, ${session.category}`}
      onPress={() => onPress(session.id)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={[styles.accent, { backgroundColor: session.color }]} />
      <View style={[styles.circle, { backgroundColor: session.color }]}>
        <Text style={styles.initial}>{session.subject.charAt(0).toUpperCase()}</Text>
      </View>
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={styles.subject} numberOfLines={1}>
            {session.subject}
          </Text>
          {checkedIn ? (
            <Text style={[styles.badge, styles.checkedIn]}>Checked in</Text>
          ) : booked ? (
            <Text style={[styles.badge, styles.booked]}>Booked</Text>
          ) : null}
          {conflict && !booked ? <Text style={[styles.badge, styles.conflict]}>Conflict</Text> : null}
        </View>
        <Text style={styles.meta}>
          {session.category} · {formatSchedule(session.day, session.start_time)}
        </Text>
        <Text style={styles.description} numberOfLines={2}>
          {session.description}
        </Text>
        <View style={styles.footer}>
          <Ionicons name="location-outline" size={13} color={colors.muted} />
          <Text style={styles.room} numberOfLines={1}>
            {session.room}
          </Text>
          <Ionicons name="chevron-forward" size={16} color={colors.border} />
        </View>
      </View>
    </Pressable>
  );
}

export default memo(SessionCard);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 14,
    paddingLeft: 18,
    marginHorizontal: 16,
    marginBottom: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EEF0F6',
    ...Platform.select({
      ios: {
        shadowColor: colors.navy,
        shadowOpacity: 0.08,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
      },
      android: { elevation: 3 },
      default: {},
    }),
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  accent: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 5 },
  circle: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  initial: { color: colors.white, fontSize: 21, fontWeight: '800' },
  body: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  subject: { fontSize: 16, fontWeight: '800', color: colors.navy, flexShrink: 1 },
  badge: {
    fontSize: 11,
    fontWeight: '800',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    overflow: 'hidden',
  },
  booked: { backgroundColor: colors.amber, color: colors.navy },
  checkedIn: { backgroundColor: colors.successSoft, color: colors.success },
  conflict: { backgroundColor: colors.dangerSoft, color: colors.danger },
  meta: { color: colors.indigo, fontSize: 12, fontWeight: '600', marginTop: 3 },
  description: { color: colors.text, fontSize: 13, marginTop: 6, lineHeight: 18 },
  footer: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 4 },
  room: { flex: 1, color: colors.muted, fontSize: 12 },
});
