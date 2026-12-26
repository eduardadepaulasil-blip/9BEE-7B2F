import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { OnboardingProgressBar } from "@/components/onboarding-progress-bar";
import { completeStep } from "../actions";
import { BusinessBoxForm } from "./business-box-form";

export default async function OnboardingStepPage({
  params,
}: {
  params: Promise<{ step: string }>;
}) {
  const { step: stepParam } = await params;
  const step = Number(stepParam);
  if (!Number.isInteger(step) || step < 1 || step > 5) notFound();

  const session = await auth();
  const userId = session!.user.id;

  const [progress, links, address] = await Promise.all([
    prisma.onboardingProgress.findUnique({ where: { userId } }),
    prisma.externalLink.findMany(),
    prisma.businessBoxAddress.findUnique({ where: { userId } }),
  ]);

  const linkMap = Object.fromEntries(links.map((l) => [l.key, l.url]));

  return (
    <div className="mx-auto flex max-w-2xl flex-col">
      <OnboardingProgressBar current={step} />

      <div className="rounded-xl border border-black/10 bg-white-warm p-8 shadow-sm">
        {step === 1 && <Step1 videoUrl={linkMap.welcome_video} />}
        {step === 2 && <BusinessBoxForm address={address} />}
        {step === 3 && (
          <Step3
            whatsapp={linkMap.whatsapp_group}
            plannerSite={linkMap.planner_site}
            plannerPdf={linkMap.planner_pdf}
            instagram={linkMap.instagram}
          />
        )}
        {step === 4 && <Step4 />}
        {step === 5 && <Step5 />}

        {step !== 2 && (
          <form action={completeStep.bind(null, step)} className="mt-8 flex justify-between">
            {step > 1 ? (
              <Link
                href={`/onboarding/${step - 1}`}
                className="rounded-md border border-black/15 px-5 py-2.5 text-sm font-semibold text-black/70 hover:bg-beige"
              >
                Voltar
              </Link>
            ) : (
              <span />
            )}
            <button
              type="submit"
              className="rounded-md bg-black px-6 py-2.5 text-sm font-semibold text-white-warm hover:bg-black/85"
            >
              {step === 5 ? "Concluir onboarding" : "Avançar"}
            </button>
          </form>
        )}
      </div>

      <p className="mt-4 text-center text-xs text-black/40">
        Etapa {step} de 5 · {progress?.completedAt ? "onboarding concluído — você pode revisitar a qualquer momento" : "você pode sair e continuar depois"}
      </p>
    </div>
  );
}

function Step1({ videoUrl }: { videoUrl?: string | null }) {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-lg font-semibold text-black">Escola de</p>
        <p className="-mt-1 text-4xl font-black text-champagne">Excelência</p>
        <p className="mt-1 text-xs font-light tracking-[0.3em] text-black">
          BUSINESS
        </p>
      </div>

      <h1 className="text-2xl font-black text-black">bem-vinda.</h1>
      <p className="text-lg font-bold text-champagne -mt-3">chegou a sua vez.</p>

      <p className="text-black/80 leading-relaxed">
        Você investiu na sua escola, na sua equipe e nos sonhos de tantas
        famílias. Agora, vamos olhar também para a empresária e a mulher que
        existe por trás dessa história.
      </p>
      <p className="text-black/80 leading-relaxed">
        Nos próximos meses, vamos transformar desafios em decisões, sonhos em
        prioridades e planos em ações. Quero que você viva essa jornada com
        abertura, presença e coragem para construir o próximo capítulo da sua
        empresa.
      </p>
      <p className="text-champagne font-medium">Com carinho,</p>
      <p className="-mt-3 font-bold text-black">Eduarda de Paula</p>

      <div className="mt-2 rounded-lg border border-dashed border-black/20 bg-beige/40 p-5">
        <p className="mb-2 text-sm font-semibold text-black">
          Vídeo de recepção
        </p>
        {videoUrl ? (
          <a
            href={videoUrl}
            target="_blank"
            rel="noreferrer"
            className="text-sm font-medium text-champagne underline"
          >
            Assistir ao vídeo de boas-vindas
          </a>
        ) : (
          <p className="text-sm text-black/50">
            Aguardando configuração da equipe — em breve um vídeo de Eduarda
            aparecerá aqui.
          </p>
        )}
      </div>
    </div>
  );
}

