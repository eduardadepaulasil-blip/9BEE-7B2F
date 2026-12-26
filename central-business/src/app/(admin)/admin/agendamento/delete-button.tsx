"use client";

import { deleteSchedulingSlot } from "./actions";

export function DeleteSlotButton({ id }: { id: string }) {
  return (
    <button
      onClick={async () => {
        if (!confirm("Remover este horário?")) return;
        try {
          await deleteSchedulingSlot(id);
        } catch (e) {
          alert(e instanceof Error ? e.message : "Erro ao remover.");
        }
      }}
      className="text-xs font-semibold text-red-700 hover:underline"
    >
      remover
    </button>
  );
}
