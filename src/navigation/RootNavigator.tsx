import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as ExpoSplash from 'expo-splash-screen';
import { useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import AppTabs from '@/navigation/AppTabs';
import AuthStack from '@/navigation/AuthStack';
import { headerOptions } from '@/navigation/theme';
import type { AppStackParamList } from '@/navigation/types';
import BookSessionScreen from '@/screens/BookSessionScreen';
import SessionDetailsScreen from '@/screens/SessionDetailsScreen';
import SplashScreen from '@/screens/SplashScreen';

ExpoSplash.preventAutoHideAsync().catch(() => undefined);

const Stack = createNativeStackNavigator<AppStackParamList>();

function AppStack() {
  return (
    <Stack.Navigator screenOptions={headerOptions}>
      <Stack.Screen name="Tabs" component={AppTabs} options={{ headerShown: false }} />
      <Stack.Screen name="SessionDetails" component={SessionDetailsScreen} options={{ title: '' }} />
      <Stack.Screen
        name="BookSession"
        component={BookSessionScreen}
        options={{ presentation: 'modal', title: 'Book session' }}
      />
    </Stack.Navigator>
  );
}

/**
 * Follows the Supabase session: Splash while it is restored, then the Auth
 * stack or the App stack. Nothing navigates between the two by hand.
 */
export default function RootNavigator() {
  const { session, loading } = useAuth();

  useEffect(() => {
    if (!loading) ExpoSplash.hideAsync().catch(() => undefined);
  }, [loading]);

  if (loading) return <SplashScreen />;

  return <NavigationContainer>{session ? <AppStack /> : <AuthStack />}</NavigationContainer>;
}
