"use client";

import { useActionState } from "react";
import { createMentee } from "./actions";

export function NewMenteeForm() {
  const [state, formAction, pending] = useActionState(createMentee, undefined);

  return (
    <form
      action={formAction}
      className="flex flex-col gap-4 rounded-xl border border-black/10 bg-white-warm p-8 shadow-sm"
    >
      <Field label="Nome completo" name="name" />
      <Field label="E-mail" name="email" type="email" />
      <Field label="Nome da escola" name="schoolName" />
      <Field label="Turma" name="cohort" defaultValue="Turma 01" />

      {state?.error && <p className="text-sm font-medium text-red-700">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="self-start rounded-md bg-black px-6 py-2.5 text-sm font-semibold text-white-warm hover:bg-black/85 disabled:opacity-60"
      >
        {pending ? "Cadastrando..." : "Cadastrar mentorada"}
      </button>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  defaultValue,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-black/75">{label}</span>
      <input
        name={name}
        type={type}
        defaultValue={defaultValue}
        required={name === "name" || name === "email"}
        className="rounded-md border border-black/15 bg-white-warm px-3.5 py-2.5 outline-none focus:border-champagne"
      />
    </label>
  );
}
