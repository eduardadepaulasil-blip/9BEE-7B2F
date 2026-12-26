"use client";

import { deleteEvent } from "./actions";

export function DeleteEventButton({ id }: { id: string }) {
  return (
    <button
      onClick={() => {
        if (confirm("Remover este evento do calendário?")) deleteEvent(id);
      }}
      className="text-xs font-semibold text-red-700 hover:underline"
    >
      remover
    </button>
  );
}
