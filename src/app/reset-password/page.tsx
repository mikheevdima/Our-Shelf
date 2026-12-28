import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { AuthShell } from "@/components/layout/AuthShell";

export const metadata = { title: "Новый пароль — Наша полка" };

export default function ResetPasswordPage() {
  return (
    <AuthShell
      eyebrow="Безопасность"
      title="Новый пароль"
      description="Придумайте новый пароль для входа. Он понадобится в следующий раз."
    >
      <ResetPasswordForm />
    </AuthShell>
  );
}
