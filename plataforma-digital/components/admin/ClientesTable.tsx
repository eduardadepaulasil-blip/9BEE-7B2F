"use client";

import { useState, useTransition } from "react";
import { atualizarStatus, atualizarEdicoes } from "@/app/admin/actions";

type Cliente = {
  id: string;
  email: string;
  nome: string | null;
  papel: string;
  status: "ativo" | "bloqueado" | "cancelado";
  edicoes_liberadas: string[];
  origem: string | null;
  criado_em: string;
};

const SELO: Record<Cliente["status"], string> = {
  ativo: "selo selo-ativo",
  bloqueado: "selo selo-bloqueado",
  cancelado: "selo selo-cancelado",
};

export default function ClientesTable({ clientes }: { clientes: Cliente[] }) {
  const [busca, setBusca] = useState("");
  const [pendente, startTransition] = useTransition();

  const filtradas = clientes.filter((c) => {
    const alvo = busca.trim().toLowerCase();
    if (!alvo) return true;
    return (
      c.email.toLowerCase().includes(alvo) || (c.nome ?? "").toLowerCase().includes(alvo)
    );
  });

  function mudarStatus(id: string, status: Cliente["status"]) {
    startTransition(() => atualizarStatus(id, status));
  }

  function mudarEdicoes(id: string, atual: string[]) {
    const nova = window.prompt(
      "Edições liberadas (separadas por vírgula, ex.: 2027,2028)",
      atual.join(",")
    );
    if (nova === null) return;
    const lista = nova
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    startTransition(() => atualizarEdicoes(id, lista));
  }

  return (
    <div>
      <div style={{ padding: 16 }}>
        <input
          placeholder="Buscar por nome ou e-mail…"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          style={{
            width: "100%",
            maxWidth: 320,
            padding: "9px 12px",
            borderRadius: 8,
            border: "1.5px solid var(--linha)",
            fontFamily: "Montserrat, sans-serif",
          }}
        />
      </div>
      <table className="tabela">
        <thead>
          <tr>
            <th>Cliente</th>
            <th>Status</th>
            <th>Edições liberadas</th>
            <th>Origem</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {filtradas.map((c) => (
            <tr key={c.id} style={{ opacity: pendente ? 0.6 : 1 }}>
              <td>
                <strong>{c.nome || "(sem nome)"}</strong>
                <br />
                <span style={{ fontSize: "0.82rem", opacity: 0.7 }}>{c.email}</span>
              </td>
              <td>
                <span className={SELO[c.status]}>{c.status}</span>
              </td>
              <td>{c.edicoes_liberadas?.join(", ") || "—"}</td>
              <td style={{ fontSize: "0.85rem", opacity: 0.7 }}>{c.origem || "—"}</td>
              <td>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {c.status !== "ativo" && (
                    <button
                      className="btn btn-secondary"
                      style={{ padding: "4px 12px", fontSize: "0.78rem" }}
                      onClick={() => mudarStatus(c.id, "ativo")}
                    >
                      Ativar
                    </button>
                  )}
                  {c.status !== "bloqueado" && (
                    <button
                      className="btn btn-secondary"
                      style={{ padding: "4px 12px", fontSize: "0.78rem" }}
                      onClick={() => mudarStatus(c.id, "bloqueado")}
                    >
                      Bloquear
                    </button>
                  )}
                  {c.status !== "cancelado" && (
                    <button
                      className="btn btn-danger"
                      style={{ padding: "4px 12px", fontSize: "0.78rem" }}
                      onClick={() => mudarStatus(c.id, "cancelado")}
                    >
                      Cancelar
                    </button>
                  )}
                  <button
                    className="btn btn-secondary"
                    style={{ padding: "4px 12px", fontSize: "0.78rem" }}
                    onClick={() => mudarEdicoes(c.id, c.edicoes_liberadas)}
                  >
                    Edições
                  </button>
                </div>
              </td>
            </tr>
          ))}
          {!filtradas.length && (
            <tr>
              <td colSpan={5} style={{ textAlign: "center", opacity: 0.6, padding: 24 }}>
                Nenhuma cliente encontrada.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
