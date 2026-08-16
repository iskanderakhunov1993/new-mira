"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import {
  OnboardingData,
  UserPhase,
  determinePhase,
  validateStep5,
} from "@/lib/domain/phase-system";

/**
 * Завершение онбординга — сохранение фазы и данных
 */
export async function completeOnboarding(
  data: OnboardingData
): Promise<{ phase: UserPhase; profileId: string }> {
  const supabase = await createClient();

  // Получить текущего пользователя
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Не авторизован");
  }

  // Валидация данных
  const validationErrors = validateStep5(data);
  if (validationErrors.length > 0) {
    throw new Error(`Ошибка валидации: ${validationErrors.join(", ")}`);
  }

  // Определить фазу
  const phase = determinePhase(data);

  // Обновить профиль в БД
  const { error: updateError } = await supabase
    .from("profiles")
    .update({
      birth_date: data.birthDate,
      phase: phase,
      phase_since: new Date().toISOString(),
      onboarding_complete: true,
      onboarding_data: {
        step1: { age: data.age },
        step2: { goal: data.goal },
        step3: { cycleStatus: data.cycleStatus },
        step4: { contraception: data.contraception },
        step5: { topSymptoms: data.topSymptoms },
      },
    })
    .eq("id", user.id);

  if (updateError) {
    throw new Error(`Ошибка сохранения: ${updateError.message}`);
  }

  return { phase, profileId: user.id };
}

/**
 * Получить статус онбординга текущего пользователя
 */
export async function getOnboardingStatus(): Promise<{
  done: boolean;
  phase?: UserPhase;
}> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { done: false };
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("onboarding_complete, phase")
    .eq("id", user.id)
    .single();

  if (error) {
    return { done: false };
  }

  return {
    done: profile.onboarding_complete ?? false,
    phase: profile.phase ?? undefined,
  };
}

/**
 * Переключение категории (из настроек профиля)
 */
export async function switchPhase(
  newPhase: UserPhase,
  reason?: string
): Promise<void> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Не авторизован");
  }

  // Получить текущую фазу
  const { data: profile } = await supabase
    .from("profiles")
    .select("phase")
    .eq("id", user.id)
    .single();

  if (!profile || !profile.phase) {
    throw new Error("Профиль не найден");
  }

  const fromPhase = profile.phase as UserPhase;

  // Обновить фазу
  const { error: updateError } = await supabase
    .from("profiles")
    .update({
      phase: newPhase,
      phase_since: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (updateError) {
    throw new Error(`Ошибка обновления: ${updateError.message}`);
  }

  // Сохранить в историю
  await supabase.from("phase_histories").insert({
    profile_id: user.id,
    from_phase: fromPhase,
    to_phase: newPhase,
    reason: reason || null,
  });
}
