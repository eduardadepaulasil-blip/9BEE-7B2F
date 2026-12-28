"use server";

import { revalidatePath } from "next/cache";
import { createClient, createServiceRoleClient } from "@/lib/supabase/server";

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

/**
 * Gera um novo token de acesso próprio e salva no perfil, para a admin copiar
 * e mandar manualmente — usa a service role, mas só depois de confirmar que
 * quem chamou é mesmo admin, já que a service role ignora RLS. Token próprio
 * (não o link/código do Supabase) — ver nota na migração
 * 0004_acesso_token.sql sobre por quê.
 */
export async function regenerarLinkAcesso(clienteId: string) {
  const supabase = await createClient();
  // getSession() em vez de getUser() — ver nota em lib/supabase/middleware.ts
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session?.user ?? null;
  if (!user) throw new Error("não autenticada");
  const { data: quemChamou } = await supabase
    .from("profiles")
    .select("papel")
    .eq("id", user.id)
    .single();
  if (!quemChamou || quemChamou.papel !== "admin") throw new Error("acesso negado");

  const admin = createServiceRoleClient();
  const { data: alvo, error: erroAlvo } = await admin
    .from("profiles")
    .select("email")
    .eq("id", clienteId)
    .single();
  if (erroAlvo || !alvo) throw new Error("cliente não encontrada");

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://plataforma-na-sala-da-diretora.netlify.app";
  const token = crypto.randomUUID().replace(/-/g, "");
  const link = `${siteUrl}/criar-senha?token=${token}`;

  await admin
    .from("profiles")
    .update({
      acesso_token: token,
      acesso_link: link,
      acesso_codigo: token,
      acesso_link_gerado_em: new Date().toISOString(),
    })
    .eq("id", clienteId);
  revalidatePath("/admin/clientes");
}
