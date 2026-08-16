"use client";

import React, { useState, useReducer } from "react";
import { useRouter } from "next/navigation";
import { completeOnboarding } from "@/app/actions/phase";
import {
  OnboardingData,
  OnboardingStep1Data,
  OnboardingStep2Data,
  OnboardingStep3Data,
  OnboardingStep4Data,
  OnboardingStep5Data,
  UserPhase,
  determinePhase,
  phaseDescriptions,
  phaseLabels,
} from "@/lib/domain/phase-system";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";

const TOTAL_STEPS = 6;

type OnboardingState = {
  currentStep: number;
  data: Partial<OnboardingData>;
  errors: string[];
  isLoading: boolean;
};

type OnboardingAction =
  | { type: "NEXT_STEP" }
  | { type: "PREV_STEP" }
  | { type: "SET_STEP"; payload: number }
  | { type: "UPDATE_DATA"; payload: Partial<OnboardingData> }
  | { type: "SET_ERRORS"; payload: string[] }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "RESET" };

function onboardingReducer(state: OnboardingState, action: OnboardingAction): OnboardingState {
  switch (action.type) {
    case "NEXT_STEP":
      return {
        ...state,
        currentStep: Math.min(state.currentStep + 1, TOTAL_STEPS),
        errors: [],
      };
    case "PREV_STEP":
      return {
        ...state,
        currentStep: Math.max(state.currentStep - 1, 1),
        errors: [],
      };
    case "SET_STEP":
      return {
        ...state,
        currentStep: action.payload,
        errors: [],
      };
    case "UPDATE_DATA":
      return {
        ...state,
        data: { ...state.data, ...action.payload },
      };
    case "SET_ERRORS":
      return {
        ...state,
        errors: action.payload,
      };
    case "SET_LOADING":
      return {
        ...state,
        isLoading: action.payload,
      };
    case "RESET":
      return {
        currentStep: 1,
        data: {},
        errors: [],
        isLoading: false,
      };
    default:
      return state;
  }
}

