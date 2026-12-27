"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import PaisleyCantos from "@/components/PaisleyCantos";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setCarregando(true);
    // Login feito pelo servidor (/api/auth/login) — ver nota naquele arquivo.
    const resp = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, senha }),
    });
    setCarregando(false);
    if (!resp.ok) {
      setErro("E-mail ou senha incorretos.");
      return;
    }
    router.push(params.get("proximo") || "/app");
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
        <h1 style={{ fontSize: "1.4rem" }}>Entrar</h1>
        <p style={{ marginTop: 0, marginBottom: 24, opacity: 0.75, fontSize: "0.92rem" }}>
          Acesse sua área na Na Sala da Diretora.
        </p>
        {erro && <div className="alerta alerta-erro">{erro}</div>}
        <form onSubmit={entrar}>
          <div className="campo">
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>
          <div className="campo">
            <label htmlFor="senha">Senha</label>
            <input
              id="senha"
              type="password"
              required
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              autoComplete="current-password"
            />
          </div>
          <button className="btn btn-primary" style={{ width: "100%" }} disabled={carregando}>
            {carregando ? "Entrando…" : "Entrar"}
          </button>
        </form>
        <p style={{ marginTop: 18, fontSize: "0.88rem", textAlign: "center" }}>
          <Link href="/recuperar-senha">Esqueci minha senha</Link>
        </p>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
