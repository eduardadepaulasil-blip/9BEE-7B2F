"use client";

import { useState } from "react";
import Link from "next/link";
import PaisleyCantos from "@/components/PaisleyCantos";

export default function RecuperarSenhaPage() {
  const [email, setEmail] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setCarregando(true);
    // Feito pelo servidor (/api/auth/recuperar-senha) — ver nota naquele arquivo.
    const resp = await fetch("/api/auth/recuperar-senha", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    setCarregando(false);
    if (!resp.ok) {
      setErro("Não consegui enviar o e-mail agora. Tente de novo em instantes.");
      return;
    }
    setEnviado(true);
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
        <h1 style={{ fontSize: "1.4rem" }}>Recuperar senha</h1>
        {enviado ? (
          <div className="alerta alerta-sucesso">
            Se esse e-mail estiver cadastrado, você vai receber um link para
            redefinir sua senha em instantes.
          </div>
        ) : (
          <>
            <p style={{ marginTop: 0, marginBottom: 24, opacity: 0.75, fontSize: "0.92rem" }}>
              Informe o e-mail da sua conta e enviaremos um link para criar uma
              nova senha.
            </p>
            {erro && <div className="alerta alerta-erro">{erro}</div>}
            <form onSubmit={enviar}>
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
              <button className="btn btn-rosa" style={{ width: "100%" }} disabled={carregando}>
                {carregando ? "Enviando…" : "Enviar link"}
              </button>
            </form>
          </>
        )}
        <p style={{ marginTop: 18, fontSize: "0.88rem", textAlign: "center" }}>
          Recebeu um código de acesso em vez de um link?{" "}
          <Link href="/redefinir-com-codigo">Usar código</Link>
        </p>
        <p style={{ marginTop: 10, fontSize: "0.88rem", textAlign: "center" }}>
          <Link href="/login">Voltar ao login</Link>
        </p>
      </div>
    </main>
  );
}
