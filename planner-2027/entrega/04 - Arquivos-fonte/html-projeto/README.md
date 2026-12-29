# Planner da Diretora 2027 — projeto HTML

Projeto HTML/CSS/JS real (sem Canva, sem apresentação) com páginas físicas exatas,
site navegável com campos digitáveis, e exportação para PDF de impressão via
Chromium/Playwright.

## Estrutura

```
html-projeto/
  src/build.js          gera planner.html e index.html a partir dos templates + calendário 2027
  src/export-pdf.js     abre planner.html no Chromium (Playwright) e exporta o PDF
  styles/tokens.css     paleta, tipografia (Montserrat — única família usada em todo o projeto)
  styles/print.css      @page, margens espelhadas, sangria, regras de impressão
  styles/app.css        casco do site navegável (sidebar, barra de ferramentas) — nunca imprime
  styles/app.js         navegação, zoom, campos digitáveis com autosalvamento, exportar/importar, imprimir
  fonts/                 Montserrat (woff2, licença OFL)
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

## As 24 primeiras páginas (Parte 1 + Parte 2) — Etapas 2 e 3

Nesta rodada o projeto recebeu os scripts definitivos completos das Partes 1
e 2 e foi reconstruído para segui-los à risca, com liberdade criativa de
diagramação (não repete sempre o mesmo modelo de título/texto/linhas; os
títulos alternam entre vinho, laranja, verde-petróleo e rosa).

**Parte 1 — Eu, além da direção (páginas 1–12)**: Carta de boas-vindas e
"Antes de planejar, olhe para você" foram reescritas com o texto definitivo
agora recebido (a carta não tinha texto final antes; o rascunho foi
substituído integralmente e a identificação "RASCUNHO" removida). "Este
planner pertence a" ganhou os novos campos do script (Nome, Minha escola,
Meu contato, Minha palavra para 2027, Um sonho que quero realizar). Duas
páginas novas foram criadas: "Quem sou e quem desejo ser" (duas colunas,
vinho × verde) e "Minha palavra para 2027" (campo central em destaque,
composição mais artística). "Minhas metas pessoais" passou a usar blocos com
fundo suave em 3 cores da paleta em vez de barra lateral colorida.

**Parte 2 — A escola que eu quero construir (páginas 13–24)**: construída do
zero a partir dos scripts — Minha identidade como líder, Retrato atual da
minha escola (com indicadores em quadros e tabela de estrutura), Roda dos
pilares da gestão escolar (a antiga "Os pilares da minha gestão", com nomes
de pilares e coluna "Final" ajustados ao script e duas perguntas finais
acrescentadas), Diagnóstico da minha escola (SWOT em 4 quadros 2×2 com
fundos suaves verde/rosa/laranja/vinho), Minha visão de futuro, Minhas cinco
grandes metas de gestão (5 blocos coloridos), Planejamento financeiro anual
(tabela de 12 meses com **resultado e totais calculados automaticamente**
via `app.js`, só na versão digital — no PDF de impressão os campos ficam em
branco), Metas de matrículas e rematrículas, Gestão de pessoas, Qualidade
pedagógica e Marketing/comunicação — todas com a combinação de quadros,
checklists e tabelas pedida. O Calendário anual 2027 (12 mini-calendários)
foi reposicionado para ser a página 24, no lugar do final da Parte 2, como
pedido no script mais recente.

Cada uma das 24 páginas foi conferida individualmente via `pdftoppm`
(fidelidade de texto, sequência, estouro de conteúdo, sobreposição de
ornamento, dimensão física) — alguns ajustes de espaçamento foram
necessários em "Retrato atual da minha escola", "Roda dos pilares",
"Planejamento financeiro anual" e "Marketing, comunicação e relacionamento"
para que tudo coubesse sem cortes.

## Ajustes depois da primeira entrega das 24 páginas

- **Calendário escolar de volta**: a página foi reinserida logo depois do
  Calendário anual 2027, como página 25 (empurrando a abertura de janeiro e
  o restante da Parte 3 uma posição adiante). Para a alternância de margem
  de encadernação continuar correta sem tocar nas páginas do mês de janeiro
  (já aprovadas), o Calendário anual passou de página ímpar para par.
- **Roda dos pilares da gestão escolar**: ganhou uma roda circular de verdade
  (mesmo princípio da roda da vida — 8 eixos, um por pilar, escala de 0 a
  10), extraindo a lógica do SVG da roda da vida para uma função única
  (`construirRodaSVG`) reaproveitada pelas duas páginas, com tamanhos
  físicos diferentes. Depois de aprovada, a página foi refeita para dar
  destaque à roda (o item mais importante da página, a pedido): ela cresceu
  em duas rodadas até 130mm — bem maior que a da roda da vida (70mm) — com
  os textos ao redor reduzidos para abrir espaço; a antiga tabela de 5
  colunas (Pilar/Início/Meio/Fim/Ação) virou uma lista ao lado da roda, um
  item por pilar, com os três campos de nota (Início/Meio/Fim) e a ação
  para evoluir logo abaixo de cada um.
- **Roda da vida maior**: voltou de 62×59mm para 70×66,7mm (ainda cabe com
  folga depois dos cortes de espaçamento desta rodada).
- **Ornamentos "flutuando sozinhos" corrigidos**: nas páginas "Minha palavra
  para 2027" e "Minha identidade como líder", os pequenos recortes isolados
  (`paisley_pequeno_*`) foram trocados por ornamentos que nascem da borda da
  página (`ramo_*`/`canto_*`), como em todas as outras páginas — o problema
  era a posição (dentro da margem, sem tocar a borda), não o motivo em si.

## Janeiro completo (Parte 3, 17 páginas) — Desenvolvimento dos meses

Antes de construir qualquer mês, foi apresentado e aprovado um mapa completo
de distribuição de páginas para o ano inteiro de 2027, calculado em cima do
calendário real (52 semanas + 2 semanas parciais nas pontas do ano, já que
01/jan/2027 é sexta-feira e 31/dez/2027 também). Estrutura fixa por mês: capa
(1) + conversa/ferramenta estratégica (2) + calendário (1) + financeiro e
matrículas (1) + semanas reais do mês (variável) + fechamento (2) +
preparação do mês seguinte (1). Projeção total: 24 (Partes 1–2) + 200 (12
meses) + 1 (contracapa) = **225 páginas** — 1 acima das 224 preferenciais da
diretora, dentro do limite de 226, por ela aprovado.

Janeiro usou exatamente as 17 páginas previstas no mapa:

1. **Capa de janeiro** — página artística, fundo laranja full-bleed (cor do
   1º trimestre), um círculo verde-petróleo assimétrico, o paisley oficial
   em grande escala sangrando no canto, nome do mês em minúsculas Montserrat
   Black gigante, tema estratégico e frase inspiradora. Sem calendário, sem
   campos — como pedido.
2. **Na Sala da Diretora · Janeiro** — a conversa/mentoria do mês, com
   trechos em negrito e cor, e a frase-chave em um quadro colorido.
3. **Minha escola está preparada?** — a ferramenta estratégica do mês: 7
   categorias (administrativa, financeira, pessoas, pedagógica, estrutura
   física, comunicação, marketing) em quadros de fundo suave, 4 itens
   clicáveis cada, em duas colunas.
4. **Calendário de janeiro** — modelo já aprovado, com o detalhe na cor do
   mês (laranja) e 4 linhas de anotações (antes eram 3; havia espaço sobrando).
5. **Meus números, minhas decisões** — financeiro e matrículas do mês numa
   só página: indicadores em destaque (Resultado do mês, Saldo final,
   calculados automaticamente), os 8 + 7 campos da ficha, e a régua mensal
   de evolução (10 segmentos pintáveis à mão na impressão, com leitura
   automática ao lado quando os dados existem).
6–14. **Semanas reais de janeiro** — 01–03/jan (parcial, 1 página,
   reaproveitando o layout da página direita) + as 4 semanas completas
   (04–10, 11–17, 18–24, 25–31), cada uma com uma provocação diferente no
   rodapé da barra "Esta semana".
15–16. **Fechamento de janeiro** — agora em 2 páginas: Minha gestão (6
   perguntas) + Pendências na primeira; Minha vida (4 perguntas) +
   Prioridades de fevereiro + frase final na segunda.
17. **Preparação de fevereiro** — checklist recorrente de 9 itens + uma
   grande área colorida para "o que preciso antecipar".

Infraestrutura nova para suportar isso:
- `pag(cls, inner, estiloExtra)` ganhou um terceiro parâmetro opcional para
  fundo colorido full-bleed nas capas mensais, sem alterar nenhuma chamada
  existente.
- `construirRodaSVG` (já usada pela roda da vida e pela roda dos pilares)
  permanece a mesma função; nenhuma roda nova foi necessária em janeiro.
- `semanaParcial()` e a extração de `colunaDia`/`barraLateralSemana` de
  dentro de `semanalAltA` permitem montar semanas de qualquer tamanho (3,
  5 ou 7 dias) reaproveitando o mesmo layout — usado agora para a semana de
  01–03/jan e será usado de novo na última semana de dezembro (27–31, 5
  dias).
- Régua de evolução: classe `.segmento` (checkbox estilizado como
  quadrado pintável) + `reguaEvolucao()` no `build.js` + `janeiroRecalc()`
  no `app.js`, calculando Resultado do mês, Saldo final e as duas réguas
  automaticamente a partir dos campos da própria página, só na versão
  digital.
- A página "Calendário escolar" (apêndice da Parte 2) permanece como estava.

Conferido: as 17 páginas renderizadas individualmente via `pdftoppm`, a
alternância de margem de encadernação (par/ímpar) verificada em toda a
sequência, e os cálculos automáticos testados via Playwright (um bug real
foi encontrado e corrigido: o listener de `input` comparava a string inteira
de `className` com uma regex que só casava no início, então nunca disparava
— corrigido para testar cada classe individualmente via `classList`).

## Refinamento de 4 páginas de janeiro (antes de avançar para fevereiro)

Depois da primeira aprovação de janeiro, quatro páginas foram refeitas a
pedido, mantendo os conteúdos e as dimensões:

- **Capa de janeiro**: a composição "fundo laranja + círculo verde" foi
  descartada. Voltou ao modelo da capa principal aprovada — fundo bege,
  os dois cantos com o ornamento oficial em escala bem maior (96–104mm),
  mais um ramo e um paisley pequeno de apoio para composição menos
  simétrica —, com o nome do mês em Montserrat Black minúsculo bem maior,
  o tema em laranja (cor do mês) e a frase final em Montserrat Italic
  (nunca mais a fonte serifada `epigrafe`, como pedido).
- **Na Sala da Diretora · Janeiro**: título maior e bicolor, um parágrafo
  foi para dentro de um quadro verde-claro ao lado do texto (composição
  assimétrica em duas colunas), as frases de destaque passaram a usar
  3 cores diferentes (vinho e rosa), dois campos de reflexão novos foram
  abertos no rodapé ("O que preciso antecipar neste mês?" / "O que não
  precisa depender exclusivamente de mim?") e a frase final ganhou mais
  destaque tipográfico dentro do quadro laranja.
- **Meus números, minhas decisões**: Resultado do mês e Saldo final agora
  são quadros de fundo sólido (verde-petróleo e vinho, texto branco),
  em branco na versão impressa em vez de "R$ 0,00". Os dois blocos de
  acompanhamento ganharam fundo suave próprio (verde para financeiro,
  rosa para alunos). A régua de evolução ganhou a legenda 0% / 50% / 100%
  sob cada barra. As duas perguntas finais viraram quadros coloridos com
  linhas de escrita. Os cálculos automáticos continuam preservados.
- **Fechamento de janeiro (as duas páginas)**: a sequência de perguntas
  com uma linha cada foi substituída por uma grade 2×2 de quadros
  coloridos (Metas alcançadas/verde, Metas não alcançadas/rosa,
  Resultados/laranja, Dificuldades/vinho — e, na página pessoal, os
  quatro campos de "Minha vida" no mesmo formato), cada um com 3 linhas.
  "Uma decisão importante" e "Algo que aprendi" seguem como campos
  simples de duas linhas, e Pendências / Prioridades de fevereiro viraram
  quadros horizontais de largura total com 3–4 linhas cada.

Um bug real de layout foi encontrado e corrigido no caminho: as duas
grades 2×2 novas usavam `grid-template-rows: 1fr 1fr`, que não impede uma
célula de crescer além da sua fatia quando o conteúdo é maior — exatamente
o mesmo problema já visto antes nas colunas do calendário. Corrigido para
`grid-template-rows: minmax(0,1fr) minmax(0,1fr)` nas três grades 2×2 do
projeto (diagnóstico SWOT incluído, por segurança), e as linhas dentro dos
quadros ganharam altura explícita menor para caber com folga.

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

## Refinamento da identidade visual (13 pontos, antes de avançar para fevereiro)

Rodada de ajustes só de identidade visual — conteúdo, estrutura, funcionalidades
e quantidade de páginas (42 páginas físicas / 38 itens) preservados integralmente.

- **Tipografia corrigida em todo o projeto**: a classe `.epigrafe` (usada em
  toda frase de reflexão de fechamento, em todas as páginas) ainda carregava
  `font-family:'Cormorant Garamond',serif` desde as primeiras rodadas — uma
  violação silenciosa da regra de usar exclusivamente Montserrat. Corrigida
  num único ponto (a própria classe, em `tokens.css`), o que já resolve o
  problema em toda página que a usa. A fonte Cormorant Garamond foi removida
  do projeto (`@font-face`, pasta `fonts/`, referências no README).
- **Ornamentos "florzinha" e paisley soltos removidos de todas as páginas
  internas** (`ramo_esquerdo/direito`, `ramo_horizontal_1/2`,
  `paisley_pequeno_1/2`) — mantidos apenas: os 4 grandes giros de canto
  (`canto_*`) na Capa de Janeiro, e os ornamentos de canto da página "Meus
  sonhos e inspirações" (página especial/criativa, por pedido original).
  Páginas internas agora ganham personalidade por cor, tipografia e quadros,
  sem depender de ornamento solto.
- **Capa de janeiro**: preservada a composição aprovada (fundo bege, nome do
  mês centralizado, os dois grandes arranjos de paisley nos cantos, tema e
  frase centralizados); removidos apenas o ramo pequeno do canto superior
  direito e o paisley solto do canto inferior esquerdo.
- **Rebalanceamento de cor em todo o planner**: título e subtítulos deixaram
  de seguir sempre o par verde/vinho — agora alternam entre laranja, coral,
  rosa, verde-petróleo e vinho (este último usado com parcimônia), e os
  fundos suaves de quadro passaram a variar mais entre páginas (foi
  introduzido um tom suave de coral, `#FDE3DE`/`#FDE3DE`, ao lado dos tons já
  existentes de vinho, laranja, verde e rosa).
