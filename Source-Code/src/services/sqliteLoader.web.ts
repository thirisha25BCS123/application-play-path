export interface SqliteDbLike {
  execAsync(sql: string): Promise<void>;
  runAsync(sql: string, params?: unknown[]): Promise<{ lastInsertRowId?: number }>;
  getAllAsync<T>(sql: string, params?: unknown[]): Promise<T[]>;
}

export async function openNativeSqliteDb(): Promise<SqliteDbLike | null> {
  return null;
}
