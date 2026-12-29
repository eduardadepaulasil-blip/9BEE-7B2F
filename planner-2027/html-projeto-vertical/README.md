# Planner da Diretora 2027 — versão vertical (papelaria premium)

Cópia independente do projeto horizontal aprovado (`planner-2027/html-projeto/`),
reformulada em dois brifes da Eduarda:

1. **Formato vertical** (0,695:1, igual ao planner de referência enviado) com
   chrome de navegação integrado à própria página (abas dos 12 meses na
   lateral direita + atalhos de categoria no topo).
2. **Identidade visual de papelaria premium**: paleta rosa-chá/rosa-antigo/
   pêssego/areia/framboesa/grafite nas páginas internas (verde-petróleo,
   vinho e laranja saturado ficam só na capa e nas aberturas mensais, que
   seguem a arte do paisley), tipografia em minúsculas, navegação discreta,
   financeiro redesenhado sem círculos/indicadores pesados.

## Estrutura

```
src/build.js          gera planner.html e index.html — script ATIVO, único a manter
src/export-pdf.js      exporta planner.html para PDF via Playwright
src/build-amostra.js   histórico — gerou a amostra de 9/11 páginas aprovada
                       antes deste build.js existir; não precisa rodar de novo
styles/tokens.css      paleta + tipografia
styles/print.css       @page, dimensões físicas (180×259mm + sangria)
styles/nav-vertical.css chrome de navegação integrado à página
styles/app.css/app.js  casco do site navegável (sidebar/toolbar) — reaproveitado
                       do projeto horizontal, já no tema claro
assets/capa-aprovada-vertical.png  capa enviada pela Eduarda, usada tal como está
```

## Como regenerar

```
node src/build.js       # regenera planner.html e index.html
node src/export-pdf.js  # regenera o PDF a partir do planner.html atual
```

## Status — planner completo

- ✅ **Completo**: Partes 1+2 (25 páginas de reflexão pessoal e estratégia
  escolar) + os 12 meses de 2027 completos (capa, conversa + checklist,
  calendário, painel financeiro, semanas, fechamento) + carta final "À
  mulher que chega a 2028" = 227 páginas físicas, igual ao total da versão
  horizontal aprovada.
- Construído em lotes (janeiro; fevereiro+março; abril+maio; junho a
  dezembro), cada um testado (0 links quebrados, 0 overflow visível, 0
  erros de console) antes do próximo.

Conteúdo e cálculos preservados integralmente da versão horizontal aprovada —
só a diagramação, a paleta e a tipografia mudam. A versão horizontal continua
intocada em `planner-2027/html-projeto/`.

## Pendências conhecidas

- Abas de categoria "Extras" e "Adesivos" ainda não têm destino real (sem
  conteúdo construído nesta versão vertical).
