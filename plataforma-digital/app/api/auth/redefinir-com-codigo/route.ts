import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Troca código por senha nova feita pelo servidor — ver nota em
 * app/api/auth/login/route.ts sobre por que isso não pode rodar no navegador.
 */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const email = body?.email?.trim();
  const codigo = body?.codigo?.trim();
  const senha = body?.senha;
  if (!email || !codigo || !senha) {
    return NextResponse.json({ error: "dados incompletos" }, { status: 400 });
  }
  if (senha.length < 8) {
    return NextResponse.json({ error: "a senha precisa ter pelo menos 8 caracteres" }, { status: 400 });
  }

  const supabase = await createClient();

  // O código pode ter sido gerado como "recovery" (cliente já existia) ou
  // "invite" (cliente nova, primeiro acesso) — tenta os dois.
  let resultado = await supabase.auth.verifyOtp({ email, token: codigo, type: "recovery" });
  if (resultado.error) {
    resultado = await supabase.auth.verifyOtp({ email, token: codigo, type: "invite" });
  }
  if (resultado.error || !resultado.data.session) {
    return NextResponse.json(
      { error: "E-mail ou código incorretos, ou o código expirou." },
      { status: 401 }
    );
  }

  const { error: erroSenha } = await supabase.auth.updateUser({ password: senha });
  if (erroSenha) {
    return NextResponse.json({ error: "Não consegui salvar a nova senha." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
