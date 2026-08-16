import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { PhaseSwitcher } from "@/components/phase/PhaseSwitcher";
import {
  phaseLabels,
  phaseDescriptions,
  UserPhase,
} from "@/lib/domain/phase-system";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // В dev режиме используем mock пользователя, если нет реального
  let profile = null;
  let userId = user?.id;

  if (!user) {
    if (process.env.NEXT_PUBLIC_DEV_MODE === "true") {
      // Mock пользователь для dev режима
      userId = "dev-test-user-id";
      profile = {
        onboarding_complete: true,
        phase: "ACTIVE_CYCLE" as const,
      };
    } else {
      redirect("/login");
    }
  } else {
    const { data: profileData } = await supabase
      .from("profiles")
      .select("onboarding_complete, phase")
      .eq("id", user.id)
      .single();
    profile = profileData;

    // Если онбординг не пройден — редирект на онбординг
    if (!profile?.onboarding_complete) {
      redirect("/onboarding");
    }
  }

  const userPhase = (profile.phase || "ACTIVE_CYCLE") as UserPhase;

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-50 p-4 pb-20">
      {/* Header with Phase Switcher */}
      <div className="max-w-4xl mx-auto mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-1">Mira</h1>
            <p className="text-gray-600">Ваш личный помощник</p>
          </div>
          {process.env.NEXT_PUBLIC_DEV_MODE === "true" ? (
            <div className="px-4 py-2 bg-yellow-100 border border-yellow-300 rounded-lg text-sm text-yellow-800">
              🔬 DEV MODE
            </div>
          ) : (
            <PhaseSwitcher currentPhase={userPhase} userId={userId!} />
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto">
        {/* Current Phase Info */}
        <Card className="mb-8 border-2 border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50">
          <CardHeader>
            <CardTitle className="text-2xl">{phaseLabels[userPhase]}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 mb-6">{phaseDescriptions[userPhase]}</p>

            {/* Phase-Specific Quick Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card className="bg-white">
                <CardContent className="pt-6">
                  <p className="text-sm text-gray-600 mb-2">📝 Добавить запись</p>
                  <p className="text-xs text-gray-500">Создать новый лог</p>
                </CardContent>
              </Card>
              <Card className="bg-white">
                <CardContent className="pt-6">
                  <p className="text-sm text-gray-600 mb-2">📊 Метрики</p>
                  <p className="text-xs text-gray-500">Посмотреть статистику</p>
                </CardContent>
              </Card>
              <Card className="bg-white">
                <CardContent className="pt-6">
                  <p className="text-sm text-gray-600 mb-2">📚 Знания</p>
                  <p className="text-xs text-gray-500">База знаний и советы</p>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        {/* Placeholder for Phase-Specific Content */}
        <Card>
          <CardHeader>
            <CardTitle>📍 Содержание для вашей категории</CardTitle>
          </CardHeader>
          <CardContent className="text-center py-12">
            <p className="text-gray-600 mb-4">
              Дашборд для категории <strong>{phaseLabels[userPhase]}</strong> в разработке.
            </p>
            <p className="text-sm text-gray-500">
              Здесь будут появиться графики, карточки с советами и быстрый лог для вашей фазы.
            </p>
          </CardContent>
        </Card>

        {/* Debug Info (для разработки) */}
        <div className="mt-8 text-xs text-gray-500 text-center">
          <p>ID пользователя: {userId}</p>
          <p>Текущая фаза: {userPhase}</p>
        </div>
      </div>
    </div>
  );
}
