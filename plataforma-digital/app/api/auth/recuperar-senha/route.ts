import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Pedido de recuperação de senha feito pelo servidor — ver nota em
 * app/api/auth/login/route.ts sobre por que isso não pode rodar no navegador.
 */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const email = body?.email;
  if (!email) {
    return NextResponse.json({ error: "e-mail é obrigatório" }, { status: 400 });
  }

  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || "https://plataforma-na-sala-da-diretora.netlify.app"}/auth/callback`,
  });
  // Sempre responde sucesso, mesmo se o e-mail não existir (não revela quem é cliente).
  return NextResponse.json({ ok: true });
}
