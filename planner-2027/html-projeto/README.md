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

- Sidebar com índice de todas as páginas, agrupado por Parte — recolhível
  (botão `‹` no topo; reabre pelo `☰` que aparece recolhido).
- Botões anterior/próxima, visualização em página única ou dupla, zoom manual
  (+/−) e **"Ajustar à tela"**: recalcula o zoom automaticamente para caber a
  página (ou a dupla) inteira na área visível, e refaz esse cálculo sozinho ao
  redimensionar a janela ou recolher a sidebar. Clicar em +/− desliga o ajuste
  automático; clicar em "Ajustar à tela" liga de novo.
- O zoom é só `transform: scale()` em `#stage-inner` na tela — `@media print`
  zera esse transform, então a visualização nunca influencia o tamanho físico
  exportado.
- Todo campo de preenchimento é um `<input>`/`<textarea>`/`<checkbox>` de
  verdade — dá para digitar, inclusive dentro de cada célula do calendário
  mensal. O preenchimento é salvo automaticamente no navegador (`localStorage`).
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

## Calendário mensal e dupla semanal

- Calendário: 7 colunas com `grid-template-columns: repeat(7, minmax(0,1fr))`
  — o `minmax(0, ...)` é o que impede um feriado comprido de alargar a coluna
  (um `1fr` puro não garante isso sozinho). As linhas usam
  `grid-template-rows: repeat(N, 1fr)` dentro de um container `flex:1`, então a
  grade estica para ocupar a altura disponível em vez de ter altura fixa por
  célula; o que sobra vira 3 linhas claras de anotação (sempre presentes, não
  só quando sobra espaço). Dias de outro mês: fundo branco igual, só o número
  muda de cor. Feriado em `.feriado-label` (Montserrat Medium, menor). Cada
  célula tem um `<textarea>` para digitar compromisso na versão digital.
- Lista de feriados nacionais revisada: incluí a Consciência Negra (20/11),
  feriado nacional por lei desde 2024 (Lei 14.759/2023) — não estava na lista
  anterior.
- Dupla semanal: largura de coluna fixa (`flex: 0 0 46.5mm`) igual nas duas
  páginas — antes a página direita tinha só 3 colunas de dia dividindo o
  mesmo espaço de 4, então elas saíam mais largas que as da esquerda. Agora a
  barra lateral ("Esta semana") é que absorve o espaço restante, não o
  contrário. Linhas em `--cinza-claro` (não mais o bege do resto do planner).
  Margem superior/inferior reduzida ao mínimo (`.pagina.semanal`), preservando
  só a margem de encadernação cheia.
- A semana-exemplo construída é 04–10/jan; os dias 1–3/jan (fora da primeira
  segunda-feira) entram numa semana parcial própria quando o mês inteiro for
  construído — ainda não construí os 12 meses, só os modelos, como pedido.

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

## Refinamentos desta rodada

- **Pilares da minha gestão**: linhas mais altas (2 campos de ação por pilar,
  em vez de 1), cores da paleta ciclando no nome de cada pilar, cabeçalho da
  tabela com fundo verde-petróleo e texto branco, ornamento `ramo_direito.png`
  no canto inferior direito. Altura de linha ajustada por tentativa/erro
  (`height:5.4mm` nos campos, `padding:2mm` na célula) até os 8 pilares
  caberem sem cortar — a versão inicial com campos mais altos estourava a
  página e cortava os 3 últimos pilares.
- **Meu compromisso comigo mesma**: página inteira em coluna flex
  (`height:100%`), com mais respiro entre os campos de compromisso, a
  "promessa pessoal" ocupando o espaço restante em 4 linhas
  (`flex:1; justify-content:space-between`), e Data/Assinatura immediatamente
  acima do rodapé. Duas frases finais restauradas (a epígrafe de fechamento e
  a frase de transição para a Parte 2), que tinham ficado de fora numa
  rodada anterior.
- **Fechamento do mês**: redesenhado como coluna flex única com os 6 blocos
  (Metas alcançadas/não alcançadas, Resultados, Dificuldades, Pendências,
  Prioridades) em `flex:none` e `justify-content:space-between` no
  container pai — exatamente 4/4/3/3/4/4 linhas, títulos alternando
  verde-petróleo/vinho, ornamento `paisley_pequeno_1.png` no canto. Precisou
  reduzir a altura padrão dos campos (de 8,5mm para 5,4mm) só nesta página;
  do contrário as 22 linhas somadas não cabiam na altura física disponível.
- **Eu também preciso de cuidado**: removidas as barras verticais rosa ao
  lado de cada pergunta; cada uma das 5 perguntas ganhou uma segunda linha de
  resposta; frase reflexiva final e assinatura restauradas. Mesma lógica de
  altura reduzida de campo (5,4mm) que o Fechamento, pelo mesmo motivo —
  5 perguntas × 2 linhas não cabiam com a altura padrão de 8,5mm.
- **Calendário mensal**: título em Montserrat ExtraBold, verde-petróleo,
  caixa alta; bloco de observações rotulado "Anotações do mês"; ornamento
  `ramo_horizontal_1.png` no canto superior direito, sem tocar na grade.
- **Dupla semanal**: nomes dos dias em verde-petróleo, datas em laranja,
  títulos da barra lateral ("Esta semana") em vinho; Prioridades e
  Delegações fixas em 4 linhas cada, Pendências ocupando o espaço restante
  (`flex:1; justify-content:space-between`).
- **Minha roda da vida**: roda SVG reduzida (72×68,5mm → 62×59mm) e espaços
  internos comprimidos para abrir espaço para a epígrafe de fechamento e a
  assinatura "@nasaladadiretora", que tinham ficado de fora numa rodada
  anterior e, ao serem restauradas, estouravam a página.
- **Carta de boas-vindas**: ainda não foi substituída pelo texto definitivo —
  nenhum texto final para esta página chegou a ser enviado nesta conversa
  (nem em anexo, nem colado). A versão em `build.js` continua sendo o
  rascunho original. Pendente: receber o texto definitivo para substituir
  integralmente.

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
