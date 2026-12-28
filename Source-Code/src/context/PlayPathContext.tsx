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

interface PlayPathContextValue {
  state: PlayPathState;
  isLoaded: boolean;
  activeChild: ChildProfile | null;
  addChild: (name: string, dateOfBirth: string, avatarColor: string) => void;
  selectChild: (childId: string) => void;
  deleteChild: (childId: string) => void;
  setMilestoneStatus: (
    milestoneId: string,
    status: MilestoneStatus,
    note?: string
  ) => void;
  toggleActivityTried: (activityId: string) => void;
  toggleActivityFavorite: (activityId: string) => void;
  setThemeMode: (mode: 'system' | 'light' | 'dark') => void;
  completeOnboarding: (email?: string | null) => void;
  resetOnboarding: () => void;
  resetAllData: () => Promise<void>;
}

const PlayPathContext = createContext<PlayPathContextValue | null>(null);

export function PlayPathProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PlayPathState>(DEFAULT_STATE);
  const [isLoaded, setIsLoaded] = useState(false);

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
    (name: string, dateOfBirth: string, avatarColor: string) => {
      const newChild: ChildProfile = {
        id: `child-${Date.now()}`,
        name: name.trim(),
        dateOfBirth: dateOfBirth.trim(),
        avatarColor,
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
        return { ...prev, children: remaining, activeChildId };
      });
    },
    [persist]
  );

  const setMilestoneStatus = useCallback(
    (milestoneId: string, status: MilestoneStatus, note?: string) => {
      persist((prev) => {
        if (!prev.activeChildId) return prev;
        const key = makeMilestoneKey(prev.activeChildId, milestoneId);
        const existing = prev.milestoneRecords[key];
        return {
          ...prev,
          milestoneRecords: {
            ...prev.milestoneRecords,
            [key]: {
              childId: prev.activeChildId,
              milestoneId,
              status,
              achievedDate:
                status === 'achieved'
                  ? new Date().toISOString().slice(0, 10)
                  : existing?.achievedDate,
              note: note !== undefined ? note : existing?.note,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [persist]
  );

  const toggleActivityTried = useCallback(
    (activityId: string) => {
      persist((prev) => {
        if (!prev.activeChildId) return prev;
        const key = makeActivityKey(prev.activeChildId, activityId);
        const existing = prev.activityRecords[key];
        const nextTried = !existing?.isTried;
        return {
          ...prev,
          activityRecords: {
            ...prev.activityRecords,
            [key]: {
              childId: prev.activeChildId,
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
    (activityId: string) => {
      persist((prev) => {
        if (!prev.activeChildId) return prev;
        const key = makeActivityKey(prev.activeChildId, activityId);
        const existing = prev.activityRecords[key];
        return {
          ...prev,
          activityRecords: {
            ...prev.activityRecords,
            [key]: {
              childId: prev.activeChildId,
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
      addChild,
      selectChild,
      deleteChild,
      setMilestoneStatus,
      toggleActivityTried,
      toggleActivityFavorite,
      setThemeMode,
      completeOnboarding,
      resetOnboarding,
      resetAllData,
    }),
    [
      state,
      isLoaded,
      activeChild,
      addChild,
      selectChild,
      deleteChild,
      setMilestoneStatus,
      toggleActivityTried,
      toggleActivityFavorite,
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
