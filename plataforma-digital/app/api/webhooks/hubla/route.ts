import { NextRequest, NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";

/**
 * Webhook da Hubla — recebe o aviso de venda aprovada/cancelada e libera ou
 * revoga o acesso automaticamente.
 *
 * IMPORTANTE (documentado na proposta e aqui de propósito): não foi possível
 * testar este endpoint contra um payload real da Hubla neste momento — a
 * Eduarda ainda vai configurar o webhook de verdade no painel da Hubla e
 * disparar um evento de teste. Os nomes de campo abaixo (tipo de evento,
 * e-mail da compradora) seguem o que a documentação pública da Hubla descreve
 * em termos gerais (eventos de venda: nova venda, venda pendente, venda
 * cancelada) — ao configurar o webhook de verdade, confira o payload real
 * recebido (fica salvo em hubla_eventos.payload) e ajuste os nomes de campo
 * aqui se precisar.
 *
 * Segurança: a Hubla assina cada chamada com o header x-hubla-token, que deve
 * bater com o token configurado no painel dela — guardado aqui na variável de
 * ambiente HUBLA_WEBHOOK_TOKEN. A Hubla pode reenviar o mesmo evento mais de
 * uma vez (e fora de ordem): por isso checamos x-hubla-idempotency antes de
 * processar qualquer coisa.
 */

const EVENTOS_LIBERA_ACESSO = ["sale.approved", "NewSale", "invoice.paid"];
const EVENTOS_REVOGA_ACESSO = ["sale.cancelled", "sale.refunded", "subscription.cancelled"];

export async function POST(request: NextRequest) {
  const tokenRecebido = request.headers.get("x-hubla-token");
  if (!tokenRecebido || tokenRecebido !== process.env.HUBLA_WEBHOOK_TOKEN) {
    return NextResponse.json({ error: "token inválido" }, { status: 401 });
  }

  const idempotencyKey = request.headers.get("x-hubla-idempotency");
  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "payload inválido" }, { status: 400 });

  const admin = createServiceRoleClient();

  if (idempotencyKey) {
    const { data: jaProcessado } = await admin
      .from("hubla_eventos")
      .select("idempotency_key")
      .eq("idempotency_key", idempotencyKey)
      .maybeSingle();
    if (jaProcessado) {
      return NextResponse.json({ ok: true, duplicado: true });
    }
    await admin.from("hubla_eventos").insert({
      idempotency_key: idempotencyKey,
      tipo: body.event || body.type || null,
      payload: body,
    });
  }

  const tipoEvento: string | undefined = body.event || body.type;
  const email: string | undefined =
    body.email || body.buyer?.email || body.customer?.email || body.data?.buyer?.email;

  if (!tipoEvento || !email) {
    // registrado em hubla_eventos mesmo assim, para dar pra inspecionar depois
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
        redirectTo: `${request.nextUrl.origin}/auth/callback?next=/redefinir-senha`,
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
