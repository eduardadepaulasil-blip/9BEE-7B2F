# Planner da Diretora 2027 — Versão Online (site navegável)

Esta pasta é uma cópia **100% independente** do site — já testada rodando a
partir de um servidor de arquivos estático simples, sem nenhuma dependência do
ambiente do Claude. Pode ser hospedada em qualquer lugar que sirva arquivos
estáticos.

## O que está preservado (conferido nesta rodada)

- Navegação lateral com os 12 meses em seções expansíveis.
- Visualização em página única e em dupla (sempre exatamente duas páginas
  físicas adjacentes, nunca mais).
- Zoom e "ajustar à tela".
- Todos os 8.288 campos de preenchimento.
- Checklists clicáveis.
- Cálculos automáticos (painel financeiro de todos os 12 meses).
- Salvamento automático no navegador.
- Exportar e importar o preenchimento (.json).
- Responsivo: testado em desktop (1440px), tablet (820px) e celular (390px) —
  em telas estreitas a barra lateral vira uma gaveta sobreposta, para que a
  área de leitura nunca perca espaço.

## Como hospedar em domínio próprio

Não existe nenhum passo de build. É só colocar esta pasta inteira (`index.html`,
`styles/`, `assets/`, `fonts/`) num servidor de arquivos estático. Qualquer um
destes serve, sem configuração especial:

- Netlify, Vercel, GitHub Pages, Cloudflare Pages (arraste a pasta ou aponte
  para o repositório)
- Um bucket S3 com hospedagem de site estático habilitada
- Qualquer servidor próprio (Apache, Nginx) apontando a raiz para esta pasta

Aponte seu domínio (ex.: `planner.nasaladadiretora.com`) para o provedor
escolhido. O arquivo de entrada é `index.html`.

## Como os dados são armazenados — e as limitações

O preenchimento da diretora é salvo automaticamente no **`localStorage`** do
navegador — um espaço de armazenamento próprio de cada navegador, de cada
computador ou celular, para aquele site específico.

**O que isso significa na prática:**

- **Não é preenchimento na nuvem.** Não existe conta, login ou servidor
  guardando os dados — tudo fica só no aparelho onde a pessoa preencheu.
- **Não sincroniza entre aparelhos.** Preencher no computador do escritório não
  aparece no celular, e vice-versa — são armazenamentos completamente
  separados.
- **Pode ser perdido** se a pessoa limpar os dados de navegação/cookies do
  navegador, desinstalar o navegador, trocar de aparelho, ou usar uma janela
  anônima/privada (nesse modo, o navegador frequentemente apaga tudo ao
  fechar).
- **Por isso existe o botão "Exportar preenchimento (.json)"**: ele salva uma
  cópia de tudo que foi preenchido num arquivo `.json` que a pessoa guarda
  onde quiser (Google Drive, e-mail para si mesma, pendrive). O botão
  "Importar preenchimento (.json)" devolve esse conteúdo a qualquer momento,
  inclusive em outro aparelho ou depois de limpar o navegador. **Recomendo
  deixar essa orientação bem clara para quem for usar o planner** — exportar
  o arquivo de vez em quando é o jeito de não perder o preenchimento.
- **Espaço disponível**: o limite típico de `localStorage` por site é de 5 a
  10MB, dependendo do navegador. Com os 8.288 campos deste planner, mesmo que
  todos fossem preenchidos com textos longos, o uso real fica bem abaixo
  desse limite — não há risco prático de ficar sem espaço.

## Regenerar ou alterar

Esta pasta é gerada a partir do código-fonte (pasta "04 - Arquivos-fonte").
Qualquer alteração de conteúdo ou visual deve ser feita lá, com
`node src/build.js`, e esta pasta substituída pelo resultado.
