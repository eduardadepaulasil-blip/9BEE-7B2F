import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Topbar from "@/components/Topbar";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("papel")
    .eq("id", user.id)
    .single();
  if (!profile || profile.papel !== "admin") redirect("/app");

  return (
    <>
      <Topbar area="admin" email={user.email} />
      <main className="container" style={{ paddingTop: 32, paddingBottom: 48 }}>
        <nav style={{ display: "flex", gap: 20, marginBottom: 24, fontSize: "0.9rem", fontWeight: 700 }}>
          <a href="/admin">Painel</a>
          <a href="/admin/clientes">Clientes</a>
        </nav>
        {children}
      </main>
    </>
  );
}