export function OnboardingWizard() {
  const router = useRouter();
  const [state, dispatch] = useReducer(onboardingReducer, {
    currentStep: 1,
    data: {},
    errors: [],
    isLoading: false,
  });

  const handleNext = () => {
    dispatch({ type: "NEXT_STEP" });
  };

  const handlePrev = () => {
    dispatch({ type: "PREV_STEP" });
  };

  const handleDataUpdate = (updates: Partial<OnboardingData>) => {
    dispatch({ type: "UPDATE_DATA", payload: updates });
  };

  const handleSubmit = async () => {
    if (state.data.confirmedPhase === undefined) {
      dispatch({ type: "SET_ERRORS", payload: ["Ошибка: фаза не определена"] });
      return;
    }

    dispatch({ type: "SET_LOADING", payload: true });

    try {
      await completeOnboarding(state.data as OnboardingData);
      router.push("/dashboard");
    } catch (error) {
      dispatch({
        type: "SET_ERRORS",
        payload: [error instanceof Error ? error.message : "Неизвестная ошибка"],
      });
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  };

  const progressValue = (state.currentStep / TOTAL_STEPS) * 100;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 to-purple-50 p-4">
      <Card className="w-full max-w-2xl shadow-lg">
        {/* Header */}
        <CardHeader className="border-b bg-white">
          <div className="space-y-2">
            <CardTitle className="text-2xl">Добро пожаловать в Mira</CardTitle>
            <CardDescription>
              Шаг {state.currentStep} из {TOTAL_STEPS}
            </CardDescription>
            <Progress value={progressValue} className="mt-4" />
          </div>
        </CardHeader>

        <CardContent className="pt-8">
          {/* Errors */}
          {state.errors.length > 0 && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm font-medium text-red-800">Ошибка:</p>
              <ul className="mt-2 text-sm text-red-700">
                {state.errors.map((error, i) => (
                  <li key={i}>• {error}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Step Content */}
          {state.currentStep === 1 && (
            <Step1 data={state.data as Partial<OnboardingStep1Data>} onUpdate={handleDataUpdate} />
          )}
          {state.currentStep === 2 && (
            <Step2 data={state.data as Partial<OnboardingStep2Data>} onUpdate={handleDataUpdate} />
          )}
          {state.currentStep === 3 && (
            <Step3 data={state.data as Partial<OnboardingStep3Data>} onUpdate={handleDataUpdate} />
          )}
          {state.currentStep === 4 && (
            <Step4 data={state.data as Partial<OnboardingStep4Data>} onUpdate={handleDataUpdate} />
          )}
          {state.currentStep === 5 && (
            <Step5 data={state.data as Partial<OnboardingStep5Data>} onUpdate={handleDataUpdate} />
          )}
          {state.currentStep === 6 && (
            <Step6
              data={state.data as Partial<OnboardingStep5Data>}
              onUpdate={handleDataUpdate}
              onConfirm={() => {
                const phase = determinePhase(state.data as OnboardingStep5Data);
                handleDataUpdate({ confirmedPhase: phase });
                handleSubmit();
              }}
              onEdit={() => dispatch({ type: "SET_STEP", payload: 1 })}
            />
          )}

          {/* Navigation */}
          <div className="flex gap-4 mt-8">
            <Button
              variant="outline"
              onClick={handlePrev}
              disabled={state.currentStep === 1 || state.isLoading}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Назад
            </Button>
            <Button
              onClick={handleNext}
              disabled={
                state.currentStep === TOTAL_STEPS || state.isLoading
              }
              className="flex-1 flex items-center gap-2"
            >
              Далее
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ============= Step Components =============

type StepProps<T> = {
  data: Partial<T>;
  onUpdate: (updates: Partial<OnboardingData>) => void;
};

function Step1({ data, onUpdate }: StepProps<OnboardingStep1Data>) {
  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const birthDate = e.target.value;
    const today = new Date();
    const birth = new Date(birthDate);
    const age = today.getFullYear() - birth.getFullYear();

    onUpdate({ birthDate, age });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-2">Когда вы родились?</h3>
        <p className="text-sm text-gray-600 mb-4">
          Это помогает нам дать правильные рекомендации для вашего возраста.
        </p>
        <Input
          type="date"
          value={data.birthDate || ""}
          onChange={handleDateChange}
          className="w-full"
        />
        {data.age && (
          <p className="mt-3 text-sm text-gray-600">
            Вам {data.age} лет
          </p>
        )}
      </div>
    </div>
  );
}

function Step2({ data, onUpdate }: StepProps<OnboardingStep2Data>) {
  const goals = [
    { value: "understand_cycle", label: "Просто трекать цикл" },
    { value: "planning_pregnancy", label: "Планирую беременность" },
    { value: "pregnant", label: "Уже беременна" },
    { value: "pms_concerns", label: "Меня беспокоит ПМС / боль" },
    { value: "cycle_changes", label: "Мне 40+ и цикл изменился" },
    { value: "menopause", label: "Мне 50+ / менопауза" },
    { value: "teen_cycles", label: "Я подросток, только начала" },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold mb-4">Какая ваша главная цель?</h3>
        <RadioGroup value={data.goal || ""} onValueChange={(v) => onUpdate({ goal: v as any })}>
          <div className="space-y-3">
            {goals.map((goal) => (
              <div key={goal.value} className="flex items-center space-x-2">
                <RadioGroupItem value={goal.value} id={goal.value} />
                <Label htmlFor={goal.value} className="cursor-pointer flex-1">
                  {goal.label}
                </Label>
              </div>
            ))}
          </div>
        </RadioGroup>
      </div>
    </div>
  );
}

function Step3({ data, onUpdate }: StepProps<OnboardingStep3Data>) {
  const options = [
    { value: "regular", label: "Регулярный (±3 дня)" },
    { value: "irregular", label: "Нерегулярный" },
    { value: "first_year", label: "Первый год" },
    { value: "no_cycle", label: "Нет цикла (беременность / менопауза)" },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold mb-4">Как выглядит ваш цикл?</h3>
        <RadioGroup value={data.cycleStatus || ""} onValueChange={(v) => onUpdate({ cycleStatus: v as any })}>
          <div className="space-y-3">
            {options.map((opt) => (
              <div key={opt.value} className="flex items-center space-x-2">
                <RadioGroupItem value={opt.value} id={opt.value} />
                <Label htmlFor={opt.value} className="cursor-pointer flex-1">
                  {opt.label}
                </Label>
              </div>
            ))}
          </div>
        </RadioGroup>
      </div>
    </div>
  );
}

function Step4({ data, onUpdate }: StepProps<OnboardingStep4Data>) {
  const options = [
    { value: "inactive", label: "Не активна" },
    { value: "condom", label: "Презерватив" },
    { value: "hormonal", label: "Гормональная" },
    { value: "iud", label: "ВМС" },
    { value: "calendar", label: "Календарный метод" },
    { value: "none", label: "Не использую" },
  ];

  const handleToggle = (value: string) => {
    const current = data.contraception || [];
    const updated = current.includes(value as any)
      ? current.filter((c) => c !== value)
      : [...current, value as any];
    onUpdate({ contraception: updated });
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold mb-4">Какую контрацепцию вы используете?</h3>
        <p className="text-sm text-gray-600 mb-4">Можно выбрать несколько вариантов</p>
        <div className="space-y-3">
          {options.map((opt) => (
            <div key={opt.value} className="flex items-center space-x-2">
              <Checkbox
                id={opt.value}
                checked={(data.contraception || []).includes(opt.value as any)}
                onCheckedChange={() => handleToggle(opt.value)}
              />
              <Label htmlFor={opt.value} className="cursor-pointer flex-1">
                {opt.label}
              </Label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Step5({ data, onUpdate }: StepProps<OnboardingStep5Data>) {
  const symptoms = [
    { value: "period_pain", label: "Боль при менструации" },
    { value: "pms_mood", label: "ПМС / раздражительность" },
    { value: "irregularity", label: "Нерегулярность" },
    { value: "heavy_bleeding", label: "Обильные выделения" },
    { value: "cycle_skip", label: "Пропуски цикла" },
    { value: "hot_flashes", label: "Приливы жара" },
    { value: "dryness", label: "Сухость" },
    { value: "sleep_issues", label: "Проблемы со сном" },
    { value: "other", label: "Другое" },
  ];

  const handleToggle = (value: string) => {
    const current = data.topSymptoms || [];
    const updated = current.includes(value as any)
      ? current.filter((s) => s !== value)
      : [...current, value as any];
    onUpdate({ topSymptoms: updated });
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold mb-4">Какие симптомы вас больше всего беспокоят?</h3>
        <p className="text-sm text-gray-600 mb-4">Выберите 1-3 основных</p>
        <div className="space-y-3">
          {symptoms.map((sym) => (
            <div key={sym.value} className="flex items-center space-x-2">
              <Checkbox
                id={sym.value}
                checked={(data.topSymptoms || []).includes(sym.value as any)}
                onCheckedChange={() => handleToggle(sym.value)}
              />
              <Label htmlFor={sym.value} className="cursor-pointer flex-1">
                {sym.label}
              </Label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Step6({
  data,
  onConfirm,
  onEdit,
}: StepProps<OnboardingStep5Data> & {
  onConfirm: () => void;
  onEdit: () => void;
}) {
  const phase = determinePhase(data as OnboardingStep5Data);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold mb-4">Ваша категория</h3>
        <Card className="border-2 border-purple-200 bg-purple-50">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-2xl">{phaseLabels[phase]}</CardTitle>
                <CardDescription className="mt-2 text-base">
                  {phaseDescriptions[phase]}
                </CardDescription>
              </div>
              <CheckCircle2 className="w-8 h-8 text-green-600 flex-shrink-0" />
            </div>
          </CardHeader>
        </Card>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          💡 <strong>Совет:</strong> Вы всегда сможете изменить свою категорию в настройках профиля, если это понадобится.
        </p>
      </div>

      <div className="flex gap-3">
        <Button variant="outline" onClick={onEdit} className="flex-1">
          Изменить
        </Button>
        <Button onClick={onConfirm} className="flex-1">
          Всё верно
        </Button>
      </div>
    </div>
  );
}
