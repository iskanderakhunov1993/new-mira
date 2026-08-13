import {
  journeyIsAvailableForBase,
  resolveLifecycleMode,
  type LifecycleBaseStage,
  type LifecycleContext,
  type LifecycleJourney,
  type LifecycleMode,
} from "./lifecycle-mode";

export const journeyOutcomes = ["birth", "loss", "termination", "not_specified"] as const;
export type JourneyOutcome = typeof journeyOutcomes[number];

const allowedJourneyTransitions: Record<LifecycleJourney | "none", readonly (LifecycleJourney | "none")[]> = {
  none: ["none", "trying_to_conceive", "pregnancy", "postpartum"],
  trying_to_conceive: ["none", "trying_to_conceive", "pregnancy"],
  pregnancy: ["none", "pregnancy", "postpartum"],
  postpartum: ["none", "pregnancy", "postpartum"],
};

export type LifecycleTransitionInput = {
  current: LifecycleContext;
  nextBaseKind: LifecycleBaseStage;
  nextJourneyKind?: LifecycleJourney;
  outcome?: JourneyOutcome;
};

export type LifecycleTransitionResult = {
  allowed: boolean;
  reason?: "journey_not_available" | "invalid_journey_transition";
  next: LifecycleContext;
  effectiveMode: LifecycleMode;
  returnToKind?: LifecycleBaseStage;
};

export function planLifecycleTransition(input: LifecycleTransitionInput): LifecycleTransitionResult {
  const next: LifecycleContext = { baseKind: input.nextBaseKind, journeyKind: input.nextJourneyKind };
  if (!journeyIsAvailableForBase(next.baseKind, next.journeyKind)) {
    return { allowed: false, reason: "journey_not_available", next, effectiveMode: resolveLifecycleMode(next) };
  }

  const currentJourney = input.current.journeyKind ?? "none";
  const nextJourney = next.journeyKind ?? "none";
  if (!allowedJourneyTransitions[currentJourney].includes(nextJourney)) {
    return { allowed: false, reason: "invalid_journey_transition", next, effectiveMode: resolveLifecycleMode(next) };
  }

  return {
    allowed: true,
    next,
    effectiveMode: resolveLifecycleMode(next),
    returnToKind: next.journeyKind ? next.baseKind : undefined,
  };
}

export function needsPregnancyOutcome(current?: LifecycleJourney, next?: LifecycleJourney): boolean {
  return current === "pregnancy" && next !== "pregnancy";
}
