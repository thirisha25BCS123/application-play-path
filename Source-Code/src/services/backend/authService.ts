import { getSupabaseClient, supabaseConfig } from './supabaseClient';

export interface AuthResult {
  ok: boolean;
  email?: string;
  message?: string;
  requiresEmailVerification?: boolean;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return 'Email address is required.';
  if (!EMAIL_REGEX.test(trimmed)) return 'Enter a valid email address.';
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return 'Password is required.';
  if (password.length < 6) return 'Password must be at least 6 characters.';
  return null;
}

export async function signInWithEmail(
  email: string,
  password: string
): Promise<AuthResult> {
  const supabase = getSupabaseClient();
  const cleanEmail = email.trim().toLowerCase();

  if (!supabase) {
    return {
      ok: false,
      message:
        'Supabase Auth is not configured yet. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in .env, or continue offline as Guest.',
    };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: cleanEmail,
    password,
  });

  if (error) {
    return { ok: false, message: error.message };
  }

  return {
    ok: true,
    email: data.user?.email ?? cleanEmail,
  };
}

export async function signUpWithEmail(
  fullName: string,
  email: string,
  password: string
): Promise<AuthResult> {
  const supabase = getSupabaseClient();
  const cleanEmail = email.trim().toLowerCase();

  if (!supabase) {
    return {
      ok: false,
      message:
        'Supabase Auth is not configured yet. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in .env, or continue offline as Guest.',
    };
  }

  const { data, error } = await supabase.auth.signUp({
    email: cleanEmail,
    password,
    options: {
      data: {
        full_name: fullName.trim(),
      },
    },
  });

  if (error) {
    return { ok: false, message: error.message };
  }

  const needsVerification = !data.session;
  return {
    ok: true,
    email: data.user?.email ?? cleanEmail,
    requiresEmailVerification: needsVerification,
    message: needsVerification
      ? 'Account created! Check your email inbox to confirm your address before logging in.'
      : 'Account created and signed in.',
  };
}

export async function sendPasswordReset(email: string): Promise<AuthResult> {
  const supabase = getSupabaseClient();
  const cleanEmail = email.trim().toLowerCase();

  if (!supabase) {
    return {
      ok: false,
      message:
        'Supabase Auth is not configured yet. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in .env to send reset emails.',
    };
  }

  const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail);
  if (error) {
    return { ok: false, message: error.message };
  }

  return {
    ok: true,
    email: cleanEmail,
    message: `Password reset instructions have been sent to ${cleanEmail}.`,
  };
}

export async function signOutFromSupabase(): Promise<void> {
  const supabase = getSupabaseClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
}

export function isSupabaseAuthEnabled(): boolean {
  return supabaseConfig.isConfigured;
}
