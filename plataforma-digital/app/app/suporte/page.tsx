export default function SuportePage() {
  return (
    <div className="card" style={{ maxWidth: 520, borderTop: "4px solid var(--coral)" }}>
      <h1 style={{ fontSize: "1.2rem" }}>Suporte</h1>
      <p style={{ opacity: 0.75, marginBottom: 20 }}>
        Precisa de ajuda com o planner ou com o seu acesso? Fale com a gente.
      </p>
      <p style={{ marginBottom: 8 }}>
        <strong>E-mail:</strong>{" "}
        <a href="mailto:saladadiretora@gmail.com">saladadiretora@gmail.com</a>
      </p>
      <p>
        <strong>WhatsApp:</strong>{" "}
        <a href="https://wa.me/5531994461221" target="_blank" rel="noopener noreferrer">
          (31) 99446-1221
        </a>
      </p>
      <a
        href="https://wa.me/5531994461221"
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn-laranja"
        style={{ marginTop: 16, display: "inline-flex" }}
      >
        Chamar no WhatsApp
      </a>
    </div>
  );
}
