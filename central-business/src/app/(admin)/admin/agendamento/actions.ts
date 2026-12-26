"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function addSchedulingSlot(_prevState: unknown, formData: FormData) {
  const session = await auth();
  if (session?.user.role !== "ADMIN") redirect("/inicio");

  const date = String(formData.get("date") ?? "");
  const label = String(formData.get("label") ?? "");

  if (!date || !label) return { error: "Preencha data e rótulo." };

  await prisma.schedulingSlot.create({
    data: { date: new Date(date), label, capacity: 1 },
  });

  revalidatePath("/admin/agendamento");
  revalidatePath("/agendamento");
  return { success: true };
}

export async function deleteSchedulingSlot(id: string) {
  const session = await auth();
  if (session?.user.role !== "ADMIN") redirect("/inicio");

  const slot = await prisma.schedulingSlot.findUnique({
    where: { id },
    include: { sessions: true },
  });
  if (slot && slot.sessions.length > 0) {
    throw new Error("Esse horário já tem uma mentorada agendada — cancele o agendamento dela antes de remover.");
  }

  await prisma.schedulingSlot.delete({ where: { id } });

  revalidatePath("/admin/agendamento");
  revalidatePath("/agendamento");
}
