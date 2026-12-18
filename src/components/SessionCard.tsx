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
    borderRadius: 14,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOpacity: 0.08,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 3 },
      },
      android: { elevation: 3 },
      default: {},
    }),
  },
  pressed: { opacity: 0.75, transform: [{ scale: 0.98 }] },
  circle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  initial: { color: colors.white, fontSize: 20, fontWeight: '700' },
  body: { flex: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  subject: { fontSize: 16, fontWeight: '700', color: colors.text, flexShrink: 1 },
  badge: {
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    overflow: 'hidden',
  },
  booked: { backgroundColor: colors.amber, color: colors.navy },
  checkedIn: { backgroundColor: colors.successSoft, color: colors.success },
  conflict: { backgroundColor: colors.dangerSoft, color: colors.danger },
  meta: { color: colors.muted, fontSize: 12, marginTop: 3 },
  description: { color: colors.text, fontSize: 13, marginTop: 6, lineHeight: 18 },
});
