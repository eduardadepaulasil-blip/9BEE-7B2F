"use client";

import { useActionState } from "react";
import { addSlot } from "./actions";

export function AddSlotForm() {
  const [state, formAction, pending] = useActionState(addSlot, undefined);

  return (
    <form
      action={formAction}
      className="flex flex-wrap items-end gap-3 rounded-xl border border-black/10 bg-white-warm p-6 shadow-sm"
    >
      <label className="flex flex-col gap-1 text-xs">
        <span className="font-medium text-black/60">Data/hora</span>
        <input type="datetime-local" name="date" required className="rounded-md border border-black/15 px-3 py-2 text-sm" />
      </label>
      <label className="flex flex-1 flex-col gap-1 text-xs">
        <span className="font-medium text-black/60">Rótulo</span>
        <input name="label" placeholder="10/05 · 19h30" required className="rounded-md border border-black/15 px-3 py-2 text-sm" />
      </label>
      <label className="flex flex-col gap-1 text-xs">
        <span className="font-medium text-black/60">Vagas</span>
        <input type="number" name="capacity" defaultValue={2} min={1} className="w-20 rounded-md border border-black/15 px-3 py-2 text-sm" />
      </label>
      <button disabled={pending} className="rounded-md bg-black px-5 py-2.5 text-sm font-semibold text-white-warm disabled:opacity-60">
        {pending ? "Adicionando..." : "Adicionar data"}
      </button>
      {state?.error && <p className="w-full text-sm text-red-700">{state.error}</p>}
    </form>
  );
}