- **"Antes de começar" (janeiro)**: quadro de destaque mudou de verde para
  coral/laranja; as duas perguntas de reflexão do rodapé agora têm altura de
  rótulo igualada (`min-height`) para que as linhas de resposta comecem
  exatamente na mesma altura nas duas colunas.
- **"Meus números, minhas decisões" (janeiro)**: Saldo final mudou de vinho
  para laranja; "Acompanhamento financeiro" mudou de verde para bege; os dois
  quadros de reflexão do rodapé mudaram para a combinação coral/rosa. Resultado
  do mês, régua de ocupação (verde) e régua de faturamento (laranja) preservados.
- **"Planejamento financeiro anual"**: os 6 objetivos financeiros viraram
  quadros indicadores coloridos (laranja, verde, vinho, rosa, coral, bege);
  tabela anual com cabeçalho e linha de total em laranja, linhas zebradas,
  coluna "Resultado" destacada em verde-claro, linhas mais altas para
  facilitar o preenchimento à mão; a prioridade financeira do ano ganhou um
  quadro próprio com 2 linhas, ao lado de um novo quadro de reflexão
  complementar.
- **"Metas de matrículas e rematrículas"**: os 6 indicadores agora têm fundos
  variados (coral, verde, laranja, vinho, coral/bege, vinho), cabeçalho da
  tabela em laranja com linhas zebradas, e as duas estratégias (captação/
  retenção) viraram quadros coloridos com 4 linhas de escrita cada.
