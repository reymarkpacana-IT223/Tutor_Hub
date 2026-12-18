import { useEffect, useState } from 'react';
import { Image, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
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
    <ScrollView style={styles.flex} contentContainerStyle={styles.container}>
      <View style={styles.avatar}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.photo} accessibilityLabel="Profile photo" />
        ) : (
          <Text style={styles.noPhoto}>No photo</Text>
        )}
      </View>
      <Text style={styles.email}>{session?.user.email}</Text>
      <Text style={styles.stats}>
        {total} {total === 1 ? 'booking' : 'bookings'} · {checked} checked in
      </Text>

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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  container: { padding: 20, alignItems: 'center' },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: colors.amber,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: colors.white,
    marginTop: 12,
  },
  photo: { width: '100%', height: '100%' },
  noPhoto: { color: colors.muted },
  email: { fontSize: 16, fontWeight: '700', color: colors.navy, marginTop: 14 },
  stats: { color: colors.muted, marginTop: 4 },
  row: { flexDirection: 'row', marginTop: 20, alignSelf: 'stretch' },
  gap: { width: 10 },
  permission: { alignSelf: 'stretch', backgroundColor: colors.white, borderRadius: 12, padding: 14, marginTop: 16 },
  permissionLabel: { color: colors.muted, fontSize: 12 },
  permissionText: { color: colors.text, fontWeight: '700', marginTop: 2 },
  settings: { color: colors.navy, fontWeight: '700', marginTop: 8 },
  remove: { color: colors.muted, marginTop: 14 },
  error: { color: colors.danger, marginTop: 16 },
  logout: { marginTop: 32 },
});
