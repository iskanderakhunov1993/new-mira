"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CycleQuickLog, FertilityQuickLog, PregnancyQuickLog, MenopauseQuickLog } from "@/components/quick-logs";
import { CyclePhaseChart, BasalTemperatureChart, PregnancyProgressChart, HotFlashesChart, SleepQualityChart, SymptomHeatmap } from "@/components/charts";
import { AlertsContainer, generatePhaseAlerts } from "@/components/alerts";

// FIRST_CYCLES Dashboard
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

// ACTIVE_CYCLE Dashboard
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

      {/* Quick Log */}
      <CycleQuickLog />

      {/* Charts */}
      <CyclePhaseChart />
      <SymptomHeatmap symptoms={["Головная боль", "Вздутие", "Перепады настроения"]} />

      {/* Alerts */}
      <AlertsContainer alerts={generatePhaseAlerts("ACTIVE_CYCLE")} />
    </div>
  );
}

// PRE_PREGNANCY Dashboard
export function PregnancyPrep() {
  return (
    <div className="space-y-6">
      {/* Fertility Window */}
      <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200">
        <CardHeader>
          <CardTitle className="text-lg">🎯 Окно фертильности</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="grid grid-cols-5 gap-1">
              {[18, 19, 20, 21, 22].map((day) => (
                <div
                  key={day}
                  className={`p-2 text-center rounded text-xs font-semibold ${
                    day === 20
                      ? "bg-green-500 text-white ring-2 ring-green-700"
                      : "bg-green-100 text-green-700"
                  }`}
                >
                  {day}
                </div>
              ))}
            </div>
            <div className="bg-white rounded-lg p-3 text-center">
              <div className="text-sm text-gray-600">Овуляция ожидается</div>
              <div className="text-2xl font-bold text-green-600">День 20-21</div>
              <div className="text-xs text-gray-500 mt-1">Окончание окна: через 4 дня</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Basal Temperature Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">🌡️ Кривая базальной температуры</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="h-32 bg-gradient-to-t from-green-50 to-transparent rounded border border-green-200 flex items-end gap-1 p-2">
              {[36.2, 36.3, 36.3, 36.2, 36.5, 36.7, 36.8, 36.8, 36.9].map((temp, idx) => (
                <div
                  key={idx}
                  className="flex-1 bg-green-400 rounded-t opacity-70 hover:opacity-100 transition-opacity"
                  style={{ height: `${(temp - 36) * 50}%`, minHeight: "4px" }}
                  title={`День ${idx + 1}: ${temp}°C`}
                />
              ))}
            </div>
            <div className="text-xs text-gray-600 text-center">Температурный скачок = признак овуляции</div>
          </div>
        </CardContent>
      </Card>

      {/* Fertility Tracking */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">🩸 Отслеживание фертильности</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            {["Тест на овуляцию", "Цервикальная слизь", "Боль при овуляции", "Повышение либидо"].map(
              (indicator, idx) => (
                <button
                  key={idx}
                  className="p-2 text-xs rounded-lg border border-green-300 bg-green-50 text-green-700 hover:bg-green-100 transition-colors font-medium"
                >
                  {indicator}
                </button>
              )
            )}
          </div>
        </CardContent>
      </Card>

      {/* Vitamin Tracking */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">💊 Витамины и добавки</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[
              { name: "Фолиевая кислота", dose: "400 мкг", taken: true },
              { name: "Витамин D", dose: "1000 МЕ", taken: true },
              { name: "Железо", dose: "18 мг", taken: false },
            ].map((vitamin, idx) => (
              <div key={idx} className="flex items-center justify-between p-2 bg-green-50 rounded">
                <div>
                  <div className="text-sm font-medium text-gray-900">{vitamin.name}</div>
                  <div className="text-xs text-gray-500">{vitamin.dose}</div>
                </div>
                <input type="checkbox" defaultChecked={vitamin.taken} className="w-5 h-5" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Conception Tips */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
        <div className="font-semibold text-sm text-blue-900">💡 Совет</div>
        <div className="text-sm text-blue-800">
          Регулярный половой акт каждые 2-3 дня увеличивает шансы на зачатие. Начните принимать
          фолиевую кислоту уже сейчас!
        </div>
      </div>

      {/* Quick Log */}
      <FertilityQuickLog />

      {/* Charts */}
      <BasalTemperatureChart />
      <SymptomHeatmap symptoms={["Боль при овуляции", "Повышение либидо"]} />

      {/* Alerts */}
      <AlertsContainer alerts={generatePhaseAlerts("PRE_PREGNANCY")} />
    </div>
  );
}

// PREGNANCY Dashboard
export function Pregnancy() {
  const upcomingChecks = [
    { week: "8-10", name: "Первое УЗИ", status: "планируется", days: "через 3 дня" },
    { week: "12", name: "Первый скрининг", status: "запланировано", days: "через 15 дней" },
  ];

  return (
    <div className="space-y-6">
      {/* Trimester Progress */}
      <Card className="bg-gradient-to-r from-pink-50 to-rose-50 border-2 border-pink-200">
        <CardHeader>
          <CardTitle className="text-lg">🤰 Триместр беременности</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-pink-200 rounded-lg p-3">
                <div className="text-xl font-bold text-pink-700">1</div>
                <div className="text-xs text-pink-600">Триместр</div>
              </div>
              <div className="bg-gray-200 rounded-lg p-3 opacity-50">
                <div className="text-xl font-bold text-gray-700">2</div>
                <div className="text-xs text-gray-600">Триместр</div>
              </div>
              <div className="bg-gray-200 rounded-lg p-3 opacity-50">
                <div className="text-xl font-bold text-gray-700">3</div>
                <div className="text-xs text-gray-600">Триместр</div>
              </div>
            </div>
            <div className="bg-white rounded-lg p-3 text-center">
              <div className="text-sm text-gray-600">Неделя беременности</div>
              <div className="text-3xl font-bold text-pink-600">7 недель</div>
              <div className="text-xs text-gray-500 mt-1">Дата родов: примерно 20 мая 2027</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Fetal Development */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">👶 Развитие плода</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="bg-pink-50 rounded-lg p-3">
            <div className="text-sm font-semibold text-pink-700">Неделя 7</div>
            <div className="text-xs text-gray-600 mt-1">
              Начинает развиваться сердце. Размер плода: горошина 🫘
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Upcoming Checks */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">📋 Предстоящие приёмы</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {upcomingChecks.map((check, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <div className="font-semibold text-sm text-gray-900">{check.name}</div>
                  <div className="text-xs text-gray-500">Неделя {check.week}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-medium text-pink-600">{check.status}</div>
                  <div className="text-xs text-gray-500">{check.days}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Symptoms During Pregnancy */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">🤒 Текущие симптомы</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {["Тошнота", "Усталость", "Боль в спине", "Частое мочеиспускание"].map(
              (symptom, idx) => (
                <label key={idx} className="flex items-center gap-2 p-2 bg-gray-50 rounded cursor-pointer">
                  <input type="checkbox" defaultChecked className="w-4 h-4" />
                  <span className="text-sm text-gray-700">{symptom}</span>
                </label>
              )
            )}
          </div>
        </CardContent>
      </Card>

      {/* Health Tips */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
        <div className="font-semibold text-sm text-blue-900">💡 Совет на сегодня</div>
        <div className="text-sm text-blue-800">
          Пейте больше воды и отдыхайте. Тошнота должна пройти ко второму триместру.
        </div>
      </div>

      {/* Quick Log */}
      <PregnancyQuickLog />

      {/* Charts */}
      <PregnancyProgressChart weekOfPregnancy={7} />
      <SymptomHeatmap symptoms={["Тошнота", "Усталость", "Боль в спине"]} />

      {/* Alerts */}
      <AlertsContainer alerts={generatePhaseAlerts("PREGNANCY")} />
    </div>
  );
}

