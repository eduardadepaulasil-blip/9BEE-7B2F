export default function TutorialPage() {
  return (
    <div style={{ maxWidth: 680 }}>
      <div className="card" style={{ borderTop: "4px solid var(--verde)" }}>
        <h1 style={{ fontSize: "1.2rem" }}>Tutorial de utilização</h1>
        <p style={{ opacity: 0.75, marginBottom: 24 }}>
          Em 5 passos, tudo o que você precisa para começar a usar o Planner da
          Diretora 2027 hoje mesmo.
        </p>

        <h2 style={{ fontSize: "1rem", color: "var(--verde)" }}>1. Entre com seu e-mail e senha</h2>
        <p style={{ fontSize: "0.92rem", marginBottom: 20 }}>
          Use o e-mail cadastrado e a senha que você criou a partir do link
          recebido por e-mail. Esqueceu a senha? Clique em{" "}
          <strong>“Esqueci minha senha”</strong> na tela de login.
        </p>

        <h2 style={{ fontSize: "1rem", color: "var(--rosa)" }}>2. Escolha como quer usar o planner</h2>
        <p style={{ fontSize: "0.92rem", marginBottom: 8 }}>
          Na sua área você tem duas formas de usar o planner — pode usar as
          duas, os dados se mantêm os mesmos:
        </p>
        <ul style={{ fontSize: "0.92rem", marginTop: 0, marginBottom: 20 }}>
          <li>
            <strong>Acessar meu planner online</strong> — abre no navegador,
            direto do computador ou do celular.
          </li>
          <li>
            <strong>Baixar planner digital para iPad</strong> — baixa um PDF
            pronto para abrir no GoodNotes ou Notability, com índice tocável e
            marcadores.
          </li>
        </ul>

        <h2 style={{ fontSize: "1rem", color: "var(--coral)" }}>3. Preencha à vontade — tudo salva sozinho</h2>
        <p style={{ fontSize: "0.92rem", marginBottom: 20 }}>
          No planner online, cada campo que você preenche salva automaticamente
          na nuvem, poucos segundos depois de você digitar. Não existe botão de
          “salvar” — pode fechar a aba, trocar de dispositivo e continuar de
          onde parou.
        </p>

        <h2 style={{ fontSize: "1rem", color: "var(--laranja)" }}>4. Navegue pelo planner</h2>
        <p style={{ fontSize: "0.92rem", marginBottom: 20 }}>
          No planner online, use o menu lateral para pular direto para
          qualquer mês ou seção. Use os botões de zoom e de visualização (página
          única ou dupla) na barra de ferramentas para ajustar a leitura à sua
          tela.
        </p>

        <h2 style={{ fontSize: "1rem", color: "var(--vinho)" }}>5. Precisa de ajuda?</h2>
        <p style={{ fontSize: "0.92rem", marginBottom: 0 }}>
          Veja o <strong>Manual de instruções</strong> para o passo a passo
          completo de cada seção, ou fale com o <strong>Suporte</strong> — os
          dois estão no menu da sua área.
        </p>
      </div>
    </div>
  );
}
