const STEP_LABELS = [
  "Boas-vindas",
  "Cadastro",
  "Acessos",
  "Pilares",
  "Raio-X",
];

export function OnboardingProgressBar({ current }: { current: number }) {
  return (
    <div className="mb-8 flex items-center gap-2">
      {STEP_LABELS.map((label, i) => {
        const step = i + 1;
        const state =
          step < current ? "done" : step === current ? "active" : "upcoming";
        return (
          <div key={label} className="flex flex-1 flex-col items-center gap-2">
            <div
              className={`h-1.5 w-full rounded-full ${
                state === "upcoming" ? "bg-black/10" : "bg-champagne"
              }`}
            />
            <span
              className={`text-[11px] font-medium uppercase tracking-wide ${
                state === "upcoming" ? "text-black/35" : "text-black/70"
              }`}
            >
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
