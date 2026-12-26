"use client";

import { useActionState } from "react";
import Link from "next/link";
import { saveSection } from "../actions";
import type { RaioXField } from "@/lib/raio-x-sections";

export function RaioXForm({
  sectionIndex,
  fields,
  savedValues,
  isFirst,
  isLast,
}: {
  sectionIndex: number;
  fields: RaioXField[];
  savedValues: Record<string, string>;
  isFirst: boolean;
  isLast: boolean;
}) {
  const action = saveSection.bind(null, sectionIndex);
  const [, formAction, pending] = useActionState(action, undefined);

  return (
    <form
      action={formAction}
      className="flex flex-col gap-5 rounded-xl border border-black/10 bg-white-warm p-8 shadow-sm"
    >
      {fields.map((field) => (
        <label key={field.key} className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium text-black/75">{field.label}</span>
          {field.type === "textarea" ? (
            <textarea
              name={field.key}
              defaultValue={savedValues[field.key] ?? ""}
              rows={3}
              className="rounded-md border border-black/15 bg-white-warm px-3.5 py-2.5 outline-none focus:border-champagne"
            />
          ) : (
            <input
              name={field.key}
              type={field.type}
              defaultValue={savedValues[field.key] ?? ""}
              className="rounded-md border border-black/15 bg-white-warm px-3.5 py-2.5 outline-none focus:border-champagne"
            />
          )}
        </label>
      ))}

      <div className="mt-2 flex justify-between">
        {isFirst ? (
          <Link
            href="/raio-x"
            className="rounded-md border border-black/15 px-5 py-2.5 text-sm font-semibold text-black/70 hover:bg-beige"
          >
            Voltar ao início
          </Link>
        ) : (
          <Link
            href={`/raio-x/${sectionIndex}`}
            className="rounded-md border border-black/15 px-5 py-2.5 text-sm font-semibold text-black/70 hover:bg-beige"
          >
            Voltar
          </Link>
        )}
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-black px-6 py-2.5 text-sm font-semibold text-white-warm hover:bg-black/85 disabled:opacity-60"
        >
          {pending ? "Salvando..." : isLast ? "Concluir Raio-X" : "Salvar e continuar"}
        </button>
      </div>
    </form>
  );
}
