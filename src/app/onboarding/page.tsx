import { OnboardingForms } from "@/components/onboarding/OnboardingForms";

export default function OnboardingPage() {
  return (
    <div className="flex flex-col gap-6 pt-6">
      <header className="text-center">
        <h1 className="text-xl font-bold">Добро пожаловать на полку</h1>
        <p className="mt-1 text-sm text-shelf-muted">
          Создайте семью или присоединитесь к существующей по коду приглашения.
        </p>
      </header>
      <OnboardingForms />
    </div>
  );
}
