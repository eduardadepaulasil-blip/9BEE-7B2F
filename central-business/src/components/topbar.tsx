export function Topbar({ name }: { name: string }) {
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header className="flex items-center justify-end gap-4 border-b border-black/10 bg-white-warm px-5 py-4 md:px-10">
      <div className="flex h-9 w-9 items-center justify-center rounded-full border border-champagne/60 text-sm font-semibold text-black">
        {initials || "?"}
      </div>
    </header>
  );
}
