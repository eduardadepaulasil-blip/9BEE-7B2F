import { prisma } from "@/lib/prisma";

const MONTH_NAMES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

export default async function CalendarioPage() {
  const events = await prisma.calendarEvent.findMany({ orderBy: { date: "asc" } });

  const byMonth = new Map<string, typeof events>();
  for (const event of events) {
    const key = `${event.date.getFullYear()}-${event.date.getMonth()}`;
    if (!byMonth.has(key)) byMonth.set(key, []);
    byMonth.get(key)!.push(event);
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <div>
        <h1 className="text-3xl font-black text-black">Calendário Business.</h1>
        <p className="mt-1 text-black/60">Janeiro a abril de 2027 — Turma 01.</p>
      </div>

      {[...byMonth.entries()].map(([key, monthEvents]) => {
        const [year, month] = key.split("-").map(Number);
        return (
          <section key={key}>
            <h2 className="mb-3 text-lg font-bold text-champagne">
              {MONTH_NAMES[month]} {year}
            </h2>
            <ul className="flex flex-col divide-y divide-black/5 rounded-xl border border-black/10 bg-white-warm shadow-sm">
              {monthEvents.map((event) => (
                <li key={event.id} className="flex gap-4 p-4">
                  <div className="flex w-14 shrink-0 flex-col items-center">
                    <span className="text-xl font-black leading-none text-black">
                      {event.date.toLocaleDateString("pt-BR", { day: "2-digit" })}
                    </span>
                    <span className="text-[10px] font-semibold uppercase text-black/40">
                      {event.date.toLocaleDateString("pt-BR", { weekday: "short" })}
                    </span>
                  </div>
                  <div>
                    <p
                      className={`font-semibold ${
                        event.highlighted ? "text-champagne" : "text-black"
                      }`}
                    >
                      {event.title}
                    </p>
                    <p className="text-sm text-black/55">
                      {event.time ? `${event.time} · ` : ""}
                      {event.category}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <p className="text-center text-xs text-black/40">
        Datas e horários sujeitos à confirmação pela equipe.
      </p>
    </div>
  );
}