- **"Minha visão de futuro para 2027"**: as 5 perguntas viraram quadros
  coloridos individuais (laranja/verde/rosa/vinho/coral+bege) em vez de uma
  lista simples; "Minha visão de sucesso" mudou de vinho para um tom suave de
  coral, reduzindo a predominância de vinho/roxo na página.
- **"Meu compromisso comigo mesma"**: "Uma promessa que faço a mim mesma"
  virou um quadro próprio com fundo bege e 3 linhas de escrita; o bloco final
  (frase de fechamento, texto de transição, Data/Assinatura) passou a se
  distribuir com espaçamento uniforme dentro da área restante da página, com
  uma linha divisória antes de Data/Assinatura — corrigindo o problema de a
  frase final ficar colada nas linhas da promessa.
- **"Minha palavra para 2027"**: ornamentos removidos; o campo central "Minha
  palavra é" agora é o elemento protagonista da página, dentro de um quadro
  bege com tipografia grande; as 3 perguntas de reflexão ganharam títulos em
  cores diferentes (verde, vinho, coral).
- **"Quem sou e quem desejo ser"**: reformulação completa — dois quadros de
  altura igual (bege / verde-claro), numeração colorida nas três qualidades,
  mais linhas nas demais respostas, títulos coloridos variados na coluna da
  direita, e a frase final ganhou um quadro de destaque em rosa-claro.
