"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Cycle Phase Chart
export function CyclePhaseChart({ data = [] }: { data?: any[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">📊 Фазы цикла (последние 28 дней)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-40 bg-gradient-to-t from-red-50 to-transparent rounded border border-red-200 flex items-end gap-1 p-2">
          {Array.from({ length: 28 }).map((_, idx) => (
            <div
              key={idx}
              className={`flex-1 rounded-t opacity-70 hover:opacity-100 transition-opacity cursor-pointer`}
              style={{
                height: `${Math.random() * 100}%`,
                backgroundColor:
                  idx < 5
                    ? "#ef4444"
                    : idx < 13
                      ? "#10b981"
                      : idx < 15
                        ? "#f59e0b"
                        : "#a855f7",
              }}
              title={`День ${idx + 1}`}
            />
          ))}
        </div>
        <div className="flex gap-4 mt-3 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-red-500 rounded"></div>
            <span>Менструация</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-green-500 rounded"></div>
            <span>Фолликулярная</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-amber-500 rounded"></div>
            <span>Овуляция</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-purple-500 rounded"></div>
            <span>Лютеиновая</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Basal Temperature Chart
export function BasalTemperatureChart({ data = [] }: { data?: any[] }) {
  const temperatures = [36.2, 36.3, 36.3, 36.2, 36.5, 36.7, 36.8, 36.8, 36.9, 36.7, 36.8, 36.9, 37.0, 36.9];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">🌡️ Базальная температура</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-40 bg-gradient-to-t from-green-50 to-transparent rounded border border-green-200 flex items-end gap-1 p-2">
          {temperatures.map((temp, idx) => (
            <div
              key={idx}
              className="flex-1 bg-gradient-to-t from-green-400 to-green-300 rounded-t opacity-80 hover:opacity-100 transition-opacity cursor-pointer group relative"
              style={{ height: `${(temp - 36) * 50}%`, minHeight: "4px" }}
              title={`День ${idx + 1}: ${temp}°C`}
            >
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap">
                {temp}°C
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 text-xs text-gray-600 text-center">
          Температурный скачок указывает на овуляцию
        </div>
      </CardContent>
    </Card>
  );
}

// Pregnancy Progress Chart
export function PregnancyProgressChart({ weekOfPregnancy = 7 }: { weekOfPregnancy?: number }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">📈 Прогресс беременности</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-700">Неделя {weekOfPregnancy} из 40</span>
              <span className="text-sm text-gray-600">{Math.round((weekOfPregnancy / 40) * 100)}%</span>
            </div>
            <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-pink-400 to-rose-600 transition-all duration-500"
                style={{ width: `${(weekOfPregnancy / 40) * 100}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className={`p-2 rounded ${weekOfPregnancy <= 13 ? "bg-pink-100 border-2 border-pink-500" : "bg-gray-100 opacity-50"}`}>
              <div className="text-xs font-bold text-pink-700">1</div>
              <div className="text-xs text-gray-600">Триместр</div>
            </div>
            <div className={`p-2 rounded ${weekOfPregnancy > 13 && weekOfPregnancy <= 26 ? "bg-pink-100 border-2 border-pink-500" : "bg-gray-100 opacity-50"}`}>
              <div className="text-xs font-bold text-pink-700">2</div>
              <div className="text-xs text-gray-600">Триместр</div>
            </div>
            <div className={`p-2 rounded ${weekOfPregnancy > 26 ? "bg-pink-100 border-2 border-pink-500" : "bg-gray-100 opacity-50"}`}>
              <div className="text-xs font-bold text-pink-700">3</div>
              <div className="text-xs text-gray-600">Триместр</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Hot Flashes Frequency Chart
export function HotFlashesChart({ data = [7, 6, 8, 9, 7, 10, 8] }: { data?: number[] }) {
  const maxFlashes = Math.max(...data, 10);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">🔥 Частота приливов (последние 7 дней)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-40 bg-gradient-to-t from-orange-50 to-transparent rounded border border-orange-200 flex items-end gap-2 p-2">
          {["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map((day, idx) => (
            <div key={idx} className="flex-1 flex flex-col items-center">
              <div
                className="w-full bg-gradient-to-t from-orange-400 to-orange-300 rounded-t opacity-80 hover:opacity-100 transition-opacity cursor-pointer group relative flex items-end justify-center pb-1"
                style={{ height: `${(data[idx] / maxFlashes) * 100}%`, minHeight: "4px" }}
                title={`${day}: ${data[idx]} приливов`}
              >
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100">
                  {data[idx]}
                </div>
              </div>
              <span className="text-xs text-gray-600 mt-1">{day}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// Sleep Quality Chart
export function SleepQualityChart() {
  const sleepData = [
    { date: "Пн", hours: 5.5, quality: "poor" },
    { date: "Вт", hours: 6, quality: "fair" },
    { date: "Ср", hours: 7, quality: "good" },
    { date: "Чт", hours: 6.5, quality: "good" },
    { date: "Пт", hours: 7.5, quality: "excellent" },
    { date: "Сб", hours: 8, quality: "excellent" },
    { date: "Вс", hours: 7, quality: "good" },
  ];

  const qualityColors = {
    poor: "#ef4444",
    fair: "#f59e0b",
    good: "#10b981",
    excellent: "#0ea5e9",
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">😴 Качество сна (последние 7 дней)</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {sleepData.map((data, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <span className="text-xs font-medium text-gray-600 w-8">{data.date}</span>
              <div className="flex-1 h-6 bg-gray-100 rounded flex items-center">
                <div
                  className="h-6 rounded flex items-center justify-center text-xs font-bold text-white"
                  style={{
                    width: `${(data.hours / 8) * 100}%`,
                    backgroundColor: qualityColors[data.quality as keyof typeof qualityColors],
                  }}
                >
                  {data.hours}ч
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="flex gap-3 mt-3 text-xs">
          {Object.entries(qualityColors).map(([quality, color]) => (
            <div key={quality} className="flex items-center gap-1">
              <div className="w-3 h-3 rounded" style={{ backgroundColor: color }}></div>
              <span className="capitalize">{quality}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// Symptom Heatmap
export function SymptomHeatmap({ symptoms = ["Головная боль", "Вздутие", "Перепады настроения"] }: { symptoms?: string[] }) {
  const intensityData: Record<string, number[]> = {
    "Головная боль": [3, 2, 4, 3, 5, 2, 1],
    "Вздутие": [2, 3, 2, 4, 3, 2, 2],
    "Перепады настроения": [4, 3, 5, 4, 3, 2, 3],
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">🌡️ Интенсивность симптомов</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {symptoms.map((symptom) => (
            <div key={symptom}>
              <p className="text-xs font-medium text-gray-700 mb-1">{symptom}</p>
              <div className="flex gap-1">
                {(intensityData[symptom] || [1, 1, 1, 1, 1, 1, 1]).map((intensity, idx) => (
                  <div
                    key={idx}
                    className="flex-1 h-6 rounded bg-gray-200 flex items-center justify-center text-xs font-bold hover:opacity-80 transition-opacity"
                    style={{
                      backgroundColor:
                        intensity === 1
                          ? "#d1d5db"
                          : intensity === 2
                            ? "#fca5a5"
                            : intensity === 3
                              ? "#fca5a5"
                              : intensity === 4
                                ? "#ef4444"
                                : "#b91c1c",
                    }}
                    title={`День ${idx + 1}: ${intensity}/5`}
                  >
                    {intensity}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
