import { NextResponse } from "next/server";
import { z } from "zod";
import { isLifecycleBaseStage, isLifecycleJourney, lifecycleBaseStages, lifecycleJourneys, lifecycleModes, resolveLifecycleMode, type LifecycleBaseStage, type LifecycleContext, type LifecycleMode } from "@/lib/domain/lifecycle-mode";
import { getLifecycleTransitionPreview } from "@/lib/domain/lifecycle-personalization";
import { journeyOutcomes, needsPregnancyOutcome, planLifecycleTransition } from "@/lib/domain/lifecycle-transition";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/supabase/auth";

export const runtime = "nodejs";

const stageSchema = z.object({
  kind: z.enum(lifecycleModes).optional(),
  baseKind: z.enum(lifecycleBaseStages).optional(),
  journeyKind: z.enum(lifecycleJourneys).nullable().optional(),
  outcome: z.enum(journeyOutcomes).optional(),
  startedOn: z.iso.date().optional(),
  source: z.enum(["onboarding", "profile", "confirmed_test", "user_confirmation"]).optional(),
  metadata: z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()])).optional(),
}).refine((value) => value.kind || value.baseKind, { message: "Lifecycle context is required" });

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function asDate(date: string) {
  return new Date(`${date}T00:00:00.000Z`);
}

function previousDate(date: string) {
  const value = asDate(date);
  value.setUTCDate(value.getUTCDate() - 1);
  return value;
}

function serialize(stage: { id: string; kind: string; baseKind: string; journeyKind: string | null; returnToKind: string | null; startedOn: Date; endedOn: Date | null; source: string; confidence: string; metadata?: unknown }) {
  return {
    id: stage.id,
    kind: stage.kind,
    baseKind: isLifecycleBaseStage(stage.baseKind) ? stage.baseKind : "cycle",
    journeyKind: isLifecycleJourney(stage.journeyKind) ? stage.journeyKind : undefined,
    returnToKind: isLifecycleBaseStage(stage.returnToKind) ? stage.returnToKind : undefined,
    startedOn: stage.startedOn.toISOString().slice(0, 10),
    endedOn: stage.endedOn?.toISOString().slice(0, 10),
    source: stage.source,
    confidence: stage.confidence,
    metadata: stage.metadata && typeof stage.metadata === "object" ? stage.metadata : undefined,
  };
}

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const stages = await prisma.healthStage.findMany({
    where: { userId: user.id },
    orderBy: [{ startedOn: "desc" }, { createdAt: "desc" }],
  });
  const history = stages.map(serialize);
  return NextResponse.json({ active: history.find((stage) => !stage.endedOn), history });
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = stageSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid lifecycle stage", details: parsed.error.flatten() }, { status: 400 });

  const startedOn = parsed.data.startedOn ?? todayKey();
  const source = parsed.data.source ?? "user_confirmation";
  const profile = await prisma.profile.findUnique({ where: { id: user.id }, select: { id: true, goal: true, carePrograms: true } });
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  const active = await prisma.healthStage.findFirst({
    where: { userId: user.id, endedOn: null },
    orderBy: [{ startedOn: "desc" }, { createdAt: "desc" }],
  });
  const legacyMode = parsed.data.kind;
  const fallbackBase: LifecycleBaseStage = active && isLifecycleBaseStage(active.baseKind) ? active.baseKind : active && isLifecycleBaseStage(active.kind) ? active.kind : "cycle";
  const nextContext: LifecycleContext = parsed.data.baseKind
    ? { baseKind: parsed.data.baseKind, journeyKind: parsed.data.journeyKind ?? undefined }
    : legacyMode && isLifecycleBaseStage(legacyMode)
      ? { baseKind: legacyMode }
      : { baseKind: fallbackBase, journeyKind: legacyMode && isLifecycleJourney(legacyMode) ? legacyMode : undefined };
  const currentContext: LifecycleContext = {
    baseKind: fallbackBase,
    journeyKind: active && isLifecycleJourney(active.journeyKind) ? active.journeyKind : active && isLifecycleJourney(active.kind) ? active.kind : undefined,
  };
  const transition = planLifecycleTransition({ current: currentContext, nextBaseKind: nextContext.baseKind, nextJourneyKind: nextContext.journeyKind, outcome: parsed.data.outcome });
  if (!transition.allowed) return NextResponse.json({ error: "Lifecycle transition is not available", reason: transition.reason }, { status: 409 });
  if (needsPregnancyOutcome(currentContext.journeyKind, nextContext.journeyKind) && !parsed.data.outcome) {
    return NextResponse.json({ error: "Pregnancy outcome choice is required", reason: "outcome_required" }, { status: 409 });
  }
  const nextMode = resolveLifecycleMode(nextContext);
  if (active?.kind === nextMode && active.baseKind === nextContext.baseKind && (active.journeyKind ?? undefined) === nextContext.journeyKind) return NextResponse.json({ active: serialize(active), unchanged: true });

  const stage = await prisma.$transaction(async (tx) => {
    const currentMode: LifecycleMode = active && lifecycleModes.includes(active.kind as LifecycleMode) ? active.kind as LifecycleMode : "cycle";
    const preview = getLifecycleTransitionPreview(currentMode, nextMode, profile.goal ?? undefined, profile.carePrograms);
    if (active) {
      const currentMetadata = active.metadata && typeof active.metadata === "object" && !Array.isArray(active.metadata) ? active.metadata : {};
      await tx.healthStage.update({
        where: { id: active.id },
        data: {
          endedOn: previousDate(startedOn),
          metadata: parsed.data.outcome ? { ...currentMetadata, journeyOutcome: parsed.data.outcome } : currentMetadata,
        },
      });
    }
    const nextStage = await tx.healthStage.create({
      data: {
        userId: user.id,
        kind: nextMode,
        baseKind: nextContext.baseKind,
        journeyKind: nextContext.journeyKind,
        returnToKind: transition.returnToKind,
        startedOn: asDate(startedOn),
        source,
        confidence: source === "confirmed_test" ? "confirmed" : "self_reported",
        metadata: parsed.data.metadata,
      },
    });
    await tx.profile.update({
      where: { id: user.id },
      data: { goal: preview.nextGoal, carePrograms: preview.nextPrograms },
    });
    return nextStage;
  });

  return NextResponse.json({ active: serialize(stage) }, { status: 201 });
}
