import { createServerClient } from "@supabase/ssr";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

/**
 * Cliente Supabase para uso em Server Components, Route Handlers e Server Actions.
 * Lê/grava a sessão nos cookies da requisição.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // chamado de um Server Component sem permissão de escrita de cookie —
            // ignorado com segurança quando o middleware já atualiza a sessão.
          }
        },
      },
    }
  );
}

/**
 * Cliente Supabase com a service role key, que ignora RLS. Uso restrito a rotas de
 * servidor que precisam agir "como administradoras do sistema" — por exemplo, o
 * webhook da Hubla (criar/liberar acesso de uma cliente que ainda não tem sessão) e as
 * ações do painel administrativo. NUNCA importar este arquivo em código que roda no
 * navegador, e nunca expor SUPABASE_SERVICE_ROLE_KEY com o prefixo NEXT_PUBLIC_.
 */
export function createServiceRoleClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}
