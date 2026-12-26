"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

const STEP_FIELD = {
  1: "step1Done",
  2: "step2Done",
  3: "step3Done",
  4: "step4Done",
  5: "step5Done",
} as const;

export async function completeStep(step: number) {
  const session = await auth();
  if (!session) redirect("/login");
  const userId = session.user.id;

  const field = STEP_FIELD[step as keyof typeof STEP_FIELD];
  if (!field) throw new Error("Etapa inválida");

  const nextStep = Math.min(step + 1, 5);

  await prisma.onboardingProgress.upsert({
    where: { userId },
    update: {
      [field]: true,
      currentStep: nextStep,
      ...(step === 5 ? { completedAt: new Date() } : {}),
    },
    create: {
      userId,
      [field]: true,
      currentStep: nextStep,
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: userId,
      action: `onboarding.step${step}.completed`,
      targetUserId: userId,
    },
  });

  revalidatePath("/onboarding");
  revalidatePath("/inicio");

  if (step === 5) {
    redirect("/inicio");
  } else {
    redirect(`/onboarding/${step + 1}`);
  }
}

export async function saveBusinessBoxForm(_prevState: unknown, formData: FormData) {
  const session = await auth();
  if (!session) redirect("/login");
  const userId = session.user.id;

  const data = {
    fullName: String(formData.get("fullName") ?? "").trim(),
    schoolName: String(formData.get("schoolName") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    whatsapp: String(formData.get("whatsapp") ?? "").trim(),
    instagram: String(formData.get("instagram") ?? "").trim() || null,
    zipCode: String(formData.get("zipCode") ?? "").trim(),
    street: String(formData.get("street") ?? "").trim(),
    number: String(formData.get("number") ?? "").trim(),
    complement: String(formData.get("complement") ?? "").trim() || null,
    neighborhood: String(formData.get("neighborhood") ?? "").trim(),
    city: String(formData.get("city") ?? "").trim(),
    state: String(formData.get("state") ?? "").trim(),
  };

  const birthdayRaw = String(formData.get("birthday") ?? "");
  const birthday = birthdayRaw ? new Date(birthdayRaw) : null;

  const required = [
    "fullName",
    "schoolName",
    "email",
    "whatsapp",
    "zipCode",
    "street",
    "number",
    "neighborhood",
    "city",
    "state",
  ] as const;
  for (const key of required) {
    if (!data[key]) {
      return { error: "Preencha todos os campos obrigatórios." };
    }
  }

  await prisma.businessBoxAddress.upsert({
    where: { userId },
    update: { ...data, birthday, status: "PENDENTE_ENVIO" },
    create: { userId, ...data, birthday, status: "PENDENTE_ENVIO" },
  });

  await prisma.user.update({
    where: { id: userId },
    data: {
      schoolName: data.schoolName,
      whatsapp: data.whatsapp,
      instagram: data.instagram ?? undefined,
      birthday: birthday ?? undefined,
    },
  });

  await completeStep(2);
  return {};
}