- Demais páginas (Parte 1, Parte 2 e as páginas semanais/fechamento de
  janeiro) foram revisadas e já usam boa variedade de cor e preenchimento de
  espaço — nenhum ajuste adicional foi necessário nelas.

## Fevereiro e março completos (Parte 3 segue crescendo)

Com janeiro aprovado, o planner avançou para fevereiro e março — 76 páginas
físicas no total agora (25 de Parte 1+2, 51 de Parte 3). Cada mês segue o
mesmo molde de 8 páginas fixas + semanas reais do mês:
Capa → Conversa "Na Sala da Diretora" → Ferramenta estratégica (checklist) →
Calendário → Painel financeiro/matrículas → semanas → Fechamento (2 páginas)
→ Preparação do mês seguinte.

- **Fevereiro — período de adaptação**: fevereiro de 2027 cai perfeitamente
  em 4 semanas cheias (01–07, 08–14, 15–21, 22–28), sem semana parcial. O
  Carnaval (08–09/02) aparece destacado no calendário. A conversa e a
  ferramenta estratégica giram em torno da adaptação das crianças, das
  famílias e da equipe — tema natural para fevereiro numa escola de educação
  infantil.
- **Março — consolidação da rotina**: março também fecha em semanas cheias,
  mas a última (29/03 a 04/04) atravessa para abril — ela é contada em março,
  pela convenção já usada em janeiro ("a semana pertence ao mês da
  segunda-feira"). A conversa e a ferramenta estratégica giram em torno da
  primeira reunião de pais do ano e da observação do desenvolvimento das
  crianças depois da adaptação; a Semana Santa (26–28/03) aparece destacada
  no calendário.
- **Refatoração para suportar os próximos meses**: o painel financeiro/de
  matrículas de janeiro era hard-coded com classes `jf-`/`ja-` específicas.
  Para não repetir esse código a cada mês, foi criada uma função genérica
  `painelMensal()` (em `build.js`) e um recálculo genérico `painelRecalc()`
  (em `app.js`), escopados por `.painel-mensal[data-mes]` — uma função só
  atende qualquer quantidade de meses. O painel de janeiro foi mantido
  exatamente como estava (nenhum risco de regressão); fevereiro e março já
  nascem no esquema novo. O mesmo vale para `capaMes()`, `fechamentoMesA/B()`
  e `preparacaoProximoMes()`, também extraídas como funções reutilizáveis.
- **Bug real corrigido**: o array `INDICE` (usado pela barra lateral do
  site) tinha uma entrada a menos do que o número real de páginas — a
  "Fechamento de janeiro" era 1 entrada só para 2 páginas físicas distintas,
  desalinhando a navegação a partir dali (a barra lateral ficava sem botão
  para a última página do planner). Corrigido separando em 2 entradas;
  verificado com teste automatizado que o número de botões da barra lateral
  bate exatamente com o número de páginas (63 itens / 76 páginas físicas).
- Testado via Playwright: cálculos automáticos de fevereiro e março
  funcionam de forma independente um do outro e do painel de janeiro (sem
  regressão), navegação até a última página funciona, zero erros de console.

## Abril a julho completos (Parte 3 chega a 7 meses)

Com o molde genérico já criado na rodada anterior (`capaMes()`,
`painelMensal()`, `fechamentoMesA/B()`, `preparacaoProximoMes()`), os
quatro meses seguintes foram construídos reaproveitando essas funções —
só o conteúdo de cada "Na Sala da Diretora" + ferramenta estratégica é
escrito à mão, pensado para o momento real do calendário escolar de uma
escola de educação infantil:

- **Abril — observação e fechamento do bimestre**: 4 semanas cheias
  (05–11, 12–18, 19–25, 26/04–02/05, esta última já contada em abril).
  Tiradentes (21/04) e o Dia do Trabalho (01/05, dentro da última semana)
  aparecem destacados no calendário. Tema: aprofundar a observação
  pedagógica e fechar bem o primeiro bimestre.
- **Maio — festa das mães**: 5 semanas cheias (03–09, 10–16, 17–23,
  24–30, 31/05–06/06). O Dia das Mães (09/05) cai na primeira semana do
  mês. Tema: organizar a celebração mais importante do semestre sem a
  diretora se perder dela.
- **Junho — festa junina**: 4 semanas cheias (07–13, 14–20, 21–27,
  28/06–04/07). Tema: a tradição cultural mais querida da escola
  brasileira, com checklist de logística, segurança e produção
  pedagógica.
- **Julho — recesso e fechamento do primeiro semestre**: 4 semanas
  cheias (05–11, 12–18, 19–25, 26/07–01/08). Tema: pausa, avaliação
  honesta do semestre e planejamento do segundo semestre — incluindo o
  descanso da equipe como parte do planejamento.

Nenhuma semana parcial foi necessária em nenhum dos quatro meses — o
calendário de 2027 encaixa naturalmente em semanas cheias de segunda a
domingo até aqui, com a convenção já estabelecida de que uma semana que
atravessa dois meses pertence ao mês da sua segunda-feira.

Total depois desta rodada: **142 páginas físicas** (112 itens no
índice/site), cobrindo Parte 1, Parte 2 e os 7 primeiros meses de Parte 3
(janeiro a julho). Testado via Playwright: todos os painéis financeiros
de fevereiro a julho calculam de forma independente entre si (nenhuma
contaminação cruzada entre meses), a navegação da barra lateral bate
exatamente com o número de páginas (112/112), e não há erros de console.

## Agosto a dezembro — o planner de 2027 está completo

Os cinco últimos meses foram construídos com o mesmo molde, cada um com o
tema do momento real do calendário escolar de uma escola de educação
infantil:

- **Agosto — retomada pós-recesso e Dia dos Pais**: 5 semanas cheias
  (02–08, 09–15, 16–22, 23–29, 30/08–05/09, esta última cruzando para
  setembro). O Dia dos Pais (08/08) cai na primeira semana.
- **Setembro — identidade, primavera e Semana da Pátria**: 4 semanas
  cheias (06–12, 13–19, 20–26, 27/09–03/10). A Independência (07/09) cai
  na primeira semana.
- **Outubro — Dia das Crianças e Dia do Professor**: 4 semanas cheias
  (04–10, 11–17, 18–24, 25–31) — nenhuma cruza para novembro, encaixe
  perfeito no calendário de 2027. Nossa Senhora Aparecida/Dia das
  Crianças (12/10) e Dia do Professor (15/10) caem na segunda semana.
- **Novembro — Consciência Negra e planejamento do encerramento**: 5
  semanas cheias (01–07, 08–14, 15–21, 22–28, 29/11–05/12, esta última
  cruzando para dezembro). Finados (02/11), Proclamação da República
  (15/11) e Consciência Negra (20/11) aparecem destacados.
- **Dezembro — festa de encerramento, Natal e fechamento do ano**: 3
  semanas cheias (06–12, 13–19, 20–26) + **1 semana parcial final** de
  27 a 31/12 (5 dias) — dezembro de 2027 termina numa sexta-feira, então
  não há mais 7 dias inteiros antes da virada do ano. Essa última semana
  foi construída com uma nova função genérica, `semanaParcialDupla()`
  (análoga ao `semanalAltA()`, mas aceita um array de datas de qualquer
  tamanho): 4 dias na página esquerda, o 5º dia + a barra "Esta semana"
  na direita — o mesmo recorte de colunas já usado em toda semana cheia.
  O Natal (25/12) aparece destacado no calendário.

**A última página do planner não é mais um checklist de "preparação do
próximo mês"** (não haveria próximo mês dentro deste planner) — no lugar,
uma carta de encerramento, "Obrigada por chegar até aqui", que faz eco à
carta de boas-vindas do início do planner: agradece a jornada, propõe
duas últimas reflexões (o que mais orgulha no ano, quem a diretora se
tornou como líder) e se despede no mesmo tom pessoal da carta de abertura.
"Fechamento de dezembro" também foi ajustado para dizer "Prioridades para
2028" em vez de nomear um mês.

**O Planner da Diretora 2027 está, com isso, completo: os 12 meses de
Parte 3, mais Parte 1 e Parte 2 — 226 páginas físicas (174 itens no
índice/site), exatamente no limite máximo que havia sido definido lá no
início do projeto.** Testado via Playwright: os 11 painéis mensais
genéricos (fevereiro a dezembro) calculam de forma independente entre
si e em relação ao painel de janeiro, a navegação da barra lateral bate
exatamente com o número de páginas (174/174), e não há erros de console.

## Correção: modo "Dupla" exibindo 3 páginas espremidas em vez de 2

Reportado pela Eduarda: no site navegável, em modo "Dupla" (duas páginas lado
a lado), a página "Meus números, minhas decisões — [mês]" aparecia cortada,
espremida contra a semana seguinte. Causa raiz, em `app.js`: a lógica que
decide o que mostrar junto numa página par (`isPar(n) && nodes[current + 1]`)
não verificava se o próximo item já era, ele mesmo, uma dupla página pronta
(uma semana cheia, nó `.dupla`, que internamente já é 2 páginas lado a lado).
Isso acontecia logo após o painel financeiro de todo mês de fevereiro a
dezembro (janeiro não tinha o problema, porque sua primeira semana é parcial
e cabe numa página só) — o painel (1 página) era somado a uma dupla que já
vale 2, resultando em 3 páginas espremidas no espaço de 2. Corrigido
acrescentando `!isDupla(...)` nas duas direções de pareamento (próxima e
anterior), para que um nó `.dupla` nunca seja somado a outra página — ele já
é, sozinho, uma dupla. Verificado via Playwright: a página do painel agora
aparece sozinha (do tamanho correto) quando o próximo item é uma semana
cheia, e os pareamentos normais (ex.: ferramenta estratégica + calendário)
continuam funcionando como antes.

## Encerramento do planner: carta para 2028 + contracapa (227 páginas)

A pedido da Eduarda, a página de encerramento inventada na rodada anterior
("Obrigada por chegar até aqui") foi substituída por duas páginas com
conteúdo e direção visual específicos dela:

- **Penúltima página — "À mulher que chega a 2028"**: uma carta para a
  leitora escrever para si mesma, com o texto exato que ela pediu. Fundo
  branco, título em Montserrat ExtraBold com cores alternando entre verde
  (petróleo), rosa, coral e laranja, frase de abertura destacada num
  quadro de fundo suave, e uma área de escrita livre (sem linhas pautadas,
  delimitada por uma borda fina) ocupando a maior parte restante da
  página — sem nenhum ornamento paisley.
- **Última página — Contracapa**: dialoga diretamente com a capa
  principal do planner — mesmo fundo bege, os mesmos 4 grandes paisleys
  de canto em escala generosa, nenhuma moldura, nenhum título adicional,
  nenhum número de página. A frase ("Que a escola que você constrói nunca
  custe a vida que você deseja viver.") é dividida em 3 linhas com cores
  alternadas (verde, vinho, coral) e o `@nasaladadiretora` aparece pequeno,
  em Montserrat Italic, abaixo.

**Nota sobre a contagem de páginas**: como a carta substitui 1 para 1 a
página antiga, mas a contracapa é uma página nova, o total subiu de 226
para **227 páginas físicas** (175 itens). A Eduarda foi consultada sobre
esse detalhe antes da implementação e preferiu manter todo o conteúdo de
dezembro intocado, aceitando as 227 páginas em vez de cortar algo para
caber em 226.

Verificado via Playwright: índice/sidebar alinhado (175/175), a
contracapa é a última página, e as duas páginas finais se pareiam
corretamente como uma dupla no modo de visualização em spread.

## Reformulação da interface de navegação do site (`styles/app.css` + `styles/app.js`)

A pedido da Eduarda, o "casco" do site navegável (sidebar, barra de ferramentas,
palco) foi redesenhado do zero. **Nenhum conteúdo ou diagramação de página foi
alterado** — isso é só a interface em volta das páginas, que nunca aparece
nem no PDF de impressão nem no modo de impressão do navegador.

- **Paleta e tipografia**: fundo da sidebar trocado de escuro (#211C18) para
  bege claro (`#F5EBDD`, igual ao `--bege` do planner); toda a interface usa
  Montserrat (herdado de `#app`); detalhes em coral, rosa, laranja e
  verde-petróleo (as mesmas variáveis `--coral`/`--rosa`/`--laranja`/`--verde`
  do planner, não cores novas).
- **Sidebar mais estreita**: de 260px para 208px no desktop (300px numa
  gaveta sobreposta em telas menores, para caber os nomes dos meses
  confortavelmente).
- **12 meses em seções expansíveis**: a lista de ~175 páginas agora é um
  acordeão — Parte 1, Parte 2 e cada um dos 12 meses são uma seção que
  abre/fecha (só uma aberta por vez), em vez de uma lista corrida. Cada mês
  ganha uma cor de destaque (um ponto colorido + título), ciclando entre as
  4 cores da paleta. A seção que contém a página atual se abre sozinha ao
  navegar (por clique, pela seta ou pelo teclado) — e fecha a anterior.
- **Página atual destacada com fundo colorido suave**: usa o tom suave da
  cor do mês (ex.: verde-petróleo → `#E2EDEB`), os mesmos tons já usados
  dentro das próprias páginas do planner — não mais uma barra escura.
- **Pequeno menu de ferramentas**: os três botões grandes e empilhados
  (exportar, importar, imprimir) viraram um único botão "⚙ Ferramentas"
  que abre um popover compacto com as mesmas três ações, menores e
  discretas. Fecha sozinho ao clicar fora, pressionar Esc, ou logo após
  qualquer uma das três ações.
- **Sidebar continua totalmente recolhível** (botão de recolher no topo,
  botão flutuante "☰" para reabrir) — comportamento preservado, só
  repintado com a paleta nova.
- **Área de visualização priorizada e responsivo**: em telas estreitas
  (tablets e celulares, abaixo de 860px), a sidebar deixa de "empurrar" o
  palco e passa a ser uma gaveta sobreposta (com um véu escuro atrás,
  fechando ao tocar nele), para que a área de leitura nunca perca espaço
  por causa do menu. A sidebar já começa recolhida nesses tamanhos de
  tela. Em celulares bem estreitos (abaixo de 520px), a barra de
  ferramentas também aceita rolagem horizontal, para que nenhum controle
  de zoom fique inacessível.
- **Modo "Dupla" revisado**: a função que decide quais páginas mostrar
  lado a lado agora também é usada pela suíte de testes para garantir,
  em todas as 175 posições do índice, que nunca aparecem mais de duas
  páginas físicas por vez — sempre uma abertura real e adjacente do
  planner (a mesma correção já aplicada e descrita na seção acima).

Verificado via Playwright: todas as 175 posições do índice testadas em
modo Dupla (zero problemas), chrome da interface 100% oculto em modo de
impressão, cálculos automáticos de janeiro e do painel genérico intactos,
comportamento responsivo conferido em desktop (1440px), tablet (820px) e
celular (390px) — incluindo a gaveta da sidebar, o véu de fundo e a
rolagem da barra de ferramentas.

## Fontes

Montserrat — Google Fonts, licença SIL Open Font License
(uso comercial liberado, incorporação em PDF permitida).
