"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function requestPresentation(_prevState: unknown, formData: FormData) {
  const session = await auth();
  if (!session) redirect("/login");
  const userId = session.user.id;

  const slotId = String(formData.get("slotId") ?? "");
  const theme = String(formData.get("theme") ?? "").trim();
  const experience = String(formData.get("experience") ?? "").trim();
  const whatWillTeach = String(formData.get("whatWillTeach") ?? "").trim();

  if (!slotId || !theme || !experience || !whatWillTeach) {
    return { error: "Preencha todos os campos e escolha uma data." };
  }

  const slot = await prisma.presentationSlot.findUnique({
    where: { id: slotId },
    include: { signups: true },
  });
  if (!slot) return { error: "Data não encontrada." };

  const activeSignups = slot.signups.filter((s) => s.status !== "RECUSADO");
  if (activeSignups.length >= slot.capacity) {
    return { error: "Essa data já atingiu o limite de apresentações." };
  }

  const alreadyRequested = slot.signups.some(
    (s) => s.userId === userId && s.status !== "RECUSADO"
  );
  if (alreadyRequested) {
    return { error: "Você já tem uma solicitação para essa data." };
  }

  await prisma.presentationSignup.create({
    data: { userId, slotId, theme, experience, whatWillTeach },
  });

  await prisma.auditLog.create({
    data: {
      actorId: userId,
      action: "presentation.requested",
      targetUserId: userId,
      metadata: { slotId, theme },
    },
  });

  revalidatePath("/empresaria");
  return { success: true };
}
