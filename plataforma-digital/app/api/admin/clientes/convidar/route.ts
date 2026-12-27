import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceRoleClient } from "@/lib/supabase/server";

/**
 * Convida uma nova cliente: cria a conta no Supabase Auth e envia um e-mail
 * para ela definir a própria senha (nunca criamos/enviamos senha por aqui).
 * Usa a service role porque criar usuário em auth.users exige privilégio de
 * administrador do projeto — por isso a checagem de "quem está chamando isso
 * é admin" é feita manualmente logo abaixo, antes de qualquer coisa.
 */
export async function POST(request: NextRequest) {
  const supabase = await createClient();
  // getSession() em vez de getUser() — ver nota em lib/supabase/middleware.ts
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session?.user ?? null;
  if (!user) return NextResponse.json({ error: "não autenticado" }, { status: 401 });

  const { data: profile } = await supabase
    .from("profiles")
    .select("papel")
    .eq("id", user.id)
    .single();
  if (!profile || profile.papel !== "admin") {
    return NextResponse.json({ error: "sem permissão" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const email = body?.email?.trim();
  const nome = body?.nome?.trim() || null;
  if (!email) return NextResponse.json({ error: "e-mail é obrigatório" }, { status: 400 });

  const admin = createServiceRoleClient();
  const { data: convidada, error } = await admin.auth.admin.inviteUserByEmail(email, {
    redirectTo: `${request.nextUrl.origin}/auth/callback`,
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  // o gatilho on_auth_user_created já cria o profile; aqui só completamos o nome/origem
  if (nome && convidada.user) {
    await admin.from("profiles").update({ nome, origem: "manual" }).eq("id", convidada.user.id);
  }

  return NextResponse.json({ ok: true });
}
