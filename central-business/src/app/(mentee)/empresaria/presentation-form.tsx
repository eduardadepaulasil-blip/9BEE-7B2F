"use client";

import { useActionState } from "react";
import { requestPresentation } from "./actions";

type Slot = {
  id: string;
  label: string;
  capacity: number;
  takenCount: number;
};

export function PresentationForm({ slots }: { slots: Slot[] }) {
  const [state, formAction, pending] = useActionState(requestPresentation, undefined);

  if (state?.success) {
    return (
      <div className="rounded-xl border border-black/10 bg-white-warm p-6 shadow-sm">
        <p className="font-semibold text-champagne">Solicitação enviada!</p>
        <p className="mt-1 text-sm text-black/70">
          A equipe vai confirmar sua apresentação em breve.
        </p>
      </div>
    );
  }

  return (
    <form
      action={formAction}
      className="flex flex-col gap-5 rounded-xl border border-black/10 bg-white-warm p-8 shadow-sm"
    >
      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-medium text-black/75">Data desejada</span>
        <select
          name="slotId"
          required
          className="rounded-md border border-black/15 bg-white-warm px-3.5 py-2.5 outline-none focus:border-champagne"
        >
          <option value="">Selecione...</option>
          {slots.map((slot) => {
            const full = slot.takenCount >= slot.capacity;
            return (
              <option key={slot.id} value={slot.id} disabled={full}>
                {slot.label} {full ? "(lotado)" : `(${slot.capacity - slot.takenCount} vaga(s))`}
              </option>
            );
          })}
        </select>
      </label>

      <Field label="Tema da apresentação" name="theme" />
      <TextArea label="Sua experiência / prática de sucesso" name="experience" />
      <TextArea label="O que pretende ensinar às demais empresárias" name="whatWillTeach" />

      {state?.error && <p className="text-sm font-medium text-red-700">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="self-start rounded-md bg-black px-6 py-2.5 text-sm font-semibold text-white-warm hover:bg-black/85 disabled:opacity-60"
      >
        {pending ? "Enviando..." : "Solicitar apresentação"}
      </button>
    </form>
  );
}

function Field({ label, name }: { label: string; name: string }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-black/75">{label}</span>
      <input
        name={name}
        required
        className="rounded-md border border-black/15 bg-white-warm px-3.5 py-2.5 outline-none focus:border-champagne"
      />
    </label>
  );
}

function TextArea({ label, name }: { label: string; name: string }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-black/75">{label}</span>
      <textarea
        name={name}
        rows={3}
        required
        className="rounded-md border border-black/15 bg-white-warm px-3.5 py-2.5 outline-none focus:border-champagne"
      />
    </label>
  );
}
