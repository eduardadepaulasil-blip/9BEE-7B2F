import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CheckInForm } from "./checkin-form";

const MONTH_LABEL: Record<string, string> = {
  "2027-01": "Janeiro 2027",
  "2027-02": "Fevereiro 2027",
  "2027-03": "Março 2027",
  "2027-04": "Abril 2027",
};

export default async function AcompanhamentoPage() {
  const session = await auth();
  const userId = session!.user.id;

  const checkIns = await prisma.monthlyCheckIn.findMany({
    where: { userId },
    orderBy: { referenceMonth: "desc" },
  });

  const allMonths = ["2027-01", "2027-02", "2027-03", "2027-04"];
  const pendingMonth =
    allMonths.find((m) => !checkIns.some((c) => c.referenceMonth === m)) ??
    allMonths[0];

  const existingForDefault = checkIns.find((c) => c.referenceMonth === pendingMonth) ?? null;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-8">
      <div>
        <h1 className="text-3xl font-black text-black">Meus resultados.</h1>
        <p className="mt-1 text-black/60">
          Acompanhamento mensal de indicadores, metas e evolução da sua escola.
        </p>
      </div>

      <CheckInForm defaultMonth={pendingMonth} existing={existingForDefault} />

      {checkIns.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-bold text-black">Histórico</h2>
          <div className="flex flex-col gap-4">
            {checkIns.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-black/10 bg-white-warm p-5 shadow-sm"
              >
                <p className="mb-2 font-bold text-champagne">
                  {MONTH_LABEL[c.referenceMonth] ?? c.referenceMonth}
                </p>
                {c.conquistas && (
                  <p className="text-sm text-black/80">
                    <span className="font-semibold">Conquistas:</span> {c.conquistas}
                  </p>
                )}
                {c.devolutivaAdmin ? (
                  <div className="mt-3 rounded-md bg-beige/60 p-3 text-sm">
                    <span className="font-semibold text-black">
                      Devolutiva da Eduarda:
                    </span>{" "}
                    {c.devolutivaAdmin}
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-black/40">
                    Aguardando devolutiva da equipe.
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
