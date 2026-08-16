"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function FirstCyclesDashboard() {
  const educationalCards = [
    {
      id: 1,
      title: "Что такое менструальный цикл?",
      description: "Поймите основные фазы вашего цикла",
      icon: "📚",
    },
    {
      id: 2,
      title: "Как отслеживать симптомы?",
      description: "Научитесь распознавать признаки здоровья",
      icon: "📝",
    },
    {
      id: 3,
      title: "Когда овуляция?",
      description: "Узнайте окно фертильности",
      icon: "🔬",
    },
  ];

  const progress = 25;

  return (
    <div className="space-y-6">
      {/* Progress Section */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200">
        <CardHeader>
          <CardTitle className="text-lg">Ваше образовательное путешествие</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Прогресс обучения</span>
              <span className="text-sm font-semibold text-blue-600">{progress}%</span>
            </div>
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-400 to-indigo-600 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs text-gray-500">
              Завершено 1 из 4 уроков. Продолжайте, вы молодец! 💪
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Educational Cards */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-gray-700">📖 Сегодняшние уроки</h2>
        <div className="grid grid-cols-1 gap-3">
          {educationalCards.map((card) => (
            <Card key={card.id} className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="pt-4">
                <div className="flex gap-3">
                  <span className="text-2xl">{card.icon}</span>
                  <div className="flex-1">
                    <h3 className="font-semibold text-sm text-gray-900">{card.title}</h3>
                    <p className="text-xs text-gray-600">{card.description}</p>
                  </div>
                  <span className="text-gray-300">→</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Quick Stats */}
      <Card className="bg-white border border-gray-200">
        <CardHeader>
          <CardTitle className="text-sm">Быстрые факты</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">28</div>
              <div className="text-xs text-gray-600">дней в цикле</div>
            </div>
            <div className="text-center p-3 bg-pink-50 rounded-lg">
              <div className="text-2xl font-bold text-pink-600">5</div>
              <div className="text-xs text-gray-600">дней менструации</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Call to Action */}
      <button className="w-full py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg font-medium hover:shadow-lg transition-shadow">
        ▶️ Начать первый урок
      </button>
    </div>
  );
}
