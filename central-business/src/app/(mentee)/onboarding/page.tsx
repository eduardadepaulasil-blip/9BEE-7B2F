import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export default async function OnboardingIndexPage() {
  const session = await auth();
  const progress = await prisma.onboardingProgress.findUnique({
    where: { userId: session!.user.id },
  });

  redirect(`/onboarding/${progress?.currentStep ?? 1}`);
}
