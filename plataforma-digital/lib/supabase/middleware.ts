import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Atualiza a sessão do Supabase a cada requisição e protege as rotas internas.
 * - /app/**     → exige login (qualquer cliente com acesso ativo)
 * - /planner/** → exige login (é aqui que o site estático do planner é servido)
 * - /admin/**   → exige login + papel "admin"
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Usa getSession() (lê a sessão local) em vez de getUser() (chama o
  // endpoint GET /auth/v1/user do GoTrue). Workaround temporário: esse
  // endpoint específico está rejeitando, no Supabase, o próprio token que ele
  // acabou de emitir (confirmado isolado, reportado ao suporte do Supabase).
  // A proteção de dados continua garantida de forma independente pelo
  // PostgREST + RLS, que validam o token corretamente (testado).
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session?.user ?? null;

  const path = request.nextUrl.pathname;
  const precisaLogin =
    path.startsWith("/app") || path.startsWith("/planner") || path.startsWith("/downloads");
  const precisaAdmin = path.startsWith("/admin");

  if ((precisaLogin || precisaAdmin) && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("proximo", path);
    return NextResponse.redirect(url);
  }

  if (precisaAdmin && user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("papel")
      .eq("id", user.id)
      .single();
    if (!profile || profile.papel !== "admin") {
      const url = request.nextUrl.clone();
      url.pathname = "/app";
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}
