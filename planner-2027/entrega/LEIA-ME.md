# Planner da Diretora 2027 — Entrega final

227 páginas de conteúdo (228 na versão tablet, que ganha 1 página de
índice), identidade visual paisley, em 5 formatos. Cada pasta tem seu
próprio LEIA-ME com os detalhes técnicos; este arquivo é só o mapa geral e
o resumo das limitações que precisam da sua decisão ou da gráfica.

## As 5 pastas

1. **01 — Planner para impressão**: o PDF pronto para a gráfica (210×180mm
   — a confirmar com ela —, 3mm de sangria, margens espelhadas, sem
   nenhuma marca ou interface digital) + capa e contracapa em alta
   resolução separadas. Veja `LEIA-ME-IMPRESSAO.md` — ele lista 4 ajustes
   que só a gráfica consegue validar/fazer (perfil de cor CMYK, validação
   PDF/X, a resolução da arte da capa, e uma lista exata dos pontos de
   virada de caderno onde duas páginas do mesmo lado se encontram).

2. **02 — Planner digital**: o mesmo conteúdo em PDF interativo, pensado
   para Goodnotes/Notability em tablet — índice tocável, marcadores/
   bookmarks nativos do PDF, navegação entre meses e entre calendário e
   semanas. Veja `LEIA-ME-DIGITAL.md`.

3. **03 — Planner online**: o site navegável completo (o mesmo que está
   publicado), pronto para rodar em qualquer servidor próprio, independente
   deste ambiente de conversa. Veja `LEIA-ME-ONLINE.md` — ele explica como
   hospedar e como funciona (e os limites de) o salvamento local dos dados
   digitados.

4. **04 — Arquivos-fonte**: o projeto completo e editável (todo o código
   que gera as outras 3 versões), para você nunca depender de reconstruir
   do zero — inclusive um guia de como montar a próxima edição anual
   (2028) a partir deste mesmo projeto. Veja `LEIA-ME-FONTE.md`.

5. **05 — Materiais de divulgação**: 19 imagens em alta resolução (capa
   principal, contracapa, as 12 capas de mês, e uma página de exemplo de
   cada formato principal) para usar no Instagram/divulgação do produto.
   Veja `LEIA-ME.md` dentro da pasta.

## O que precisa da sua decisão (resumo das 5 limitações reais)

Nenhuma delas foi "resolvida" por simulação — são coisas que só se resolvem
com uma decisão sua ou com a gráfica, então preferi documentar com clareza
a inventar uma resposta:

1. **Perfil de cor CMYK**: este ambiente não tem as ferramentas (Ghostscript
   etc.) nem o perfil de cor exato da sua gráfica para fazer a conversão
   RGB→CMYK de verdade — toda gráfica profissional faz essa conversão na
   entrada do arquivo, com o próprio perfil dela, então isso é rotina para
   ela, não um problema do arquivo.
2. **Validação PDF/X**: pelo mesmo motivo (falta a ferramenta aqui), não dá
   pra confirmar que o PDF está 100% em conformidade com o padrão PDF/X — a
   gráfica também costuma validar/ajustar isso na pré-impressão.
3. **Resolução da arte da capa**: a capa principal (`capa-aprovada.png`)
   está em 1354×1161px — nativamente abaixo do 300 DPI ideal para
   impressão em 216×186mm (ficaria por volta de 160 DPI). Não existe, nos
   arquivos ou fontes disponíveis, uma versão em resolução maior dessa
   arte. Ela foi usada como está (cópia direta, sem upscaling artificial)
   em todas as versões — se quiser a melhor nitidez possível na impressão
   física, o caminho é pedir a arte original em alta resolução a quem a
   criou.
4. **Pontos de virada de caderno**: como combinamos, isso fica para
   detalharmos numa próxima conversa — o relatório técnico já tem a lista
   exata desses pontos, pronta para quando formos conversar com a gráfica.
5. **Licença da arte** (capa + paisley): o projeto não tem registro de uma
   licença formal para essas imagens. Antes de uma produção gráfica em
   escala ou revenda do planner, vale confirmar com quem criou essas artes
   que você tem os direitos de uso que precisa.

Fora isso, as 4 versões (impressão, tablet, online, fonte) foram testadas e
conferidas tecnicamente — hiperlinks, cálculos automáticos, overflow de
texto, consistência de datas e feriados, tudo verificado via scripts
automatizados antes desta entrega.
