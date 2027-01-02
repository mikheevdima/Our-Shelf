import { requireFamily } from "@/lib/family";
import { LogoutButton } from "@/components/auth/LogoutButton";
import {
  CopyCodeButton,
  LeaveFamilyButton,
  RemoveMemberButton,
  RenameFamilyForm,
  RotateCodeButton,
} from "@/components/family/FamilyClient";
import { Avatar } from "@/components/ui/Avatar";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";

export const metadata = { title: "Семья — Наша полка" };

export default async function FamilyPage() {
  const { family, members, me } = await requireFamily();
  const isOwner = family.owner_id === me.id;

  return (
    <div className="flex flex-col gap-6 sm:gap-7">
      <div className="page-enter">
        <PageHeader
          eyebrow="Ваша команда"
          title={family.name}
          description="Участники, код приглашения и общие настройки семьи."
          actions={isOwner ? <RenameFamilyForm currentName={family.name} /> : undefined}
        />
      </div>

      <div className="page-enter-delayed grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start">
        <section className="order-1 lg:col-start-1 lg:row-start-1">
          <SectionHeading count={members.length}>Участники</SectionHeading>
          <ul className="overflow-hidden rounded-3xl border border-shelf-line/70 bg-shelf-card shadow-card">
            {members.map((m) => (
              <li
                key={m.user_id}
                className="flex flex-wrap items-center gap-3 border-b border-shelf-line/60 px-4 py-3.5 last:border-0 sm:flex-nowrap sm:px-5"
              >
                <Avatar name={m.display_name} userId={m.user_id} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-shelf-ink">
                    {m.display_name}
                    {m.user_id === me.id && (
                      <span className="ml-1.5 text-xs font-medium text-shelf-muted">
                        (вы)
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 text-xs text-shelf-muted">
                    {m.role === "owner" ? "Владелец семьи" : "Участник семьи"}
                  </p>
                </div>
                <span className="hidden shrink-0 rounded-full bg-shelf-bg-strong/70 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-shelf-muted sm:inline-flex">
                  {m.role === "owner" ? "владелец" : "участник"}
                </span>
                {isOwner && m.user_id !== me.id && (
                  <RemoveMemberButton
                    userId={m.user_id}
                    name={m.display_name}
                  />
                )}
              </li>
            ))}
          </ul>
        </section>

        <section className="relative order-2 overflow-hidden rounded-[2rem] bg-shelf-accent-solid p-5 text-white shadow-lift sm:p-6 lg:col-start-2 lg:row-start-1">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full bg-shelf-accent-glow/30 blur-3xl"
          />
          <div className="relative">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/75">
                  Приглашение
                </p>
                <h2 className="mt-2 font-display text-2xl font-medium leading-tight sm:text-[1.7rem]">
                  Позовите своих
                </h2>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/80">
                  Передайте этот код близким — они смогут вступить в семью на
                  экране приветствия.
                </p>
              </div>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/10 text-shelf-gold-light">
                <Icon name="users" className="h-5 w-5" />
              </span>
            </div>

            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <code className="flex h-12 min-w-0 flex-1 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.08] px-4 font-mono text-lg font-semibold tracking-[0.28em] text-white sm:text-xl">
                {family.invite_code}
              </code>
              <CopyCodeButton code={family.invite_code} />
            </div>

            {isOwner && <RotateCodeButton />}
          </div>
        </section>

        <section
          aria-labelledby="family-settings-heading"
          className="order-3 rounded-[1.75rem] border border-shelf-line/70 bg-shelf-card p-4 shadow-soft sm:p-5 lg:col-span-2 lg:col-start-1 lg:row-start-2"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-shelf-accent-soft text-shelf-accent shadow-soft">
                <Icon name="sliders" className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <h2
                  id="family-settings-heading"
                  className="text-sm font-semibold text-shelf-ink"
                >
                  Настройки
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-shelf-muted">
                  Оформление интерфейса на этом устройстве.
                </p>
              </div>
            </div>
            <div className="w-full sm:max-w-sm">
              <ThemeSwitcher />
            </div>
          </div>
        </section>

        <section className="order-4 rounded-[1.75rem] border border-shelf-danger/10 bg-shelf-danger-soft/40 p-4 sm:p-5 lg:col-start-1 lg:row-start-3">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-shelf-card text-shelf-danger shadow-soft">
                <Icon name="logout" className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-shelf-ink">
                  Участие в семье
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-shelf-muted">
                  Выйти можно в любой момент. Общие дела и бюджет после этого
                  станут недоступны.
                </p>
              </div>
            </div>
            <LeaveFamilyButton />
          </div>
          {isOwner && members.length > 1 && (
            <p className="mt-3 border-t border-shelf-danger/10 pt-3 text-xs leading-relaxed text-shelf-muted">
              Вы владелец: чтобы выйти, сначала удалите остальных участников.
            </p>
          )}
        </section>

        <div className="order-5 flex justify-center lg:col-start-2 lg:row-start-3 lg:justify-start">
          <LogoutButton className="w-full lg:w-auto" />
        </div>
      </div>
    </div>
  );
}
