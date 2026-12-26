"use client";

import { useActionState } from "react";
import Link from "next/link";
import { saveBusinessBoxForm } from "../actions";
import type { BusinessBoxAddress } from "@prisma/client";

export function BusinessBoxForm({
  address,
}: {
  address: BusinessBoxAddress | null;
}) {
  const [state, formAction, pending] = useActionState(saveBusinessBoxForm, undefined);

  const d = (v?: string | null) => v ?? "";
  const dateVal = address?.birthday
    ? new Date(address.birthday).toISOString().slice(0, 10)
    : "";

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <h1 className="text-2xl font-black text-black">cadastro e Business Box.</h1>
      <p className="text-black/70">
        Esses dados são usados para seu cadastro na mentoria e para o envio da
        sua Business Box.
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Nome completo *" name="fullName" defaultValue={d(address?.fullName)} />
        <Field label="Nome da escola *" name="schoolName" defaultValue={d(address?.schoolName)} />
        <Field label="E-mail *" name="email" type="email" defaultValue={d(address?.email)} />
        <Field label="WhatsApp *" name="whatsapp" defaultValue={d(address?.whatsapp)} />
        <Field label="Aniversário" name="birthday" type="date" defaultValue={dateVal} />
        <Field label="Instagram" name="instagram" defaultValue={d(address?.instagram)} />
      </div>

      <div className="border-t border-black/10 pt-4">
        <p className="mb-3 text-sm font-semibold text-black">
          Endereço para entrega da Business Box
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="CEP *" name="zipCode" defaultValue={d(address?.zipCode)} />
          <Field label="Cidade *" name="city" defaultValue={d(address?.city)} />
          <Field label="Rua *" name="street" defaultValue={d(address?.street)} />
          <Field label="Número *" name="number" defaultValue={d(address?.number)} />
          <Field label="Complemento" name="complement" defaultValue={d(address?.complement)} />
          <Field label="Bairro *" name="neighborhood" defaultValue={d(address?.neighborhood)} />
          <Field label="Estado (UF) *" name="state" defaultValue={d(address?.state)} />
        </div>
      </div>

      {state?.error && (
        <p className="text-sm font-medium text-red-700">{state.error}</p>
      )}

      <div className="mt-2 flex justify-between">
        <Link
          href="/onboarding/1"
          className="rounded-md border border-black/15 px-5 py-2.5 text-sm font-semibold text-black/70 hover:bg-beige"
        >
          Voltar
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-black px-6 py-2.5 text-sm font-semibold text-white-warm hover:bg-black/85 disabled:opacity-60"
        >
          {pending ? "Salvando..." : "Salvar e avançar"}
        </button>
      </div>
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
        className="rounded-md border border-black/15 bg-white-warm px-3.5 py-2.5 outline-none focus:border-champagne"
      />
    </label>
  );
}
