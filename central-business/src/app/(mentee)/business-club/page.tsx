import { prisma } from "@/lib/prisma";

export default async function BusinessClubPage() {
  const link = await prisma.externalLink.findUnique({
    where: { key: "whatsapp_group" },
  });

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-3xl font-black text-black">Business Club.</h1>
        <p className="mt-1 text-black/60">
          Comunidade exclusiva das mentoradas Business: Conselho Estratégico
          quinzenal, networking e suporte entre empresárias que já passaram
          pela Escola de Excelência.
        </p>
      </div>

      <div className="rounded-xl border border-black/10 bg-white-warm p-6 shadow-sm">
        <p className="mb-3 font-semibold text-black">Grupo exclusivo (WhatsApp)</p>
        {link?.url ? (
          <a
            href={link.url}
            target="_blank"
            rel="noreferrer"
            className="inline-block rounded-md bg-black px-5 py-2.5 text-sm font-semibold text-white-warm hover:bg-black/85"
          >
            Entrar no grupo
          </a>
        ) : (
          <p className="text-sm text-black/50">
            Aguardando configuração da equipe.
          </p>
        )}
      </div>
    </div>
  );
}
