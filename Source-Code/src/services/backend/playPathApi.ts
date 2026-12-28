import {
  ChildProfile,
  DevelopmentDomain,
  MilestoneStatus,
  ParentObservation,
} from '../../types/models';
import { apiRequest } from './apiClient';

/**
 * Typed REST client connecting all PlayPath frontend modules to the
 * FastAPI backend with automatic Supabase Bearer JWT authentication.
 * Calls safely swallow network failures when running offline-first.
 */

export async function verifyCurrentAuthToken() {
  return apiRequest<{
    user_id: string;
    email: string | null;
    role: string;
    auth_mode: 'supabase' | 'dev_guest';
  }>('/api/v1/auth/me');
}

// ---------- Children ----------

export async function createChildRemote(child: ChildProfile): Promise<void> {
  try {
    await apiRequest('/api/v1/children', {
      method: 'POST',
      body: JSON.stringify({
        name: child.name,
        date_of_birth: child.dateOfBirth,
        avatar_color: child.avatarColor,
        avatar_icon: child.avatarIcon ?? null,
      }),
    });
  } catch {
    // Offline-first fallback: local AsyncStorage remains authoritative.
  }
}

export async function updateChildRemote(
  childId: string,
  updates: {
    name: string;
    dateOfBirth: string;
    avatarColor: string;
    avatarIcon?: string;
  }
): Promise<void> {
  try {
    await apiRequest(`/api/v1/children/${encodeURIComponent(childId)}`, {
      method: 'PUT',
      body: JSON.stringify({
        name: updates.name,
        date_of_birth: updates.dateOfBirth,
        avatar_color: updates.avatarColor,
        avatar_icon: updates.avatarIcon ?? null,
      }),
    });
  } catch {
    // Offline-first fallback
  }
}

export async function deleteChildRemote(childId: string): Promise<void> {
  try {
    await apiRequest(`/api/v1/children/${encodeURIComponent(childId)}`, {
      method: 'DELETE',
    });
  } catch {
    // Offline-first fallback
  }
}

// ---------- Milestones ----------

export async function upsertMilestoneRemote(options: {
  childId: string;
  milestoneId: string;
  status: MilestoneStatus;
  domain?: DevelopmentDomain;
  title?: string;
  note?: string;
}): Promise<void> {
  try {
    await apiRequest(
      `/api/v1/children/${encodeURIComponent(options.childId)}/milestones/${encodeURIComponent(options.milestoneId)}`,
      {
        method: 'PUT',
        body: JSON.stringify({
          status: options.status,
          domain: options.domain ?? null,
          title: options.title ?? null,
          note: options.note ?? null,
        }),
      }
    );
  } catch {
    // Offline-first fallback
  }
}

// ---------- Observations ----------

export async function createObservationRemote(
  obs: ParentObservation
): Promise<void> {
  try {
    await apiRequest(
      `/api/v1/children/${encodeURIComponent(obs.childId)}/observations`,
      {
        method: 'POST',
        body: JSON.stringify({
          type: obs.type,
          title: obs.title,
          note: obs.note,
          observed_date: obs.observedDate,
          photo_uri: obs.photoUri ?? null,
          domain: obs.domain ?? null,
        }),
      }
    );
  } catch {
    // Offline-first fallback
  }
}

export async function updateObservationRemote(
  childId: string,
  observationId: string,
  updates: {
    title: string;
    note: string;
    type: 'observation' | 'development_update';
    observedDate: string;
    photoUri?: string;
    domain?: DevelopmentDomain;
  }
): Promise<void> {
  try {
    await apiRequest(
      `/api/v1/children/${encodeURIComponent(childId)}/observations/${encodeURIComponent(observationId)}`,
      {
        method: 'PUT',
        body: JSON.stringify({
          type: updates.type,
          title: updates.title,
          note: updates.note,
          observed_date: updates.observedDate,
          photo_uri: updates.photoUri ?? null,
          domain: updates.domain ?? null,
        }),
      }
    );
  } catch {
    // Offline-first fallback
  }
}

export async function deleteObservationRemote(
  childId: string,
  observationId: string
): Promise<void> {
  try {
    await apiRequest(
      `/api/v1/children/${encodeURIComponent(childId)}/observations/${encodeURIComponent(observationId)}`,
      { method: 'DELETE' }
    );
  } catch {
    // Offline-first fallback
  }
}

// ---------- Activities ----------

export async function upsertActivityRemote(options: {
  childId: string;
  activityId: string;
  isTried?: boolean;
  isFavorite?: boolean;
  durationMinutes?: number;
  domain?: DevelopmentDomain;
  title?: string;
}): Promise<void> {
  try {
    await apiRequest(
      `/api/v1/children/${encodeURIComponent(options.childId)}/activities/${encodeURIComponent(options.activityId)}`,
      {
        method: 'PUT',
        body: JSON.stringify({
          is_tried: options.isTried,
          is_favorite: options.isFavorite,
          duration_minutes: options.durationMinutes,
          domain: options.domain,
          title: options.title,
        }),
      }
    );
  } catch {
    // Offline-first fallback
  }
}

// ---------- Reports ----------

export async function fetchChildReportRemote(
  childId: string,
  dateFilter: 'all' | '7d' | '30d' | '90d' = 'all',
  domain?: DevelopmentDomain
) {
  const params = new URLSearchParams({ date_filter: dateFilter });
  if (domain) params.set('domain', domain);
  return apiRequest(
    `/api/v1/children/${encodeURIComponent(childId)}/reports?${params.toString()}`
  );
}
