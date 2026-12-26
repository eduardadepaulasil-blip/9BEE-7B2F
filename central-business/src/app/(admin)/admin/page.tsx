import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function AdminMenteesPage() {
  const mentees = await prisma.user.findMany({
    where: { role: "MENTEE" },
    include: {
      onboarding: true,
      raioX: true,
      businessBox: true,
    },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-black">Mentoradas.</h1>
          <p className="mt-1 text-black/60">{mentees.length} cadastrada(s).</p>
        </div>
        <Link
          href="/admin/mentoradas/nova"
          className="rounded-md bg-black px-5 py-2.5 text-sm font-semibold text-white-warm hover:bg-black/85"
        >
          + Cadastrar mentorada
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl border border-black/10 bg-white-warm shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-beige/60 text-xs font-semibold uppercase tracking-wide text-black/60">
            <tr>
              <th className="px-5 py-3">Nome</th>
              <th className="px-5 py-3">Escola</th>
              <th className="px-5 py-3">Onboarding</th>
              <th className="px-5 py-3">Raio-X</th>
              <th className="px-5 py-3">Business Box</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {mentees.map((m) => {
              const onbSteps = m.onboarding
                ? [
                    m.onboarding.step1Done,
                    m.onboarding.step2Done,
                    m.onboarding.step3Done,
                    m.onboarding.step4Done,
                    m.onboarding.step5Done,
                  ].filter(Boolean).length
                : 0;
              return (
                <tr key={m.id}>
                  <td className="px-5 py-3 font-medium text-black">{m.name}</td>
                  <td className="px-5 py-3 text-black/70">{m.schoolName ?? "—"}</td>
                  <td className="px-5 py-3 text-black/70">{onbSteps}/5</td>
                  <td className="px-5 py-3 text-black/70">
                    {m.raioX?.status ?? "NAO_INICIADO"}
                  </td>
                  <td className="px-5 py-3 text-black/70">
                    {m.businessBox?.status ?? "AGUARDANDO_ENDERECO"}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link
                      href={`/admin/mentoradas/${m.id}`}
                      className="text-xs font-semibold text-champagne underline"
                    >
                      ver detalhes
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
