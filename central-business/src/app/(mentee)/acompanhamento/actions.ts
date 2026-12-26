"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function saveCheckIn(_prevState: unknown, formData: FormData) {
  const session = await auth();
  if (!session) redirect("/login");
  const userId = session.user.id;

  const referenceMonth = String(formData.get("referenceMonth") ?? "");
  if (!referenceMonth) return { error: "Selecione o mês de referência." };

  const indicadores = {
    matriculas: String(formData.get("matriculas") ?? ""),
    faturamento: String(formData.get("faturamento") ?? ""),
    inadimplencia: String(formData.get("inadimplencia") ?? ""),
  };

  await prisma.monthlyCheckIn.upsert({
    where: { userId_referenceMonth: { userId, referenceMonth } },
    update: {
      indicadores,
      metas: String(formData.get("metas") ?? ""),
      dificuldades: String(formData.get("dificuldades") ?? ""),
      conquistas: String(formData.get("conquistas") ?? ""),
      acoesImplementadas: String(formData.get("acoesImplementadas") ?? ""),
    },
    create: {
      userId,
      referenceMonth,
      indicadores,
      metas: String(formData.get("metas") ?? ""),
      dificuldades: String(formData.get("dificuldades") ?? ""),
      conquistas: String(formData.get("conquistas") ?? ""),
      acoesImplementadas: String(formData.get("acoesImplementadas") ?? ""),
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: userId,
      action: "monthly_checkin.saved",
      targetUserId: userId,
      metadata: { referenceMonth },
    },
  });

  revalidatePath("/acompanhamento");
  return { success: true };
}
