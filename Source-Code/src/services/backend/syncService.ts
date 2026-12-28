import { PlayPathState } from '../../types/models';
import { apiRequest, checkBackendHealth } from './apiClient';
import { supabaseConfig } from './supabaseClient';

export interface SyncResult {
  synced: boolean;
  mode: 'offline' | 'fastapi';
  message: string;
}

/**
 * Offline-first sync adapter.
 * Always keeps local AsyncStorage as the source of truth; pushes snapshots
 * to the FastAPI backend only when configured and reachable.
 */
export async function syncStateWithBackend(
  state: PlayPathState
): Promise<SyncResult> {
  const reachable = await checkBackendHealth();
  if (!reachable) {
    return {
      synced: false,
      mode: 'offline',
      message: supabaseConfig.isConfigured
        ? 'Backend offline — changes saved locally on this device.'
        : 'Running in offline-first local mode.',
    };
  }

  await apiRequest('/api/v1/sync', {
    method: 'POST',
    body: JSON.stringify(state),
  });

  return {
    synced: true,
    mode: 'fastapi',
    message: 'Synced with FastAPI backend.',
  };
}
