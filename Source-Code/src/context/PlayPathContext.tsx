import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  CaregiverPermission,
  CaregiverRole,
  CelebrationEvent,
  ChildProfile,
  DevelopmentDomain,
  MilestoneStatus,
  PlayPathState,
  PrivacySettings,
  ReminderFrequency,
  ReminderKind,
} from '../types/models';
import { ROLE_PERMISSION_PRESETS } from '../services/privacyService';
import {
  clearPlayPathState,
  DEFAULT_STATE,
  loadPlayPathState,
  savePlayPathState,
} from '../services/storageService';
import { makeMilestoneKey } from '../services/milestoneService';
import { getActivityById, makeActivityKey } from '../services/activityService';
import { SEED_MILESTONES } from '../data/seedMilestones';
import { computeChildRewards } from '../services/rewardService';
import {
  fetchChildMilestoneRecordsFromDb,
  GardenDbSyncStatus,
  upsertMilestoneRecordToDb,
} from '../services/backend/gardenRepository';
import {
  clearOfflineDb,
  enqueueSyncMutation,
  getPendingSyncCount,
  initOfflineDb,
  loadEssentialDataFromSqlite,
  saveSnapshotToSqlite,
} from '../services/offlineDb';
import { syncStateWithBackend } from '../services/backend/syncService';
import { useConnectivityMonitor } from '../hooks/useConnectivityMonitor';
import {
  createChildRemote,
  createObservationRemote,
  deleteChildRemote,
  deleteObservationRemote,
  updateChildRemote,
  updateObservationRemote,
  upsertActivityRemote,
  upsertMilestoneRemote,
} from '../services/backend/playPathApi';

interface PlayPathContextValue {
  state: PlayPathState;
  isLoaded: boolean;
  isOnline: boolean;
  isSqliteActive: boolean;
  pendingSyncCount: number;
  lastSyncMessage: string | null;
  syncNow: () => Promise<void>;
  activeChild: ChildProfile | null;
  gardenSyncStatus: GardenDbSyncStatus | null;
  syncActiveChildGarden: () => Promise<void>;
  addChild: (
    name: string,
    dateOfBirth: string,
    avatarColor: string,
    avatarIcon?: string
  ) => void;
  updateChild: (
    childId: string,
    updates: {
      name: string;
      dateOfBirth: string;
      avatarColor: string;
      avatarIcon?: string;
    }
  ) => void;
  selectChild: (childId: string) => void;
  deleteChild: (childId: string) => void;
  setMilestoneStatus: (
    milestoneId: string,
    status: MilestoneStatus,
    note?: string,
    childIdOverride?: string
  ) => void;
  toggleActivityTried: (activityId: string, childIdOverride?: string) => void;
  toggleActivityFavorite: (activityId: string, childIdOverride?: string) => void;
  addObservation: (
    title: string,
    note: string,
    type: 'observation' | 'development_update',
    observedDate?: string,
    photoUri?: string,
    domain?: DevelopmentDomain,
    childIdOverride?: string
  ) => void;
  updateObservation: (
    observationId: string,
    updates: {
      title: string;
      note: string;
      type: 'observation' | 'development_update';
      observedDate: string;
      photoUri?: string;
      domain?: DevelopmentDomain;
    }
  ) => void;
  deleteObservation: (observationId: string) => void;
  addReminder: (
    kind: ReminderKind,
    title: string,
    scheduledDate: string,
    scheduledTime: string,
    frequency: ReminderFrequency,
    childIdOverride?: string
  ) => void;
  toggleReminder: (reminderId: string) => void;
  deleteReminder: (reminderId: string) => void;
  addCaregiver: (name: string, email: string, role: CaregiverRole) => void;
  updateCaregiver: (
    caregiverId: string,
    updates: Partial<Omit<CaregiverPermission, 'id' | 'createdAt'>>
  ) => void;
  deleteCaregiver: (caregiverId: string) => void;
  updatePrivacySettings: (updates: Partial<PrivacySettings>) => void;
  setThemeMode: (mode: 'system' | 'light' | 'dark') => void;
  setReducedMotion: (mode: 'system' | 'on' | 'off') => void;
  celebration: CelebrationEvent | null;
  triggerCelebration: (event: Omit<CelebrationEvent, 'id'>) => void;
  dismissCelebration: () => void;
  completeOnboarding: (email?: string | null) => void;
  resetOnboarding: () => void;
  resetAllData: () => Promise<void>;
}

