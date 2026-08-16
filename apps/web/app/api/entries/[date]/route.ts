import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/supabase/auth";
import { dateParamSchema, entryUpdateSchema, serializeEntry } from "@/lib/server/entry-contract";
import { Prisma } from "@/generated/prisma/client";
import { isLifecycleDataRelevantForMode } from "@/lib/domain/lifecycle-tracking";
import { isLifecycleBaseStage, isLifecycleJourney, lifecycleModes, resolveHealthStageMode } from "@/lib/domain/lifecycle-mode";

export const runtime = "nodejs";

async function context(requestContext: { params: Promise<{ date: string }> }) {
  const user = await getAuthenticatedUser();
  if (!user) return { response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  const parsedDate = dateParamSchema.safeParse((await requestContext.params).date);
  if (!parsedDate.success) return { response: NextResponse.json({ error: "Invalid date" }, { status: 400 }) };
  return { user, date: parsedDate.data, dateValue: new Date(`${parsedDate.data}T00:00:00.000Z`) };
}

export async function GET(_: Request, requestContext: { params: Promise<{ date: string }> }) {
  const current = await context(requestContext);
  if ("response" in current) return current.response;
  const entry = await prisma.entry.findUnique({ where: { userId_date: { userId: current.user.id, date: current.dateValue } } });
  return NextResponse.json(entry ? serializeEntry(entry) : null);
}

export async function PUT(request: Request, requestContext: { params: Promise<{ date: string }> }) {
  const current = await context(requestContext);
  if ("response" in current) return current.response;
  const parsed = entryUpdateSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid entry data", details: parsed.error.flatten() }, { status: 400 });
  const activeStage = await prisma.healthStage.findFirst({
    where: { userId: current.user.id, endedOn: null },
    orderBy: [{ startedOn: "desc" }, { createdAt: "desc" }],
    select: { id: true, kind: true, baseKind: true, journeyKind: true },
  });
  const payload = parsed.data;
  const mode = resolveHealthStageMode(activeStage ? {
    kind: lifecycleModes.includes(activeStage.kind as typeof lifecycleModes[number]) ? activeStage.kind as typeof lifecycleModes[number] : undefined,
    baseKind: isLifecycleBaseStage(activeStage.baseKind) ? activeStage.baseKind : undefined,
    journeyKind: isLifecycleJourney(activeStage.journeyKind) ? activeStage.journeyKind : undefined,
  } : null);
  if (payload.lifecycleData && !isLifecycleDataRelevantForMode(payload.lifecycleData, mode)) {
    return NextResponse.json({ error: "Данные не соответствуют выбранному периоду жизни" }, { status: 400 });
  }
  const data = {
    ...payload,
    symptomIntensity: payload.symptomIntensity === null ? Prisma.JsonNull : payload.symptomIntensity,
    medicationIntakes: payload.medicationIntakes === null ? Prisma.JsonNull : payload.medicationIntakes,
    lifecycleData: payload.lifecycleData === null ? Prisma.JsonNull : payload.lifecycleData,
  };
  const entry = await prisma.entry.upsert({
    where: { userId_date: { userId: current.user.id, date: current.dateValue } },
    create: { userId: current.user.id, date: current.dateValue, healthStageId: activeStage?.id, painLocations: [], painTypes: [], symptoms: [], ...data },
    update: data,
  });
  return NextResponse.json(serializeEntry(entry));
}

export async function DELETE(_: Request, requestContext: { params: Promise<{ date: string }> }) {
  const current = await context(requestContext);
  if ("response" in current) return current.response;
  await prisma.entry.deleteMany({ where: { userId: current.user.id, date: current.dateValue } });
  return NextResponse.json({ success: true });
}
