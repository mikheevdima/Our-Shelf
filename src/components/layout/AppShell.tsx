"use client";

import clsx from "clsx";
import { usePathname } from "next/navigation";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { BottomNav } from "@/components/BottomNav";

const BARE_PREFIXES = ["/login", "/onboarding", "/reset-password"];

/** Общая оболочка приложения: фон, навигация и адаптивные отступы контента. */
export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const bare = BARE_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="absolute -left-28 -top-36 h-[28rem] w-[28rem] rounded-full bg-shelf-blob-1/70 blur-3xl" />
        <div className="absolute -right-40 top-16 h-[30rem] w-[30rem] rounded-full bg-shelf-blob-2/65 blur-3xl" />
        <div className="absolute -bottom-48 left-1/3 h-[26rem] w-[26rem] rounded-full bg-shelf-blob-3/65 blur-3xl" />
      </div>

      {!bare && <AppSidebar />}

      <div className={clsx("relative z-10", !bare && "lg:pl-72")}>
        <main
          className={clsx(
            "mx-auto w-full max-w-6xl",
            bare
              ? "px-4 py-5 sm:px-6 lg:px-10 lg:py-10"
              : "px-4 pb-28 pt-5 sm:px-6 lg:px-10 lg:pb-14 lg:pt-10",
          )}
        >
          {children}
        </main>
      </div>

      {!bare && <BottomNav />}
    </div>
  );
}
