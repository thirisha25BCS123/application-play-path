import { PlayPathState } from '../../types/models';
import { clearSyncQueue, getPendingSyncCount } from '../offlineDb';
import { apiRequest, checkBackendHealth } from './apiClient';
import { supabaseConfig } from './supabaseClient';

export interface SyncResult {
  synced: boolean;
  mode: 'offline' | 'fastapi';
  flushedQueueCount: number;
  message: string;
  syncedAt?: string;
}

/**
 * Offline-first sync adapter.
 * Keeps local SQLite + AsyncStorage as the source of truth, and flushes
 * queued changes to the FastAPI backend whenever connectivity returns.
 */
export async function syncStateWithBackend(
  state: PlayPathState
): Promise<SyncResult> {
  const pendingCount = await getPendingSyncCount();
  const reachable = await checkBackendHealth();

  if (!reachable) {
    return {
      synced: false,
      mode: 'offline',
      flushedQueueCount: 0,
      message: supabaseConfig.isConfigured
        ? `Offline — ${pendingCount} change(s) queued locally in SQLite.`
        : `Offline-first mode — ${pendingCount} local change(s) stored safely.`,
    };
  }

  await apiRequest('/api/v1/sync', {
    method: 'POST',
    body: JSON.stringify({
      children: state.children,
      milestoneRecords: state.milestoneRecords,
      activityRecords: state.activityRecords,
      observations: state.observations,
    }),
  });

  await clearSyncQueue();
  const syncedAt = new Date().toISOString();

  return {
    synced: true,
    mode: 'fastapi',
    flushedQueueCount: pendingCount,
    syncedAt,
    message:
      pendingCount > 0
        ? `Synced ${pendingCount} queued change(s) with backend.`
        : 'All offline data is up to date with backend.',
  };
}
