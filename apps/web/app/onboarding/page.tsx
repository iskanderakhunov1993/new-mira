import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";

export default async function OnboardingPage() {
  // Dev mode - allow onboarding without auth
  return <OnboardingWizard />;
}
