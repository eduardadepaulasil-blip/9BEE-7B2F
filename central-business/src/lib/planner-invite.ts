import "server-only";

export type PlannerInviteResult =
  | { ok: true }
  | { ok: false; error: string };

export function plannerInviteConfigured() {
  return Boolean(process.env.PLANNER_SUPABASE_URL && process.env.PLANNER_SUPABASE_SERVICE_KEY);
}

export async function invitePlannerAccount(email: string): Promise<PlannerInviteResult> {
  const url = process.env.PLANNER_SUPABASE_URL;
  const key = process.env.PLANNER_SUPABASE_SERVICE_KEY;

  if (!url || !key) {
    return { ok: false, error: "Integração com o Planner não configurada (faltam variáveis de ambiente)." };
  }

  const res = await fetch(`${url}/auth/v1/invite`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: key,
    },
    body: JSON.stringify({ email }),
  });

  if (res.ok) return { ok: true };

  // E-mail já convidado/cadastrado não é erro — a conta já existe.
  const body = await res.json().catch(() => null);
  if (res.status === 422 && body?.msg?.toLowerCase().includes("already")) {
    return { ok: true };
  }

  return {
    ok: false,
    error: body?.msg ?? body?.message ?? `Falha ao convidar (HTTP ${res.status}).`,
  };
}
