import AsyncStorage from '@react-native-async-storage/async-storage';
import { PlayPathState } from '../types/models';
import { DEFAULT_PRIVACY_SETTINGS } from './privacyService';

const STORAGE_KEY = 'playpath.state.v1';

export const DEFAULT_STATE: PlayPathState = {
  children: [],
  activeChildId: null,
  milestoneRecords: {},
  activityRecords: {},
  observations: [],
  reminders: [],
  caregivers: [],
  privacySettings: DEFAULT_PRIVACY_SETTINGS,
  themeMode: 'system',
  reducedMotion: 'system',
  hasCompletedOnboarding: false,
  userEmail: null,
};

export async function loadPlayPathState(): Promise<PlayPathState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PlayPathState>;
    return {
      children: Array.isArray(parsed.children) ? parsed.children : [],
      activeChildId: parsed.activeChildId ?? null,
      milestoneRecords: parsed.milestoneRecords ?? {},
      activityRecords: parsed.activityRecords ?? {},
      observations: Array.isArray(parsed.observations) ? parsed.observations : [],
      reminders: Array.isArray(parsed.reminders) ? parsed.reminders : [],
      caregivers: Array.isArray(parsed.caregivers) ? parsed.caregivers : [],
      privacySettings: {
        ...DEFAULT_PRIVACY_SETTINGS,
        ...(parsed.privacySettings ?? {}),
      },
      themeMode:
        parsed.themeMode === 'light' || parsed.themeMode === 'dark'
          ? parsed.themeMode
          : 'system',
      reducedMotion:
        parsed.reducedMotion === 'on' || parsed.reducedMotion === 'off'
          ? parsed.reducedMotion
          : 'system',
      hasCompletedOnboarding: Boolean(parsed.hasCompletedOnboarding),
      userEmail: typeof parsed.userEmail === 'string' ? parsed.userEmail : null,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export async function savePlayPathState(state: PlayPathState): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export async function clearPlayPathState(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEY);
}
