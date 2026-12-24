import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata = { title: "Новый пароль — Наша полка" };

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-[70vh] flex-col justify-center gap-6">
      <header className="text-center">
        <h1 className="text-2xl font-bold">Новый пароль</h1>
        <p className="mt-1 text-sm text-shelf-muted">
          Придумайте новый пароль для входа.
        </p>
      </header>
      <ResetPasswordForm />
    </div>
  );
}
