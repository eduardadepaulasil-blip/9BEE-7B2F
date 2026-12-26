"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function bookSlot(sessionId: string, formData: FormData) {
  const session = await auth();
  if (!session) redirect("/login");
  const userId = session.user.id;

  const slotId = String(formData.get("slotId") ?? "");
  if (!slotId) return;

  const individualSession = await prisma.individualSession.findUnique({
    where: { id: sessionId },
  });
  if (!individualSession || individualSession.userId !== userId) {
    throw new Error("Sessão não encontrada.");
  }
  if (individualSession.status !== "LIBERADO") {
    throw new Error("Essa sessão ainda não está liberada para agendamento.");
  }

  const slot = await prisma.schedulingSlot.findUnique({
    where: { id: slotId },
    include: { sessions: true },
  });
  if (!slot) throw new Error("Horário não encontrado.");
  if (slot.sessions.length >= slot.capacity) {
    throw new Error("Esse horário acabou de ser preenchido. Escolha outro.");
  }

  await prisma.individualSession.update({
    where: { id: sessionId },
    data: { slotId: slot.id, scheduledFor: slot.date, status: "AGENDADO" },
  });

  await prisma.auditLog.create({
    data: {
      actorId: userId,
      action: "individual_session.booked",
      targetUserId: userId,
      metadata: { sessionId, slotId },
    },
  });

  revalidatePath("/agendamento");
  revalidatePath("/inicio");
}

export async function cancelBooking(sessionId: string) {
  const session = await auth();
  if (!session) redirect("/login");
  const userId = session.user.id;

  const individualSession = await prisma.individualSession.findUnique({
    where: { id: sessionId },
  });
  if (!individualSession || individualSession.userId !== userId) {
    throw new Error("Sessão não encontrada.");
  }
  if (individualSession.status !== "AGENDADO") return;

  await prisma.individualSession.update({
    where: { id: sessionId },
    data: { slotId: null, scheduledFor: null, status: "LIBERADO" },
  });

  revalidatePath("/agendamento");
  revalidatePath("/inicio");
}
