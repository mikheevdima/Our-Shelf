import { OnboardingForms } from "@/components/onboarding/OnboardingForms";
import { AuthShell } from "@/components/layout/AuthShell";
import { Icon } from "@/components/ui/Icon";

export const metadata = { title: "Добро пожаловать — Наша полка" };

export default function OnboardingPage() {
  return (
    <AuthShell
      eyebrow="Первый шаг"
      title="Добро пожаловать на полку"
      description="Создайте семью или присоединитесь к существующей по коду приглашения."
      footer={
        <p className="mx-auto flex max-w-xs items-start justify-center gap-2 text-xs leading-relaxed text-shelf-muted">
          <Icon name="lock" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Данные семьи видны только её участникам.
        </p>
      }
    >
      <OnboardingForms />
    </AuthShell>
  );
}
