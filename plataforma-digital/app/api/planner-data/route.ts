import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Camada de salvamento em nuvem do planner, chamada pelo cloud-sync.js.
 * Isolamento por cliente garantido pelas políticas RLS da tabela planner_dados
 * (não dependemos só deste código para isso).
 */

export async function GET() {
  const supabase = await createClient();
  // getSession() em vez de getUser() — ver nota em lib/supabase/middleware.ts
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session?.user ?? null;
  if (!user) return NextResponse.json({ error: "não autenticado" }, { status: 401 });

  const { data, error } = await supabase
    .from("planner_dados")
    .select("campo, valor")
    .eq("user_id", user.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const campos: Record<string, string> = {};
  for (const row of data) campos[row.campo] = row.valor ?? "";
  return NextResponse.json({ campos });
}

export async function PUT(request: NextRequest) {
  const supabase = await createClient();
  // getSession() em vez de getUser() — ver nota em lib/supabase/middleware.ts
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session?.user ?? null;
  if (!user) return NextResponse.json({ error: "não autenticado" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const campos = body?.campos;
  if (!campos || typeof campos !== "object") {
    return NextResponse.json({ error: "payload inválido" }, { status: 400 });
  }

  const linhas = Object.entries(campos).map(([campo, valor]) => ({
    user_id: user.id,
    campo,
    valor: String(valor),
  }));
  if (!linhas.length) return NextResponse.json({ ok: true });

  const { error } = await supabase
    .from("planner_dados")
    .upsert(linhas, { onConflict: "user_id,campo" });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
