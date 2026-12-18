import { useCallback, useMemo } from 'react';
import { RefreshControl, SectionList, StyleSheet, Text, View } from 'react-native';
import SessionCard from '@/components/SessionCard';
import StatusView from '@/components/StatusView';
import { useBookingMap, useBookings } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';
import type { TabScreenProps } from '@/navigation/types';
import { colors } from '@/theme/colors';
import type { Day, TutorSession } from '@/types/tutoring';
import { groupByDay } from '@/utils/groupByDay';

const DAY_NAMES: Record<Day, string> = {
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
  Sat: 'Saturday',
};

export default function MyBookingsScreen({ navigation }: TabScreenProps<'MyBookings'>) {
  const sessionsQuery = useSessions();
  const bookingsQuery = useBookings();
  const bookingMap = useBookingMap();

  // F22: bookings grouped by weekday, in weekday order.
  const sections = useMemo(
    () => groupByDay((sessionsQuery.data ?? []).filter((s) => bookingMap.has(s.id))),
    [sessionsQuery.data, bookingMap],
  );

  const openSession = useCallback(
    (sessionId: number) => navigation.navigate('SessionDetails', { sessionId }),
    [navigation],
  );

  const renderItem = useCallback(
    ({ item }: { item: TutorSession }) => (
      <SessionCard
        session={item}
        booked
        checkedIn={bookingMap.get(item.id)?.checked_in ?? false}
        onPress={openSession}
      />
    ),
    [bookingMap, openSession],
  );

  const refetchAll = useCallback(() => {
    sessionsQuery.refetch();
    bookingsQuery.refetch();
  }, [sessionsQuery, bookingsQuery]);

  if (sessionsQuery.isPending || bookingsQuery.isPending) return <StatusView kind="loading" />;
  if (sessionsQuery.isError || bookingsQuery.isError)
    return <StatusView kind="error" message="Couldn't load your bookings." onRetry={refetchAll} />;

  return (
    <SectionList
      style={styles.flex}
      sections={sections}
      keyExtractor={(item) => String(item.id)}
      renderItem={renderItem}
      renderSectionHeader={({ section }) => <Text style={styles.header}>{DAY_NAMES[section.title]}</Text>}
      stickySectionHeadersEnabled={false}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No bookings yet</Text>
          <Text style={styles.emptyText}>Open a session and tap “Book this session”.</Text>
        </View>
      }
      ListFooterComponent={
        sections.length > 0 ? <Text style={styles.footer}>Only your own bookings appear here (RLS).</Text> : undefined
      }
      refreshControl={
        <RefreshControl
          refreshing={sessionsQuery.isRefetching || bookingsQuery.isRefetching}
          onRefresh={refetchAll}
          colors={[colors.navy]}
        />
      }
      contentContainerStyle={styles.list}
    />
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  list: { paddingVertical: 8, flexGrow: 1 },
  header: { fontSize: 14, fontWeight: '800', color: colors.navy, marginHorizontal: 16, marginTop: 12, marginBottom: 8 },
  empty: { alignItems: 'center', marginTop: 60, paddingHorizontal: 24 },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: colors.text },
  emptyText: { color: colors.muted, marginTop: 6, textAlign: 'center' },
  footer: { textAlign: 'center', color: colors.muted, fontStyle: 'italic', fontSize: 12, marginTop: 8 },
});
