import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import {
  ChildProfile,
  MilestoneRecord,
  ParentObservation,
  PlayPathState,
} from '../types/models';

export type SyncEntityType = 'child' | 'milestone' | 'observation' | 'activity';
export type SyncAction = 'upsert' | 'delete';

export interface SyncQueueItem {
  id: number;
  entityType: SyncEntityType;
  entityId: string;
  action: SyncAction;
  payloadJson: string;
  createdAt: string;
}

const WEB_QUEUE_KEY = 'playpath.sync_queue.v1';

interface SqliteDbLike {
  execAsync(sql: string): Promise<void>;
  runAsync(sql: string, params?: unknown[]): Promise<{ lastInsertRowId?: number }>;
  getAllAsync<T>(sql: string, params?: unknown[]): Promise<T[]>;
}

let dbPromise: Promise<SqliteDbLike | null> | null = null;

async function getDb(): Promise<SqliteDbLike | null> {
  if (Platform.OS === 'web') {
    return null;
  }
  if (!dbPromise) {
    dbPromise = (async () => {
      try {
        const SQLite = await import('expo-sqlite');
        const db = (await SQLite.openDatabaseAsync(
          'playpath_offline.db'
        )) as unknown as SqliteDbLike;

        await db.execAsync(`
          PRAGMA journal_mode = WAL;
          CREATE TABLE IF NOT EXISTS children (
            id TEXT PRIMARY KEY NOT NULL,
            name TEXT NOT NULL,
            date_of_birth TEXT NOT NULL,
            avatar_color TEXT NOT NULL,
            avatar_icon TEXT,
            created_at TEXT NOT NULL
          );
          CREATE TABLE IF NOT EXISTS milestone_records (
            record_key TEXT PRIMARY KEY NOT NULL,
            child_id TEXT NOT NULL,
            milestone_id TEXT NOT NULL,
            status TEXT NOT NULL,
            achieved_date TEXT,
            note TEXT,
            updated_at TEXT NOT NULL,
            history_json TEXT
          );
          CREATE TABLE IF NOT EXISTS observations (
            id TEXT PRIMARY KEY NOT NULL,
            child_id TEXT NOT NULL,
            type TEXT NOT NULL,
            title TEXT NOT NULL,
            note TEXT NOT NULL,
            observed_date TEXT NOT NULL,
            photo_uri TEXT,
            domain TEXT,
            created_at TEXT NOT NULL,
            updated_at TEXT
          );
          CREATE TABLE IF NOT EXISTS sync_queue (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            entity_type TEXT NOT NULL,
            entity_id TEXT NOT NULL,
            action TEXT NOT NULL,
            payload_json TEXT NOT NULL,
            created_at TEXT NOT NULL
          );
        `);

        return db;
      } catch {
        return null;
      }
    })();
  }
  return dbPromise;
}

export async function initOfflineDb(): Promise<boolean> {
  const db = await getDb();
  return Boolean(db);
}

/**
 * Mirrors essential child profiles, milestones, and observations into SQLite
 * on Android/iOS for fast, durable offline access.
 */
