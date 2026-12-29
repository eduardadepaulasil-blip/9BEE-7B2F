/**
 * Envio de e-mail transacional via Resend (API HTTP simples, sem SDK) —
 * usado pelo webhook da Hubla pra mandar o acesso automaticamente pra
 * cliente assim que a venda é aprovada, sem depender do limite de 2
 * e-mails/hora do mailer padrão do Supabase.
 */
export async function enviarEmailAcesso(params: {
  email: string;
  link: string | null;
  codigo: string | null;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { enviado: false, motivo: "RESEND_API_KEY não configurada" };

  const remetente = process.env.RESEND_FROM || "Na Sala da Diretora <onboarding@resend.dev>";

  const html = `
    <div style="font-family: Georgia, serif; max-width: 480px; margin: 0 auto; color: #3a2e28;">
      <h1 style="font-size: 1.3rem; color: #b4493f;">Seu acesso ao Planner da Diretora 2027</h1>
      <p>Olá! Sua compra foi aprovada. Clique no botão abaixo pra criar sua senha e acessar:</p>
      ${params.link ? `<p><a href="${params.link}" style="background:#c97b63; color:#fff; padding:12px 20px; border-radius:8px; text-decoration:none; display:inline-block;">Acessar e criar minha senha</a></p>` : ""}
      ${params.codigo ? `<p>Se o botão não abrir, acesse <a href="https://plataforma-na-sala-da-diretora.netlify.app/criar-senha">plataforma-na-sala-da-diretora.netlify.app/criar-senha</a> e cole este código:</p><p style="font-size:1.4rem; letter-spacing:3px; font-weight:bold;">${params.codigo}</p>` : ""}
      <p style="font-size:0.85rem; opacity:0.7;">Válido por 30 dias. Qualquer dúvida, responda este e-mail.</p>
    </div>
  `;

  const resp = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: remetente,
      to: params.email,
      subject: "Seu acesso ao Planner da Diretora 2027",
      html,
    }),
  });

  if (!resp.ok) {
    return { enviado: false, motivo: await resp.text() };
  }
  return { enviado: true };
}
