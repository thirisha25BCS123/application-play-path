export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isConfigured: boolean;
}

const url = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

/**
 * Supabase configuration placeholder.
 * Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in .env
 * and install @supabase/supabase-js when enabling cloud auth/sync.
 */
export const supabaseConfig: SupabaseConfig = {
  url,
  anonKey,
  isConfigured: Boolean(url && anonKey),
};
