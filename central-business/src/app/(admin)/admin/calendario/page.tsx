import { prisma } from "@/lib/prisma";
import { AddEventForm } from "./add-event-form";
import { DeleteEventButton } from "./delete-button";

export default async function AdminCalendarioPage() {
  const events = await prisma.calendarEvent.findMany({ orderBy: { date: "asc" } });

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="text-3xl font-black text-black">Calendário Business.</h1>
        <p className="mt-1 text-black/60">
          Edite aqui — a mudança aparece imediatamente para todas as
          mentoradas.
        </p>
      </div>

      <AddEventForm />

      <div className="overflow-hidden rounded-xl border border-black/10 bg-white-warm shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-beige/60 text-xs font-semibold uppercase tracking-wide text-black/60">
            <tr>
              <th className="px-5 py-3">Data</th>
              <th className="px-5 py-3">Título</th>
              <th className="px-5 py-3">Categoria</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {events.map((e) => (
              <tr key={e.id}>
                <td className="px-5 py-3 text-black/70">
                  {e.date.toLocaleDateString("pt-BR")} {e.time ?? ""}
                </td>
                <td className="px-5 py-3 font-medium text-black">{e.title}</td>
                <td className="px-5 py-3 text-black/70">{e.category}</td>
                <td className="px-5 py-3 text-right">
                  <DeleteEventButton id={e.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
