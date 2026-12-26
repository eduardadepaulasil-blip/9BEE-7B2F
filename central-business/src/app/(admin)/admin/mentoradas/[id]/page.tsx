import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { RAIO_X_SECTIONS } from "@/lib/raio-x-sections";
import {
  updateBusinessBoxStatus,
  saveStrategicPlan,
  saveDevolutiva,
  updateIndividualSession,
} from "./actions";
import { InvitePlannerButton } from "./invite-planner-button";
import { plannerInviteConfigured } from "@/lib/planner-invite";

const MONTH_LABEL: Record<string, string> = {
  "2027-01": "Janeiro 2027",
  "2027-02": "Fevereiro 2027",
  "2027-03": "Março 2027",
  "2027-04": "Abril 2027",
};

export default async function MenteeDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ senha_provisoria?: string }>;
}) {
  const { id } = await params;
  const { senha_provisoria } = await searchParams;

  const mentee = await prisma.user.findUnique({
    where: { id },
    include: {
      businessBox: true,
      raioX: true,
      strategicPlan: true,
      monthlyCheckIns: { orderBy: { referenceMonth: "desc" } },
      individualSessions: true,
      onboarding: true,
    },
  });
  if (!mentee || mentee.role !== "MENTEE") notFound();

  const updateBoxStatusBound = updateBusinessBoxStatus.bind(null, mentee.id);
  const savePlanBound = saveStrategicPlan.bind(null, mentee.id);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <div>
        <h1 className="text-3xl font-black text-black">{mentee.name}</h1>
        <p className="mt-1 text-black/60">
          {mentee.email} · {mentee.schoolName ?? "escola não informada"} ·{" "}
          {mentee.cohort}
        </p>
      </div>

      {senha_provisoria && (
        <div className="rounded-lg border border-champagne bg-champagne/10 p-4 text-sm">
          <strong>Senha provisória gerada:</strong> {senha_provisoria}
          <p className="mt-1 text-black/60">
            Envie essa senha para a mentorada por um canal seguro — ela não
            será exibida novamente.
          </p>
        </div>
      )}

      {/* Onboarding */}
      <Section title="Onboarding">
        <p className="text-sm text-black/70">
          {mentee.onboarding
            ? [
                mentee.onboarding.step1Done,
                mentee.onboarding.step2Done,
                mentee.onboarding.step3Done,
                mentee.onboarding.step4Done,
                mentee.onboarding.step5Done,
              ].filter(Boolean).length
            : 0}
          /5 etapas concluídas
          {mentee.onboarding?.completedAt ? " · onboarding concluído" : ""}
        </p>
      </Section>

      {/* Planner Digital da Diretora */}
      <Section title="Planner Digital da Diretora">
        {plannerInviteConfigured() ? (
          <InvitePlannerButton menteeId={mentee.id} invitedAt={mentee.plannerInvitedAt} />
        ) : (
          <p className="text-sm text-black/50">
            Integração com o Planner não configurada (variáveis de ambiente
            PLANNER_SUPABASE_URL / PLANNER_SUPABASE_SERVICE_KEY).
          </p>
        )}
      </Section>

      {/* Business Box */}
      <Section title="Cadastro e Business Box">
        {mentee.businessBox ? (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-black/80">
              {mentee.businessBox.fullName} · {mentee.businessBox.whatsapp} ·{" "}
              {mentee.businessBox.street}, {mentee.businessBox.number} —{" "}
              {mentee.businessBox.neighborhood}, {mentee.businessBox.city}/
              {mentee.businessBox.state} · CEP {mentee.businessBox.zipCode}
            </p>
            <form action={updateBoxStatusBound} className="flex flex-wrap items-end gap-3">
              <label className="flex flex-col gap-1 text-xs">
                <span className="font-medium text-black/60">Status</span>
                <select
                  name="status"
                  defaultValue={mentee.businessBox.status}
                  className="rounded-md border border-black/15 px-3 py-2 text-sm"
                >
                  <option value="AGUARDANDO_ENDERECO">Aguardando endereço</option>
                  <option value="PENDENTE_ENVIO">Pendente de envio</option>
                  <option value="ENVIADA">Enviada</option>
                  <option value="ENTREGUE">Entregue</option>
                </select>
              </label>
              <label className="flex flex-1 flex-col gap-1 text-xs">
                <span className="font-medium text-black/60">Observação (rastreio, etc.)</span>
                <input
                  name="trackingNote"
                  defaultValue={mentee.businessBox.trackingNote ?? ""}
                  className="rounded-md border border-black/15 px-3 py-2 text-sm"
                />
              </label>
              <button className="rounded-md bg-black px-4 py-2 text-xs font-semibold text-white-warm">
                Salvar
              </button>
            </form>
          </div>
        ) : (
          <p className="text-sm text-black/50">Cadastro ainda não preenchido.</p>
        )}
      </Section>

      {/* Raio-X */}
      <Section title={`Raio-X empresarial (${mentee.raioX?.status ?? "NAO_INICIADO"})`}>
        <div className="flex flex-col gap-4">
          {RAIO_X_SECTIONS.map((s) => {
            const values = mentee.raioX?.[s.dbField] as Record<string, string> | null;
            if (!values) return null;
            return (
              <div key={s.slug}>
                <p className="mb-1 text-sm font-semibold text-champagne">{s.title}</p>
                <dl className="grid grid-cols-1 gap-1 text-sm sm:grid-cols-2">
                  {s.fields.map((f) => (
                    <div key={f.key}>
                      <dt className="text-black/50">{f.label}</dt>
                      <dd className="text-black/85">{values[f.key] || "—"}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            );
          })}
          {!mentee.raioX?.perfilEmpresa && (
            <p className="text-sm text-black/50">Raio-X ainda não iniciado.</p>
          )}
        </div>
      </Section>

      {/* Individual sessions */}
      <Section title="Sessões individuais">
        <div className="flex flex-col gap-4">
          {mentee.individualSessions.map((sess) => {
            const bound = updateIndividualSession.bind(null, sess.id, mentee.id);
            return (
              <form key={sess.id} action={bound} className="flex flex-wrap items-end gap-3 border-b border-black/5 pb-3">
                <span className="text-sm font-medium text-black/70 w-40">
                  {sess.kind === "DIAGNOSTICO" ? "Diagnóstico" : "Sob demanda"}
                </span>
                <label className="flex flex-col gap-1 text-xs">
                  <span className="font-medium text-black/60">Status</span>
                  <select name="status" defaultValue={sess.status} className="rounded-md border border-black/15 px-3 py-2 text-sm">
                    <option value="BLOQUEADO">Bloqueado</option>
                    <option value="LIBERADO">Liberado</option>
                    <option value="AGENDADO">Agendado</option>
                    <option value="REALIZADO">Realizado</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-xs">
                  <span className="font-medium text-black/60">Data/hora confirmada</span>
                  <input
                    type="datetime-local"
                    name="scheduledFor"
                    defaultValue={sess.scheduledFor ? sess.scheduledFor.toISOString().slice(0, 16) : ""}
                    className="rounded-md border border-black/15 px-3 py-2 text-sm"
                  />
                </label>
                <label className="flex flex-1 flex-col gap-1 text-xs">
                  <span className="font-medium text-black/60">Observação privada</span>
                  <input name="note" defaultValue={sess.note ?? ""} className="rounded-md border border-black/15 px-3 py-2 text-sm" />
                </label>
                <button className="rounded-md bg-black px-4 py-2 text-xs font-semibold text-white-warm">
                  Salvar
                </button>
              </form>
            );
          })}
        </div>
      </Section>

      {/* Monthly check-ins */}
      <Section title="Acompanhamento mensal">
        <div className="flex flex-col gap-5">
          {mentee.monthlyCheckIns.length === 0 && (
            <p className="text-sm text-black/50">Nenhum registro ainda.</p>
          )}
          {mentee.monthlyCheckIns.map((c) => {
            const bound = saveDevolutiva.bind(null, c.id, mentee.id);
            return (
              <div key={c.id} className="rounded-lg border border-black/10 p-4">
                <p className="mb-2 font-semibold text-champagne">
                  {MONTH_LABEL[c.referenceMonth] ?? c.referenceMonth}
                </p>
                <dl className="mb-3 grid grid-cols-1 gap-1 text-sm sm:grid-cols-2">
                  <Item label="Metas" value={c.metas} />
                  <Item label="Dificuldades" value={c.dificuldades} />
                  <Item label="Conquistas" value={c.conquistas} />
                  <Item label="Ações implementadas" value={c.acoesImplementadas} />
                </dl>
                <form action={bound} className="flex flex-col gap-2">
                  <label className="flex flex-col gap-1 text-xs">
                    <span className="font-medium text-black/60">
                      Devolutiva (visível para a mentorada)
                    </span>
                    <textarea
                      name="devolutivaAdmin"
                      defaultValue={c.devolutivaAdmin ?? ""}
                      rows={2}
                      className="rounded-md border border-black/15 px-3 py-2 text-sm"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-xs">
                    <span className="font-medium text-black/60">Observação privada (só admin)</span>
                    <textarea
                      name="observacaoAdminPrivada"
                      defaultValue={c.observacaoAdminPrivada ?? ""}
                      rows={2}
                      className="rounded-md border border-black/15 px-3 py-2 text-sm"
                    />
                  </label>
                  <button className="self-start rounded-md bg-black px-4 py-2 text-xs font-semibold text-white-warm">
                    Salvar devolutiva
                  </button>
                </form>
              </div>
            );
          })}
        </div>
      </Section>

      {/* Strategic plan */}
      <Section title="Planejamento estratégico">
        <form action={savePlanBound} className="flex flex-col gap-3">
          <textarea
            name="content"
            defaultValue={mentee.strategicPlan?.content ?? ""}
            rows={6}
            placeholder="Escreva aqui o planejamento estratégico individual..."
            className="rounded-md border border-black/15 px-3.5 py-2.5 text-sm"
          />
          <input
            name="fileUrl"
            defaultValue={mentee.strategicPlan?.fileUrl ?? ""}
            placeholder="Link de um PDF anexo (opcional)"
            className="rounded-md border border-black/15 px-3.5 py-2.5 text-sm"
          />
          <button className="self-start rounded-md bg-black px-5 py-2.5 text-sm font-semibold text-white-warm">
            Salvar e entregar à mentorada
          </button>
        </form>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-black/10 bg-white-warm p-6 shadow-sm">
      <h2 className="mb-4 text-lg font-bold text-black">{title}</h2>
      {children}
    </section>
  );
}

function Item({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div>
      <dt className="text-black/50">{label}</dt>
      <dd className="text-black/85">{value}</dd>
    </div>
  );
}
