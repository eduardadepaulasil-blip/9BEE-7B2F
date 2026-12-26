"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { invitePlannerAccount } from "@/lib/planner-invite";

async function requireAdmin() {
  const session = await auth();
  if (session?.user.role !== "ADMIN") redirect("/inicio");
  return session;
}

export async function updateBusinessBoxStatus(menteeId: string, formData: FormData) {
  await requireAdmin();
  const status = String(formData.get("status") ?? "");
  const trackingNote = String(formData.get("trackingNote") ?? "");

  await prisma.businessBoxAddress.update({
    where: { userId: menteeId },
    data: { status: status as never, trackingNote: trackingNote || null },
  });

  revalidatePath(`/admin/mentoradas/${menteeId}`);
}

export async function saveStrategicPlan(menteeId: string, formData: FormData) {
  const session = await requireAdmin();
  const content = String(formData.get("content") ?? "");
  const fileUrl = String(formData.get("fileUrl") ?? "");

  await prisma.strategicPlan.upsert({
    where: { userId: menteeId },
    update: { content, fileUrl: fileUrl || null, deliveredAt: new Date() },
    create: {
      userId: menteeId,
      content,
      fileUrl: fileUrl || null,
      deliveredAt: new Date(),
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: session!.user.id,
      action: "strategic_plan.delivered",
      targetUserId: menteeId,
    },
  });

  revalidatePath(`/admin/mentoradas/${menteeId}`);
  revalidatePath("/planejamento");
}

export async function saveDevolutiva(checkInId: string, menteeId: string, formData: FormData) {
  await requireAdmin();
  const devolutivaAdmin = String(formData.get("devolutivaAdmin") ?? "");
  const observacaoAdminPrivada = String(formData.get("observacaoAdminPrivada") ?? "");

  await prisma.monthlyCheckIn.update({
    where: { id: checkInId },
    data: { devolutivaAdmin, observacaoAdminPrivada },
  });

  revalidatePath(`/admin/mentoradas/${menteeId}`);
}

export async function invitePlannerAccess(menteeId: string) {
  await requireAdmin();

  const mentee = await prisma.user.findUniqueOrThrow({ where: { id: menteeId } });
  const result = await invitePlannerAccount(mentee.email);

  if (!result.ok) {
    throw new Error(result.error);
  }

  await prisma.user.update({
    where: { id: menteeId },
    data: { plannerInvitedAt: new Date() },
  });

  revalidatePath(`/admin/mentoradas/${menteeId}`);
}

export async function updateIndividualSession(
  sessionId: string,
  menteeId: string,
  formData: FormData
) {
  await requireAdmin();
  const status = String(formData.get("status") ?? "");
  const scheduledForRaw = String(formData.get("scheduledFor") ?? "");
  const note = String(formData.get("note") ?? "");

  await prisma.individualSession.update({
    where: { id: sessionId },
    data: {
      status: status as never,
      scheduledFor: scheduledForRaw ? new Date(scheduledForRaw) : null,
      note: note || null,
    },
  });

  revalidatePath(`/admin/mentoradas/${menteeId}`);
}
