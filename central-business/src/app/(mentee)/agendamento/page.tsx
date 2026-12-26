import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { bookSlot } from "./actions";
import { CancelButton } from "./cancel-button";

const KIND_LABEL: Record<string, string> = {
  DIAGNOSTICO: "Encontro 01 — Diagnóstico e direcionamento",
  SOB_DEMANDA: "Encontro 02 — Sessão estratégica sob demanda",
};

export default async function AgendamentoPage() {
  const session = await auth();
  const userId = session!.user.id;

  const [sessions, openSlots] = await Promise.all([
    prisma.individualSession.findMany({
      where: { userId },
      orderBy: { kind: "asc" },
    }),
    prisma.schedulingSlot.findMany({
      where: { date: { gte: new Date() } },
      include: { sessions: true },
      orderBy: { date: "asc" },
    }),
  ]);

  const availableSlots = openSlots.filter((s) => s.sessions.length < s.capacity);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-8">
      <div>
        <h1 className="text-3xl font-black text-black">Agendamento individual.</h1>
        <p className="mt-1 text-black/60">
          Suas duas sessões individuais com Eduarda de Paula durante o ciclo.
        </p>
      </div>

      {sessions.map((s) => (
        <section key={s.id} className="rounded-xl border border-black/10 bg-white-warm p-6 shadow-sm">
          <h2 className="mb-3 text-lg font-bold text-black">{KIND_LABEL[s.kind]}</h2>

          {s.status === "BLOQUEADO" && (
            <p className="text-sm text-black/50">
              {s.kind === "DIAGNOSTICO"
                ? "Disponível após concluir o Raio-X empresarial."
                : "Disponível mediante solicitação após a sua primeira sessão individual."}
            </p>
          )}

          {s.status === "LIBERADO" && (
            <div className="flex flex-col gap-3">
              <p className="text-sm font-semibold text-champagne">
                Liberado — escolha um horário:
              </p>
              {availableSlots.length === 0 ? (
                <p className="text-sm text-black/50">
                  Nenhum horário disponível no momento. A equipe abrirá novos horários em breve.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {availableSlots.map((slot) => (
                    <form key={slot.id} action={bookSlot.bind(null, s.id)}>
                      <input type="hidden" name="slotId" value={slot.id} />
                      <button className="rounded-md border border-black/15 px-4 py-2 text-sm font-medium text-black/80 hover:border-champagne hover:bg-beige/50">
                        {slot.label}
                      </button>
                    </form>
                  ))}
                </div>
              )}
            </div>
          )}

          {s.status === "AGENDADO" && s.scheduledFor && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-black/85">
                <span className="font-semibold text-champagne">Confirmado:</span>{" "}
                {s.scheduledFor.toLocaleDateString("pt-BR")} às{" "}
                {s.scheduledFor.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
              </p>
              <CancelButton sessionId={s.id} />
            </div>
          )}

          {s.status === "REALIZADO" && (
            <p className="text-sm font-semibold text-black/60">Sessão realizada.</p>
          )}
        </section>
      ))}
    </div>
  );
}
