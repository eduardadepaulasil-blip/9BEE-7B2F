# Planner da Diretora 2027 — Arquivos-fonte

Este é o projeto completo e editável: todo o conteúdo, toda a identidade
visual e toda a lógica de geração do Planner da Diretora vivem aqui, como
código. O `README.md` nesta mesma pasta é o histórico detalhado de cada
rodada de desenvolvimento (o que foi feito, por quê, e os bugs encontrados
e corrigidos ao longo do caminho) — vale a pena consultá-lo quando quiser
entender a razão de uma decisão específica. Este arquivo é o guia prático:
como instalar, como gerar os arquivos finais, e como preparar a próxima
edição anual sem reconstruir o projeto do zero.

## 1. O que tem aqui

```
html-projeto/
  package.json          dependências do projeto (Playwright e pdf-lib)
  README.md              histórico completo de desenvolvimento, rodada a rodada
  LEIA-ME-FONTE.md        este arquivo
  src/
    build.js              gera planner.html (impressão) e index.html (site) a
                           partir de templates — o coração do projeto
    export-pdf.js          abre planner.html no Chromium (via Playwright) e
                           exporta o PDF de impressão
    tablet-page-map.js     mapeia cada grupo do índice (meses/partes) às
                           páginas físicas correspondentes, lendo build.js
    build-tablet-indice.html  o layout da página de índice da versão tablet
    export-tablet-indice.js   exporta essa página de índice para PDF
    build-tablet-pdf.js    monta o PDF da versão tablet: insere a página de
                           índice, cria os marcadores/bookmarks e desenha os
                           hiperlinks de navegação (ver "02 - Planner
                           digital/LEIA-ME-DIGITAL.md" para o que ele gera)
  styles/
    tokens.css             paleta de cores, fontes, dimensões físicas (variáveis)
    print.css               regras de página física, sangria, margens espelhadas
    app.css                 interface do site navegável (nunca aparece no PDF)
    app.js                  navegação, zoom, campos digitáveis, cálculos
                            automáticos, salvar/exportar/importar
  assets/
    capa-aprovada.png       a arte da capa principal, já aprovada
    ornamentos/             o pacote de paisley (PNG com canal alfa):
                            os 4 cantos grandes (em uso ativo na capa de cada
                            mês, na contracapa e em duas páginas especiais) e
                            mais 7 elementos menores (ramos e paisleys soltos)
                            que não estão em uso nas páginas atuais, mas foram
                            preservados aqui para eventual reaproveitamento
                            futuro.
  fonts/
    Montserrat-Variable.woff2   única fonte usada em todo o projeto
```

## 2. Instalação

Requisito: [Node.js](https://nodejs.org) 18 ou mais recente (qualquer versão
razoavelmente atual funciona — este projeto não usa nenhum recurso de ponta).

```bash
cd html-projeto
npm install          # instala o Playwright (única dependência, usada só para exportar o PDF)
npx playwright install chromium   # baixa o Chromium que o Playwright vai controlar
```

## 3. Gerar os arquivos

```bash
node src/build.js        # gera planner.html e index.html
node src/export-pdf.js   # gera planner-2027-prototipos.pdf a partir do planner.html
```

(Os dois comandos juntos: `npm run all`.)

- `planner.html` → use para gerar o PDF de impressão (é o que `export-pdf.js` abre).
- `index.html` → é o site navegável completo; pode ser aberto direto no navegador
  ou hospedado (veja a pasta "03 - Planner online" para instruções de hospedagem).

Não há passo de build para o site em si — `index.html`, depois de gerado, já é
um arquivo estático pronto, sem necessidade de servidor com lógica própria.

Para gerar a versão digital para tablets (a partir do PDF de impressão já
gerado acima), rode também:

```bash
npm run tablet   # gera planner-2027-tablet.pdf (228 páginas: índice + navegação)
```

Esse comando insere a página de índice, cria os marcadores/bookmarks do PDF
e desenha os hiperlinks de navegação (índice, abas de mês, calendário↔semanas,
navegação entre meses) — tudo documentado em
"02 - Planner digital/LEIA-ME-DIGITAL.md". Ele lê `planner.html` e
`planner-2027-prototipos.pdf` diretamente, então rode-o sempre depois de
`npm run all`.

## 4. Como o projeto está organizado (para editar conteúdo ou visual)

Tudo que aparece nas páginas é gerado por `src/build.js`, que monta um array
`paginas` chamando funções de template (uma por "tipo" de página) e, no fim,
escreve dois arquivos a partir do mesmo conteúdo (`planner.html` para
impressão, `index.html` com a casca de navegação por cima). **Nunca edite
`planner.html` ou `index.html` diretamente** — qualquer edição manual se
perde na próxima vez que alguém rodar `node src/build.js`.

