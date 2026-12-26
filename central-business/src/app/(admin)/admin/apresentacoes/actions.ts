"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function setSignupStatus(signupId: string, status: string) {
  const session = await auth();
  if (session?.user.role !== "ADMIN") redirect("/inicio");

  await prisma.presentationSignup.update({
    where: { id: signupId },
    data: { status: status as never },
  });

  revalidatePath("/admin/apresentacoes");
  revalidatePath("/empresaria");
}

export async function addSlot(_prevState: unknown, formData: FormData) {
  const session = await auth();
  if (session?.user.role !== "ADMIN") redirect("/inicio");

  const date = String(formData.get("date") ?? "");
  const label = String(formData.get("label") ?? "");
  const capacity = Number(formData.get("capacity") ?? 2);

  if (!date || !label) return { error: "Preencha data e rótulo." };

  await prisma.presentationSlot.create({
    data: { date: new Date(date), label, capacity },
  });

  revalidatePath("/admin/apresentacoes");
  revalidatePath("/empresaria");
  return { success: true };
}
