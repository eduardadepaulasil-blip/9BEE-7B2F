export default function ManualPage() {
  return (
    <div style={{ maxWidth: 680 }}>
      <div className="card" style={{ borderTop: "4px solid var(--laranja)" }}>
        <h1 style={{ fontSize: "1.2rem" }}>Manual de instruções</h1>
        <p style={{ opacity: 0.75, marginBottom: 24 }}>
          O guia completo de cada parte da sua área na Na Sala da Diretora.
        </p>

        <h2 style={{ fontSize: "1rem", color: "var(--verde)" }}>Sua área</h2>
        <p style={{ fontSize: "0.92rem" }}>Depois de entrar, você encontra 6 atalhos:</p>
        <ul style={{ fontSize: "0.92rem", marginTop: 0, marginBottom: 20 }}>
          <li><strong>Acessar meu planner online</strong> — abre o planner completo no navegador.</li>
          <li><strong>Baixar planner digital para iPad</strong> — baixa o PDF para GoodNotes/Notability.</li>
          <li><strong>Tutorial de utilização</strong> — o passo a passo rápido de início.</li>
          <li><strong>Manual de instruções</strong> — esta página.</li>
          <li><strong>Suporte</strong> — contato por e-mail ou WhatsApp.</li>
          <li><strong>Minha conta</strong> — exportar ou excluir seus dados.</li>
        </ul>

        <h2 style={{ fontSize: "1rem", color: "var(--rosa)" }}>O Planner da Diretora 2027</h2>
        <p style={{ fontSize: "0.92rem" }}>
          227 páginas organizadas em três partes: <strong>Parte 1</strong> (você,
          além da direção), <strong>Parte 2</strong> (a escola que você quer
          construir) e os <strong>12 meses de 2027</strong>, cada um com capa,
          calendário, painel financeiro, semanas de planejamento e fechamento do
          mês.
        </p>
        <p style={{ fontSize: "0.92rem" }}>Na versão online, a barra de ferramentas permite:</p>
        <ul style={{ fontSize: "0.92rem", marginTop: 0, marginBottom: 20 }}>
          <li>Navegar entre os meses pelo menu lateral (clique num mês para abrir as páginas dele).</li>
          <li>Alternar entre visualização de <strong>página única</strong> ou <strong>dupla</strong> (como um livro aberto).</li>
          <li>Ajustar o <strong>zoom</strong> para ler melhor em telas menores.</li>
          <li>Preencher qualquer campo digitável — tudo salva sozinho, sem precisar de botão de salvar.</li>
        </ul>

        <h2 style={{ fontSize: "1rem", color: "var(--coral)" }}>Planner digital para iPad</h2>
        <p style={{ fontSize: "0.92rem", marginBottom: 20 }}>
          O PDF baixado em <strong>“Baixar planner digital para iPad”</strong>{" "}
          já vem com um <strong>índice tocável</strong> na segunda página — toque
          num mês para ir direto para a capa dele — e com os{" "}
          <strong>marcadores</strong> do próprio PDF, que o GoodNotes e o
          Notability mostram automaticamente num menu lateral. Dentro de cada
          mês, pequenas abas nas bordas levam de volta ao calendário ou ao
          índice.
        </p>

        <h2 style={{ fontSize: "1rem", color: "var(--laranja)" }}>Minha conta</h2>
        <p style={{ fontSize: "0.92rem" }}>
          Em <strong>Minha conta</strong>, você pode:
        </p>
        <ul style={{ fontSize: "0.92rem", marginTop: 0, marginBottom: 20 }}>
          <li>
            <strong>Baixar meus dados</strong> — gera um arquivo .json com tudo o
            que você já preencheu no planner, como uma cópia de segurança.
          </li>
          <li>
            <strong>Excluir meus dados</strong> — apaga permanentemente o que
            você preencheu no planner (o acesso à plataforma continua ativo).
          </li>
        </ul>

        <h2 style={{ fontSize: "1rem", color: "var(--vinho)" }}>Segurança e privacidade</h2>
        <p style={{ fontSize: "0.92rem", marginBottom: 20 }}>
          O que você escreve no planner é visível só para você — nem a equipe
          da Na Sala da Diretora tem acesso ao conteúdo pessoal ou financeiro
          que você preenche. O painel administrativo enxerga apenas o cadastro
          e o status do acesso, nunca o que foi escrito dentro do planner.
        </p>

        <h2 style={{ fontSize: "1rem", color: "var(--verde)" }}>Dúvidas comuns</h2>
        <p style={{ fontSize: "0.92rem", marginBottom: 4 }}>
          <strong>Esqueci minha senha.</strong> Na tela de login, clique em
          “Esqueci minha senha” e siga o link enviado por e-mail.
        </p>
        <p style={{ fontSize: "0.92rem", marginBottom: 4 }}>
          <strong>Troquei de computador/tablet, meus dados sumiram?</strong> Não
          — tudo fica salvo na nuvem, vinculado à sua conta. Basta entrar de
          novo com seu e-mail e senha.
        </p>
        <p style={{ fontSize: "0.92rem", marginBottom: 0 }}>
          <strong>Ainda com dúvida?</strong> Fale com o{" "}
          <strong>Suporte</strong>, no menu da sua área.
        </p>
      </div>
    </div>
  );
}
