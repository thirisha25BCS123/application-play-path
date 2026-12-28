import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import {
  DarkTheme as NavDarkTheme,
  DefaultTheme as NavLightTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';
import { TabNavigator } from './TabNavigator';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { ForgotPasswordScreen } from '../screens/ForgotPasswordScreen';
import { ChildDashboardScreen } from '../screens/ChildDashboardScreen';
import { CategoryExplorerScreen } from '../screens/CategoryExplorerScreen';
import { RewardsScreen } from '../screens/RewardsScreen';
import { PrivacyRemindersScreen } from '../screens/PrivacyRemindersScreen';
import { ProfilesScreen } from '../screens/ProfilesScreen';
import { ActivityDetailScreen } from '../screens/ActivityDetailScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { usePlayPath } from '../context/PlayPathContext';
import { useTheme } from '../theme/ThemeContext';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const theme = useTheme();
  const { state, isLoaded } = usePlayPath();
  const baseTheme = theme.isDark ? NavDarkTheme : NavLightTheme;

  const navTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      primary: theme.colors.primary,
      background: theme.colors.background,
      card: theme.colors.surface,
      text: theme.colors.text,
      border: theme.colors.border,
    },
  };

  if (!isLoaded) {
    return (
      <View
        style={[
          styles.loading,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        initialRouteName={
          state.hasCompletedOnboarding ? 'MainTabs' : 'Onboarding'
        }
        screenOptions={{
          headerStyle: { backgroundColor: theme.colors.surface },
          headerTintColor: theme.colors.text,
          headerShadowVisible: false,
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen
          name="Onboarding"
          component={OnboardingScreen}
          options={{ headerShown: false, animation: 'fade' }}
        />
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{ title: 'Log In' }}
        />
        <Stack.Screen
          name="Register"
          component={RegisterScreen}
          options={{ title: 'Create Account' }}
        />
        <Stack.Screen
          name="ForgotPassword"
          component={ForgotPasswordScreen}
          options={{ title: 'Reset Password' }}
        />
        <Stack.Screen
          name="MainTabs"
          component={TabNavigator}
          options={{ headerShown: false, animation: 'fade' }}
        />
        <Stack.Screen
          name="ChildDashboard"
          component={ChildDashboardScreen}
          options={{ title: 'Child Garden' }}
        />
        <Stack.Screen
          name="CategoryExplorer"
          component={CategoryExplorerScreen}
          options={{ title: 'Development Garden' }}
        />
        <Stack.Screen
          name="Rewards"
          component={RewardsScreen}
          options={{ title: 'Stars & Badges' }}
        />
        <Stack.Screen
          name="PrivacyReminders"
          component={PrivacyRemindersScreen}
          options={{ title: 'Reminders & Privacy' }}
        />
        <Stack.Screen
          name="Profiles"
          component={ProfilesScreen}
          options={{ title: 'Child Profiles' }}
        />
        <Stack.Screen
          name="ActivityDetail"
          component={ActivityDetailScreen}
          options={{ title: 'Learning Activity' }}
        />
        <Stack.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ title: 'Settings' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
