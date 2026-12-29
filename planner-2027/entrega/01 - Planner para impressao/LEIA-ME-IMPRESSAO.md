# Planner da Diretora 2027 — Versão para Impressão Profissional

## Arquivos nesta pasta

- **Planner-da-Diretora-2027-Impressao.pdf** — as 227 páginas, na sequência correta, prontas para produção gráfica.
- **Capa-Principal-AltaResolucao.png** — capa principal, arquivo original aprovado (1354×1161px).
- **Contracapa-AltaResolucao.png** — contracapa isolada, exportada a 300 DPI reais (2550×2196px) no tamanho final de 216×186mm.

## Especificações atendidas

- **Formato**: artboard de 216×186mm (210×180mm de corte + 3mm de sangria em cada borda), conforme especificação do projeto. **Sujeito à confirmação com a gráfica escolhida** — caso o formato real da impressora exija ajuste, é só avisar.
- **Sequência de páginas**: 227 páginas, íntegras e na ordem correta (conferido na auditoria da Etapa 1).
- **Sangria**: 3mm em todas as bordas, já embutida no PDF.
- **Margens internas espelhadas**: as páginas alternam margem de encadernação à esquerda/direita conforme a posição no livro (classes "par"/"ímpar" no projeto).
- **Fundos e cores**: preservados exatamente como aprovados.
- **Campos de preenchimento**: vazios.
- **Sem elementos de interface HTML**: este PDF é gerado a partir de um arquivo puramente de páginas (`planner.html`), sem menu lateral, botões ou qualquer elemento de navegação — isso foi confirmado via inspeção automatizada.
- **Sem valores automáticos zerados**: corrigido na auditoria da Etapa 1 (a página "Planejamento financeiro anual" mostrava "R$ 0,00" fixo na coluna de resultado e na linha de total; agora fica em branco).
- **Fontes incorporadas**: confirmado via inspeção técnica (pdffonts) — todas as 59 variações de peso do Montserrat usadas no documento estão embutidas e com subconjunto de caracteres (não dependem de nada instalado no computador de quem for abrir o arquivo).
- **Textos e elementos vetoriais preservados**: o texto permanece como texto (não é imagem), inclusive após a incorporação das fontes.

## ⚠️ Pontos que precisam de ajuste pela gráfica (não foi possível — nem seria seguro — simular aqui)

1. **Cor: este PDF está em RGB, não CMYK.**
   A conversão para CMYK depende do perfil ICC específico da gráfica (cada equipamento/papel tem o seu). Converter às cegas, sem esse perfil, pode alterar as cores de forma imprevisível — especialmente os tons de coral, rosa e laranja usados no projeto, que tendem a "fechar" bastante em CMYK padrão (SWOP/FOGRA). **Recomendação**: peça à gráfica o perfil ICC de saída dela e faça (ou peça para ela fazer) a conversão com esse perfil — nunca uma conversão genérica.

2. **PDF/X não foi aplicado nem validado.**
   Esta é uma exigência comum de gráficas para garantir que o arquivo tem tudo que a produção precisa (cor, fontes, sangria) dentro do padrão. Não há no ambiente onde este projeto foi construído uma ferramenta de pré-impressão (Ghostscript, Acrobat Preflight) para gerar ou validar um PDF/X-1a ou PDF/X-4 de verdade — e eu não quis fingir essa conformidade. **Recomendação**: se a gráfica pedir PDF/X, peça a ela (ou a um profissional de pré-impressão) para rodar esse PDF atual por um preflight e exportar no padrão exigido — o arquivo já está estruturalmente pronto para isso (vetorial, com sangria e fontes embutidas).

3. **Resolução da capa principal.**
   A capa principal usa o arquivo de imagem já aprovado por você (`capa-aprovada.png`), que tem 1354×1161px — isso dá cerca de **159 DPI** no tamanho final de 216×186mm, abaixo do ideal de 300 DPI para impressão offset de alta qualidade. Não existe, no momento, um arquivo-fonte de resolução maior dessa capa (procurei no Canva e nos uploads deste projeto e não encontrei um original maior). Numa gráfica profissional, isso pode significar uma leve perda de nitidez nos detalhes finos do paisley, especialmente em impressão offset tradicional — normalmente menos perceptível em impressão digital de boa qualidade. Opções, quando quiser resolver: (a) seguir assim, já que a arte está aprovada e o efeito é sutil; (b) se você tiver o arquivo original (do Canva, Photoshop, Midjourney etc.) em resolução maior, eu substituo antes do envio final à gráfica. A **contracapa**, por ser gerada neste projeto (não uma imagem importada), já está em 300 DPI reais.

4. **Margem de encadernação — pontos de atenção para a imposição.**
   O projeto alterna margem de encadernação (mais estreita de um lado, mais larga do outro) seguindo a posição de cada página no livro. Numa auditoria desta rodada, identifiquei que, em ~23 pontos ao longo das 227 páginas, duas páginas seguidas ficam "do mesmo lado" (ex.: a capa de um mês vem logo após uma página também com margem à esquerda) — isso vem de conteúdo já aprovado em rodadas anteriores deste projeto, então não alterei nada sozinho. Isso não causa nenhum problema visual olhando o PDF na tela, mas é importante que a gráfica responsável pela imposição/encadernação saiba disso, principalmente se a encadernação for costurada ou com lombada colada que dependa de alternância perfeita. Posso levantar a lista exata dessas 23 posições se for útil para a conversa com a gráfica.

## Como regenerar este PDF

```
node src/build.js        # gera planner.html a partir dos templates
node src/export-pdf.js   # exporta planner-2027-prototipos.pdf via Chromium/Playwright
```

(Instruções completas de instalação estão na pasta "04 - Arquivos-fonte".)
