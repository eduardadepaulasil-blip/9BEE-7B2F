import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Login feito pelo servidor em vez do navegador chamar o Supabase direto.
 * O Supabase está bloqueando, no navegador, qualquer chave (mesmo a "publishable",
 * feita pra isso) com o erro "Forbidden use of secret API key in browser" — um bug
 * da proteção deles, reportado ao suporte. Uma chamada servidor-a-servidor (sem
 * cabeçalho Origin de navegador) não é afetada, então o login passa por aqui.
 */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const email = body?.email;
  const senha = body?.senha;
  if (!email || !senha) {
    return NextResponse.json({ error: "e-mail e senha são obrigatórios" }, { status: 400 });
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
  if (error) {
    return NextResponse.json({ error: "E-mail ou senha incorretos." }, { status: 401 });
  }
  return NextResponse.json({ ok: true });
}
