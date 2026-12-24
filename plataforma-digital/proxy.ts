import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Roda em tudo, exceto arquivos estáticos do Next (_next/static, _next/image,
     * favicon) e os arquivos do planner que não exigem proteção individual
     * (imagens/fontes/CSS — o que importa proteger é o index.html e o cloud-sync.js,
     * cobertos pelo prefixo /planner).
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
