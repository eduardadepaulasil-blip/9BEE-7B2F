"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import PaisleyCantos from "@/components/PaisleyCantos";

/**
 * Tela única de primeiro acesso / recuperação — usa o token de acesso
 * próprio (não o link/código do Supabase, que se invalidava sozinho quando
 * mais de um evento gerava um novo quase ao mesmo tempo). O token vem na URL
 * (clicando no link) ou pode ser colado manualmente (reenviado pelo
 * WhatsApp/e-mail).
 */
function CriarSenhaForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [token, setToken] = useState(params.get("token") || "");
  const [senha, setSenha] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    if (senha.length < 8) {
      setErro("A senha precisa ter pelo menos 8 caracteres.");
      return;
    }
    if (senha !== confirmar) {
      setErro("As senhas não coincidem.");
      return;
    }
    setCarregando(true);
    const resp = await fetch("/api/auth/criar-senha", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: token.trim(), senha }),
    });
    setCarregando(false);
    if (!resp.ok) {
      const data = await resp.json().catch(() => null);
      setErro(data?.error || "Não consegui criar sua senha. Confira o link/código com quem te enviou.");
      return;
    }
    router.push("/app");
    router.refresh();
  }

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
      <PaisleyCantos />
      <div className="card" style={{ width: "100%", maxWidth: 400, position: "relative", zIndex: 1 }}>
        <h1 style={{ fontSize: "1.4rem" }}>Criar minha senha</h1>
        <p style={{ marginTop: 0, marginBottom: 24, opacity: 0.75, fontSize: "0.92rem" }}>
          Defina sua senha de acesso ao Planner da Diretora.
        </p>
        {erro && <div className="alerta alerta-erro">{erro}</div>}
        <form onSubmit={enviar}>
          <div className="campo">
            <label htmlFor="token">Código de acesso</label>
            <input
              id="token"
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              autoComplete="one-time-code"
            />
          </div>
          <div className="campo">
            <label htmlFor="senha">Nova senha</label>
            <input
              id="senha"
              type="password"
              required
              minLength={8}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              autoComplete="new-password"
            />
          </div>
          <div className="campo">
            <label htmlFor="confirmar">Confirmar nova senha</label>
            <input
              id="confirmar"
              type="password"
              required
              minLength={8}
              value={confirmar}
              onChange={(e) => setConfirmar(e.target.value)}
              autoComplete="new-password"
            />
          </div>
          <button className="btn btn-laranja" style={{ width: "100%" }} disabled={carregando}>
            {carregando ? "Salvando…" : "Salvar senha e entrar"}
          </button>
        </form>
        <p style={{ marginTop: 18, fontSize: "0.88rem", textAlign: "center" }}>
          <Link href="/login">Voltar ao login</Link>
        </p>
      </div>
    </main>
  );
}

export default function CriarSenhaPage() {
  return (
    <Suspense fallback={null}>
      <CriarSenhaForm />
    </Suspense>
  );
}
