import type { MedicationIntake } from "./medication";
import type { LifecycleEntryData } from "./lifecycle-tracking";

export type PeriodFlow = "spotting" | "light" | "medium" | "heavy";
export type Mood = "low" | "calm" | "good";
export type Energy = "low" | "normal" | "high";

export type DomainEntry = {
  date: string;
  period?: PeriodFlow;
  periodStarted?: boolean;
  periodEnded?: boolean;
  mood?: Mood;
  energy?: Energy;
  pain?: number;
  symptoms?: string[];
  symptomIntensity?: Record<string, 1 | 2 | 3>;
  medicationIntakes?: MedicationIntake[];
  lifecycleData?: LifecycleEntryData;
  waterMl?: number;
  weightKg?: number;
  basalTemperature?: number;
  ovulationTest?: "negative" | "positive" | "unclear" | null;
  sleepHours?: number;
  notes?: string;
};

export type CyclePattern = "regular" | "irregular" | "unknown";
