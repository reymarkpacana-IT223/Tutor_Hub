import { useLayoutEffect, useState } from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import PrimaryButton from '@/components/PrimaryButton';
import StatusView from '@/components/StatusView';
import { useBookedSessions, useBookingMap, useCancelBooking, useCheckIn } from '@/hooks/useBookings';
import { useReminder } from '@/hooks/useReminder';
import { useSession, useSessions } from '@/hooks/useSessions';
import type { AppStackScreenProps } from '@/navigation/types';
import { getCurrentPosition, REMINDER_DELAY_SECONDS } from '@/services/device';
import { colors } from '@/theme/colors';
import { CHECK_IN_RADIUS_M, distanceM, isWithinCheckIn } from '@/utils/distance';
import { friendlyError } from '@/utils/errors';
import { hasConflict } from '@/utils/hasConflict';
import { formatSchedule } from '@/utils/time';

type Notice = { tone: 'info' | 'warn' | 'error' | 'success'; text: string; openSettings?: boolean };

export default function SessionDetailsScreen({ route, navigation }: AppStackScreenProps<'SessionDetails'>) {
  const { sessionId } = route.params;
  const { session, isPending, isError, refetch } = useSession(sessionId);
  const booking = useBookingMap().get(sessionId);
  const bookedSessions = useBookedSessions(useSessions().data);
  const cancel = useCancelBooking();
  const checkIn = useCheckIn();
  const reminder = useReminder(session);
  const [locating, setLocating] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  useLayoutEffect(() => {
    if (session) navigation.setOptions({ title: session.subject });
  }, [navigation, session]);

  if (isPending) return <StatusView kind="loading" />;
  if (isError) return <StatusView kind="error" message="Couldn't load this session." onRetry={() => refetch()} />;
  if (!session) return <StatusView kind="empty" message="This session no longer exists." />;

  const conflict = booking ? null : hasConflict(session, bookedSessions);

  async function handleCheckIn() {
    if (!session || !booking) return;
    setLocating(true);
    setNotice(null);
    try {
      const pos = await getCurrentPosition();
      if (pos.kind === 'permission') {
        setNotice({
          tone: 'error',
          text:
            pos.state === 'blocked'
              ? 'Location is blocked for TutorHub. Allow it in Settings to check in.'
              : 'TutorHub needs your location to confirm you are at the room.',
          openSettings: pos.state === 'blocked',
        });
        return;
      }
      if (pos.kind === 'error') {
        setNotice({ tone: 'error', text: "Couldn't read your location. Turn on GPS and try again." });
        return;
      }
      const meters = Math.round(distanceM(pos.lat, pos.lng, session.lat, session.lng));
      if (!isWithinCheckIn(meters)) {
        setNotice({
          tone: 'warn',
          text: `You are ${meters} m away. Move within ${CHECK_IN_RADIUS_M} m of ${session.room} to check in.`,
        });
        return;
      }
      await checkIn.mutateAsync(booking.id);
      setNotice({ tone: 'success', text: `Checked in! You are ${meters} m from the room.` });
    } catch (e) {
      setNotice({ tone: 'error', text: friendlyError(e) });
    } finally {
      setLocating(false);
    }
  }

  async function handleReminder() {
    let result;
    try {
      result = await reminder.toggle();
    } catch (e) {
      console.warn('Reminder failed:', e);
      const detail = e instanceof Error ? e.message : String(e);
      setNotice({ tone: 'error', text: `Couldn't set the reminder. ${detail}` });
      return;
    }
    if (result.kind === 'scheduled')
      setNotice({ tone: 'info', text: `Reminder set. You'll get a notification in ${REMINDER_DELAY_SECONDS} seconds.` });
    else if (result.kind === 'canceled') setNotice({ tone: 'info', text: 'Reminder canceled.' });
    else
      setNotice({
        tone: 'error',
        text:
          result.state === 'blocked'
            ? 'Notifications are blocked. Allow them in Settings to get reminders.'
            : 'Allow notifications to get a reminder.',
        openSettings: result.state === 'blocked',
      });
  }

  function confirmCancel() {
    if (!booking) return;
    Alert.alert('Cancel booking?', `You will lose your seat in ${session?.subject}.`, [
      { text: 'Keep it', style: 'cancel' },
      {
        text: 'Cancel booking',
        style: 'destructive',
        onPress: () =>
          cancel.mutate(booking.id, {
            onSuccess: () => setNotice({ tone: 'info', text: 'Booking canceled.' }),
            onError: (e) => setNotice({ tone: 'error', text: friendlyError(e) }),
          }),
      },
    ]);
  }

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.container}>
      <View style={[styles.banner, { backgroundColor: session.color }]}>
        <Text style={styles.bannerLetter}>{session.subject.charAt(0)}</Text>
      </View>
      <Text style={styles.subject}>{session.subject}</Text>
      <Text style={styles.meta}>
        {session.category} · {session.seats} seats
      </Text>
      <Text style={styles.description}>{session.description}</Text>

      <View style={styles.infoCard}>
        <Info label="Tutor" value={session.tutor} />
        <Info label="When" value={formatSchedule(session.day, session.start_time, session.end_time)} />
        <Info label="Where" value={session.room} />
      </View>

      {booking ? (
        <>
          <Text style={styles.bookedText}>
            {booking.checked_in ? '✓ You are checked in.' : 'You booked this session.'}
          </Text>
          <View style={styles.row}>
            {booking.checked_in ? null : (
              <PrimaryButton title="Check in" onPress={handleCheckIn} loading={locating || checkIn.isPending} />
            )}
            <View style={styles.gap} />
            <PrimaryButton
              title={reminder.isSet ? 'Cancel reminder' : 'Remind me'}
              variant="accent"
              onPress={handleReminder}
            />
          </View>
        </>
      ) : (
        <>
          {conflict ? (
            <View style={[styles.notice, noticeStyles.warn]}>
              <Text style={styles.conflictTitle}>Schedule conflict</Text>
              <Text style={styles.noticeText}>
                You already booked {conflict.subject} on{' '}
                {formatSchedule(conflict.day, conflict.start_time, conflict.end_time)}.
              </Text>
            </View>
          ) : null}
        <View style={styles.row}>
          <PrimaryButton
            title={conflict ? 'Book anyway' : 'Book this session'}
            onPress={() => navigation.navigate('BookSession', { sessionId })}
          />
        </View>
        </>
      )}

      {notice ? (
        <View style={[styles.notice, noticeStyles[notice.tone]]}>
          <Text style={styles.noticeText}>{notice.text}</Text>
          {notice.openSettings ? (
            <Text style={styles.settingsLink} onPress={() => Linking.openSettings()}>
              Open Settings
            </Text>
          ) : null}
        </View>
      ) : null}

      {booking ? (
        <View style={[styles.row, styles.cancelRow]}>
          <PrimaryButton title="Cancel booking" variant="danger" onPress={confirmCancel} loading={cancel.isPending} />
        </View>
      ) : null}
    </ScrollView>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.info}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { padding: 16, paddingBottom: 40 },
  banner: { height: 110, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  bannerLetter: { color: colors.white, fontSize: 44, fontWeight: '800' },
  subject: { fontSize: 24, fontWeight: '800', color: colors.navy, marginTop: 16 },
  meta: { color: colors.muted, marginTop: 2 },
  description: { color: colors.text, fontSize: 15, marginTop: 10, lineHeight: 21 },
  infoCard: { backgroundColor: colors.white, borderRadius: 14, padding: 14, marginTop: 16, gap: 12 },
  info: {},
  infoLabel: { color: colors.muted, fontSize: 12 },
  infoValue: { color: colors.text, fontSize: 15, fontWeight: '700', marginTop: 2 },
  bookedText: { color: colors.success, fontWeight: '700', textAlign: 'center', marginTop: 18 },
  row: { flexDirection: 'row', marginTop: 14 },
  gap: { width: 10 },
  cancelRow: { marginTop: 18 },
  notice: { borderRadius: 12, padding: 12, marginTop: 14 },
  conflictTitle: { color: colors.amberText, fontWeight: '800', textAlign: 'center', marginBottom: 4 },
  noticeText: { color: colors.text, fontSize: 14, textAlign: 'center' },
  settingsLink: { color: colors.navy, fontWeight: '700', textAlign: 'center', marginTop: 6 },
});

const noticeStyles = StyleSheet.create({
  info: { backgroundColor: '#E0E7FF' },
  warn: { backgroundColor: colors.amberSoft },
  error: { backgroundColor: colors.dangerSoft },
  success: { backgroundColor: colors.successSoft },
});
