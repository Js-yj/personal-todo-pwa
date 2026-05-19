import { createClient } from "@supabase/supabase-js";
import type { ServerConfig } from "./config";

export function createSupabaseAdmin(config: ServerConfig) {
  return createClient(config.supabaseUrl, config.supabaseServiceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  });
}
