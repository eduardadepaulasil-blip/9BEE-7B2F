import { redirect } from "next/navigation";

/**
 * Essa tela foi substituída por /criar-senha (token de acesso próprio, não
 * mais o código do Supabase) — ver migração 0004_acesso_token.sql. Mantida
 * como redirecionamento simples pra quem ainda tiver esse link salvo.
 */
export default function RedefinirComCodigoPage() {
  redirect("/criar-senha");
}
