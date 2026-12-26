import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function PlanejamentoPage() {
  const session = await auth();
  const plan = await prisma.strategicPlan.findUnique({
    where: { userId: session!.user.id },
  });

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-3xl font-black text-black">Meu planejamento estratégico.</h1>
        <p className="mt-1 text-black/60">
          Construído com base no seu Raio-X e na sua primeira sessão
          individual com Eduarda.
        </p>
      </div>

      <div className="rounded-xl border border-black/10 bg-white-warm p-6 shadow-sm">
        {plan?.content ? (
          <div className="whitespace-pre-wrap text-black/85">{plan.content}</div>
        ) : (
          <p className="text-sm text-black/50">
            Seu planejamento ainda não foi entregue. Ele será disponibilizado
            aqui logo após a sua sessão de diagnóstico individual.
          </p>
        )}
        {plan?.fileUrl && (
          <a
            href={plan.fileUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-block text-sm font-semibold text-champagne underline"
          >
            Baixar material anexo
          </a>
        )}
      </div>
    </div>
  );
}
