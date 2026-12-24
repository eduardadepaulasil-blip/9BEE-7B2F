import Link from "next/link";

const ACCENTS = ["var(--verde)", "var(--rosa)", "var(--coral)", "var(--laranja)"];

const itens = [
  {
    href: "/planner/index.html",
    titulo: "Acessar meu planner online",
    descricao: "Abra o Planner da Diretora 2027 no navegador, com salvamento automático.",
    externo: true,
  },
  {
    href: "/downloads/Planner-da-Diretora-2027-Tablet.pdf",
    titulo: "Baixar planner digital para iPad",
    descricao: "PDF com índice e marcadores, pronto para o GoodNotes ou Notability.",
    externo: true,
  },
  {
    href: "/app/tutorial",
    titulo: "Tutorial de utilização",
    descricao: "Como navegar, preencher e tirar o melhor proveito do planner.",
  },
  {
    href: "/app/manual",
    titulo: "Manual de instruções",
    descricao: "O passo a passo completo de cada seção do planner.",
  },
  {
    href: "/app/suporte",
    titulo: "Suporte",
    descricao: "Precisa de ajuda? Fale com a gente.",
  },
  {
    href: "/app/conta",
    titulo: "Minha conta",
    descricao: "Seus dados, exportar ou excluir suas informações.",
  },
];

export default function AreaClienteHome() {
  return (
    <>
      <h1>Sua área</h1>
      <p style={{ opacity: 0.75, marginBottom: 28 }}>
        Tudo o que você precisa para usar o Planner da Diretora 2027.
      </p>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
          gap: 16,
        }}
      >
        {itens.map((item, i) => (
          <Link
            key={item.href}
            href={item.href}
            target={item.externo ? "_blank" : undefined}
            className="card"
            style={{
              textDecoration: "none",
              display: "block",
              borderTop: `4px solid ${ACCENTS[i % ACCENTS.length]}`,
            }}
          >
            <h2 style={{ fontSize: "1.05rem", marginBottom: 6 }}>{item.titulo}</h2>
            <p style={{ margin: 0, fontSize: "0.88rem", opacity: 0.75, color: "var(--tinta)" }}>
              {item.descricao}
            </p>
          </Link>
        ))}
      </div>
    </>
  );
}
