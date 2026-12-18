import { useEffect, useState } from 'react';
import { Image, Linking, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import Backdrop from '@/components/Backdrop';
import PrimaryButton from '@/components/PrimaryButton';
import { useAuth } from '@/context/AuthContext';
import { useSignOut } from '@/hooks/useAuthActions';
import { useBookings } from '@/hooks/useBookings';
import { getCameraPermission, pickPhotoFromLibrary, takePhoto, type PermissionState, type PhotoResult } from '@/services/device';
import { useProfileStore } from '@/store/useProfileStore';
import { colors } from '@/theme/colors';
import { friendlyError } from '@/utils/errors';

const PERMISSION_TEXT: Record<PermissionState, string> = {
  granted: 'Allowed.',
  denied: 'Not allowed yet. Tap “Take photo” to be asked again.',
  blocked: 'Blocked. Open Settings to allow it.',
};

export default function ProfileScreen() {
  const { session } = useAuth();
  const { data: bookings } = useBookings();
  const photoUri = useProfileStore((s) => s.photoUri);
  const setPhotoUri = useProfileStore((s) => s.setPhotoUri);
  const signOut = useSignOut();
  const [camera, setCamera] = useState<PermissionState | null>(null);

  useEffect(() => {
    // Only reads the current state; it never shows a prompt.
    getCameraPermission().then(setCamera).catch(() => undefined);
  }, []);

  function handle(result: PhotoResult) {
    if (result.kind === 'canceled') return;
    if (result.kind === 'permission') {
      setCamera(result.state);
      return;
    }
    setPhotoUri(result.uri);
  }

  const total = bookings?.length ?? 0;
  const checked = bookings?.filter((b) => b.checked_in).length ?? 0;

  return (
    <View style={styles.flex}>
    <Backdrop />
    <ScrollView contentContainerStyle={styles.scroll}>
      <View style={styles.hero}>
        <View style={styles.heroCircle} />
        <View style={styles.heroCircleSmall} />
      </View>
      <View style={styles.container}>
      <View style={styles.avatar}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.photo} accessibilityLabel="Profile photo" />
        ) : (
          <Text style={styles.noPhoto}>No photo</Text>
        )}
      </View>
      <Text style={styles.email}>{session?.user.email}</Text>
      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{total}</Text>
          <Text style={styles.statLabel}>{total === 1 ? 'booking' : 'bookings'}</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>{checked}</Text>
          <Text style={styles.statLabel}>checked in</Text>
        </View>
      </View>

      <View style={styles.row}>
        <PrimaryButton title="Choose photo" onPress={() => pickPhotoFromLibrary().then(handle)} />
        <View style={styles.gap} />
        <PrimaryButton title="Take photo" variant="outline" onPress={() => takePhoto().then(handle)} />
      </View>

      {camera && camera !== 'granted' ? (
        <View style={styles.permission}>
          <Text style={styles.permissionLabel}>Camera permission</Text>
          <Text style={styles.permissionText}>{PERMISSION_TEXT[camera]}</Text>
          {camera === 'blocked' ? (
            <Text style={styles.settings} onPress={() => Linking.openSettings()}>
              Open Settings
            </Text>
          ) : null}
        </View>
      ) : null}

      {photoUri ? (
        <Text style={styles.remove} onPress={() => setPhotoUri(null)}>
          Remove photo
        </Text>
      ) : null}

      {signOut.error ? <Text style={styles.error}>{friendlyError(signOut.error)}</Text> : null}
      <View style={[styles.row, styles.logout]}>
        <PrimaryButton title="Log out" variant="danger" onPress={() => signOut.mutate()} loading={signOut.isPending} />
      </View>
      </View>
    </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingBottom: 40 },
  hero: {
    height: 110,
    backgroundColor: colors.navy,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
  },
  heroCircle: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
    right: -40,
    top: -60,
    backgroundColor: 'rgba(245, 158, 11, 0.22)',
  },
  heroCircleSmall: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    left: 20,
    bottom: -60,
    backgroundColor: 'rgba(129, 140, 248, 0.25)',
  },
  container: { paddingHorizontal: 20, alignItems: 'center', marginTop: -64 },
  avatar: {
    width: 128,
    height: 128,
    borderRadius: 64,
    borderWidth: 4,
    borderColor: colors.amber,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: colors.white,
  },
  photo: { width: '100%', height: '100%' },
  noPhoto: { color: colors.muted, fontWeight: '600' },
  email: { fontSize: 17, fontWeight: '800', color: colors.navy, marginTop: 14 },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 24,
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#EEF0F6',
    ...Platform.select({
      ios: { shadowColor: colors.navy, shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
      android: { elevation: 2 },
      default: {},
    }),
  },
  stat: { alignItems: 'center', minWidth: 80 },
  statValue: { fontSize: 22, fontWeight: '800', color: colors.navy },
  statLabel: { fontSize: 12, color: colors.muted },
  statDivider: { width: 1, height: 32, backgroundColor: colors.border, marginHorizontal: 16 },
  row: { flexDirection: 'row', marginTop: 22, alignSelf: 'stretch' },
  gap: { width: 10 },
  permission: {
    alignSelf: 'stretch',
    backgroundColor: colors.amberSoft,
    borderRadius: 14,
    padding: 14,
    marginTop: 16,
  },
  permissionLabel: { color: colors.amberText, fontSize: 12 },
  permissionText: { color: colors.text, fontWeight: '700', marginTop: 2 },
  settings: { color: colors.navy, fontWeight: '800', marginTop: 8 },
  remove: { color: colors.muted, marginTop: 14 },
  error: { color: colors.danger, marginTop: 16 },
  logout: { marginTop: 32 },
});
