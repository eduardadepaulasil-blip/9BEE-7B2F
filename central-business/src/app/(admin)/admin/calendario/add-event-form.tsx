"use client";

import { useActionState } from "react";
import { addEvent } from "./actions";

export function AddEventForm() {
  const [state, formAction, pending] = useActionState(addEvent, undefined);

  return (
    <form
      action={formAction}
      className="flex flex-wrap items-end gap-3 rounded-xl border border-black/10 bg-white-warm p-6 shadow-sm"
    >
      <label className="flex flex-col gap-1 text-xs">
        <span className="font-medium text-black/60">Data</span>
        <input type="date" name="date" required className="rounded-md border border-black/15 px-3 py-2 text-sm" />
      </label>
      <label className="flex flex-col gap-1 text-xs">
        <span className="font-medium text-black/60">Horário</span>
        <input name="time" placeholder="19h30" className="rounded-md border border-black/15 px-3 py-2 text-sm" />
      </label>
      <label className="flex flex-1 flex-col gap-1 text-xs">
        <span className="font-medium text-black/60">Título</span>
        <input name="title" required className="rounded-md border border-black/15 px-3 py-2 text-sm" />
      </label>
      <label className="flex flex-col gap-1 text-xs">
        <span className="font-medium text-black/60">Categoria</span>
        <input name="category" placeholder="Conselho, Empresária..." className="rounded-md border border-black/15 px-3 py-2 text-sm" />
      </label>
      <label className="flex items-center gap-2 pb-2 text-xs font-medium text-black/60">
        <input type="checkbox" name="highlighted" />
        Destacar
      </label>
      <button
        disabled={pending}
        className="rounded-md bg-black px-5 py-2.5 text-sm font-semibold text-white-warm disabled:opacity-60"
      >
        {pending ? "Adicionando..." : "Adicionar"}
      </button>
      {state?.error && <p className="w-full text-sm text-red-700">{state.error}</p>}
    </form>
  );
}
