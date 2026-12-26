import { prisma } from "@/lib/prisma";
import { updateLink } from "./actions";

export default async function AdminLinksPage() {
  const links = await prisma.externalLink.findMany({ orderBy: { label: "asc" } });

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-3xl font-black text-black">Links e acessos.</h1>
        <p className="mt-1 text-black/60">
          Esses são os únicos endereços externos usados na Central Business.
          Enquanto um link estiver vazio, a mentorada vê &quot;aguardando
          configuração&quot; no lugar dele.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {links.map((link) => {
          const bound = updateLink.bind(null, link.key);
          return (
            <form
              key={link.key}
              action={bound}
              className="flex flex-col gap-2 rounded-xl border border-black/10 bg-white-warm p-5 shadow-sm sm:flex-row sm:items-end sm:gap-4"
            >
              <label className="flex flex-1 flex-col gap-1 text-sm">
                <span className="font-medium text-black/75">{link.label}</span>
                <input
                  name="url"
                  defaultValue={link.url ?? ""}
                  placeholder="https://..."
                  className="rounded-md border border-black/15 px-3.5 py-2.5 text-sm outline-none focus:border-champagne"
                />
              </label>
              <button className="rounded-md bg-black px-5 py-2.5 text-sm font-semibold text-white-warm">
                Salvar
              </button>
            </form>
          );
        })}
      </div>
    </div>
  );
}