// PERIMENOPAUSE Dashboard
export function Perimenopause() {
  return (
    <div className="space-y-6">
      {/* Hot Flashes Tracker */}
      <Card className="bg-gradient-to-r from-orange-50 to-amber-50 border-2 border-orange-200">
        <CardHeader>
          <CardTitle className="text-lg">🔥 Приливы жара</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-orange-100 rounded-lg p-3 text-center">
                <div className="text-2xl font-bold text-orange-600">7</div>
                <div className="text-xs text-orange-700">приливов сегодня</div>
              </div>
              <div className="bg-amber-100 rounded-lg p-3 text-center">
                <div className="text-2xl font-bold text-amber-600">31</div>
                <div className="text-xs text-amber-700">на этой неделе</div>
              </div>
            </div>
            <div className="text-xs text-gray-600 text-center">
              Тренд: ⬆️ +15% на этой неделе
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sleep Quality */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">😴 Качество сна</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-2">
            {[
              { date: "Сегодня", hours: "5.5", quality: "Плохо", icon: "😴" },
              { date: "Вчера", hours: "6", quality: "Средне", icon: "😐" },
              { date: "2 дня назад", hours: "7.5", quality: "Хорошо", icon: "😊" },
            ].map((sleep, idx) => (
              <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                <div>
                  <div className="text-sm text-gray-900">{sleep.date}</div>
                  <div className="text-xs text-gray-600">{sleep.hours} часов</div>
                </div>
                <div className="text-right">
                  <span className="text-lg">{sleep.icon}</span>
                  <div className="text-xs font-medium text-gray-700">{sleep.quality}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Irregular Cycle Calendar */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">📅 Нерегулярный цикл</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="grid grid-cols-7 gap-1 text-center text-xs">
              {["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map((day) => (
                <div key={day} className="font-semibold text-gray-600">
                  {day}
                </div>
              ))}
              {[null, null, 1, 2, 3, 4, 5].map((day, idx) =>
                day ? (
                  <div key={idx} className="p-2 bg-orange-50 rounded text-gray-600 text-xs">
                    {day}
                  </div>
                ) : (
                  <div key={idx} />
                )
              )}
              {Array.from({ length: 21 }, (_, i) => i + 6).map((day) => (
                <div
                  key={day}
                  className={`p-2 rounded text-xs ${
                    day === 12 ? "bg-red-200 text-red-700 font-bold" : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {day}
                </div>
              ))}
            </div>
            <div className="text-xs text-gray-600 text-center">
              🔴 Менструация: дни 12-16. Интервал нерегулярный (24-35 дней)
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Hormone Symptom Log */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">🧬 Гормональные симптомы</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[
              "Приливы жара",
              "Ночная потливость",
              "Перепады настроения",
              "Сухость влагалища",
              "Бессонница",
              "Головные боли",
            ].map((symptom, idx) => (
              <label key={idx} className="flex items-center gap-2 p-2 bg-gray-50 rounded cursor-pointer">
                <input
                  type="checkbox"
                  defaultChecked={idx < 3}
                  className="w-4 h-4"
                />
                <span className="text-sm text-gray-700">{symptom}</span>
              </label>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Wellness Tips */}
      <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 space-y-2">
        <div className="font-semibold text-sm text-orange-900">💡 Совет на сегодня</div>
        <div className="text-sm text-orange-800">
          Попробуйте дыхательные упражнения при приливах. Вдохните на счет 4, задержите на 4,
          выдохните на 4.
        </div>
      </div>

      {/* Quick Log */}
      <MenopauseQuickLog />

      {/* Charts */}
      <HotFlashesChart />
      <SleepQualityChart />

      {/* Alerts */}
      <AlertsContainer alerts={generatePhaseAlerts("PERIMENOPAUSE")} />
    </div>
  );
}

// POST_MENOPAUSE Dashboard
export function PostMenopauseDashboard() {
  return (
    <div className="space-y-6">
      {/* Health Metrics */}
      <Card className="bg-gradient-to-r from-purple-50 to-violet-50 border-2 border-purple-200">
        <CardHeader>
          <CardTitle className="text-lg">💜 Показатели здоровья</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Вес", value: "62.5", unit: "кг", status: "норма" },
              { label: "АД", value: "125/82", unit: "мм рт.ст.", status: "норма" },
              { label: "Пульс", value: "68", unit: "уд/мин", status: "хорошо" },
              { label: "Настроение", value: "😊", unit: "хорошее", status: "отлично" },
            ].map((metric, idx) => (
              <div key={idx} className="bg-white rounded-lg p-3 border border-purple-100">
                <div className="text-xs text-gray-600">{metric.label}</div>
                <div className="text-2xl font-bold text-purple-600">{metric.value}</div>
                <div className="text-xs text-gray-500">{metric.unit}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Wellness Tracking */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">🏃‍♀️ Отслеживание здоровья</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            {[
              { icon: "🚶‍♀️", label: "Шаги", value: "8,432" },
              { icon: "💪", label: "Упражнения", value: "45 мин" },
              { icon: "🥗", label: "Вода", value: "2.2 л" },
              { icon: "😴", label: "Сон", value: "7.5 ч" },
            ].map((activity, idx) => (
              <div
                key={idx}
                className="bg-gradient-to-br from-purple-50 to-violet-50 rounded-lg p-3 border border-purple-100"
              >
                <div className="text-2xl mb-1">{activity.icon}</div>
                <div className="text-xs text-gray-600">{activity.label}</div>
                <div className="text-lg font-bold text-purple-700">{activity.value}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Bone Health */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">🦴 Здоровье костей</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="bg-purple-50 rounded-lg p-3 border border-purple-200">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-900">Минеральная плотность костей</span>
              <span className="text-xs font-semibold text-purple-600">Последний скрининг: 3м назад</span>
            </div>
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-purple-400 to-violet-600 w-3/4" />
            </div>
            <div className="text-xs text-gray-600 mt-2">T-оценка: -0.8 (нормально)</div>
          </div>
          <div className="text-xs bg-blue-50 p-2 rounded text-blue-800">
            ℹ️ Рекомендуется повторное сканирование каждые 2 года. В норме!
          </div>
        </CardContent>
      </Card>

      {/* Cardiovascular Health */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">❤️ Здоровье сердца</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {[
            { name: "Холестерин", value: "195", unit: "мг/дл", status: "✅" },
            { name: "ЛПВП (хороший)", value: "55", unit: "мг/дл", status: "✅" },
            { name: "ЛПНП (плохой)", value: "120", unit: "мг/дл", status: "⚠️" },
            { name: "Триглицериды", value: "100", unit: "мг/дл", status: "✅" },
          ].map((test, idx) => (
            <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <div>
                <div className="text-sm font-medium text-gray-900">{test.name}</div>
                <div className="text-xs text-gray-500">
                  {test.value} {test.unit}
                </div>
              </div>
              <span className="text-lg">{test.status}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Health History */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">📋 История здоровья</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            {[
              "✅ Последняя маммография: 1 месяц назад",
              "✅ Последняя гинекологическая проверка: 3 месяца назад",
              "✅ Последний анализ крови: 2 месяца назад",
              "⚠️ Требуется: Скрининг колоноскопии",
            ].map((item, idx) => (
              <div key={idx} className="p-2 bg-gray-50 rounded text-gray-700">
                {item}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Wellness Tips */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 space-y-2">
        <div className="font-semibold text-sm text-purple-900">💡 Совет на сегодня</div>
        <div className="text-sm text-purple-800">
          Регулярные физические упражнения поддерживают здоровье сердца и укрепляют кости. Завершите
          30 минут активности! 💪
        </div>
      </div>

      {/* Quick Log */}
      <MenopauseQuickLog />

      {/* Charts */}
      <SleepQualityChart />

      {/* Alerts */}
      <AlertsContainer alerts={generatePhaseAlerts("POST_MENOPAUSE")} />
    </div>
  );
}
