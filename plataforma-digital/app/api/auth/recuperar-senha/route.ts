import { NextRequest, NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/server";
import { enviarEmailAcesso } from "@/lib/resend";

/**
 * Pedido de recuperação de senha — usa o mesmo token de acesso próprio do
 * webhook da Hubla (ver migração 0004_acesso_token.sql), não mais o
 * resetPasswordForEmail do Supabase. Mesmo motivo: o link/código do Supabase
 * se invalidava sozinho sempre que outro evento gerava um novo quase junto.
 */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const email = body?.email?.trim();
  if (!email) {
    return NextResponse.json({ error: "e-mail é obrigatório" }, { status: 400 });
  }

  const admin = createServiceRoleClient();
  const { data: perfil } = await admin
    .from("profiles")
    .select("id")
    .ilike("email", email)
    .maybeSingle();

  // Sempre responde sucesso, mesmo se o e-mail não existir (não revela quem é cliente).
  if (perfil) {
    const token = crypto.randomUUID().replace(/-/g, "");
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://plataforma-na-sala-da-diretora.netlify.app";
    const link = `${siteUrl}/criar-senha?token=${token}`;
    await admin
      .from("profiles")
      .update({
        acesso_token: token,
        acesso_link: link,
        acesso_codigo: token,
        acesso_link_gerado_em: new Date().toISOString(),
      })
      .eq("id", perfil.id);
    await enviarEmailAcesso({ email, link, codigo: token });
  }

  return NextResponse.json({ ok: true });
}
