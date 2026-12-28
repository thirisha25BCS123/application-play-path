import { DevelopmentDomain } from '../types/models';

export type TabParamList = {
  HomeTab: undefined;
  MilestonesTab: undefined;
  TimelineTab: undefined;
  ActivitiesTab: undefined;
  ReportsTab: undefined;
};

export type RootStackParamList = {
  Onboarding: undefined;
  Login: undefined;
  Register: undefined;
  ForgotPassword: { initialEmail?: string } | undefined;
  MainTabs: undefined;
  ChildDashboard: { childId?: string } | undefined;
  CategoryExplorer: { domain: DevelopmentDomain };
  Rewards: undefined;
  PrivacyReminders: undefined;
  Profiles: undefined;
  ActivityDetail: { activityId: string };
  Settings: undefined;
};
