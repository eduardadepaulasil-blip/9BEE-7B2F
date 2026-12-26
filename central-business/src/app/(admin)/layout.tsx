import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { SignOutButton } from "@/components/sign-out-button";

const NAV_ITEMS = [
  { href: "/admin", label: "Mentoradas" },
  { href: "/admin/agendamento", label: "Agendamento individual" },
  { href: "/admin/apresentacoes", label: "De Empresária p/ Empresária" },
  { href: "/admin/calendario", label: "Calendário" },
  { href: "/admin/links", label: "Links e acessos" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (session?.user.role !== "ADMIN") redirect("/inicio");

  return (
    <div className="flex min-h-screen bg-beige/40">
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-black/10 bg-white-warm px-6 py-8 md:flex">
        <div>
          <div className="mb-10">
            <p className="text-xl font-semibold leading-none text-black">Escola de</p>
            <p className="-mt-0.5 text-2xl font-black leading-none text-champagne">
              Excelência
            </p>
            <p className="mt-1 text-[10px] font-light tracking-[0.25em] text-black">
              BUSINESS · ADMIN
            </p>
          </div>
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-md px-3 py-2.5 text-sm font-medium text-black/75 transition hover:bg-beige hover:text-black"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <SignOutButton />
      </aside>
      <main className="flex-1 px-5 py-8 md:px-10">{children}</main>
    </div>
  );
}
