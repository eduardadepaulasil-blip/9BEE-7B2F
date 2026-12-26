"use client";

import { cancelBooking } from "./actions";

export function CancelButton({ sessionId }: { sessionId: string }) {
  return (
    <button
      onClick={() => {
        if (confirm("Cancelar este horário e escolher outro?")) cancelBooking(sessionId);
      }}
      className="text-xs font-semibold text-red-700 hover:underline"
    >
      cancelar e escolher outro horário
    </button>
  );
}