const PlayPathContext = createContext<PlayPathContextValue | null>(null);

export function PlayPathProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PlayPathState>(DEFAULT_STATE);
  const stateRef = useRef<PlayPathState>(DEFAULT_STATE);
  const [isLoaded, setIsLoaded] = useState(false);
  const [gardenSyncStatus, setGardenSyncStatus] =
    useState<GardenDbSyncStatus | null>(null);
  const [celebration, setCelebration] = useState<CelebrationEvent | null>(null);
  const [isSqliteActive, setIsSqliteActive] = useState(false);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);
  const [lastSyncMessage, setLastSyncMessage] = useState<string | null>(null);

  const refreshPendingSyncCount = useCallback(async () => {
    const count = await getPendingSyncCount();
    setPendingSyncCount(count);
  }, []);

  const syncNow = useCallback(async () => {
    const result = await syncStateWithBackend(stateRef.current);
    setLastSyncMessage(result.message);
    await refreshPendingSyncCount();
  }, [refreshPendingSyncCount]);

  const { isOnline } = useConnectivityMonitor(() => {
    void syncNow();
  });

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const triggerCelebration = useCallback(
    (event: Omit<CelebrationEvent, 'id'>) => {
      setCelebration({ ...event, id: `cel-${Date.now()}` });
    },
    []
  );

  const dismissCelebration = useCallback(() => {
    setCelebration(null);
  }, []);

  const announceRewardsIfChanged = useCallback(
    (
      prev: PlayPathState,
      next: PlayPathState,
      childId: string,
      fallbackEvent: Omit<CelebrationEvent, 'id'> | null
    ) => {
      const prevRewards = computeChildRewards({
        childId,
        milestoneRecords: prev.milestoneRecords,
        activityRecords: prev.activityRecords,
        observations: prev.observations,
      });
      const nextRewards = computeChildRewards({
        childId,
        milestoneRecords: next.milestoneRecords,
        activityRecords: next.activityRecords,
        observations: next.observations,
      });

      const prevUnlocked = new Set(
        prevRewards.badges.filter((b) => b.unlocked).map((b) => b.id)
      );
      const newlyUnlocked = nextRewards.badges
        .filter((b) => b.unlocked && !prevUnlocked.has(b.id))
        .map((b) => b.title);

      const starsEarned = Math.max(0, nextRewards.totalStars - prevRewards.totalStars);

      if (newlyUnlocked.length > 0) {
        triggerCelebration({
          kind: 'badge',
          title:
            newlyUnlocked.length === 1
              ? `Badge Unlocked: ${newlyUnlocked[0]}!`
              : 'New Badges Unlocked!',
          message:
            fallbackEvent?.message ??
            'Amazing teamwork! Every small step helps your little one blossom.',
          starsEarned: starsEarned > 0 ? starsEarned : fallbackEvent?.starsEarned ?? 0,
          unlockedBadges: newlyUnlocked,
        });
      } else if (fallbackEvent) {
        triggerCelebration({
          ...fallbackEvent,
          starsEarned: starsEarned > 0 ? starsEarned : fallbackEvent.starsEarned,
        });
      }
    },
    [triggerCelebration]
  );

  useEffect(() => {
    let mounted = true;
    (async () => {
      const [loaded, sqliteReady] = await Promise.all([
        loadPlayPathState(),
        initOfflineDb(),
      ]);
      let hydrated = loaded;
      if (sqliteReady) {
        const sqliteData = await loadEssentialDataFromSqlite();
        if (sqliteData && sqliteData.children.length > 0) {
          hydrated = {
            ...loaded,
            children:
              loaded.children.length > 0
                ? loaded.children
                : sqliteData.children,
            milestoneRecords: {
              ...sqliteData.milestoneRecords,
              ...loaded.milestoneRecords,
            },
            observations:
              loaded.observations.length > 0
                ? loaded.observations
                : sqliteData.observations,
          };
        }
      }
      if (mounted) {
        setIsSqliteActive(sqliteReady);
        stateRef.current = hydrated;
        setState(hydrated);
        setIsLoaded(true);
        void refreshPendingSyncCount();
      }
    })();
    return () => {
      mounted = false;
    };
  }, [refreshPendingSyncCount]);

  const persist = useCallback((updater: (prev: PlayPathState) => PlayPathState) => {
    setState((prev) => {
      const next = updater(prev);
      stateRef.current = next;
      void savePlayPathState(next);
      void saveSnapshotToSqlite(next);
      return next;
    });
  }, []);

  const addChild = useCallback(
    (
      name: string,
      dateOfBirth: string,
      avatarColor: string,
      avatarIcon?: string
    ) => {
      const newChild: ChildProfile = {
        id: `child-${Date.now()}`,
        name: name.trim(),
        dateOfBirth: dateOfBirth.trim(),
        avatarColor,
        avatarIcon,
        createdAt: new Date().toISOString(),
      };
      persist((prev) => ({
        ...prev,
        children: [...prev.children, newChild],
        activeChildId: newChild.id,
      }));
      void createChildRemote(newChild);
    },
    [persist]
  );

  const updateChild = useCallback(
    (
      childId: string,
      updates: {
        name: string;
        dateOfBirth: string;
        avatarColor: string;
        avatarIcon?: string;
      }
    ) => {
      persist((prev) => ({
        ...prev,
        children: prev.children.map((child) =>
          child.id === childId
            ? {
                ...child,
                name: updates.name.trim(),
                dateOfBirth: updates.dateOfBirth.trim(),
                avatarColor: updates.avatarColor,
                avatarIcon: updates.avatarIcon,
              }
            : child
        ),
      }));
      void updateChildRemote(childId, updates);
    },
    [persist]
  );

  const selectChild = useCallback(
    (childId: string) => {
      persist((prev) => ({ ...prev, activeChildId: childId }));
    },
    [persist]
  );

  const deleteChild = useCallback(
    (childId: string) => {
      persist((prev) => {
        const remaining = prev.children.filter((c) => c.id !== childId);
        const activeChildId =
          prev.activeChildId === childId
            ? remaining[0]?.id ?? null
            : prev.activeChildId;

        const prefix = `${childId}:`;
        const milestoneRecords = Object.fromEntries(
          Object.entries(prev.milestoneRecords).filter(
            ([key]) => !key.startsWith(prefix)
          )
        );
        const activityRecords = Object.fromEntries(
          Object.entries(prev.activityRecords).filter(
            ([key]) => !key.startsWith(prefix)
          )
        );
        const observations = prev.observations.filter(
          (o) => o.childId !== childId
        );
        const reminders = prev.reminders.filter((r) => r.childId !== childId);

        return {
          ...prev,
          children: remaining,
          activeChildId,
          milestoneRecords,
          activityRecords,
          observations,
          reminders,
        };
      });
      void deleteChildRemote(childId);
    },
    [persist]
  );

  const setMilestoneStatus = useCallback(
    (
      milestoneId: string,
      status: MilestoneStatus,
      note?: string,
      childIdOverride?: string
    ) => {
      const prev = stateRef.current;
      const targetChildId = childIdOverride ?? prev.activeChildId;
      if (!targetChildId) return;

      const key = makeMilestoneKey(targetChildId, milestoneId);
      const existing = prev.milestoneRecords[key];
      const nowIso = new Date().toISOString();
      const prevHistory = existing?.history ?? [];
      const nextHistory = [
        {
          status,
          timestamp: nowIso,
          note: note !== undefined ? note : existing?.note,
        },
        ...prevHistory,
      ].slice(0, 25);

      const nextRecord = {
        childId: targetChildId,
        milestoneId,
        status,
        achievedDate:
          status === 'achieved'
            ? nowIso.slice(0, 10)
            : existing?.achievedDate,
        note: note !== undefined ? note : existing?.note,
        updatedAt: nowIso,
        history: nextHistory,
      };
      const next: PlayPathState = {
        ...prev,
        milestoneRecords: {
          ...prev.milestoneRecords,
          [key]: nextRecord,
        },
      };

      stateRef.current = next;
      setState(next);
      void savePlayPathState(next);
      void saveSnapshotToSqlite(next);
      void upsertMilestoneRecordToDb(nextRecord);
      const milestoneMeta = SEED_MILESTONES.find((m) => m.id === milestoneId);
      if (isOnline) {
        void upsertMilestoneRemote({
          childId: targetChildId,
          milestoneId,
          status,
          domain: milestoneMeta?.domain,
          title: milestoneMeta?.title,
          note: nextRecord.note,
        });
      } else {
        void enqueueSyncMutation('milestone', key, 'upsert', nextRecord).then(
          () => refreshPendingSyncCount()
        );
      }

      if (existing?.status !== status && (status === 'achieved' || status === 'emerging')) {
        const milestone = SEED_MILESTONES.find((m) => m.id === milestoneId);
        const childName =
          prev.children.find((c) => c.id === targetChildId)?.name ?? 'Your child';
        announceRewardsIfChanged(prev, next, targetChildId, {
          kind: 'milestone',
          title:
            status === 'achieved'
              ? 'A New Flower Bloomed!'
              : 'A Little Sprout Is Growing!',
          message:
            status === 'achieved'
              ? `${childName} achieved "${milestone?.title ?? 'a milestone'}". Wonderful progress!`
              : `${childName} is making progress on "${milestone?.title ?? 'a milestone'}". Keep encouraging!`,
          starsEarned: status === 'achieved' ? 10 : 5,
        });
      }
    },
    [announceRewardsIfChanged]
  );

  const syncActiveChildGarden = useCallback(async () => {
    if (!state.activeChildId) {
      setGardenSyncStatus(null);
      return;
    }
    const result = await fetchChildMilestoneRecordsFromDb(
      state.activeChildId,
      state.milestoneRecords
    );
    setGardenSyncStatus(result.syncStatus);
    if (result.syncStatus.source === 'supabase') {
      persist((prev) => ({
        ...prev,
        milestoneRecords: result.records,
      }));
    }
  }, [state.activeChildId, state.milestoneRecords, persist]);

  useEffect(() => {
    if (isLoaded && state.activeChildId) {
      void syncActiveChildGarden();
    } else if (!state.activeChildId) {
      setGardenSyncStatus(null);
    }
  }, [isLoaded, state.activeChildId]);

  const toggleActivityTried = useCallback(
    (activityId: string, childIdOverride?: string) => {
      const prev = stateRef.current;
      const targetChildId = childIdOverride ?? prev.activeChildId;
      if (!targetChildId) return;

      const key = makeActivityKey(targetChildId, activityId);
      const existing = prev.activityRecords[key];
      const nextTried = !existing?.isTried;
      const next: PlayPathState = {
        ...prev,
        activityRecords: {
          ...prev.activityRecords,
          [key]: {
            childId: targetChildId,
            activityId,
            isTried: nextTried,
            isFavorite: existing?.isFavorite ?? false,
            lastTriedAt: nextTried ? new Date().toISOString() : undefined,
          },
        },
      };

      stateRef.current = next;
      setState(next);
      void savePlayPathState(next);
      const actMeta = getActivityById(activityId);
      void upsertActivityRemote({
        childId: targetChildId,
        activityId,
        isTried: nextTried,
        isFavorite: existing?.isFavorite ?? false,
        durationMinutes: actMeta?.durationMinutes,
        domain: actMeta?.domain,
        title: actMeta?.title,
      });

      if (nextTried) {
        const activity = getActivityById(activityId);
        const childName =
          prev.children.find((c) => c.id === targetChildId)?.name ?? 'Your child';
        announceRewardsIfChanged(prev, next, targetChildId, {
          kind: 'activity',
          title: 'Way to Play & Learn!',
          message: `You and ${childName} completed "${activity?.title ?? 'a learning activity'}".`,
          starsEarned: 5,
        });
      }
    },
    [announceRewardsIfChanged]
  );

  const toggleActivityFavorite = useCallback(
    (activityId: string, childIdOverride?: string) => {
      const prev = stateRef.current;
      const targetChildId = childIdOverride ?? prev.activeChildId;
      if (!targetChildId) return;
      const key = makeActivityKey(targetChildId, activityId);
      const existing = prev.activityRecords[key];
      const nextFav = !existing?.isFavorite;
      const next: PlayPathState = {
        ...prev,
        activityRecords: {
          ...prev.activityRecords,
          [key]: {
            childId: targetChildId,
            activityId,
            isTried: existing?.isTried ?? false,
            isFavorite: nextFav,
            lastTriedAt: existing?.lastTriedAt,
          },
        },
      };
      stateRef.current = next;
      setState(next);
      void savePlayPathState(next);
      const actMeta = getActivityById(activityId);
      void upsertActivityRemote({
        childId: targetChildId,
        activityId,
        isTried: existing?.isTried ?? false,
        isFavorite: nextFav,
        durationMinutes: actMeta?.durationMinutes,
        domain: actMeta?.domain,
        title: actMeta?.title,
      });
    },
    []
  );

  const addObservation = useCallback(
    (
      title: string,
      note: string,
      type: 'observation' | 'development_update',
      observedDate?: string,
      photoUri?: string,
      domain?: DevelopmentDomain,
      childIdOverride?: string
    ) => {
      const prev = stateRef.current;
      const targetChildId = childIdOverride ?? prev.activeChildId;
      if (!targetChildId) return;
      const nowIso = new Date().toISOString();
      const newObservation = {
        id: `obs-${Date.now()}`,
        childId: targetChildId,
        type,
        title: title.trim(),
        note: note.trim(),
        observedDate: observedDate?.trim() || nowIso.slice(0, 10),
        photoUri,
        domain,
        createdAt: nowIso,
      };
      const next: PlayPathState = {
        ...prev,
        observations: [newObservation, ...prev.observations],
      };

      stateRef.current = next;
      setState(next);
      void savePlayPathState(next);
      void saveSnapshotToSqlite(next);
      void createObservationRemote(newObservation);
      if (!isOnline) {
        void enqueueSyncMutation(
          'observation',
          newObservation.id,
          'upsert',
          newObservation
        ).then(() => refreshPendingSyncCount());
      }

      announceRewardsIfChanged(prev, next, targetChildId, null);
    },
    [announceRewardsIfChanged]
  );

  const updateObservation = useCallback(
    (
      observationId: string,
      updates: {
        title: string;
        note: string;
        type: 'observation' | 'development_update';
        observedDate: string;
        photoUri?: string;
        domain?: DevelopmentDomain;
      }
    ) => {
      const existingObs = stateRef.current.observations.find(
        (o) => o.id === observationId
      );
      persist((prev) => ({
        ...prev,
        observations: prev.observations.map((obs) =>
          obs.id === observationId
            ? {
                ...obs,
                title: updates.title.trim(),
                note: updates.note.trim(),
                type: updates.type,
                observedDate: updates.observedDate.trim(),
                photoUri: updates.photoUri,
                domain: updates.domain,
                updatedAt: new Date().toISOString(),
              }
            : obs
        ),
      }));
      if (existingObs) {
        void updateObservationRemote(existingObs.childId, observationId, updates);
      }
    },
    [persist]
  );

  const deleteObservation = useCallback(
    (observationId: string) => {
      const existingObs = stateRef.current.observations.find(
        (o) => o.id === observationId
      );
      persist((prev) => ({
        ...prev,
        observations: prev.observations.filter((o) => o.id !== observationId),
      }));
      if (existingObs) {
        void deleteObservationRemote(existingObs.childId, observationId);
      }
    },
    [persist]
  );

  const addReminder = useCallback(
    (
      kind: ReminderKind,
      title: string,
      scheduledDate: string,
      scheduledTime: string,
      frequency: ReminderFrequency,
      childIdOverride?: string
    ) => {
      persist((prev) => {
        const targetChildId = childIdOverride ?? prev.activeChildId;
        if (!targetChildId) return prev;
        return {
          ...prev,
          reminders: [
            {
              id: `rem-${Date.now()}`,
              childId: targetChildId,
              kind,
              title: title.trim(),
              scheduledDate: scheduledDate.trim(),
              scheduledTime: scheduledTime.trim(),
              frequency,
              enabled: true,
              createdAt: new Date().toISOString(),
            },
            ...prev.reminders,
          ],
        };
      });
    },
    [persist]
  );

  const toggleReminder = useCallback(
    (reminderId: string) => {
      persist((prev) => ({
        ...prev,
        reminders: prev.reminders.map((r) =>
          r.id === reminderId ? { ...r, enabled: !r.enabled } : r
        ),
      }));
    },
    [persist]
  );

  const deleteReminder = useCallback(
    (reminderId: string) => {
      persist((prev) => ({
        ...prev,
        reminders: prev.reminders.filter((r) => r.id !== reminderId),
      }));
    },
    [persist]
  );

  const addCaregiver = useCallback(
    (name: string, email: string, role: CaregiverRole) => {
      const preset = ROLE_PERMISSION_PRESETS[role];
      persist((prev) => ({
        ...prev,
        caregivers: [
          {
            id: `cg-${Date.now()}`,
            name: name.trim(),
            email: email.trim().toLowerCase(),
            role,
            canViewReports: preset.canViewReports,
            canEditMilestones: preset.canEditMilestones,
            canAddObservations: preset.canAddObservations,
            canViewPhotos: preset.canViewPhotos,
            createdAt: new Date().toISOString(),
          },
          ...prev.caregivers,
        ],
      }));
    },
    [persist]
  );

  const updateCaregiver = useCallback(
    (
      caregiverId: string,
      updates: Partial<Omit<CaregiverPermission, 'id' | 'createdAt'>>
    ) => {
      persist((prev) => ({
        ...prev,
        caregivers: prev.caregivers.map((cg) =>
          cg.id === caregiverId ? { ...cg, ...updates } : cg
        ),
      }));
    },
    [persist]
  );

  const deleteCaregiver = useCallback(
    (caregiverId: string) => {
      persist((prev) => ({
        ...prev,
        caregivers: prev.caregivers.filter((cg) => cg.id !== caregiverId),
      }));
    },
    [persist]
  );

  const updatePrivacySettings = useCallback(
    (updates: Partial<PrivacySettings>) => {
      persist((prev) => ({
        ...prev,
        privacySettings: {
          ...prev.privacySettings,
          ...updates,
        },
      }));
    },
    [persist]
  );

  const setThemeMode = useCallback(
    (themeMode: 'system' | 'light' | 'dark') => {
      persist((prev) => ({ ...prev, themeMode }));
    },
    [persist]
  );

  const setReducedMotion = useCallback(
    (reducedMotion: 'system' | 'on' | 'off') => {
      persist((prev) => ({ ...prev, reducedMotion }));
    },
    [persist]
  );

  const completeOnboarding = useCallback(
    (email?: string | null) => {
      persist((prev) => ({
        ...prev,
        hasCompletedOnboarding: true,
        userEmail: email !== undefined ? email : prev.userEmail,
      }));
    },
    [persist]
  );

  const resetOnboarding = useCallback(() => {
    persist((prev) => ({ ...prev, hasCompletedOnboarding: false }));
  }, [persist]);

  const resetAllData = useCallback(async () => {
    await Promise.all([clearPlayPathState(), clearOfflineDb()]);
    stateRef.current = DEFAULT_STATE;
    setState(DEFAULT_STATE);
    setPendingSyncCount(0);
    setLastSyncMessage(null);
  }, []);

  const activeChild = useMemo(
    () => state.children.find((c) => c.id === state.activeChildId) ?? null,
    [state.children, state.activeChildId]
  );

  const value = useMemo<PlayPathContextValue>(
    () => ({
      state,
      isLoaded,
      isOnline,
      isSqliteActive,
      pendingSyncCount,
      lastSyncMessage,
      syncNow,
      activeChild,
      gardenSyncStatus,
      syncActiveChildGarden,
      addChild,
      updateChild,
      selectChild,
      deleteChild,
      setMilestoneStatus,
      toggleActivityTried,
      toggleActivityFavorite,
      addObservation,
      updateObservation,
      deleteObservation,
      addReminder,
      toggleReminder,
      deleteReminder,
      addCaregiver,
      updateCaregiver,
      deleteCaregiver,
      updatePrivacySettings,
      setThemeMode,
      setReducedMotion,
      celebration,
      triggerCelebration,
      dismissCelebration,
      completeOnboarding,
      resetOnboarding,
      resetAllData,
    }),
    [
      state,
      isLoaded,
      isOnline,
      isSqliteActive,
      pendingSyncCount,
      lastSyncMessage,
      syncNow,
      activeChild,
      gardenSyncStatus,
      syncActiveChildGarden,
      addChild,
      updateChild,
      selectChild,
      deleteChild,
      setMilestoneStatus,
      toggleActivityTried,
      toggleActivityFavorite,
      addObservation,
      updateObservation,
      deleteObservation,
      addReminder,
      toggleReminder,
      deleteReminder,
      addCaregiver,
      updateCaregiver,
      deleteCaregiver,
      updatePrivacySettings,
      setThemeMode,
      setReducedMotion,
      celebration,
      triggerCelebration,
      dismissCelebration,
      completeOnboarding,
      resetOnboarding,
      resetAllData,
    ]
  );

  return (
    <PlayPathContext.Provider value={value}>
      {children}
    </PlayPathContext.Provider>
  );
}

export function usePlayPath(): PlayPathContextValue {
  const ctx = useContext(PlayPathContext);
  if (!ctx) throw new Error('usePlayPath must be used inside PlayPathProvider');
  return ctx;
}