export async function saveSnapshotToSqlite(state: PlayPathState): Promise<void> {
  const db = await getDb();
  if (!db) return;

  try {
    await db.execAsync(`
      DELETE FROM children;
      DELETE FROM milestone_records;
      DELETE FROM observations;
    `);

    for (const c of state.children) {
      await db.runAsync(
        `INSERT OR REPLACE INTO children (id, name, date_of_birth, avatar_color, avatar_icon, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          c.id,
          c.name,
          c.dateOfBirth,
          c.avatarColor,
          c.avatarIcon ?? null,
          c.createdAt,
        ]
      );
    }

    for (const [key, r] of Object.entries(state.milestoneRecords)) {
      await db.runAsync(
        `INSERT OR REPLACE INTO milestone_records (record_key, child_id, milestone_id, status, achieved_date, note, updated_at, history_json)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          key,
          r.childId,
          r.milestoneId,
          r.status,
          r.achievedDate ?? null,
          r.note ?? null,
          r.updatedAt,
          JSON.stringify(r.history ?? []),
        ]
      );
    }

    for (const o of state.observations) {
      await db.runAsync(
        `INSERT OR REPLACE INTO observations (id, child_id, type, title, note, observed_date, photo_uri, domain, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          o.id,
          o.childId,
          o.type,
          o.title,
          o.note,
          o.observedDate,
          o.photoUri ?? null,
          o.domain ?? null,
          o.createdAt,
          o.updatedAt ?? null,
        ]
      );
    }
  } catch {
    // Non-fatal: AsyncStorage still holds the full app state.
  }
}

export async function loadEssentialDataFromSqlite(): Promise<{
  children: ChildProfile[];
  milestoneRecords: Record<string, MilestoneRecord>;
  observations: ParentObservation[];
} | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const childRows = await db.getAllAsync<{
      id: string;
      name: string;
      date_of_birth: string;
      avatar_color: string;
      avatar_icon: string | null;
      created_at: string;
    }>('SELECT * FROM children');

    const msRows = await db.getAllAsync<{
      record_key: string;
      child_id: string;
      milestone_id: string;
      status: MilestoneRecord['status'];
      achieved_date: string | null;
      note: string | null;
      updated_at: string;
      history_json: string | null;
    }>('SELECT * FROM milestone_records');

    const obsRows = await db.getAllAsync<{
      id: string;
      child_id: string;
      type: ParentObservation['type'];
      title: string;
      note: string;
      observed_date: string;
      photo_uri: string | null;
      domain: ParentObservation['domain'] | null;
      created_at: string;
      updated_at: string | null;
    }>('SELECT * FROM observations');

    const children: ChildProfile[] = childRows.map((r) => ({
      id: r.id,
      name: r.name,
      dateOfBirth: r.date_of_birth,
      avatarColor: r.avatar_color,
      avatarIcon: r.avatar_icon ?? undefined,
      createdAt: r.created_at,
    }));

    const milestoneRecords: Record<string, MilestoneRecord> = {};
    for (const r of msRows) {
      let history: MilestoneRecord['history'] = [];
      if (r.history_json) {
        try {
          history = JSON.parse(r.history_json) as MilestoneRecord['history'];
        } catch {
          history = [];
        }
      }
      milestoneRecords[r.record_key] = {
        childId: r.child_id,
        milestoneId: r.milestone_id,
        status: r.status,
        achievedDate: r.achieved_date ?? undefined,
        note: r.note ?? undefined,
        updatedAt: r.updated_at,
        history,
      };
    }

    const observations: ParentObservation[] = obsRows.map((r) => ({
      id: r.id,
      childId: r.child_id,
      type: r.type,
      title: r.title,
      note: r.note,
      observedDate: r.observed_date,
      photoUri: r.photo_uri ?? undefined,
      domain: r.domain ?? undefined,
      createdAt: r.created_at,
      updatedAt: r.updated_at ?? undefined,
    }));

    return { children, milestoneRecords, observations };
  } catch {
    return null;
  }
}

export async function enqueueSyncMutation(
  entityType: SyncEntityType,
  entityId: string,
  action: SyncAction,
  payload: unknown
): Promise<void> {
  const createdAt = new Date().toISOString();
  const payloadJson = JSON.stringify(payload ?? {});
  const db = await getDb();

  if (db) {
    try {
      await db.runAsync(
        `INSERT INTO sync_queue (entity_type, entity_id, action, payload_json, created_at)
         VALUES (?, ?, ?, ?, ?)`,
        [entityType, entityId, action, payloadJson, createdAt]
      );
      return;
    } catch {
      // Fall through to AsyncStorage queue
    }
  }

  try {
    const raw = await AsyncStorage.getItem(WEB_QUEUE_KEY);
    const list = raw ? (JSON.parse(raw) as SyncQueueItem[]) : [];
    list.push({
      id: Date.now() + Math.floor(Math.random() * 1000),
      entityType,
      entityId,
      action,
      payloadJson,
      createdAt,
    });
    await AsyncStorage.setItem(WEB_QUEUE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage write error
  }
}

export async function getSyncQueue(): Promise<SyncQueueItem[]> {
  const db = await getDb();
  if (db) {
    try {
      const rows = await db.getAllAsync<{
        id: number;
        entity_type: SyncEntityType;
        entity_id: string;
        action: SyncAction;
        payload_json: string;
        created_at: string;
      }>('SELECT * FROM sync_queue ORDER BY id ASC');
      return rows.map((r) => ({
        id: r.id,
        entityType: r.entity_type,
        entityId: r.entity_id,
        action: r.action,
        payloadJson: r.payload_json,
        createdAt: r.created_at,
      }));
    } catch {
      return [];
    }
  }

  try {
    const raw = await AsyncStorage.getItem(WEB_QUEUE_KEY);
    return raw ? (JSON.parse(raw) as SyncQueueItem[]) : [];
  } catch {
    return [];
  }
}

export async function getPendingSyncCount(): Promise<number> {
  const queue = await getSyncQueue();
  return queue.length;
}

export async function clearSyncQueue(): Promise<void> {
  const db = await getDb();
  if (db) {
    try {
      await db.execAsync('DELETE FROM sync_queue;');
    } catch {
      // ignore
    }
  }
  await AsyncStorage.removeItem(WEB_QUEUE_KEY);
}

export async function clearOfflineDb(): Promise<void> {
  const db = await getDb();
  if (db) {
    try {
      await db.execAsync(`
        DELETE FROM children;
        DELETE FROM milestone_records;
        DELETE FROM observations;
        DELETE FROM sync_queue;
      `);
    } catch {
      // ignore
    }
  }
  await AsyncStorage.removeItem(WEB_QUEUE_KEY);
}
