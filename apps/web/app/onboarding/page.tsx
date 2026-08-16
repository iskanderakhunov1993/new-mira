import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function OnboardingPage() {
  // Проверить, уже ли завершён онбординг
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("onboarding_complete")
      .eq("id", user.id)
      .single();

    // Если онбординг уже завершён — редирект на дашборд
    if (profile?.onboarding_complete) {
      redirect("/dashboard");
    }
  }

  return <OnboardingWizard />;
}
