import Link from "next/link";
import { SignOutButton } from "./sign-out-button";

const NAV_ITEMS = [
  { href: "/inicio", label: "Início" },
  { href: "/onboarding", label: "Onboarding" },
  { href: "/calendario", label: "Calendário" },
  { href: "/raio-x", label: "Raio-X empresarial" },
  { href: "/agendamento", label: "Agendamento individual" },
  { href: "/planejamento", label: "Meu planejamento" },
  { href: "/acompanhamento", label: "Meus resultados" },
  { href: "/empresaria", label: "De Empresária p/ Empresária" },
  { href: "/business-club", label: "Business Club" },
];

export function Sidebar() {
  return (
    <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-black/10 bg-white-warm px-6 py-8 md:flex">
      <div>
        <div className="mb-10">
          <p className="text-xl font-semibold leading-none text-black">
            Escola de
          </p>
          <p className="-mt-0.5 text-2xl font-black leading-none text-champagne">
            Excelência
          </p>
          <p className="mt-1 text-[10px] font-light tracking-[0.25em] text-black">
            BUSINESS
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
  );
}