Os blocos de cada mês (de fevereiro a dezembro) foram escritos usando um
conjunto de **funções reutilizáveis**, todas em `src/build.js`:

- `capaMes(nomeMes, tema, frase, corMes)` — a capa artística de abertura do mês.
- `painelMensal(nomeMes, opcoes)` — o painel financeiro/de matrículas, com
  cálculo automático já plugado (`app.js` recalcula qualquer painel que tenha
  a classe `.painel-mensal[data-mes]`, não importa quantos meses existam).
- `calendarioMes(ano, mesIndex)` — a grade do calendário mensal (já genérica,
  funciona para qualquer ano/mês).
- `semanalAltA(segunda, provocacao)` — uma semana completa (dupla página).
- `semanaParcial(datas, provocacao)` / `semanaParcialDupla(datas, provocacao)`
  — para semanas parciais no início/fim do ano (quando a semana não cabe
  inteira dentro do ano civil).
- `fechamentoMesA(nomeMes)` / `fechamentoMesB(nomeMesSeguinte)` — as duas
  páginas de fechamento do mês.
- `preparacaoProximoMes(nomeMesSeguinte)` — o checklist de preparação do mês
  seguinte.

Só o texto de cada "Na Sala da Diretora" + ferramenta estratégica de cada mês
é escrito à mão (são o coração editorial de cada mês, pensados para o momento
real daquele mês no calendário escolar).

Janeiro é a exceção: foi construído na primeira rodada do projeto, antes de
essas funções genéricas existirem, então o painel financeiro de janeiro usa
classes próprias (`jf-`/`ja-`) com sua própria função de recálculo em
`app.js` (`janeiroRecalc`). Funciona perfeitamente, só não usa o molde
genérico — não há necessidade prática de migrá-lo, mas é bom saber disso se
for mexer especificamente nele.

## 5. Como criar a próxima edição anual (ex.: Planner 2028) sem reconstruir tudo

1. **Mude a constante do ano**: `const ANO = 2027;` no topo de `src/build.js`
   vira `2028`. Isso já recalcula automaticamente todos os feriados móveis
   (Carnaval, Sexta-feira Santa, Páscoa) e a Páscoa em si, via o algoritmo de
   Gauss já implementado (`function pascoa(ano)`).
2. **Revise as datas de cada semana**: como o dia da semana em que cada mês
   começa muda todo ano, as chamadas `semanalAltA(new Date(2027, mes, dia), …)`
   de cada mês precisam ser recalculadas para o novo ano — isto é, refazer o
   mapeamento de semanas cheias/parciais (a mesma lógica usada nesta edição:
   cada semana cheia de segunda a domingo pertence ao mês da sua segunda-feira;
   normalmente só o primeiro e o último mês do ano têm semana parcial, mas
   isso também pode mudar dependendo de como o ano cai). Recomendo gerar esse
   mapeamento com um pequeno script Node à parte (como foi feito nesta
   edição) antes de escrever as chamadas.
3. **Decida o que editar no conteúdo**: os textos de "Na Sala da Diretora",
   as ferramentas estratégicas e as provocações semanais podem continuar
   iguais (o conteúdo é atemporal) ou ser atualizados — isso é uma decisão
   editorial, não técnica.
4. **Rode `node src/build.js && node src/export-pdf.js`** e confira o
   resultado com os mesmos scripts de verificação usados na auditoria desta
   edição (varredura de overflow, conferência de datas contra um calendário
   gerado de forma independente, teste de modo Dupla) — vale a pena guardar
   esses scripts de teste para reusar todo ano; posso fornecê-los à parte, se
   quiser.

Ou seja: **não é necessário reconstruir o projeto do zero** — a maior parte
do trabalho de uma nova edição é (a) trocar o ano e recalcular as datas, e
(b) decidir o que do conteúdo editorial permanece ou muda.

## 6. Dependências e licenças

- **Node.js** — ambiente de execução, não é distribuído com o projeto.
- **Playwright** (`npm`, licença Apache 2.0) — única dependência de código;
  usada somente para exportar o PDF de impressão (controla um Chromium para
  imprimir as páginas). Não é necessária para rodar o site (`index.html`),
  só para gerar o PDF.
- **Fonte Montserrat** — licença SIL Open Font License (OFL), uso comercial
  liberado, incorporação em PDF permitida. Arquivo incluído em `fonts/`.
- **Arte da capa (`assets/capa-aprovada.png`) e dos ornamentos paisley
  (`assets/ornamentos/`)** — este projeto não tem registro de uma licença
  formal para essas imagens (eu não fui informado da origem/licenciamento
  original delas). Antes de qualquer uso comercial amplo (produção gráfica
  em escala, revenda do planner), confirme com quem produziu ou forneceu
  essas artes que você tem os direitos de uso que precisa.
