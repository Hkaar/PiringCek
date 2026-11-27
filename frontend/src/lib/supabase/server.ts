import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

/**
 * Supabase client khusus sisi server (Route Handlers / Server Actions).
 * Menggunakan SUPABASE_SERVICE_ROLE_KEY untuk bypass RLS saat menyimpan data scan
 * dan upload foto ompreng dari server.
 *
 * JANGAN PERNAH mengekspos client ini ke browser (jangan pakai prefix NEXT_PUBLIC_).
 */
export function createServerSupabaseClient() {
  const supabaseUrl =
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      "Kredensial Supabase Server (SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY) belum diset di environment variables.",
    );
  }

  return createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
