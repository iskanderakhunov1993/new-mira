import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";

export default async function OnboardingDevPage() {
  // Dev mode - allow onboarding without auth
  return <OnboardingWizard />;
}
