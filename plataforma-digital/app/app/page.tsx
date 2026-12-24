/* eslint-disable @next/next/no-img-element */
import Link from "next/link";

const ACCENTS = ["var(--verde)", "var(--rosa)", "var(--coral)", "var(--laranja)"];

const itens = [
  {
    href: "/planner/index.html",
    titulo: "Acessar meu planner online",
    descricao: "Abra o Planner da Diretora 2027 no navegador, com salvamento automático.",
    imagem: "/cards/planner-online.jpg",
    externo: true,
  },
  {
    href: "/downloads/Planner-da-Diretora-2027-Tablet.pdf",
    titulo: "Baixar planner digital para iPad",
    descricao: "PDF com índice e marcadores, pronto para o GoodNotes ou Notability.",
    imagem: "/cards/planner-ipad.jpg",
    externo: true,
  },
  {
    href: "/app/tutorial",
    titulo: "Tutorial de utilização",
    descricao: "Como navegar, preencher e tirar o melhor proveito do planner.",
    imagem: "/cards/tutorial.jpg",
  },
  {
    href: "/app/manual",
    titulo: "Manual de instruções",
    descricao: "O passo a passo completo de cada seção do planner.",
    imagem: "/cards/manual.jpg",
  },
  {
    href: "/app/suporte",
    titulo: "Suporte",
    descricao: "Precisa de ajuda? Fale com a gente.",
    imagem: "/cards/suporte.jpg",
  },
  {
    href: "/app/conta",
    titulo: "Minha conta",
    descricao: "Seus dados, exportar ou excluir suas informações.",
    imagem: "/cards/conta.jpg",
  },
];

export default function AreaClienteHome() {
  return (
    <>
      <h1>Sua área</h1>
      <p
        style={{
          fontFamily: "Montserrat, sans-serif",
          fontStyle: "italic",
          fontWeight: 500,
          color: "var(--vinho)",
          opacity: 0.85,
          marginTop: -8,
          marginBottom: 28,
        }}
      >
        uma escola para liderar. uma vida para viver.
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
              padding: 0,
              overflow: "hidden",
              borderTop: `4px solid ${ACCENTS[i % ACCENTS.length]}`,
            }}
          >
            <img
              src={item.imagem}
              alt=""
              style={{ width: "100%", height: 130, objectFit: "cover", display: "block" }}
            />
            <div style={{ padding: "16px 20px 20px" }}>
              <h2 style={{ fontSize: "1.05rem", marginBottom: 6 }}>{item.titulo}</h2>
              <p style={{ margin: 0, fontSize: "0.88rem", opacity: 0.75, color: "var(--tinta)" }}>
                {item.descricao}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
