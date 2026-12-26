import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { RAIO_X_SECTIONS } from "@/lib/raio-x-sections";

export default async function RaioXIndexPage() {
  const session = await auth();
  const diagnostic = await prisma.raioXDiagnostic.findUnique({
    where: { userId: session!.user.id },
  });

  const firstPendingIndex = RAIO_X_SECTIONS.findIndex(
    (s) => !diagnostic?.[s.dbField]
  );
  const continueIndex = firstPendingIndex === -1 ? 0 : firstPendingIndex;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-3xl font-black text-black">Raio-X empresarial.</h1>
        <p className="mt-1 text-black/60">
          Um diagnóstico completo da sua escola, em 10 etapas. Você pode
          salvar e continuar quando quiser.
        </p>
      </div>

      <div className="rounded-xl border border-black/10 bg-white-warm p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <span className="text-sm font-semibold text-black">
            Status:{" "}
            {diagnostic?.status === "CONCLUIDO"
              ? "Concluído"
              : diagnostic?.status === "EM_ANDAMENTO"
                ? "Em andamento"
                : "Não iniciado"}
          </span>
          <Link
            href={`/raio-x/${continueIndex + 1}`}
            className="rounded-md bg-black px-4 py-2 text-sm font-semibold text-white-warm hover:bg-black/85"
          >
            {diagnostic?.status === "CONCLUIDO" ? "Revisar respostas" : "Continuar"}
          </Link>
        </div>

        <ul className="flex flex-col divide-y divide-black/5">
          {RAIO_X_SECTIONS.map((section, i) => {
            const done = Boolean(diagnostic?.[section.dbField]);
            return (
              <li key={section.slug} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                      done ? "bg-champagne text-white-warm" : "bg-black/5 text-black/40"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className="text-sm font-medium text-black/85">
                    {section.title}
                  </span>
                </div>
                <Link
                  href={`/raio-x/${i + 1}`}
                  className="text-xs font-semibold text-champagne underline"
                >
                  {done ? "revisar" : "preencher"}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
