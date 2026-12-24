"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function ContaPage() {
  const router = useRouter();
  const supabase = createClient();
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [confirmarExclusao, setConfirmarExclusao] = useState(false);
  const [carregando, setCarregando] = useState(false);

  async function exportarDados() {
    setMensagem(null);
    const res = await fetch("/api/account/export");
    if (!res.ok) {
      setMensagem("Não consegui gerar o arquivo agora. Tente novamente em instantes.");
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "meus-dados-planner-da-diretora.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  async function excluirDados() {
    setCarregando(true);
    setMensagem(null);
    const res = await fetch("/api/account/delete", { method: "POST" });
    setCarregando(false);
    if (!res.ok) {
      setMensagem("Não consegui excluir seus dados agora. Tente novamente em instantes.");
      return;
    }
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <div style={{ maxWidth: 560 }}>
      <h1>Minha conta</h1>

      {mensagem && <div className="alerta alerta-erro">{mensagem}</div>}

      <div className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: "1rem" }}>Exportar meus dados</h2>
        <p style={{ fontSize: "0.9rem", opacity: 0.75 }}>
          Baixe uma cópia de tudo o que você preencheu no planner, em um arquivo
          .json.
        </p>
        <button className="btn btn-verde-contorno" onClick={exportarDados}>
          Baixar meus dados
        </button>
      </div>

      <div className="card">
        <h2 style={{ fontSize: "1rem" }}>Excluir meus dados</h2>
        <p style={{ fontSize: "0.9rem", opacity: 0.75 }}>
          Apaga permanentemente tudo o que você preencheu no planner. Essa ação
          não pode ser desfeita — o acesso à plataforma em si não é afetado.
        </p>
        {!confirmarExclusao ? (
          <button className="btn btn-danger" onClick={() => setConfirmarExclusao(true)}>
            Excluir meus dados
          </button>
        ) : (
          <div>
            <p style={{ fontWeight: 700 }}>Tem certeza? Essa ação não pode ser desfeita.</p>
            <button className="btn btn-danger" onClick={excluirDados} disabled={carregando}>
              {carregando ? "Excluindo…" : "Sim, excluir permanentemente"}
            </button>{" "}
            <button className="btn btn-secondary" onClick={() => setConfirmarExclusao(false)}>
              Cancelar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
