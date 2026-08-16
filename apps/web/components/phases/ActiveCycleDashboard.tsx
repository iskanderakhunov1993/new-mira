"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ActiveCycleDashboard() {
  const cyclePhases = [
    {
      name: "Менструация",
      days: "1-5",
      color: "bg-red-100",
      textColor: "text-red-700",
      description: "Энергия низкая, отдыхайте",
    },
    {
      name: "Фолликулярная",
      days: "5-13",
      color: "bg-green-100",
      textColor: "text-green-700",
      description: "Энергия растет!",
    },
    {
      name: "Овуляция",
      days: "14-15",
      color: "bg-yellow-100",
      textColor: "text-yellow-700",
      description: "Пик фертильности",
    },
    {
      name: "Лютеиновая",
      days: "16-28",
      color: "bg-purple-100",
      textColor: "text-purple-700",
      description: "ПМС может появиться",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Current Phase Info */}
      <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-200">
        <CardHeader>
          <CardTitle className="text-lg">Окно овуляции</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="bg-white rounded-lg p-4 text-center">
              <div className="text-3xl font-bold text-orange-600">14-15</div>
              <div className="text-sm text-gray-600">дни цикла (осталось 3 дня)</div>
            </div>
            <div className="bg-yellow-100 rounded-lg p-3 text-sm text-center">
              ⚠️ Высокая фертильность. Используйте контрацепцию если необходимо.
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cycle Phases */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-gray-700">📅 Фазы цикла</h2>
        <div className="space-y-2">
          {cyclePhases.map((phase, idx) => (
            <div
              key={idx}
              className={`${phase.color} ${phase.textColor} rounded-lg p-3 border-l-4 border-current`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-semibold text-sm">{phase.name}</div>
                  <div className="text-xs opacity-75">{phase.description}</div>
                </div>
                <span className="text-xs font-medium">День {phase.days}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Contraception Tracker */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">💊 Контрацепция</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <span className="text-sm">Таблетка</span>
              <input type="checkbox" defaultChecked className="w-5 h-5" />
            </div>
            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <span className="text-sm">Презерватив</span>
              <input type="checkbox" className="w-5 h-5" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Symptoms Tracker */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">🤒 Симптомы сегодня</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-2">
            {["Головная боль", "Вздутие", "Перепады настроения", "Боль в груди", "Усталость"].map(
              (symptom, idx) => (
                <button
                  key={idx}
                  className="p-2 text-xs rounded-lg border border-gray-300 hover:bg-red-50 hover:border-red-300 transition-colors"
                >
                  {symptom}
                </button>
              )
            )}
          </div>
        </CardContent>
      </Card>

      <button className="w-full py-3 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-lg font-medium hover:shadow-lg transition-shadow">
        📝 Добавить запись сегодня
      </button>
    </div>
  );
}
