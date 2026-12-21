"use client";

import { createBrowserClient } from "@supabase/ssr";

/** Supabase-клиент для клиентских компонентов (магическая ссылка). */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
