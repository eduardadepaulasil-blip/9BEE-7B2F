"use client";

import { useState, useTransition } from "react";
import { invitePlannerAccess } from "./actions";

export function InvitePlannerButton({
  menteeId,
  invitedAt,
}: {
  menteeId: string;
  invitedAt: Date | null;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex items-center gap-3">
      <button
        disabled={isPending}
        onClick={() => {
          setError(null);
          startTransition(async () => {
            try {
              await invitePlannerAccess(menteeId);
            } catch (e) {
              setError(e instanceof Error ? e.message : "Erro ao convidar.");
            }
          });
        }}
        className="rounded-md bg-black px-4 py-2 text-xs font-semibold text-white-warm disabled:opacity-60"
      >
        {isPending ? "Enviando..." : invitedAt ? "Reenviar convite do Planner" : "Convidar para o Planner"}
      </button>
      {invitedAt && (
        <span className="text-xs text-black/50">
          Último convite: {invitedAt.toLocaleDateString("pt-BR")} às{" "}
          {invitedAt.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
        </span>
      )}
      {error && <span className="text-xs font-medium text-red-700">{error}</span>}
    </div>
  );
}
