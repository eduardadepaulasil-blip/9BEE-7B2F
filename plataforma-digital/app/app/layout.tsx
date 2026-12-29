import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Topbar from "@/components/Topbar";

export default async function AreaClienteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  // getSession() em vez de getUser() — ver nota em lib/supabase/middleware.ts
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session?.user ?? null;

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("status, nome, papel")
    .eq("id", user.id)
    .single();

  if (!profile || profile.status !== "ativo") {
    return (
      <>
        <Topbar area="cliente" email={user.email} isAdmin={profile?.papel === "admin"} />
        <main className="container" style={{ paddingTop: 48, paddingBottom: 48 }}>
          <div className="card" style={{ maxWidth: 520, margin: "0 auto", textAlign: "center" }}>
            <h1 style={{ fontSize: "1.3rem" }}>Acesso indisponível</h1>
            <p style={{ opacity: 0.8 }}>
              {profile?.status === "cancelado"
                ? "Seu acesso foi cancelado."
                : "Seu acesso está temporariamente bloqueado."}{" "}
              Se isso não parece certo, fale com o suporte.
            </p>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Topbar area="cliente" email={user.email} isAdmin={profile.papel === "admin"} />
      <main className="container" style={{ paddingTop: 32, paddingBottom: 48 }}>
        {children}
      </main>
    </>
  );
}
