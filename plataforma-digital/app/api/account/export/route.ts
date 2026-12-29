import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  // getSession() em vez de getUser() — ver nota em lib/supabase/middleware.ts
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session?.user ?? null;
  if (!user) return NextResponse.json({ error: "não autenticado" }, { status: 401 });

  const [{ data: profile }, { data: dados }] = await Promise.all([
    supabase.from("profiles").select("email, nome, criado_em").eq("id", user.id).single(),
    supabase.from("planner_dados").select("campo, valor, atualizado_em").eq("user_id", user.id),
  ]);

  const corpo = {
    exportado_em: new Date().toISOString(),
    conta: profile,
    planner: dados,
  };

  return new NextResponse(JSON.stringify(corpo, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": 'attachment; filename="meus-dados-planner-da-diretora.json"',
    },
  });
}
