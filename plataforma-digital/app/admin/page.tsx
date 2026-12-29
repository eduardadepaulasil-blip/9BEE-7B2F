import { createClient } from "@/lib/supabase/server";

export default async function AdminDashboard() {
  const supabase = await createClient();
  const { data: perfis } = await supabase.from("profiles").select("status, papel");

  const total = perfis?.filter((p) => p.papel === "cliente").length ?? 0;
  const ativas = perfis?.filter((p) => p.papel === "cliente" && p.status === "ativo").length ?? 0;
  const bloqueadas =
    perfis?.filter((p) => p.papel === "cliente" && p.status === "bloqueado").length ?? 0;
  const canceladas =
    perfis?.filter((p) => p.papel === "cliente" && p.status === "cancelado").length ?? 0;

  const cartoes = [
    { label: "Clientes cadastradas", valor: total },
    { label: "Com acesso ativo", valor: ativas },
    { label: "Bloqueadas", valor: bloqueadas },
    { label: "Canceladas", valor: canceladas },
  ];

  return (
    <>
      <h1>Painel administrativo</h1>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 16,
        }}
      >
        {cartoes.map((c) => (
          <div key={c.label} className="card">
            <div style={{ fontSize: "2rem", fontWeight: 800, color: "var(--vinho)" }}>
              {c.valor}
            </div>
            <div style={{ fontSize: "0.85rem", opacity: 0.75 }}>{c.label}</div>
          </div>
        ))}
      </div>
    </>
  );
}
