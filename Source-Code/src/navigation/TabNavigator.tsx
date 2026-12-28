import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { TabParamList } from './types';
import { HomeScreen } from '../screens/HomeScreen';
import { MilestonesScreen } from '../screens/MilestonesScreen';
import { TimelineScreen } from '../screens/TimelineScreen';
import { ActivitiesScreen } from '../screens/ActivitiesScreen';
import { ReportsScreen } from '../screens/ReportsScreen';
import { useTheme } from '../theme/ThemeContext';

const Tab = createBottomTabNavigator<TabParamList>();

export function TabNavigator() {
  const theme = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
        },
        tabBarIcon: ({ color, size, focused }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home-outline';
          if (route.name === 'HomeTab') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'MilestonesTab') {
            iconName = focused ? 'checkbox' : 'checkbox-outline';
          } else if (route.name === 'TimelineTab') {
            iconName = focused ? 'time' : 'time-outline';
          } else if (route.name === 'ActivitiesTab') {
            iconName = focused ? 'color-palette' : 'color-palette-outline';
          } else if (route.name === 'ReportsTab') {
            iconName = focused ? 'bar-chart' : 'bar-chart-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeScreen} options={{ title: 'Home' }} />
      <Tab.Screen
        name="MilestonesTab"
        component={MilestonesScreen}
        options={{ title: 'Milestones' }}
      />
      <Tab.Screen
        name="TimelineTab"
        component={TimelineScreen}
        options={{ title: 'Timeline' }}
      />
      <Tab.Screen
        name="ActivitiesTab"
        component={ActivitiesScreen}
        options={{ title: 'Activities' }}
      />
      <Tab.Screen
        name="ReportsTab"
        component={ReportsScreen}
        options={{ title: 'Reports' }}
      />
    </Tab.Navigator>
  );
}
