"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function updateLink(key: string, formData: FormData) {
  const session = await auth();
  if (session?.user.role !== "ADMIN") redirect("/inicio");

  const url = String(formData.get("url") ?? "").trim();

  await prisma.externalLink.update({
    where: { key },
    data: { url: url || null },
  });

  revalidatePath("/admin/links");
}
