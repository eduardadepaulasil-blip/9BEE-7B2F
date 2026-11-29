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
  assets/ornamentos/     pack oficial de 11 ornamentos paisley, PNG com canal alfa (ver abaixo)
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

## Ornamentos paisley (pack oficial, 11 PNGs com canal alfa)

Substituiu de vez a tentativa anterior de usar a estampa inteira como fundo de
página. Cada ornamento (`assets/ornamentos/*.png`) é um recorte individual com
transparência real — conferida por varredura de pixel antes de usar (ver nota
de rodapé) — aplicado como `<img class="orn">` posicionado por CSS, em
`position:absolute; z-index:-1`, nascendo de um canto ou borda da página.
`.pagina` recebe `z-index:0` para criar um contexto de empilhamento próprio,
garantindo que o `z-index:-1` do ornamento valha só dentro daquela página (e
não vaze para trás de outras seções) e que o ornamento sempre fique atrás do
título, do texto e dos campos — sem precisar tocar no CSS do conteúdo.

- `canto_superior_esquerdo/direito.png`, `canto_inferior_esquerdo/direito.png`
  — peças de canto, usadas em 1–2 por página, 15–20% da largura da página em
  páginas de escrita (≈30–40mm), maiores (≈55–58mm) só nas aberturas de mês.
- `ramo_esquerdo/direito.png`, `ramo_horizontal_1/2.png`, `paisley_pequeno_1/2.png`,
  `paisley_central.png` — acentos pequenos/secundários, usados com moderação
  para variar entre páginas sem repetir sempre o mesmo canto.

Nenhuma página de escrita usa a estampa completa como fundo. Páginas muito
densas (pilares de gestão, calendário, dupla semanal, fechamento mensal) ficam
sem ornamento — a prioridade ali é o espaço de preenchimento, não a decoração.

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

- `pdfinfo`: 16 páginas, 612 × 527.04pt = exatamente 216 × 186mm (210 × 180mm
  de corte + 3mm de sangria) — não é A4 (que seria 595 × 842pt).
- Transparência dos 11 PNGs do pack conferida por script (fração de pixel
  transparente/opaco por canal alfa) antes de usar, não por inspeção visual.
- Conferido visualmente, página por página, via `pdftoppm` — sem cortes de
  texto, sem sobreposição de ornamento sobre título/texto/campo, fundo branco
  puro em todas as páginas de preenchimento.
- `pdffonts`: as fontes saem **embarcadas e subsetadas** no PDF.
- A régua de zoom do site (`index.html`) só aplica `transform: scale()` em
  tela; `@media print` zera esse transform e usa as dimensões físicas reais —
  a visualização no navegador não influencia o tamanho exportado.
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
