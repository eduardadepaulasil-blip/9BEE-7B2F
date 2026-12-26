import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { RAIO_X_SECTIONS } from "@/lib/raio-x-sections";
import { RaioXForm } from "./raio-x-form";

export default async function RaioXSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section: sectionParam } = await params;
  const sectionNumber = Number(sectionParam);
  const sectionIndex = sectionNumber - 1;
  const section = RAIO_X_SECTIONS[sectionIndex];
  if (!section) notFound();

  const session = await auth();
  const diagnostic = await prisma.raioXDiagnostic.findUnique({
    where: { userId: session!.user.id },
  });

  const savedValues =
    (diagnostic?.[section.dbField] as Record<string, string> | null) ?? {};

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <p className="text-sm font-semibold uppercase tracking-wide text-champagne">
        Seção {sectionIndex + 1} de {RAIO_X_SECTIONS.length}
      </p>
      <h1 className="text-2xl font-black text-black">{section.title}</h1>

      <RaioXForm
        sectionIndex={sectionIndex}
        fields={section.fields}
        savedValues={savedValues}
        isFirst={sectionIndex === 0}
        isLast={sectionIndex === RAIO_X_SECTIONS.length - 1}
      />
    </div>
  );
}
