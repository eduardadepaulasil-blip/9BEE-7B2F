"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

/**
 * Recebe o retorno do Supabase depois de um clique em link de e-mail
 * (convite, recuperação de senha, confirmação). O Supabase manda os
 * tokens de sessão no FRAGMENTO da URL (depois do #), que o navegador
 * nunca envia ao servidor — por isso essa troca precisa acontecer aqui,
 * no cliente, lendo window.location.hash diretamente.
 */
function CallbackInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    async function processar() {
      const hash = window.location.hash.startsWith("#")
        ? window.location.hash.slice(1)
        : window.location.hash;
      const hashParams = new URLSearchParams(hash);
      const accessToken = hashParams.get("access_token");
      const refreshToken = hashParams.get("refresh_token");
      const tipo = hashParams.get("type");
      // o Supabase descarta parâmetros extras (ex.: "?next=...") que a gente tenta
      // mandar no link de redirecionamento, então decidimos o destino aqui, pelo
      // próprio tipo de evento que ele manda no fragmento — não por um "next" nosso.
      const next =
        tipo === "recovery" || tipo === "invite" ? "/redefinir-senha" : params.get("next") || "/app";
      const supabase = createClient();

      if (accessToken && refreshToken) {
        const { error } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
        if (error) {
          setErro("Este link não é mais válido.");
          return;
        }
        router.replace(next);
        return;
      }

      // alguns fluxos (ex.: OAuth) chegam com "code" na querystring em vez do fragmento
      const code = params.get("code");
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) {
          setErro("Este link não é mais válido.");
          return;
        }
        router.replace(next);
        return;
      }

      setErro("Link incompleto ou já utilizado.");
    }
    processar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (erro) {
    return (
      <main
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
        }}
      >
        <div className="card" style={{ width: "100%", maxWidth: 400, textAlign: "center" }}>
          <p>{erro}</p>
          <p style={{ marginTop: 16 }}>
            <Link href="/recuperar-senha" className="btn btn-rosa" style={{ display: "inline-flex" }}>
              Criar nova senha
            </Link>
          </p>
          <p style={{ marginTop: 12 }}>
            <Link href="/login" style={{ fontSize: "0.9rem" }}>
              Voltar ao login
            </Link>
          </p>
        </div>
      </main>
    );
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <p style={{ opacity: 0.7 }}>Entrando…</p>
    </main>
  );
}

export default function CallbackPage() {
  return (
    <Suspense fallback={null}>
      <CallbackInner />
    </Suspense>
  );
}
