import { AuthForm } from "@/components/auth/AuthForm";

export default function LoginPage() {
  return (
    <div className="flex min-h-[70vh] flex-col justify-center gap-6">
      <header className="text-center">
        <h1 className="text-2xl font-bold">Наша полка</h1>
        <p className="mt-1 text-sm text-shelf-muted">
          Семейный учёт потребностей и дел
        </p>
      </header>
      <AuthForm />
      <p className="text-center text-xs text-shelf-muted">
        Вход по email и паролю. Письма для входа не нужны.
      </p>
    </div>
  );
}
