import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

const TOTAL_ONBOARDING_STEPS = 5;

export default async function InicioPage() {
  const session = await auth();
  const userId = session!.user.id;

  const [user, onboarding, nextEvent, raioX, links] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.onboardingProgress.findUnique({ where: { userId } }),
    prisma.calendarEvent.findFirst({
      where: { date: { gte: new Date() } },
      orderBy: { date: "asc" },
    }),
    prisma.raioXDiagnostic.findUnique({ where: { userId } }),
    prisma.externalLink.findMany(),
  ]);
  const linkMap = Object.fromEntries(links.map((l) => [l.key, l.url]));

  const stepsDone = onboarding
    ? [
        onboarding.step1Done,
        onboarding.step2Done,
        onboarding.step3Done,
        onboarding.step4Done,
        onboarding.step5Done,
      ].filter(Boolean).length
    : 0;
  const onboardingComplete = stepsDone === TOTAL_ONBOARDING_STEPS;

  const checklist = [
    { label: "Carta de boas-vindas", done: onboarding?.step1Done ?? false },
    { label: "Cadastro e Business Box", done: onboarding?.step2Done ?? false },
    { label: "Acessos (grupo, planner, clube)", done: onboarding?.step3Done ?? false },
    { label: "Pilares Business e calendário", done: onboarding?.step4Done ?? false },
    { label: "Raio-X e agendamento", done: onboarding?.step5Done ?? false },
  ];

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8">
      <div>
        <h1 className="text-3xl font-black text-black md:text-4xl">
          bem-vinda à sua Business.
        </h1>
        <p className="mt-1 text-black/60">
          {user?.cohort ?? "Turma 01"} · Janeiro a abril de 2027
        </p>
      </div>

      {!onboardingComplete && (
        <section className="rounded-xl border border-black/10 bg-white-warm p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold">Sua jornada</h2>
            <span className="text-sm text-black/60">
              Onboarding — {stepsDone} de {TOTAL_ONBOARDING_STEPS} etapas
            </span>
          </div>

          <div className="mb-5 h-2 w-full overflow-hidden rounded-full bg-beige">
            <div
              className="h-full rounded-full bg-champagne transition-all"
              style={{ width: `${(stepsDone / TOTAL_ONBOARDING_STEPS) * 100}%` }}
            />
          </div>

          <ul className="flex flex-col gap-2">
            {checklist.map((item) => (
              <li
                key={item.label}
                className="flex items-center justify-between border-t border-black/5 py-2.5 first:border-t-0"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-xs ${
                      item.done
                        ? "bg-champagne text-white-warm"
                        : "border border-black/25 text-transparent"
                    }`}
                  >
                    ✓
                  </span>
                  <span className="text-sm font-medium">{item.label}</span>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    item.done ? "bg-beige text-black/70" : "bg-black/5 text-black/50"
                  }`}
                >
                  {item.done ? "Concluído" : "Pendente"}
                </span>
              </li>
            ))}
          </ul>

          <Link
            href="/onboarding"
            className="mt-5 inline-block rounded-md bg-black px-4 py-2.5 text-sm font-semibold text-white-warm transition hover:bg-black/85"
          >
            Continuar onboarding
          </Link>
        </section>
      )}

      {nextEvent && (
        <section className="rounded-xl border border-black/10 bg-white-warm p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-bold">Próximo encontro</h2>
          <div className="flex items-center gap-4">
            <div className="flex w-16 flex-col items-center rounded-lg bg-beige py-2">
              <span className="text-lg font-black leading-none text-black">
                {nextEvent.date.toLocaleDateString("pt-BR", { day: "2-digit" })}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wide text-champagne">
                {nextEvent.date.toLocaleDateString("pt-BR", { month: "short" })}
              </span>
            </div>
            <div>
              <p className="font-semibold text-black">{nextEvent.title}</p>
              {nextEvent.time && (
                <p className="text-sm text-black/60">{nextEvent.time}</p>
              )}
            </div>
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-4 text-xl font-bold">Acesso rápido</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <QuickLink
            href={linkMap.whatsapp_group || "/business-club"}
            external={Boolean(linkMap.whatsapp_group)}
            label="Grupo exclusivo"
          />
          <QuickLink href="/onboarding/3" label="Planner da Diretora" />
          <QuickLink
            href={linkMap.instagram || "/onboarding/3"}
            external={Boolean(linkMap.instagram)}
            label="Clube de Diretores"
          />
          <QuickLink
            href="/raio-x"
            label={
              raioX?.status === "CONCLUIDO"
                ? "Raio-X concluído"
                : "Raio-X empresarial"
            }
          />
        </div>
      </section>
    </div>
  );
}

function QuickLink({
  href,
  label,
  external,
}: {
  href: string;
  label: string;
  external?: boolean;
}) {
  const className =
    "flex min-h-24 flex-col items-center justify-center gap-2 rounded-xl border border-black/10 bg-white-warm p-4 text-center text-sm font-medium text-black/80 shadow-sm transition hover:border-champagne hover:text-black";

  if (external) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={className}>
        {label}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {label}
    </Link>
  );
}
