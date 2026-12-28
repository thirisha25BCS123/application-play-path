export type TabParamList = {
  HomeTab: undefined;
  MilestonesTab: undefined;
  ActivitiesTab: undefined;
  ReportsTab: undefined;
};

export type RootStackParamList = {
  Onboarding: undefined;
  Login: undefined;
  Register: undefined;
  MainTabs: undefined;
  Profiles: undefined;
  ActivityDetail: { activityId: string };
  Settings: undefined;
};
