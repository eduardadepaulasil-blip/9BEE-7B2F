"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { RAIO_X_SECTIONS } from "@/lib/raio-x-sections";

export async function saveSection(
  sectionIndex: number,
  _prevState: unknown,
  formData: FormData
) {
  const session = await auth();
  if (!session) redirect("/login");
  const userId = session.user.id;

  const section = RAIO_X_SECTIONS[sectionIndex];
  if (!section) throw new Error("Seção inválida");

  const values: Record<string, string> = {};
  for (const field of section.fields) {
    values[field.key] = String(formData.get(field.key) ?? "");
  }

  const existing = await prisma.raioXDiagnostic.findUnique({ where: { userId } });
  const isFirstSave = !existing?.startedAt;
  const isLastSection = sectionIndex === RAIO_X_SECTIONS.length - 1;

  await prisma.raioXDiagnostic.upsert({
    where: { userId },
    update: {
      [section.dbField]: values,
      status: isLastSection ? "CONCLUIDO" : "EM_ANDAMENTO",
      ...(isFirstSave ? { startedAt: new Date() } : {}),
      ...(isLastSection ? { completedAt: new Date() } : {}),
    },
    create: {
      userId,
      [section.dbField]: values,
      status: isLastSection ? "CONCLUIDO" : "EM_ANDAMENTO",
      startedAt: new Date(),
      ...(isLastSection ? { completedAt: new Date() } : {}),
    },
  });

  if (isLastSection) {
    // Libera o encontro de diagnóstico individual (confirmação de agendamento continua manual).
    await prisma.individualSession.updateMany({
      where: { userId, kind: "DIAGNOSTICO", status: "BLOQUEADO" },
      data: { status: "LIBERADO" },
    });

    await prisma.onboardingProgress.updateMany({
      where: { userId },
      data: { step5Done: true },
    });
  }

  await prisma.auditLog.create({
    data: {
      actorId: userId,
      action: `raio_x.${section.slug}.saved`,
      targetUserId: userId,
    },
  });

  revalidatePath("/raio-x");
  revalidatePath("/inicio");

  if (isLastSection) {
    redirect("/raio-x");
  } else {
    redirect(`/raio-x/${sectionIndex + 2}`);
  }
}
