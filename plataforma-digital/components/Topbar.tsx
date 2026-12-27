import Link from "next/link";
import LogoutButton from "./LogoutButton";

export default function Topbar({
  area,
  email,
  isAdmin,
}: {
  area: "cliente" | "admin";
  email?: string;
  isAdmin?: boolean;
}) {
  return (
    <header
      style={{
        background: "var(--branco)",
        borderBottom: "1px solid var(--linha)",
        padding: "10px 24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        flexWrap: "nowrap",
      }}
    >
      <Link
        href={area === "admin" ? "/admin" : "/app"}
        style={{
          display: "flex",
          flexDirection: "column",
          lineHeight: 1.15,
          textDecoration: "none",
          whiteSpace: "nowrap",
          minWidth: 0,
        }}
      >
        <span
          style={{
            fontFamily: "Montserrat, sans-serif",
            fontWeight: 800,
            fontSize: "1rem",
            color: "var(--verde)",
          }}
        >
          Na Sala da Diretora{area === "admin" ? " · admin" : ""}
        </span>
        <span
          style={{
            fontFamily: "Montserrat, sans-serif",
            fontWeight: 500,
            fontStyle: "italic",
            fontSize: "0.7rem",
            color: "var(--vinho)",
            opacity: 0.8,
          }}
        >
          por @nasaladadiretora
        </span>
      </Link>
      <div style={{ display: "flex", alignItems: "center", gap: 14, flexShrink: 0 }}>
        {email && <span className="topbar-email">{email}</span>}
        {area === "cliente" && (
          <Link
            href="/app/conta"
            style={{ fontSize: "0.85rem", fontWeight: 700, whiteSpace: "nowrap" }}
          >
            Minha conta
          </Link>
        )}
        {isAdmin && (
          <Link
            href={area === "admin" ? "/app" : "/admin"}
            style={{ fontSize: "0.85rem", fontWeight: 700, whiteSpace: "nowrap" }}
          >
            {area === "admin" ? "Meu planner" : "Painel admin"}
          </Link>
        )}
        <LogoutButton />
      </div>
    </header>
  );
}
