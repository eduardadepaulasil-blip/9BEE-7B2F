import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Na Sala da Diretora — Planner da Diretora",
  description: "Sua área da Na Sala da Diretora: acesse o Planner da Diretora, baixe a versão para tablet, tutoriais e suporte.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
