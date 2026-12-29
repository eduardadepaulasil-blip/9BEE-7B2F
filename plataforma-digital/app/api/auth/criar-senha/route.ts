import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceRoleClient } from "@/lib/supabase/server";

/**
 * Criação de senha via token de acesso próprio (não é o link/código do
 * Supabase — ver nota na migração 0004_acesso_token.sql sobre por quê).
 * Fluxo: token válido por 30 dias, de uso único, encontrado por lookup direto
 * na tabela profiles. Ao usar, troca a senha (via service role) e já abre a
 * sessão da cliente (sign-in de verdade, pelo servidor).
 */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const token = body?.token?.trim();
  const senha = body?.senha;
  if (!token || !senha) {
    return NextResponse.json({ error: "dados incompletos" }, { status: 400 });
  }
  if (senha.length < 8) {
    return NextResponse.json({ error: "a senha precisa ter pelo menos 8 caracteres" }, { status: 400 });
  }

  const admin = createServiceRoleClient();

  const { data: perfil } = await admin
    .from("profiles")
    .select("id, email, acesso_link_gerado_em")
    .eq("acesso_token", token)
    .maybeSingle();

  if (!perfil) {
    return NextResponse.json({ error: "Link ou código inválido, ou já utilizado." }, { status: 401 });
  }

  const geradoEm = perfil.acesso_link_gerado_em ? new Date(perfil.acesso_link_gerado_em) : null;
  const expirado = !geradoEm || Date.now() - geradoEm.getTime() > 30 * 24 * 60 * 60 * 1000;
  if (expirado) {
    return NextResponse.json({ error: "Esse acesso expirou. Peça um novo." }, { status: 401 });
  }

  // email_confirm aqui também, de propósito: algumas contas criadas antes
  // dessa correção (pelo antigo fluxo do Supabase) ficaram com o e-mail nunca
  // confirmado, o que bloqueia o login mesmo com a senha certa — já visto
  // com uma cliente real. Confirmar de novo não tem efeito colateral em
  // contas que já estavam confirmadas.
  const { error: erroSenha } = await admin.auth.admin.updateUserById(perfil.id, {
    password: senha,
    email_confirm: true,
  });
  if (erroSenha) {
    return NextResponse.json({ error: "Não consegui salvar a nova senha." }, { status: 500 });
  }

  // Token de uso único: invalida assim que a senha é criada.
  await admin.from("profiles").update({ acesso_token: null }).eq("id", perfil.id);

  // Já abre a sessão de verdade, pelo servidor (mesmo motivo do login normal
  // não poder rodar no navegador — ver app/api/auth/login/route.ts).
  const supabase = await createClient();
  const { error: erroLogin } = await supabase.auth.signInWithPassword({
    email: perfil.email,
    password: senha,
  });
  if (erroLogin) {
    return NextResponse.json({ error: "Senha salva, mas não consegui te logar automaticamente. Tente entrar pelo login." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
