import { NextResponse } from "next/server";
import { z } from "zod";
import { lifecycleModes, type LifecycleMode } from "@/lib/domain/lifecycle-mode";
import { getLifecycleTransitionPreview } from "@/lib/domain/lifecycle-personalization";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/supabase/auth";

export const runtime = "nodejs";

const stageSchema = z.object({
  kind: z.enum(lifecycleModes),
  startedOn: z.iso.date().optional(),
  source: z.enum(["onboarding", "profile", "confirmed_test", "user_confirmation"]).optional(),
  metadata: z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()])).optional(),
});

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

function serialize(stage: { id: string; kind: string; startedOn: Date; endedOn: Date | null; source: string; confidence: string; metadata?: unknown }) {
  return {
    id: stage.id,
    kind: stage.kind,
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
  if (active?.kind === parsed.data.kind) return NextResponse.json({ active: serialize(active), unchanged: true });

  const stage = await prisma.$transaction(async (tx) => {
    const currentMode: LifecycleMode = active && lifecycleModes.includes(active.kind as LifecycleMode) ? active.kind as LifecycleMode : "cycle";
    const preview = getLifecycleTransitionPreview(currentMode, parsed.data.kind, profile.goal ?? undefined, profile.carePrograms);
    await tx.healthStage.updateMany({
      where: { userId: user.id, endedOn: null },
      data: { endedOn: previousDate(startedOn) },
    });
    const nextStage = await tx.healthStage.create({
      data: {
        userId: user.id,
        kind: parsed.data.kind,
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
