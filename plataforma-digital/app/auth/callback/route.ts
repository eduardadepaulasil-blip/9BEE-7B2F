import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Recebe o retorno do Supabase depois de um clique em link de e-mail
 * (convite, recuperação de senha, confirmação) — troca o "code" por uma
 * sessão de verdade, gravada em cookies, e só então encaminha a pessoa pra
 * frente. Sem esta rota, o código chega na URL mas nada o transforma em
 * sessão, e a pessoa cai de volta no login.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") || "/app";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?erro=link_invalido`);
}
