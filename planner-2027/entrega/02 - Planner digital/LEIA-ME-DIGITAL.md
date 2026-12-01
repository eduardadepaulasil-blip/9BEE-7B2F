# Planner da Diretora 2027 — Versão digital para tablets

`Planner-da-Diretora-2027-Tablet.pdf` é a versão pensada para uso em
**Goodnotes, Notability** ou qualquer outro app de anotação em PDF, com
caneta ou dedo, em tablet. Mesma identidade visual e os mesmos 227 conteúdos
do planner impresso — nada de conteúdo ou diagramação foi alterado — mais
uma camada de navegação construída especificamente para o uso digital.

## O que foi adicionado (228 páginas ao todo)

1. **Página de índice** (nova, logo após a capa): toque em qualquer item —
   "Parte 1", "Parte 2" ou qualquer um dos 12 meses — e vá direto para lá.
2. **Marcadores/sumário do PDF** (o painel de "bookmarks" nativo do seu
   leitor de PDF): a árvore completa do planner, com Parte 1, Parte 2 e
   cada mês com suas páginas internas como subitens. Abra o painel de
   marcadores do Goodnotes/Notability (ou de qualquer leitor) para navegar
   sem precisar voltar ao índice toda vez.
3. **Selo "IDX"** discreto na borda externa de cada página de conteúdo —
   toque para voltar direto à página de índice.
4. **Aba do mês** (ex. "JAN", "FEV"...), na cor daquele mês, em toda página
   que pertence a um mês — toque para voltar à capa daquele mês. Não
   aparece na própria capa do mês (não faria sentido apontar pra si mesma).
5. **Calendário ↔ semanas do mês**: no calendário mensal, o link
   "Semanas >" leva à primeira semana do mês; em cada página de semana,
   "< Calendário" volta ao calendário daquele mês.
6. **Navegação entre meses**: na capa de cada mês, links discretos nos
   cantos livres de paisley levam ao mês anterior e ao próximo mês.
7. A **capa principal e a contracapa ficam intocadas**, sem nenhum selo —
   são as únicas duas páginas puramente visuais, sem função de navegação.

## Simplificação assumida (para sua ciência)

O vínculo "calendário ↔ semanas correspondentes" foi feito no nível do
**mês inteiro**, não célula-a-célula do calendário: o calendário do mês
linka para a primeira semana daquele mês, e cada semana linka de volta
para o calendário do mês. Não há um link individual por data/dia da grade
do calendário apontando para a semana exata daquele dia — isso exigiria
uma malha de dezenas de pequenos links sobre os números do calendário, o
que achamos que arriscava mais prejudicar a leitura do que ajudar. Na
prática, uma vez em qualquer semana do mês, basta folhear (ou usar o
sumário/marcadores) para chegar às semanas vizinhas.

## Testes realizados antes da entrega

- Todos os 515 links (hiperlinks de página + selos de navegação) foram
  verificados programaticamente: cada um aponta para uma página válida e
  nenhum aponta para si mesmo.
- Os 189 itens do sumário/marcadores foram verificados da mesma forma:
  todos resolvem para a página correta.
- Conferência visual (renderização de página) do índice, de capas de mês,
  de calendários, de páginas de semana e dos dois bookends (capa e
  contracapa), em busca de qualquer selo sobrepondo paisley ou texto —
  um problema de legibilidade foi encontrado (link "próximo mês" sobre o
  paisley do canto inferior-direito da capa) e corrigido antes desta
  entrega, reposicionando a navegação entre meses para os dois cantos sem
  paisley de cada capa.

## Tamanho do arquivo

6,8 MB (praticamente o mesmo tamanho do PDF de impressão, mesmo com a
página extra e todas as anotações — não foi necessária compressão
adicional).

## Como abrir no Goodnotes / Notability

Basta importar o PDF normalmente (Importar documento / Import PDF). Os
links internos e o sumário são lidos nativamente por ambos os apps — não
é necessário nenhum passo extra de configuração.
