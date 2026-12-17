import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../types/database';

const supabaseUrl = import.meta.env?.VITE_SUPABASE_URL?.trim() || '';
const supabaseAnonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY?.trim() || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

let clientInstance: SupabaseClient<Database> | null = null;

/**
 * Returns the singleton browser Supabase client using strictly public env vars
 * (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY). Returns null when Supabase
 * is not yet connected so the static portfolio continues running safely.
 */
export function getSupabaseClient(): SupabaseClient<Database> | null {
  if (!isSupabaseConfigured) {
    return null;
  }

  if (!clientInstance) {
    clientInstance = createClient<Database>(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }

  return clientInstance;
}

export function requireSupabaseClient(): SupabaseClient<Database> {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error(
      'Supabase n’est pas encore configuré. Définissez VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY dans .env.local.'
    );
  }
  return client;
}
