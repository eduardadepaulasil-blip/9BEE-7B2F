import Link from "next/link";
import LogoutButton from "./LogoutButton";

export default function Topbar({
  area,
  email,
}: {
  area: "cliente" | "admin";
  email?: string;
}) {
  return (
    <header
      style={{
        background: "var(--branco)",
        borderBottom: "1px solid var(--linha)",
        padding: "14px 24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <Link
        href={area === "admin" ? "/admin" : "/app"}
        style={{
          fontFamily: "Montserrat, sans-serif",
          fontWeight: 800,
          fontSize: "1.1rem",
          color: "var(--verde)",
          textDecoration: "none",
        }}
      >
        Na Sala da Diretora{area === "admin" ? " · admin" : ""}
      </Link>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        {email && (
          <span style={{ fontSize: "0.85rem", color: "var(--tinta)", opacity: 0.7 }}>
            {email}
          </span>
        )}
        {area === "cliente" && (
          <Link href="/app/conta" style={{ fontSize: "0.85rem", fontWeight: 700 }}>
            Minha conta
          </Link>
        )}
        <LogoutButton />
      </div>
    </header>
  );
}
