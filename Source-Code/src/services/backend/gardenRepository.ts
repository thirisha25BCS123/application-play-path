import { MilestoneRecord, MilestoneStatus } from '../../types/models';
import { getSupabaseClient, supabaseConfig } from './supabaseClient';

interface DbMilestoneRow {
  child_id: string;
  milestone_id: string;
  status: MilestoneStatus;
  achieved_date: string | null;
  note: string | null;
  updated_at: string;
}

export interface GardenDbSyncStatus {
  source: 'supabase' | 'local';
  recordCount: number;
  message: string;
}

/**
 * Fetches milestone records for a child from Supabase PostgreSQL (`milestone_records`)
 * when configured, falling back to local AsyncStorage records when offline.
 */
export async function fetchChildMilestoneRecordsFromDb(
  childId: string,
  localRecords: Record<string, MilestoneRecord>
): Promise<{
  records: Record<string, MilestoneRecord>;
  syncStatus: GardenDbSyncStatus;
}> {
  const supabase = getSupabaseClient();
  if (!supabase || !supabaseConfig.isConfigured) {
    const localCount = Object.values(localRecords).filter(
      (r) => r.childId === childId
    ).length;
    return {
      records: localRecords,
      syncStatus: {
        source: 'local',
        recordCount: localCount,
        message: 'Connected to local offline database',
      },
    };
  }

  try {
    const { data, error } = await supabase
      .from('milestone_records')
      .select('child_id, milestone_id, status, achieved_date, note, updated_at')
      .eq('child_id', childId);

    if (error || !data) {
      throw error ?? new Error('No data returned');
    }

    const merged: Record<string, MilestoneRecord> = { ...localRecords };
    for (const row of data as DbMilestoneRow[]) {
      const key = `${row.child_id}:${row.milestone_id}`;
      merged[key] = {
        childId: row.child_id,
        milestoneId: row.milestone_id,
        status: row.status,
        achievedDate: row.achieved_date ?? undefined,
        note: row.note ?? undefined,
        updatedAt: row.updated_at,
      };
    }

    return {
      records: merged,
      syncStatus: {
        source: 'supabase',
        recordCount: data.length,
        message: `Synced ${data.length} records from Supabase DB`,
      },
    };
  } catch {
    const localCount = Object.values(localRecords).filter(
      (r) => r.childId === childId
    ).length;
    return {
      records: localRecords,
      syncStatus: {
        source: 'local',
        recordCount: localCount,
        message: 'Using local database (cloud DB unreachable)',
      },
    };
  }
}

/**
 * Upserts a single milestone record to Supabase PostgreSQL when configured.
 */
export async function upsertMilestoneRecordToDb(
  record: MilestoneRecord
): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase || !supabaseConfig.isConfigured) {
    return;
  }

  try {
    await supabase.from('milestone_records').upsert(
      {
        child_id: record.childId,
        milestone_id: record.milestoneId,
        status: record.status,
        achieved_date: record.achievedDate ?? null,
        note: record.note ?? null,
        updated_at: record.updatedAt,
      },
      { onConflict: 'child_id,milestone_id' }
    );
  } catch {
    // Local AsyncStorage remains authoritative when offline.
  }
}
