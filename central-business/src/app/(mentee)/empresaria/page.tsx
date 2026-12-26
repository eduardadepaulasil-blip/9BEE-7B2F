import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PresentationForm } from "./presentation-form";

export default async function EmpresariaPage() {
  const session = await auth();
  const userId = session!.user.id;

  const [slots, mySignups] = await Promise.all([
    prisma.presentationSlot.findMany({
      where: { date: { gte: new Date() } },
      include: { signups: { where: { status: { not: "RECUSADO" } } } },
      orderBy: { date: "asc" },
    }),
    prisma.presentationSignup.findMany({
      where: { userId },
      include: { slot: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const slotData = slots.map((s) => ({
    id: s.id,
    label: s.label,
    capacity: s.capacity,
    takenCount: s.signups.length,
  }));

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-8">
      <div>
        <h1 className="text-3xl font-black text-black">De Empresária para Empresária.</h1>
        <p className="mt-1 text-black/60">
          Uma vez por mês, uma mentorada compartilha conhecimentos e práticas
          com as demais. Até 2 apresentações por encontro.
        </p>
      </div>

      <PresentationForm slots={slotData} />

      {mySignups.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-bold text-black">Minhas solicitações</h2>
          <ul className="flex flex-col gap-3">
            {mySignups.map((s) => (
              <li
                key={s.id}
                className="flex items-center justify-between rounded-lg border border-black/10 bg-white-warm p-4"
              >
                <div>
                  <p className="font-semibold text-black">{s.theme}</p>
                  <p className="text-sm text-black/55">{s.slot.label}</p>
                </div>
                <StatusBadge status={s.status} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    SOLICITADO: "Aguardando confirmação",
    CONFIRMADO: "Confirmado",
    RECUSADO: "Não aprovado",
    REALIZADO: "Realizado",
  };
  return (
    <span className="rounded-full bg-beige px-3 py-1 text-xs font-semibold text-black/70">
      {map[status] ?? status}
    </span>
  );
}
