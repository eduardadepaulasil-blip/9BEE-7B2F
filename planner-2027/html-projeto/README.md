# Planner da Diretora 2027 — projeto HTML

Projeto HTML/CSS/JS real (sem Canva, sem apresentação) com páginas físicas exatas,
site navegável com campos digitáveis, e exportação para PDF de impressão via
Chromium/Playwright.

## Estrutura

```
html-projeto/
  src/build.js          gera planner.html e index.html a partir dos templates + calendário 2027
  src/export-pdf.js     abre planner.html no Chromium (Playwright) e exporta o PDF
  styles/tokens.css     paleta, tipografia (Montserrat), fontes (@font-face local)
  styles/print.css      @page, margens espelhadas, sangria, regras de impressão
  styles/app.css        casco do site navegável (sidebar, barra de ferramentas) — nunca imprime
  styles/app.js         navegação, zoom, campos digitáveis com autosalvamento, exportar/importar, imprimir
  fonts/                 Montserrat, Cormorant Garamond (woff2, licença OFL)
  assets/capa-aprovada.png         a imagem de capa exatamente como aprovada
  assets/paisley/        recortes orgânicos do paisley, fundo transparente (ver abaixo)
  planner.html           gerado — só as páginas, para impressão/Playwright (não editar à mão)
  index.html             gerado — o site navegável completo (não editar à mão)
  planner-2027-prototipos.pdf   PDF exportado
```

`planner.html` e `index.html` compartilham exatamente o mesmo conteúdo de página
(gerado uma única vez em `build.js`) — o site não é uma maquete separada do PDF,
é a mesma fonte com uma casca de navegação por cima.

## Como regenerar

```
node src/build.js        # regenera planner.html e index.html
node src/export-pdf.js   # regenera o PDF a partir do planner.html atual
```

Nenhuma dependência além do Node (já tem Playwright instalado neste ambiente).
Alterar conteúdo/diagramação: editar `src/build.js` (templates de página) ou
`styles/*.css` (identidade visual) e rodar os dois comandos de novo.

## O site navegável (`index.html`)

- Sidebar com índice de todas as páginas, agrupado por Parte.
- Botões anterior/próxima, visualização em página única ou dupla, zoom.
- Todo campo de preenchimento é um `<input>`/`<checkbox>` de verdade — dá para
  digitar. O preenchimento é salvo automaticamente no navegador (`localStorage`),
  por página/arquivo aberto.
- Exportar/importar o preenchimento em `.json` (botões na sidebar).
- Botão "Exportar / imprimir PDF" chama `window.print()`, que usa as mesmas
  regras de `print.css` (tamanho físico real, sem a sidebar/barra de ferramentas).

**Limitação do artefato de visualização**: dentro do preview do Claude, o
sandbox do navegador bloqueia `window.print()` e o download por `<a download>`
— por segurança da plataforma, não é algo que eu controle. Abrindo o
`index.html` direto no seu navegador (pelo ZIP ou pelo repositório), as duas
funções funcionam normalmente.

## Paisley como imagem de fundo de página inteira

As duas artes (`assets/fundo/fundo-frente-*.png`, `fundo-verso-*.png`) são
usadas como **background da página inteira** via CSS
(`background-size:100% 100%; background-position:center; background-repeat:no-repeat`),
não como miniatura decorativa de canto. Cada variante existe em duas versões:

- `*-branco.png` — centro recolorido para branco puro (processamento de
  imagem: distância de cor ao fundo original, sem recorte/redesenho do
  traço). Para páginas de escrita.
- `*-creme.png` — a arte original, centro no tom creme. Para páginas sem
  campo de preenchimento (ex.: abertura de mês).

Uma página usa o fundo aplicando a classe `bg-frente-branco`, `bg-verso-branco`,
`bg-frente-creme` ou `bg-verso-creme` ao `.pagina` (ver `ornamento`/`pag()` em
`src/build.js`). Texto, tabelas e campos ficam numa camada acima — é a ordem
normal do HTML, sem necessidade de z-index.

**Limite real medido nesta arte**: a área 100% livre de traço (onde um campo
pode ficar sem tocar o desenho) é de ~37% da largura × ~40% da altura da
página — medido por varredura de pixel, não estimado por olho. Nos 216×186mm
do artboard isso dá uma caixa útil de ~77 × 71mm, com margens de
`padding: 54mm 70mm 61mm 69mm` em `.pagina[class*="bg-"]`. Isso é suficiente
para títulos e 4–6 campos curtos (ex.: "Este planner pertence a"), mas **não**
para conteúdo denso (ex.: as 3 metas com 4 campos cada) sem ou encolher o
texto a ponto de prejudicar a legibilidade, ou encostar no desenho. Nessas
páginas mais densas, mantive o fundo branco liso em vez de forçar a
sobreposição — sinalizado no comentário acima de cada página em `build.js`.
Se preferir, posso tentar encaixar mesmo assim com fonte menor, mas não faço
isso sem confirmar com você, já que fere a legibilidade.

## Dimensões físicas

- Página de corte (trim): 210 × 180mm.
- Artboard exportado: 216 × 186mm = corte + 3mm de sangria em cada borda.
- Margem de encadernação: 12mm, alternando de lado (par/ímpar).
- Margem externa: 6mm.
- `@page { size: 216mm 186mm; margin: 0 }` — cada `.pagina` do HTML vira exatamente
  uma página do PDF (`break-after: page`), na ordem em que aparece no documento.
- Na tela, duas páginas (`.par` + `.impar`) dentro de uma `div.dupla` aparecem lado
  a lado só para efeito visual; na impressão, `.dupla` vira `display:contents` e
  cada página sai como folha própria — exatamente como será encadernado.

## Verificado nesta rodada

- `pdfinfo`: 16 páginas, 612 × 527.04pt = 216 × 186mm exatos.
- `pdffonts`: as fontes saem **embarcadas e subsetadas** no PDF.
- Conferido visualmente, página por página, via `pdftoppm` — sem cortes de
  texto, sem sobreposição de ornamento sobre conteúdo, fundo branco puro.
- Site testado via Playwright: navegação, modo dupla, zoom, campo digitável e
  autosalvamento no `localStorage` funcionando.

## Pendências antes de qualquer impressão em gráfica real

- **Cor**: este PDF está em **RGB** (saída padrão do Chromium). Gráficas offset
  normalmente pedem **CMYK**; conversão certa depende do perfil ICC da gráfica
  específica — não faça isso às cegas. Pergunte à gráfica o perfil exigido antes
  de converter.
- **PDF/X**: não validado ainda. Se a gráfica exigir PDF/X-1a ou PDF/X-4, é um
  passo de pós-processamento (Ghostscript ou similar) a definir com as specs
  reais deles.
- **Marcas de corte**: o artboard já inclui a sangria de 3mm, mas não desenha
  marcas de corte/registro — normalmente a própria gráfica aplica isso na
  imposição. Posso adicionar marcas simples se for pedido.
- Textos marcados "RASCUNHO" no HTML ainda não são os textos definitivos
  (carta de boas-vindas e "Antes de planejar, olhe para você").
- Faltam 2 páginas da Parte 1 sem texto definitivo ainda: "Quem sou e quem
  desejo ser" e "Minha palavra para 2027".

## Fontes

Montserrat e Cormorant Garamond — Google Fonts, licença SIL Open Font License
(uso comercial liberado, incorporação em PDF permitida).
