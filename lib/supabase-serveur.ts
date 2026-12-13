import "server-only";

import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const cleSecrete = process.env.SUPABASE_SECRET_KEY;

export function supabaseServeur() {
  if (!url || !cleSecrete) {
    throw new Error(
      "SUPABASE_URL ou SUPABASE_SECRET_KEY manquant dans .env.local",
    );
  }
  return createClient(url, cleSecrete, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
