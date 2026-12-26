import { prisma } from "@/lib/prisma";
import { AddSlotForm } from "./add-slot-form";
import { DeleteSlotButton } from "./delete-button";

export default async function AdminAgendamentoPage() {
  const slots = await prisma.schedulingSlot.findMany({
    include: { sessions: { include: { user: true } } },
    orderBy: { date: "asc" },
  });

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="text-3xl font-black text-black">Agendamento individual.</h1>
        <p className="mt-1 text-black/60">
          Horários disponíveis para as sessões individuais. A mentorada escolhe
          direto no app assim que a sessão dela for liberada.
        </p>
      </div>

      <AddSlotForm />

      <div className="overflow-hidden rounded-xl border border-black/10 bg-white-warm shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-beige/60 text-xs font-semibold uppercase tracking-wide text-black/60">
            <tr>
              <th className="px-5 py-3">Horário</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {slots.map((slot) => (
              <tr key={slot.id}>
                <td className="px-5 py-3 text-black/70">{slot.label}</td>
                <td className="px-5 py-3">
                  {slot.sessions.length > 0 ? (
                    <span className="font-medium text-black">
                      Reservado — {slot.sessions[0].user.name}
                    </span>
                  ) : (
                    <span className="text-black/40">Livre</span>
                  )}
                </td>
                <td className="px-5 py-3 text-right">
                  <DeleteSlotButton id={slot.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
