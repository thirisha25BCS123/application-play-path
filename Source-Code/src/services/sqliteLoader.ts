import * as SQLite from 'expo-sqlite';

export interface SqliteDbLike {
  execAsync(sql: string): Promise<void>;
  runAsync(sql: string, params?: unknown[]): Promise<{ lastInsertRowId?: number }>;
  getAllAsync<T>(sql: string, params?: unknown[]): Promise<T[]>;
}

export async function openNativeSqliteDb(): Promise<SqliteDbLike | null> {
  try {
    const db = await SQLite.openDatabaseAsync('playpath_offline.db');
    return db as unknown as SqliteDbLike;
  } catch {
    return null;
  }
}
