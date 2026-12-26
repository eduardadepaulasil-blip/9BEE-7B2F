"use client";

import { setSignupStatus } from "./actions";

export function StatusButtons({ signupId, status }: { signupId: string; status: string }) {
  return (
    <div className="flex gap-2">
      {status !== "CONFIRMADO" && (
        <button
          onClick={() => setSignupStatus(signupId, "CONFIRMADO")}
          className="rounded-md bg-black px-3 py-1.5 text-xs font-semibold text-white-warm"
        >
          Confirmar
        </button>
      )}
      {status !== "RECUSADO" && (
        <button
          onClick={() => setSignupStatus(signupId, "RECUSADO")}
          className="rounded-md border border-black/20 px-3 py-1.5 text-xs font-semibold text-black/70"
        >
          Recusar
        </button>
      )}
    </div>
  );
}
