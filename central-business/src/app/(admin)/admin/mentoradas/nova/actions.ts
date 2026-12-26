"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import crypto from "crypto";

export async function createMentee(_prevState: unknown, formData: FormData) {
  const session = await auth();
  if (session?.user.role !== "ADMIN") redirect("/inicio");

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").toLowerCase().trim();
  const schoolName = String(formData.get("schoolName") ?? "").trim();
  const cohort = String(formData.get("cohort") ?? "Turma 01").trim();

  if (!name || !email) {
    return { error: "Nome e e-mail são obrigatórios." };
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "Já existe uma usuária com esse e-mail." };
  }

  const temporaryPassword = crypto.randomBytes(4).toString("hex");
  const passwordHash = await bcrypt.hash(temporaryPassword, 10);

  const mentee = await prisma.user.create({
    data: {
      name,
      email,
      schoolName: schoolName || null,
      cohort,
      role: "MENTEE",
      passwordHash,
    },
  });

  await prisma.onboardingProgress.create({ data: { userId: mentee.id } });
  await prisma.raioXDiagnostic.create({ data: { userId: mentee.id } });
  await prisma.individualSession.createMany({
    data: [
      { userId: mentee.id, kind: "DIAGNOSTICO", status: "BLOQUEADO" },
      { userId: mentee.id, kind: "SOB_DEMANDA", status: "BLOQUEADO" },
    ],
  });

  await prisma.auditLog.create({
    data: {
      actorId: session!.user.id,
      action: "mentee.created",
      targetUserId: mentee.id,
    },
  });

  redirect(`/admin/mentoradas/${mentee.id}?senha_provisoria=${temporaryPassword}`);
}
