import { createClient } from "@/lib/supabase/server";
import ClientesTable from "@/components/admin/ClientesTable";
import ConvidarClienteForm from "@/components/admin/ConvidarClienteForm";

export default async function ClientesPage() {
  const supabase = await createClient();
  const { data: clientes } = await supabase
    .from("profiles")
    .select("id, email, nome, papel, status, edicoes_liberadas, origem, criado_em, acesso_link, acesso_codigo, acesso_link_gerado_em")
    .order("criado_em", { ascending: false });

  return (
    <>
      <h1>Clientes</h1>
      <ConvidarClienteForm />
      <div className="card" style={{ marginTop: 20, padding: 0, overflowX: "auto" }}>
        <ClientesTable clientes={clientes ?? []} />
      </div>
    </>
  );
}
