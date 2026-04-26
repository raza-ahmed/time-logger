import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

import HomeScreen from './src/screens/HomeScreen';
import LogScreen from './src/screens/LogScreen';
import StatsScreen from './src/screens/StatsScreen';
import GoalScreen from './src/screens/GoalScreen';
import { RootTabParamList } from './src/types';
import { Colors } from './src/theme/colors';

const Tab = createBottomTabNavigator<RootTabParamList>();

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const TAB_ICONS: Record<
  string,
  { active: IoniconName; inactive: IoniconName }
> = {
  Home: { active: 'home', inactive: 'home-outline' },
  Log: { active: 'add-circle', inactive: 'add-circle-outline' },
  Stats: { active: 'bar-chart', inactive: 'bar-chart-outline' },
  Goal: { active: 'flag', inactive: 'flag-outline' },
};

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerShown: false,
            tabBarStyle: {
              backgroundColor: Colors.bgPrimary,
              borderTopColor: Colors.bgTertiary,
              borderTopWidth: 1,
              paddingBottom: 8,
              paddingTop: 6,
              height: 64,
            },
            tabBarActiveTintColor: Colors.accent,
            tabBarInactiveTintColor: Colors.textMuted,
            tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
            tabBarIcon: ({ focused, color, size }) => {
              const icons = TAB_ICONS[route.name];
              const name = focused ? icons.active : icons.inactive;
              return <Ionicons name={name} size={size} color={color} />;
            },
          })}
        >
          <Tab.Screen
            name="Home"
            component={HomeScreen}
            options={{ tabBarLabel: 'Dashboard' }}
          />
          <Tab.Screen
            name="Log"
            component={LogScreen}
            options={{ tabBarLabel: 'Log' }}
          />
          <Tab.Screen
            name="Stats"
            component={StatsScreen}
            options={{ tabBarLabel: 'Stats' }}
          />
          <Tab.Screen
            name="Goal"
            component={GoalScreen}
            options={{ tabBarLabel: 'Goal' }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
