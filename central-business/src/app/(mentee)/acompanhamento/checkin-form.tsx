"use client";

import { useActionState } from "react";
import { saveCheckIn } from "./actions";

const MONTHS = [
  { value: "2027-01", label: "Janeiro 2027" },
  { value: "2027-02", label: "Fevereiro 2027" },
  { value: "2027-03", label: "Março 2027" },
  { value: "2027-04", label: "Abril 2027" },
];

type Existing = {
  referenceMonth: string;
  metas: string | null;
  dificuldades: string | null;
  conquistas: string | null;
  acoesImplementadas: string | null;
  indicadores: unknown;
} | null;

export function CheckInForm({
  defaultMonth,
  existing,
}: {
  defaultMonth: string;
  existing: Existing;
}) {
  const [state, formAction, pending] = useActionState(saveCheckIn, undefined);
  const indicadores = (existing?.indicadores as Record<string, string>) ?? {};

  return (
    <form
      action={formAction}
      className="flex flex-col gap-5 rounded-xl border border-black/10 bg-white-warm p-8 shadow-sm"
    >
      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-medium text-black/75">Mês de referência</span>
        <select
          name="referenceMonth"
          defaultValue={defaultMonth}
          className="rounded-md border border-black/15 bg-white-warm px-3.5 py-2.5 outline-none focus:border-champagne"
        >
          {MONTHS.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>
      </label>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Field label="Matrículas no mês" name="matriculas" defaultValue={indicadores.matriculas} />
        <Field label="Faturamento (R$)" name="faturamento" defaultValue={indicadores.faturamento} />
        <Field label="Inadimplência (%)" name="inadimplencia" defaultValue={indicadores.inadimplencia} />
      </div>

      <TextArea label="Metas do mês" name="metas" defaultValue={existing?.metas} />
      <TextArea label="Dificuldades encontradas" name="dificuldades" defaultValue={existing?.dificuldades} />
      <TextArea label="Conquistas do mês" name="conquistas" defaultValue={existing?.conquistas} />
      <TextArea
        label="Ações implementadas"
        name="acoesImplementadas"
        defaultValue={existing?.acoesImplementadas}
      />

      {state?.error && <p className="text-sm font-medium text-red-700">{state.error}</p>}
      {state?.success && (
        <p className="text-sm font-medium text-champagne">Registro salvo.</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="self-start rounded-md bg-black px-6 py-2.5 text-sm font-semibold text-white-warm hover:bg-black/85 disabled:opacity-60"
      >
        {pending ? "Salvando..." : "Salvar registro do mês"}
      </button>
    </form>
  );
}

function Field({
  label,
  name,
  defaultValue,
}: {
  label: string;
  name: string;
  defaultValue?: string;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-black/75">{label}</span>
      <input
        name={name}
        defaultValue={defaultValue ?? ""}
        className="rounded-md border border-black/15 bg-white-warm px-3.5 py-2.5 outline-none focus:border-champagne"
      />
    </label>
  );
}

function TextArea({
  label,
  name,
  defaultValue,
}: {
  label: string;
  name: string;
  defaultValue?: string | null;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-black/75">{label}</span>
      <textarea
        name={name}
        rows={2}
        defaultValue={defaultValue ?? ""}
        className="rounded-md border border-black/15 bg-white-warm px-3.5 py-2.5 outline-none focus:border-champagne"
      />
    </label>
  );
}
