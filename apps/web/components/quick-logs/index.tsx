"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// ACTIVE_CYCLE Quick-Log
export function CycleQuickLog() {
  const [showForm, setShowForm] = useState(false);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [contraception, setContraception] = useState("");

  const symptoms = ["Головная боль", "Вздутие", "Перепады настроения", "Боль в груди", "Усталость", "Судороги"];

  const handleSymptomToggle = (symptom: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom]
    );
  };

  const handleSubmit = async () => {
    console.log("Log submitted:", { selectedSymptoms, contraception });
    setShowForm(false);
    setSelectedSymptoms([]);
    setContraception("");
  };

  return (
    <Card className="bg-gradient-to-r from-red-50 to-pink-50 border-2 border-red-200">
      <CardHeader>
        <CardTitle className="text-sm">📝 Быстрый лог цикла</CardTitle>
      </CardHeader>
      <CardContent>
        {!showForm ? (
          <button
            onClick={() => setShowForm(true)}
            className="w-full py-2 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 transition-colors"
          >
            + Добавить запись
          </button>
        ) : (
          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-gray-700 mb-2 block">Симптомы</label>
              <div className="grid grid-cols-2 gap-2">
                {symptoms.map((symptom) => (
                  <button
                    key={symptom}
                    onClick={() => handleSymptomToggle(symptom)}
                    className={`p-2 text-xs rounded border transition-colors ${
                      selectedSymptoms.includes(symptom)
                        ? "bg-red-500 text-white border-red-500"
                        : "bg-white border-gray-300 text-gray-700 hover:border-red-300"
                    }`}
                  >
                    {symptom}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 mb-2 block">Контрацепция</label>
              <select
                value={contraception}
                onChange={(e) => setContraception(e.target.value)}
                className="w-full p-2 text-sm border border-gray-300 rounded"
              >
                <option value="">Выберите метод</option>
                <option value="pill">Таблетка</option>
                <option value="condom">Презерватив</option>
                <option value="iud">ВМС</option>
                <option value="none">Не используется</option>
              </select>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleSubmit}
                className="flex-1 py-2 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600"
              >
                Сохранить
              </button>
              <button
                onClick={() => setShowForm(false)}
                className="flex-1 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300"
              >
                Отмена
              </button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// PRE_PREGNANCY Quick-Log
export function FertilityQuickLog() {
  const [showForm, setShowForm] = useState(false);
  const [temperature, setTemperature] = useState("");
  const [cervicalMucus, setCervicalMucus] = useState("");
  const [ovulationTest, setOvulationTest] = useState("");

  const handleSubmit = async () => {
    console.log("Fertility log submitted:", { temperature, cervicalMucus, ovulationTest });
    setShowForm(false);
    setTemperature("");
    setCervicalMucus("");
    setOvulationTest("");
  };

  return (
    <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200">
      <CardHeader>
        <CardTitle className="text-sm">🌡️ Быстрый лог фертильности</CardTitle>
      </CardHeader>
      <CardContent>
        {!showForm ? (
          <button
            onClick={() => setShowForm(true)}
            className="w-full py-2 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors"
          >
            + Добавить запись
          </button>
        ) : (
          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">Базальная температура (°C)</label>
              <input
                type="number"
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
                placeholder="36.5"
                step="0.1"
                className="w-full p-2 text-sm border border-gray-300 rounded"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 mb-2 block">Цервикальная слизь</label>
              <select
                value={cervicalMucus}
                onChange={(e) => setCervicalMucus(e.target.value)}
                className="w-full p-2 text-sm border border-gray-300 rounded"
              >
                <option value="">Выберите тип</option>
                <option value="dry">Сухая</option>
                <option value="sticky">Липкая</option>
                <option value="creamy">Кремообразная</option>
                <option value="watery">Водянистая</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 mb-2 block">Тест на овуляцию</label>
              <select
                value={ovulationTest}
                onChange={(e) => setOvulationTest(e.target.value)}
                className="w-full p-2 text-sm border border-gray-300 rounded"
              >
                <option value="">Результат</option>
                <option value="negative">Отрицательный</option>
                <option value="positive">Положительный</option>
                <option value="not_taken">Не делала</option>
              </select>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleSubmit}
                className="flex-1 py-2 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600"
              >
                Сохранить
              </button>
              <button
                onClick={() => setShowForm(false)}
                className="flex-1 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300"
              >
                Отмена
              </button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// PREGNANCY Quick-Log
export function PregnancyQuickLog() {
  const [showForm, setShowForm] = useState(false);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [weight, setWeight] = useState("");

  const symptoms = ["Тошнота", "Усталость", "Боль в спине", "Частое мочеиспускание", "Схватки"];

  const handleSymptomToggle = (symptom: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom]
    );
  };

  const handleSubmit = async () => {
    console.log("Pregnancy log submitted:", { selectedSymptoms, weight });
    setShowForm(false);
    setSelectedSymptoms([]);
    setWeight("");
  };

  return (
    <Card className="bg-gradient-to-r from-pink-50 to-rose-50 border-2 border-pink-200">
      <CardHeader>
        <CardTitle className="text-sm">🤰 Быстрый лог беременности</CardTitle>
      </CardHeader>
      <CardContent>
        {!showForm ? (
          <button
            onClick={() => setShowForm(true)}
            className="w-full py-2 bg-pink-500 text-white rounded-lg font-medium hover:bg-pink-600 transition-colors"
          >
            + Добавить запись
          </button>
        ) : (
          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-gray-700 mb-2 block">Симптомы</label>
              <div className="grid grid-cols-2 gap-2">
                {symptoms.map((symptom) => (
                  <button
                    key={symptom}
                    onClick={() => handleSymptomToggle(symptom)}
                    className={`p-2 text-xs rounded border transition-colors ${
                      selectedSymptoms.includes(symptom)
                        ? "bg-pink-500 text-white border-pink-500"
                        : "bg-white border-gray-300 text-gray-700 hover:border-pink-300"
                    }`}
                  >
                    {symptom}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">Вес (кг)</label>
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="70.5"
                step="0.1"
                className="w-full p-2 text-sm border border-gray-300 rounded"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleSubmit}
                className="flex-1 py-2 bg-pink-500 text-white rounded-lg font-medium hover:bg-pink-600"
              >
                Сохранить
              </button>
              <button
                onClick={() => setShowForm(false)}
                className="flex-1 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300"
              >
                Отмена
              </button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// PERIMENOPAUSE/POST_MENOPAUSE Quick-Log
export function MenopauseQuickLog() {
  const [showForm, setShowForm] = useState(false);
  const [hotFlashes, setHotFlashes] = useState("");
  const [sleepQuality, setSleepQuality] = useState("");
  const [moodScore, setMoodScore] = useState("5");

  const handleSubmit = async () => {
    console.log("Menopause log submitted:", { hotFlashes, sleepQuality, moodScore });
    setShowForm(false);
    setHotFlashes("");
    setSleepQuality("");
    setMoodScore("5");
  };

  return (
    <Card className="bg-gradient-to-r from-orange-50 to-amber-50 border-2 border-orange-200">
      <CardHeader>
        <CardTitle className="text-sm">🔥 Быстрый лог здоровья</CardTitle>
      </CardHeader>
      <CardContent>
        {!showForm ? (
          <button
            onClick={() => setShowForm(true)}
            className="w-full py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition-colors"
          >
            + Добавить запись
          </button>
        ) : (
          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">Приливы жара (кол-во)</label>
              <input
                type="number"
                value={hotFlashes}
                onChange={(e) => setHotFlashes(e.target.value)}
                placeholder="0"
                min="0"
                className="w-full p-2 text-sm border border-gray-300 rounded"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 mb-2 block">Качество сна</label>
              <select
                value={sleepQuality}
                onChange={(e) => setSleepQuality(e.target.value)}
                className="w-full p-2 text-sm border border-gray-300 rounded"
              >
                <option value="">Выберите оценку</option>
                <option value="poor">Плохо</option>
                <option value="fair">Удовлетворительно</option>
                <option value="good">Хорошо</option>
                <option value="excellent">Отлично</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 mb-2 block">Настроение (1-10)</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => (
                  <button
                    key={score}
                    onClick={() => setMoodScore(score.toString())}
                    className={`flex-1 py-1 text-xs rounded border transition-colors ${
                      moodScore === score.toString()
                        ? "bg-orange-500 text-white border-orange-500"
                        : "bg-white border-gray-300 text-gray-700 hover:border-orange-300"
                    }`}
                  >
                    {score}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleSubmit}
                className="flex-1 py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600"
              >
                Сохранить
              </button>
              <button
                onClick={() => setShowForm(false)}
                className="flex-1 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300"
              >
                Отмена
              </button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
