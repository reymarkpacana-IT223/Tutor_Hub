import { useLayoutEffect, useMemo, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import FormField from '@/components/FormField';
import PrimaryButton from '@/components/PrimaryButton';
import StatusView from '@/components/StatusView';
import { useBookedSessions, useBookingMap, useBookSession } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';
import type { AppStackScreenProps } from '@/navigation/types';
import { colors } from '@/theme/colors';
import { friendlyError } from '@/utils/errors';
import { hasConflict } from '@/utils/hasConflict';
import { formatSchedule } from '@/utils/time';
import { validateStudentId, validateTopic } from '@/utils/validation';

type Errors = { studentId?: string; topic?: string };

export default function BookSessionScreen({ route, navigation }: AppStackScreenProps<'BookSession'>) {
  const { sessionId } = route.params;
  const { data: sessions, isPending } = useSessions();
  const session = sessions?.find((s) => s.id === sessionId);
  const alreadyBooked = useBookingMap().has(sessionId);
  const bookedSessions = useBookedSessions(sessions);
  const book = useBookSession();

  const [studentId, setStudentId] = useState('');
  const [topic, setTopic] = useState('');
  const [errors, setErrors] = useState<Errors>({});

  // F21: compare this session with the ones already booked.
  const conflict = useMemo(
    () => (session ? hasConflict(session, bookedSessions) : null),
    [session, bookedSessions],
  );

  useLayoutEffect(() => {
    if (session) navigation.setOptions({ title: `Book ${session.subject}` });
  }, [navigation, session]);

  if (isPending) return <StatusView kind="loading" />;
  if (!session) return <StatusView kind="empty" message="This session no longer exists." />;

  function submit() {
    const next: Errors = { studentId: validateStudentId(studentId), topic: validateTopic(topic) };
    setErrors(next);
    if (next.studentId || next.topic) return;
    book.mutate(
      { session_id: sessionId, student_id: studentId, topic: topic.trim() },
      {
        onSuccess: () => {
          Alert.alert('Booked!', `See you at ${session?.room}.`);
          navigation.goBack();
        },
      },
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.when}>
          {formatSchedule(session.day, session.start_time, session.end_time)} · {session.room}
        </Text>

        {alreadyBooked ? (
          <View style={[styles.warning, styles.info]}>
            <Text style={styles.warningText}>You already booked this session.</Text>
          </View>
        ) : null}

        {conflict ? (
          <View style={styles.warning}>
            <Text style={styles.warningTitle}>Schedule conflict</Text>
            <Text style={styles.warningText}>
              You already booked {conflict.subject} on{' '}
              {formatSchedule(conflict.day, conflict.start_time, conflict.end_time)}.
            </Text>
          </View>
        ) : null}

        <FormField
          label="Student ID"
          value={studentId}
          onChangeText={(t) => setStudentId(t.replace(/\D/g, ''))}
          keyboardType="number-pad"
          maxLength={10}
          placeholder="10 digits, e.g. 2023301234"
          error={errors.studentId}
        />
        <FormField
          label="What do you need help with?"
          value={topic}
          onChangeText={setTopic}
          multiline
          placeholder="e.g. Recursion with linked lists"
          error={errors.topic}
        />
        {book.error ? <Text style={styles.error}>{friendlyError(book.error)}</Text> : null}
        <View style={styles.row}>
          <PrimaryButton
            title={conflict ? 'Book anyway' : 'Book session'}
            onPress={submit}
            loading={book.isPending}
            disabled={alreadyBooked}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { padding: 16, paddingBottom: 48 },
  when: { color: colors.muted, marginBottom: 14 },
  warning: {
    backgroundColor: colors.amberSoft,
    borderColor: colors.amber,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  info: { backgroundColor: '#E0E7FF', borderColor: '#A5B4FC' },
  warningTitle: { color: colors.amberText, fontWeight: '800', marginBottom: 4 },
  warningText: { color: colors.amberText, fontSize: 14 },
  error: { color: colors.danger, marginBottom: 12 },
  row: { flexDirection: 'row' },
});
