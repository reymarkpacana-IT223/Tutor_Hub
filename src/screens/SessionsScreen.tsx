import { Ionicons } from '@expo/vector-icons';
import { useCallback, useMemo } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Backdrop from '@/components/Backdrop';
import FilterChip from '@/components/FilterChip';
import SessionCard from '@/components/SessionCard';
import StatusView from '@/components/StatusView';
import { useBookedSessions, useBookingMap, useBookings } from '@/hooks/useBookings';
import { useSessions } from '@/hooks/useSessions';
import type { TabScreenProps } from '@/navigation/types';
import { useFilterStore } from '@/store/useFilterStore';
import { colors } from '@/theme/colors';
import { CATEGORIES, type TutorSession } from '@/types/tutoring';
import { filterSessions, type CategoryFilter } from '@/utils/filterSessions';
import { hasConflict } from '@/utils/hasConflict';

const CHIPS: CategoryFilter[] = ['All', ...CATEGORIES];

export default function SessionsScreen({ navigation }: TabScreenProps<'Sessions'>) {
  const { data: sessions, isPending, isError, refetch, isRefetching } = useSessions();
  const bookingsQuery = useBookings();
  const bookingMap = useBookingMap();
  const bookedSessions = useBookedSessions(sessions);

  const query = useFilterStore((s) => s.query);
  const category = useFilterStore((s) => s.category);
  const setQuery = useFilterStore((s) => s.setQuery);
  const setCategory = useFilterStore((s) => s.setCategory);
  const clear = useFilterStore((s) => s.clear);

  const filtered = useMemo(
    () => filterSessions(sessions ?? [], query, category),
    [sessions, query, category],
  );

  const openSession = useCallback(
    (sessionId: number) => navigation.navigate('SessionDetails', { sessionId }),
    [navigation],
  );

  const onRefresh = useCallback(() => {
    refetch();
    bookingsQuery.refetch();
  }, [refetch, bookingsQuery]);

  const renderItem = useCallback(
    ({ item }: { item: TutorSession }) => {
      const booking = bookingMap.get(item.id);
      return (
        <SessionCard
          session={item}
          booked={Boolean(booking)}
          checkedIn={booking?.checked_in ?? false}
          conflict={!booking && hasConflict(item, bookedSessions) !== null}
          onPress={openSession}
        />
      );
    },
    [bookingMap, bookedSessions, openSession],
  );

  if (isPending) return <StatusView kind="loading" message="Loading sessions…" />;
  if (isError)
    return (
      <StatusView
        kind="error"
        message="Couldn't load the sessions. Check your connection."
        onRetry={() => refetch()}
      />
    );

  const isFiltered = query !== '' || category !== 'All';

  return (
    <View style={styles.container}>
      <Backdrop />
      <View style={styles.hero}>
        <View style={styles.heroCircle} />
        <View style={styles.heroCircleSmall} />
        <Text style={styles.heroTitle}>Find your peer tutor</Text>
        <Text style={styles.heroSubtitle}>
          {bookingMap.size > 0
            ? `You have ${bookingMap.size} ${bookingMap.size === 1 ? 'booking' : 'bookings'} this week`
            : 'Book a session with a senior student'}
        </Text>
      <View style={styles.searchRow}>
        <Ionicons name="search" size={18} color={colors.muted} />
        <TextInput
          style={styles.search}
          value={query}
          onChangeText={setQuery}
          placeholder="Search subject or tutor"
          placeholderTextColor={colors.muted}
          autoCorrect={false}
          returnKeyType="search"
        />
        {isFiltered ? (
          <Pressable onPress={clear} hitSlop={8} accessibilityRole="button">
            <Text style={styles.clear}>Clear</Text>
          </Pressable>
        ) : null}
      </View>
      </View>
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {CHIPS.map((c) => (
            <FilterChip key={c} label={c} selected={category === c} onPress={() => setCategory(c)} />
          ))}
        </ScrollView>
      </View>
      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        ListHeaderComponent={
          <Text style={styles.count}>
            {filtered.length} {filtered.length === 1 ? 'session' : 'sessions'} this week
          </Text>
        }
        ListEmptyComponent={<Text style={styles.empty}>No sessions match your search.</Text>}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={onRefresh} colors={[colors.navy]} />
        }
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  hero: {
    backgroundColor: colors.navy,
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 22,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
  },
  heroCircle: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    right: -50,
    top: -70,
    backgroundColor: 'rgba(245, 158, 11, 0.22)',
  },
  heroCircleSmall: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    right: 90,
    bottom: -50,
    backgroundColor: 'rgba(129, 140, 248, 0.25)',
  },
  heroTitle: { color: colors.white, fontSize: 24, fontWeight: '800' },
  heroSubtitle: { color: '#C7D2FE', fontSize: 14, marginTop: 4, marginBottom: 14 },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: 14,
    borderRadius: 16,
  },
  search: { flex: 1, paddingVertical: 12, paddingHorizontal: 8, fontSize: 15, color: colors.text },
  clear: { color: colors.amberText, fontWeight: '800' },
  chips: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 4 },
  count: { color: colors.muted, fontSize: 13, fontWeight: '600', marginHorizontal: 16, marginVertical: 8 },
  list: { paddingBottom: 24 },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 40, fontSize: 15 },
});
