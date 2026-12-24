import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { ResponseCookie } from "next/dist/compiled/@edge-runtime/cookies";

type CookieToSet = { name: string; value: string; options?: Partial<ResponseCookie> };

/**
 * Обновление сессии Supabase в middleware + редиректы:
 * - не авторизованный -> /login;
 * - авторизованный без семьи -> /onboarding;
 * - авторизованный с семьёй на /login или /onboarding -> /.
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Если env не задан (например, локально до настройки Supabase),
  // не ломаем приложение — просто пропускаем проверку.
  if (!url || !anonKey) {
    return supabaseResponse;
  }

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: CookieToSet[]) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
      },
    },
  });

  // Редирект обязан нести обновлённые куки сессии: иначе браузер сохранит
  // старый refresh-токен, и Supabase отзовёт сессию при его повторном
  // использовании (reuse detection) — запросы уйдут под anon.
  function redirectWithSession(pathname: string) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = pathname;
    const response = NextResponse.redirect(redirectUrl);
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      response.cookies.set(cookie);
    });
    return response;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;

  if (!user && !path.startsWith("/login") && !path.startsWith("/auth")) {
    return redirectWithSession("/login");
  }

  if (user && path.startsWith("/login")) {
    return redirectWithSession("/");
  }

  if (user) {
    const { data: member } = await supabase
      .from("family_members")
      .select("family_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (
      !member &&
      !path.startsWith("/onboarding") &&
      !path.startsWith("/reset-password")
    ) {
      return redirectWithSession("/onboarding");
    }

    if (member && path.startsWith("/onboarding")) {
      return redirectWithSession("/");
    }
  }

  return supabaseResponse;
}