function Step3({
  whatsapp,
  plannerSite,
  plannerPdf,
  instagram,
}: {
  whatsapp?: string | null;
  plannerSite?: string | null;
  plannerPdf?: string | null;
  instagram?: string | null;
}) {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-black text-black">seus primeiros acessos.</h1>
      <p className="text-black/70">
        Planner e Clube de Diretores: acesso imediato. Business Box após
        28/12, conforme prazo dos Correios.
      </p>

      <div className="flex flex-col gap-3">
        <AccessRow label="Grupo exclusivo" desc="Entre na comunidade Business e acompanhe os avisos.">
          <AccessButton url={whatsapp} label="Acessar" />
        </AccessRow>

        <AccessRow label="Planner Digital da Diretora" desc="Escolha como prefere acessar: pelo site ou em PDF.">
          <div className="flex shrink-0 gap-2">
            <AccessButton url={plannerSite} label="Site" />
            <AccessButton url={plannerPdf} label="PDF" />
          </div>
        </AccessRow>

        <AccessRow
          label="Clube de Diretores"
          desc="Acesse o Instagram e envie uma mensagem direta com o seu @ para ser adicionada aos Melhores Amigos e acompanhar o conteúdo exclusivo."
        >
          <AccessButton url={instagram} label="Abrir Instagram" />
        </AccessRow>
      </div>
    </div>
  );
}

function AccessRow({
  label,
  desc,
  children,
}: {
  label: string;
  desc: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-black/10 p-4">
      <div>
        <p className="font-semibold text-black">{label}</p>
        <p className="text-sm text-black/60">{desc}</p>
      </div>
      {children}
    </div>
  );
}

function AccessButton({ url, label }: { url?: string | null; label: string }) {
  if (!url) {
    return (
      <span className="shrink-0 rounded-md bg-black/5 px-4 py-2 text-xs font-medium text-black/40">
        Aguardando configuração
      </span>
    );
  }
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="shrink-0 rounded-md bg-black px-4 py-2 text-sm font-semibold text-white-warm"
    >
      {label}
    </a>
  );
}

function Step4() {
  const pillars = [
    { name: "Business Academy", desc: "Formação contínua em gestão escolar." },
    { name: "Business 360°", desc: "Acompanhamento estratégico individual." },
    { name: "Business Club", desc: "Comunidade e conexões exclusivas." },
    { name: "Business Box", desc: "Uma experiência que chega até você." },
  ];
  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-2xl font-black text-black">um ecossistema completo.</h1>
      <div className="grid grid-cols-2 gap-3">
        {pillars.map((p) => (
          <div key={p.name} className="rounded-lg border border-black/10 p-4">
            <p className="font-bold text-champagne">{p.name}</p>
            <p className="mt-1 text-sm text-black/65">{p.desc}</p>
          </div>
        ))}
      </div>
      <Link
        href="/calendario"
        className="mt-1 text-sm font-semibold text-champagne underline"
      >
        Ver o calendário completo (janeiro a abril de 2027) →
      </Link>
    </div>
  );
}

function Step5() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-black text-black">sua jornada começa com o Raio-X.</h1>
      <ul className="flex flex-col gap-3 text-black/80">
        <li>
          <span className="font-semibold text-black">05/01 · 19h30</span> —
          Encontro inaugural + Vision Board.
        </li>
        <li>
          <span className="font-semibold text-black">A partir de 06/01</span> —
          preencha o Raio-X empresarial (pode salvar e continuar depois).
        </li>
        <li>
          <span className="font-semibold text-black">Após o Raio-X</span> —
          o agendamento da sua primeira sessão individual é liberado
          automaticamente aqui na Central Business.
        </li>
      </ul>
    </div>
  );
}
