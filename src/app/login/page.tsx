import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/layout/AuthShell";
import { Icon } from "@/components/ui/Icon";

export const metadata = { title: "Вход — Наша полка" };

export default function LoginPage() {
  return (
    <AuthShell
      eyebrow="Добро пожаловать"
      title="Вход на полку"
      description="Семейный учёт потребностей и дел. Всё важное — в одном спокойном месте."
      footer={
        <p className="mx-auto flex max-w-xs items-start justify-center gap-2 text-xs leading-relaxed text-shelf-muted">
          <Icon name="info" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Вход по email и паролю. Письма для входа не нужны.
        </p>
      }
    >
      <AuthForm />
    </AuthShell>
  );
}
