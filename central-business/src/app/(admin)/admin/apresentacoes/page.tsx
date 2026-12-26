import { prisma } from "@/lib/prisma";
import { AddSlotForm } from "./add-slot-form";
import { StatusButtons } from "./status-buttons";

export default async function AdminApresentacoesPage() {
  const slots = await prisma.presentationSlot.findMany({
    include: { signups: { include: { user: true } } },
    orderBy: { date: "asc" },
  });

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="text-3xl font-black text-black">De Empresária para Empresária.</h1>
        <p className="mt-1 text-black/60">
          Gerencie as datas disponíveis e confirme as solicitações.
        </p>
      </div>

      <AddSlotForm />

      <div className="flex flex-col gap-4">
        {slots.map((slot) => (
          <div key={slot.id} className="rounded-xl border border-black/10 bg-white-warm p-5 shadow-sm">
            <p className="mb-3 font-semibold text-black">
              {slot.label} — {slot.signups.filter((s) => s.status !== "RECUSADO").length}/{slot.capacity} vagas
            </p>
            {slot.signups.length === 0 ? (
              <p className="text-sm text-black/40">Nenhuma solicitação ainda.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {slot.signups.map((s) => (
                  <li key={s.id} className="flex items-center justify-between rounded-md bg-beige/40 p-3">
                    <div>
                      <p className="text-sm font-semibold text-black">
                        {s.user.name} — {s.theme}
                      </p>
                      <p className="text-xs text-black/60">{s.experience}</p>
                    </div>
                    <StatusButtons signupId={s.id} status={s.status} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
