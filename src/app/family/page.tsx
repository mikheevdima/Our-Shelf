import { requireFamily } from "@/lib/family";
import { LogoutButton } from "@/components/auth/LogoutButton";
import {
  CopyCodeButton,
  LeaveFamilyButton,
  RemoveMemberButton,
  RenameFamilyForm,
  RotateCodeButton,
} from "@/components/family/FamilyClient";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";

export const metadata = { title: "Семья — Наша полка" };

export default async function FamilyPage() {
  const { family, members, me } = await requireFamily();
  const isOwner = family.owner_id === me.id;

  return (
    <div className="flex flex-col gap-4 pt-2">
      <header>
        <h1 className="text-xl font-bold">{family.name}</h1>
        {isOwner && (
          <div className="mt-1">
            <RenameFamilyForm currentName={family.name} />
          </div>
        )}
      </header>

      <section className="card">
        <h2 className="mb-2 text-sm font-semibold text-shelf-muted">
          Участники ({members.length})
        </h2>
        <ul className="flex flex-col gap-2">
          {members.map((m) => (
            <li
              key={m.user_id}
              className="flex items-center justify-between gap-2 text-sm"
            >
              <span className="min-w-0 truncate">
                {m.display_name}
                {m.user_id === me.id && (
                  <span className="text-shelf-muted"> (вы)</span>
                )}
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <span className="badge bg-shelf-bg text-shelf-muted">
                  {m.role === "owner" ? "владелец" : "участник"}
                </span>
                {isOwner && m.user_id !== me.id && (
                  <RemoveMemberButton userId={m.user_id} name={m.display_name} />
                )}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2 className="mb-1 text-sm font-semibold text-shelf-muted">
          Код приглашения
        </h2>
        <div className="flex items-center gap-3">
          <p className="font-mono text-lg tracking-widest">{family.invite_code}</p>
          <CopyCodeButton code={family.invite_code} />
        </div>
        <p className="mt-1 text-xs text-shelf-muted">
          Передайте этот код близким — они смогут вступить в семью на экране
          приветствия.
        </p>
        {isOwner && <RotateCodeButton />}
      </section>

      <section className="card" aria-labelledby="family-settings-heading">
        <h2
          id="family-settings-heading"
          className="mb-3 text-sm font-semibold text-shelf-muted"
        >
          Настройки
        </h2>
        <ThemeSwitcher />
      </section>

      <section className="card">
        <LeaveFamilyButton />
        {isOwner && members.length > 1 && (
          <p className="mt-2 text-xs text-shelf-muted">
            Вы владелец: чтобы выйти, сначала удалите остальных участников.
          </p>
        )}
      </section>

      <LogoutButton />
    </div>
  );
}
