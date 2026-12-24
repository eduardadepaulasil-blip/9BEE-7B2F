"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ConvidarClienteForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [nome, setNome] = useState("");
  const [mensagem, setMensagem] = useState<{ tipo: "erro" | "sucesso"; texto: string } | null>(
    null
  );
  const [carregando, setCarregando] = useState(false);

  async function convidar(e: React.FormEvent) {
    e.preventDefault();
    setMensagem(null);
    setCarregando(true);
    const res = await fetch("/api/admin/clientes/convidar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, nome }),
    });
    setCarregando(false);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setMensagem({ tipo: "erro", texto: body.error || "Não consegui convidar essa cliente." });
      return;
    }
    setMensagem({ tipo: "sucesso", texto: "Convite enviado — ela vai receber um e-mail para criar a senha." });
    setEmail("");
    setNome("");
    router.refresh();
  }

  return (
    <div className="card">
      <h2 style={{ fontSize: "1rem" }}>Cadastrar nova cliente</h2>
      {mensagem && (
        <div className={mensagem.tipo === "erro" ? "alerta alerta-erro" : "alerta alerta-sucesso"}>
          {mensagem.texto}
        </div>
      )}
      <form onSubmit={convidar} style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
        <div className="campo" style={{ marginBottom: 0, flex: "1 1 220px" }}>
          <label htmlFor="nome">Nome</label>
          <input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} />
        </div>
        <div className="campo" style={{ marginBottom: 0, flex: "1 1 260px" }}>
          <label htmlFor="email">E-mail</label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <button className="btn btn-primary" disabled={carregando} style={{ height: 46 }}>
          {carregando ? "Enviando…" : "Convidar"}
        </button>
      </form>
    </div>
  );
}
