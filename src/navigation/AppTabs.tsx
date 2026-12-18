import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { ComponentProps } from 'react';
import { useBookings } from '@/hooks/useBookings';
import { headerOptions } from '@/navigation/theme';
import type { AppTabParamList } from '@/navigation/types';
import MyBookingsScreen from '@/screens/MyBookingsScreen';
import ProfileScreen from '@/screens/ProfileScreen';
import SessionsScreen from '@/screens/SessionsScreen';
import { colors } from '@/theme/colors';

const Tab = createBottomTabNavigator<AppTabParamList>();
type IconName = ComponentProps<typeof Ionicons>['name'];

const icons: Record<keyof AppTabParamList, [IconName, IconName]> = {
  Sessions: ['people', 'people-outline'],
  MyBookings: ['checkmark-circle', 'checkmark-circle-outline'],
  Profile: ['person-circle', 'person-circle-outline'],
};

export default function AppTabs() {
  const { data: bookings } = useBookings();
  const count = bookings?.length ?? 0;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        ...headerOptions,
        tabBarActiveTintColor: colors.navy,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '700' },
        tabBarBadgeStyle: { backgroundColor: colors.amber, color: colors.navy, fontWeight: '800' },
        tabBarStyle: {
          borderTopWidth: 0,
          elevation: 12,
          shadowColor: colors.navy,
          shadowOpacity: 0.08,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: -4 },
        },
        tabBarIcon: ({ focused, color, size }) => (
          <Ionicons name={icons[route.name][focused ? 0 : 1]} color={color} size={size} />
        ),
      })}
    >
      <Tab.Screen name="Sessions" component={SessionsScreen} options={{ title: 'TutorHub', tabBarLabel: 'Sessions' }} />
      <Tab.Screen
        name="MyBookings"
        component={MyBookingsScreen}
        options={{
          title: 'My Bookings',
          tabBarLabel: 'Bookings',
          tabBarBadge: count > 0 ? count : undefined,
        }}
      />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
