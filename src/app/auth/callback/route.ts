import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Обработка magic link: exchangeCodeForSession делает @supabase/ssr сам через cookies. */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  // Только внутренние пути: "//evil.com" и "/\evil.com" браузер
  // трактует как protocol-relative URL и уводит на чужой домен.
  const rawNext = searchParams.get("next") ?? "/";
  const next =
    rawNext.startsWith("/") &&
    !rawNext.startsWith("//") &&
    !rawNext.startsWith("/\\")
      ? rawNext
      : "/";

  if (code) {
    const supabase = createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth`);
}
