"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

/**
 * Todas as ações aqui rodam com a sessão da própria admin (não a service role) —
 * quem garante que só admin consegue chamar isso é a política de RLS
 * "admin gerencia perfis" (public.is_admin()) em profiles, não este arquivo.
 */

export async function atualizarStatus(clienteId: string, status: "ativo" | "bloqueado" | "cancelado") {
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ status, atualizado_em: new Date().toISOString() })
    .eq("id", clienteId);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/clientes");
}

export async function atualizarEdicoes(clienteId: string, edicoes: string[]) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ edicoes_liberadas: edicoes, atualizado_em: new Date().toISOString() })
    .eq("id", clienteId);
  if (error) throw new Error(error.message);
  revalidatePath("/admin/clientes");
}
