import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  ChildProfile,
  DevelopmentDomain,
  MilestoneStatus,
  PlayPathState,
} from '../types/models';
import {
  clearPlayPathState,
  DEFAULT_STATE,
  loadPlayPathState,
  savePlayPathState,
} from '../services/storageService';
import { makeMilestoneKey } from '../services/milestoneService';
import { makeActivityKey } from '../services/activityService';
import {
  fetchChildMilestoneRecordsFromDb,
  GardenDbSyncStatus,
  upsertMilestoneRecordToDb,
} from '../services/backend/gardenRepository';

interface PlayPathContextValue {
  state: PlayPathState;
  isLoaded: boolean;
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
  setThemeMode: (mode: 'system' | 'light' | 'dark') => void;
  completeOnboarding: (email?: string | null) => void;
  resetOnboarding: () => void;
  resetAllData: () => Promise<void>;
}

const PlayPathContext = createContext<PlayPathContextValue | null>(null);

export function PlayPathProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PlayPathState>(DEFAULT_STATE);
  const [isLoaded, setIsLoaded] = useState(false);
  const [gardenSyncStatus, setGardenSyncStatus] =
    useState<GardenDbSyncStatus | null>(null);

  useEffect(() => {
    let mounted = true;
    loadPlayPathState().then((loaded) => {
      if (mounted) {
        setState(loaded);
        setIsLoaded(true);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const persist = useCallback((updater: (prev: PlayPathState) => PlayPathState) => {
    setState((prev) => {
      const next = updater(prev);
      void savePlayPathState(next);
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

        return {
          ...prev,
          children: remaining,
          activeChildId,
          milestoneRecords,
          activityRecords,
          observations,
        };
      });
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
      persist((prev) => {
        const targetChildId = childIdOverride ?? prev.activeChildId;
        if (!targetChildId) return prev;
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
        void upsertMilestoneRecordToDb(nextRecord);
        return {
          ...prev,
          milestoneRecords: {
            ...prev.milestoneRecords,
            [key]: nextRecord,
          },
        };
      });
    },
    [persist]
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
      persist((prev) => {
        const targetChildId = childIdOverride ?? prev.activeChildId;
        if (!targetChildId) return prev;
        const key = makeActivityKey(targetChildId, activityId);
        const existing = prev.activityRecords[key];
        const nextTried = !existing?.isTried;
        return {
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
      });
    },
    [persist]
  );

  const toggleActivityFavorite = useCallback(
    (activityId: string, childIdOverride?: string) => {
      persist((prev) => {
        const targetChildId = childIdOverride ?? prev.activeChildId;
        if (!targetChildId) return prev;
        const key = makeActivityKey(targetChildId, activityId);
        const existing = prev.activityRecords[key];
        return {
          ...prev,
          activityRecords: {
            ...prev.activityRecords,
            [key]: {
              childId: targetChildId,
              activityId,
              isTried: existing?.isTried ?? false,
              isFavorite: !existing?.isFavorite,
              lastTriedAt: existing?.lastTriedAt,
            },
          },
        };
      });
    },
    [persist]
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
      persist((prev) => {
        const targetChildId = childIdOverride ?? prev.activeChildId;
        if (!targetChildId) return prev;
        const nowIso = new Date().toISOString();
        return {
          ...prev,
          observations: [
            {
              id: `obs-${Date.now()}`,
              childId: targetChildId,
              type,
              title: title.trim(),
              note: note.trim(),
              observedDate: observedDate?.trim() || nowIso.slice(0, 10),
              photoUri,
              domain,
              createdAt: nowIso,
            },
            ...prev.observations,
          ],
        };
      });
    },
    [persist]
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
    },
    [persist]
  );

  const deleteObservation = useCallback(
    (observationId: string) => {
      persist((prev) => ({
        ...prev,
        observations: prev.observations.filter((o) => o.id !== observationId),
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
    await clearPlayPathState();
    setState(DEFAULT_STATE);
  }, []);

  const activeChild = useMemo(
    () => state.children.find((c) => c.id === state.activeChildId) ?? null,
    [state.children, state.activeChildId]
  );

  const value = useMemo<PlayPathContextValue>(
    () => ({
      state,
      isLoaded,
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
      setThemeMode,
      completeOnboarding,
      resetOnboarding,
      resetAllData,
    }),
    [
      state,
      isLoaded,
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
      setThemeMode,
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
