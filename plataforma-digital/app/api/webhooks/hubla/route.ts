import { NextRequest, NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";

/**
 * Webhook da Hubla — recebe o aviso de venda aprovada/cancelada e libera ou
 * revoga o acesso automaticamente.
 *
 * Formato real confirmado com um evento de teste (24/12): o corpo vem como
 * { type: "invoice.payment_succeeded" | "subscription.activated" | ...,
 *   event: { user: { email }, invoice?: {...}, subscription?: {...} },
 *   version }
 * — ou seja, o tipo do evento é `body.type` (não `body.event`, que é um
 * objeto com os detalhes) e o e-mail da compradora é `body.event.user.email`.
 *
 * A Hubla não enviou o header x-hubla-idempotency no teste, então a
 * deduplicação usa o id do invoice/subscription dentro do próprio payload.
 *
 * Segurança: a Hubla assina cada chamada com o header x-hubla-token, que deve
 * bater com HUBLA_WEBHOOK_TOKEN (valor real confirmado no teste).
 *
 * invoice.refunded confirmado com um estorno real (24/12). Os demais tipos
 * de cancelamento (chargeback, subscription.cancelled/inactivated) ainda são
 * palpite — ajustar se algum deles aparecer num evento real.
 */

const EVENTOS_LIBERA_ACESSO = ["invoice.payment_succeeded", "subscription.activated"];
const EVENTOS_REVOGA_ACESSO = [
  "invoice.refunded",
  "invoice.chargeback",
  "subscription.cancelled",
  "subscription.canceled",
  "subscription.inactivated",
];

export async function POST(request: NextRequest) {
  const tokenRecebido = request.headers.get("x-hubla-token");
  if (!tokenRecebido || tokenRecebido !== process.env.HUBLA_WEBHOOK_TOKEN) {
    return NextResponse.json({ error: "token inválido" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "payload inválido" }, { status: 400 });

  const tipoEvento: string | undefined = body.type;
  const email: string | undefined = body.event?.user?.email;
  const idReferencia: string | undefined =
    body.event?.invoice?.id || body.event?.subscription?.id;

  const chaveIdempotencia =
    request.headers.get("x-hubla-idempotency") ||
    (idReferencia ? `${tipoEvento}-${idReferencia}` : `sem-chave-${Date.now()}-${Math.random()}`);

  const admin = createServiceRoleClient();

  const { data: jaProcessado } = await admin
    .from("hubla_eventos")
    .select("idempotency_key")
    .eq("idempotency_key", chaveIdempotencia)
    .maybeSingle();
  if (jaProcessado) {
    return NextResponse.json({ ok: true, duplicado: true });
  }

  await admin.from("hubla_eventos").insert({
    idempotency_key: chaveIdempotencia,
    tipo: tipoEvento || null,
    payload: body,
  });

  if (!tipoEvento || !email) {
    return NextResponse.json({ ok: true, aviso: "evento sem tipo ou e-mail reconhecido" });
  }

  if (EVENTOS_LIBERA_ACESSO.includes(tipoEvento)) {
    const { data: existente } = await admin
      .from("profiles")
      .select("id")
      .ilike("email", email)
      .maybeSingle();

    if (existente) {
      await admin
        .from("profiles")
        .update({ status: "ativo", origem: "hubla" })
        .eq("id", existente.id);
    } else {
      const { data: criado, error } = await admin.auth.admin.inviteUserByEmail(email, {
        redirectTo: `${request.nextUrl.origin}/auth/callback`,
      });
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      if (criado.user) {
        await admin.from("profiles").update({ origem: "hubla" }).eq("id", criado.user.id);
      }
    }
    return NextResponse.json({ ok: true });
  }

  if (EVENTOS_REVOGA_ACESSO.includes(tipoEvento)) {
    const { data: existente } = await admin
      .from("profiles")
      .select("id")
      .ilike("email", email)
      .maybeSingle();
    if (existente) {
      await admin.from("profiles").update({ status: "cancelado" }).eq("id", existente.id);
    }
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ ok: true, ignorado: tipoEvento });
}
