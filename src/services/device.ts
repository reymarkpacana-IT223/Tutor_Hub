import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export type PermissionState = 'granted' | 'denied' | 'blocked';

function toState(p: { granted: boolean; canAskAgain: boolean }): PermissionState {
  if (p.granted) return 'granted';
  return p.canAskAgain ? 'denied' : 'blocked';
}

/* ---------- Photo ---------- */

export type PhotoResult =
  | { kind: 'picked'; uri: string }
  | { kind: 'canceled' }
  | { kind: 'permission'; state: PermissionState };

const pickerOptions: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [1, 1],
  quality: 0.7,
};

export async function getCameraPermission(): Promise<PermissionState> {
  return toState(await ImagePicker.getCameraPermissionsAsync());
}

export async function pickPhotoFromLibrary(): Promise<PhotoResult> {
  const result = await ImagePicker.launchImageLibraryAsync(pickerOptions);
  if (result.canceled) return { kind: 'canceled' };
  return { kind: 'picked', uri: result.assets[0].uri };
}

export async function takePhoto(): Promise<PhotoResult> {
  // Asked only now, when the user taps "Take photo".
  const state = toState(await ImagePicker.requestCameraPermissionsAsync());
  if (state !== 'granted') return { kind: 'permission', state };
  const result = await ImagePicker.launchCameraAsync(pickerOptions);
  if (result.canceled) return { kind: 'canceled' };
  return { kind: 'picked', uri: result.assets[0].uri };
}

/* ---------- Location ---------- */

export type PositionResult =
  | { kind: 'ok'; lat: number; lng: number }
  | { kind: 'permission'; state: PermissionState }
  | { kind: 'error' };

export async function getCurrentPosition(): Promise<PositionResult> {
  const state = toState(await Location.requestForegroundPermissionsAsync());
  if (state !== 'granted') return { kind: 'permission', state };
  try {
    const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    return { kind: 'ok', lat: pos.coords.latitude, lng: pos.coords.longitude };
  } catch {
    return { kind: 'error' };
  }
}

/* ---------- Reminder ---------- */

export const REMINDER_DELAY_SECONDS = 5; // short on purpose, for testing

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export type ReminderResult = { kind: 'scheduled'; id: string } | { kind: 'permission'; state: PermissionState };

export async function scheduleReminder(subject: string, room: string): Promise<ReminderResult> {
  let channelId: string | undefined;
  if (Platform.OS === 'android') {
    // Android 13+ shows the permission prompt only after a channel exists.
    // Expo Go on some phones throws here; then the default channel is used.
    try {
      await Notifications.setNotificationChannelAsync('reminders', {
        name: 'Session reminders',
        description: 'Reminders for booked tutoring sessions',
        importance: Notifications.AndroidImportance.HIGH,
        sound: 'default',
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#F59E0B',
      });
      channelId = 'reminders';
    } catch (e) {
      console.warn('Could not create the reminders channel, using the default one.', e);
    }
  }
  const state = toState(await Notifications.requestPermissionsAsync());
  if (state !== 'granted') return { kind: 'permission', state };
  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: `Tutoring soon: ${subject}`,
      body: `Your session is in ${room}. Don't be late!`,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: REMINDER_DELAY_SECONDS,
      ...(channelId ? { channelId } : {}),
    },
  });
  return { kind: 'scheduled', id };
}

export async function cancelReminder(id: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(id);
}
