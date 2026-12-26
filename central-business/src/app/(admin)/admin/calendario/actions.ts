"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function addEvent(_prevState: unknown, formData: FormData) {
  const session = await auth();
  if (session?.user.role !== "ADMIN") redirect("/inicio");

  const date = String(formData.get("date") ?? "");
  const time = String(formData.get("time") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const highlighted = formData.get("highlighted") === "on";

  if (!date || !title) return { error: "Data e título são obrigatórios." };

  await prisma.calendarEvent.create({
    data: {
      date: new Date(`${date}T00:00:00-03:00`),
      time: time || null,
      title,
      category: category || null,
      highlighted,
    },
  });

  revalidatePath("/admin/calendario");
  revalidatePath("/calendario");
  return { success: true };
}

export async function deleteEvent(id: string) {
  const session = await auth();
  if (session?.user.role !== "ADMIN") redirect("/inicio");

  await prisma.calendarEvent.delete({ where: { id } });

  revalidatePath("/admin/calendario");
  revalidatePath("/calendario");
}
