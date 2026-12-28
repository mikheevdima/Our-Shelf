import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { ResponseCookie } from "next/dist/compiled/@edge-runtime/cookies";

type CookieToSet = { name: string; value: string; options?: Partial<ResponseCookie> };

const FAMILY_COOKIE = "x-family-status";

/**
 * Обновление сессии Supabase в middleware + редиректы:
 * - не авторизованный -> /login;
 * - авторизованный без семьи -> /onboarding;
 * - авторизованный с семьёй на /login или /onboarding -> /.
 *
 * Статус семьи кешируется в cookie `x-family-status` (has / none),
 * чтобы не делать запрос family_members на каждом переходе.
 * При logout cookie сбрасывается; при изменении семьи — ревалидируется
 * серверными экшенами через revalidatePath(layout).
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

  /** Записать статус семьи в cookie ответа. */
  function setFamilyCookie(hasFamily: boolean) {
    supabaseResponse.cookies.set(FAMILY_COOKIE, hasFamily ? "has" : "none", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      // сессионная кука: живёт пока браузер открыт
    });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;

  // Не авторизован → сбросить кеш семьи и редирект на /login
  if (!user) {
    supabaseResponse.cookies.set(FAMILY_COOKIE, "", { path: "/", maxAge: 0 });
    if (!path.startsWith("/login") && !path.startsWith("/auth")) {
      return redirectWithSession("/login");
    }
    return supabaseResponse;
  }

  // Авторизован на /login → домой
  if (path.startsWith("/login")) {
    return redirectWithSession("/");
  }

  const cachedFamily = request.cookies.get(FAMILY_COOKIE)?.value;

  // На «опасных» роутах (полка / онбординг) не доверяем кешу:
  // устаревшая cookie вызовет бесконечный редирект / ↔ /onboarding.
  // На остальных страницах (today, load, budget, family, items) кеш безопасен —
  // неверный редирект не зациклится, а RLS всё равно заблокирует чужие данные.
  const trustCache =
    cachedFamily != null &&
    !path.startsWith("/onboarding") &&
    path !== "/";

  if (trustCache) {
    if (
      cachedFamily === "none" &&
      !path.startsWith("/reset-password")
    ) {
      return redirectWithSession("/onboarding");
    }
    // cachedFamily === "has" — всё в порядке, пропускаем
    return supabaseResponse;
  }

  // Кеша нет или мы на опасном роуте — честно идём в БД.
  const { data: member } = await supabase
    .from("family_members")
    .select("family_id")
    .eq("user_id", user.id)
    .maybeSingle();

  const hasFamily = !!member;
  setFamilyCookie(hasFamily);

  if (!hasFamily && !path.startsWith("/onboarding") && !path.startsWith("/reset-password")) {
    return redirectWithSession("/onboarding");
  }

  if (hasFamily && path.startsWith("/onboarding")) {
    return redirectWithSession("/");
  }

  return supabaseResponse;
}
