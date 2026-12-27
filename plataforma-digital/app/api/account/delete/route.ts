import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Exclui o CONTEÚDO que a cliente preencheu no planner (exigência de LGPD).
 * Não exclui a conta/login em si — se ela quiser cancelar o acesso por completo,
 * isso é feito pelo suporte/admin, não por este botão.
 */
export async function POST() {
  const supabase = await createClient();
  // getSession() em vez de getUser() — ver nota em lib/supabase/middleware.ts
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session?.user ?? null;
  if (!user) return NextResponse.json({ error: "não autenticado" }, { status: 401 });

  const { error } = await supabase.from("planner_dados").delete().eq("user_id", user.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true });
}
