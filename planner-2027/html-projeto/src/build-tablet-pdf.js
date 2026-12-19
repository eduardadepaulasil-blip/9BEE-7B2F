"use strict";
/*
 * Etapa 3 — gera a versão digital interativa (tablets / Goodnotes/Notability):
 * insere uma página de índice logo após a capa, adiciona marcadores (outline/bookmarks),
 * hiperlinks no índice, link "Índice" + aba do mês em cada página de conteúdo,
 * link calendário<->semanas e navegação entre meses nas capas.
 *
 * Não altera o PDF de impressão original (planner-2027-prototipos.pdf) nem o
 * conteúdo/diagramação de nenhuma página — só insere 1 página nova (índice) e
 * desenha elementos de navegação nas margens/sangria já reservadas.
 */
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const {
  PDFDocument,
  PDFName,
  PDFArray,
  PDFString,
  PDFNumber,
  rgb,
  StandardFonts,
} = require("pdf-lib");

const ROOT = path.join(__dirname, "..");
const MAIN_PDF = path.join(ROOT, "planner-2027-prototipos.pdf");
const PLANNER_HTML = path.join(ROOT, "planner.html");
const INDICE_HTML = path.join(__dirname, "build-tablet-indice.html");
const INDICE_PDF = path.join(ROOT, "tablet-indice.pdf");
const PAGE_MAP_JSON = path.join(ROOT, "tablet-page-map.json");
const OUT_PDF = path.join(ROOT, "planner-2027-tablet.pdf");

// extrai a sequência par/impar/unica de planner.html (1 entrada por página física)
function getParImparSequence() {
  const html = fs.readFileSync(PLANNER_HTML, "utf8");
  const matches = html.match(/class="pagina (par|impar|unica)/g) || [];
  return matches.map((m) => m.replace('class="pagina ', ""));
}

// abre a página de índice no Chromium (mesmo motor que gerou o tablet-indice.pdf)
// e mede, em pixels CSS, onde cada entrada clicável foi desenhada — para
// convertermos essas posições em retângulos de hiperlink no PDF final.
async function getIndiceRects() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto("file://" + INDICE_HTML, { waitUntil: "load" });
  // crítico: o projeto tem uma regra "@media print{ .pagina{ display:block !important } }"
  // (styles/print.css) que só vale na hora de gerar PDF de verdade (page.pdf() sempre
  // renderiza em mídia "print"). Sem emular isso aqui, medimos a posição dos links
  // no layout de TELA (.pagina em display:flex) em vez do layout real do PDF —
  // e os retângulos clicáveis saem desalinhados do texto.
  await page.emulateMedia({ media: "print" });
  await page.evaluate(() => document.fonts.ready);
  const rects = await page.evaluate(() => {
    const out = {};
    document.querySelectorAll(".indice-entry").forEach((el) => {
      const r = el.getBoundingClientRect();
      out[el.id] = { x: r.x, y: r.y, width: r.width, height: r.height };
    });
    const pageEl = document.querySelector(".pagina");
    const pr = pageEl.getBoundingClientRect();
    return { entries: out, page: { width: pr.width, height: pr.height } };
  });
  await browser.close();
  return rects;
}

const MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];
const ABREV = { Janeiro: "JAN", Fevereiro: "FEV", Março: "MAR", Abril: "ABR", Maio: "MAI", Junho: "JUN",
  Julho: "JUL", Agosto: "AGO", Setembro: "SET", Outubro: "OUT", Novembro: "NOV", Dezembro: "DEZ" };
// mesmo ciclo de 4 cores do site (verde/rosa/coral/laranja)
const ACCENTS = [rgb(0.569, 0.698, 0.655), rgb(0.816, 0.573, 0.682), rgb(0.843, 0.498, 0.431), rgb(0.882, 0.584, 0.302)];

const CSS_TO_PT = 0.75; // Chromium @page: 96 CSS px/in -> PDF 72 pt/in

async function main() {
  const pageMap = JSON.parse(fs.readFileSync(PAGE_MAP_JSON, "utf8"));
  const indiceRects = await getIndiceRects();
  const parimpar = getParImparSequence(); // 1-indexado por página original

  const mainBytes = fs.readFileSync(MAIN_PDF);
  const indiceBytes = fs.readFileSync(INDICE_PDF);

  const mainDoc = await PDFDocument.load(mainBytes);
  const indiceDoc = await PDFDocument.load(indiceBytes);
  const font = await mainDoc.embedFont(StandardFonts.HelveticaBold);

  const origCount = mainDoc.getPageCount();
  if (origCount !== pageMap.totalPages) {
    throw new Error(`Divergência: PDF tem ${origCount} páginas, mapa espera ${pageMap.totalPages}`);
  }

  // 1) insere a página de índice na posição 2 (logo após a capa, índice 1 em 0-based)
  const [indicePage] = await mainDoc.copyPages(indiceDoc, [0]);
  mainDoc.insertPage(1, indicePage);

  const finalCount = mainDoc.getPageCount(); // origCount + 1
  if (finalCount !== origCount + 1) throw new Error("Falha ao inserir página de índice");

  // mapeia página ORIGINAL (1-indexada) -> página FINAL (0-indexada, para getPage)
  const finalIdx0 = (origPage1) => (origPage1 === 1 ? 0 : origPage1); // pág.1 fica no índice 0; pág. N (N>=2) vai para índice N (pois +1 posição, -1 pra 0-based = igual a N)
  const getFinalPage = (origPage1) => mainDoc.getPage(finalIdx0(origPage1));
  const getFinalRef = (origPage1) => mainDoc.getPage(finalIdx0(origPage1)).ref;

  const parimparOf = (origPage1) => parimpar[origPage1 - 1]; // "par" | "impar" | "unica"

  // ---------- 2) outline / marcadores ----------
  const context = mainDoc.context;
  const outlineItemRefs = [];

  function mkOutlineDict(fields) {
    const ref = context.nextRef();
    context.assign(ref, context.obj(fields));
    return ref;
  }

  function dest(origPage1) {
    return context.obj([getFinalRef(origPage1), PDFName.of("Fit")]);
  }

  // constrói recursivamente uma lista de nós-filhos (sem pai ainda) e devolve {firstRef,lastRef,count}
  function buildSiblingChain(nodes, parentRef) {
    if (nodes.length === 0) return null;
    const refs = nodes.map(() => context.nextRef());
    nodes.forEach((n, i) => {
      const fields = {
        Title: PDFString.of(n.title),
        Parent: parentRef,
        Dest: dest(n.page),
      };
      if (i > 0) fields.Prev = refs[i - 1];
      if (i < refs.length - 1) fields.Next = refs[i + 1];
      let childCount = 0;
      if (n.children && n.children.length) {
        const sub = buildSiblingChain(n.children, refs[i]);
        fields.First = sub.firstRef;
        fields.Last = sub.lastRef;
        fields.Count = sub.count; // expandido por padrão
        childCount = sub.count;
      }
      context.assign(refs[i], context.obj(fields));
    });
    return { firstRef: refs[0], lastRef: refs[refs.length - 1], count: nodes.length + nodes.reduce((a, n) => a + (n._childCount || 0), 0) };
  }

  // monta a árvore lógica a partir do pageMap (não grava refs ainda, só estrutura)
  const treeTop = [{ title: "Índice", page: 1 /*página do índice, mapeada abaixo*/, children: null, _isIndice: true }];
  pageMap.groupInfo.forEach((g) => {
    if (g.kind === "cover") return; // capa não entra no sumário (já tem o Índice)
    if (g.kind === "parte") {
      treeTop.push({
        title: g.label,
        page: g.start,
        children: g.items.map((it) => ({ title: it.titulo, page: it.start })),
      });
    } else if (g.kind === "mes") {
      treeTop.push({
        title: g.label,
        page: g.capaPage,
        children: g.items.map((it) => ({ title: it.titulo, page: it.start })),
      });
    }
  });
  // a entrada "Índice" deve apontar pra página final 2 (a página de índice recém-inserida), não pra pág.1 original
  treeTop[0].page = null; // tratado abaixo com destino especial

  const outlinesRootRef = context.nextRef();
  // pré-calcula contagem de filhos pra cada nó de 1o nível
  treeTop.forEach((n) => { n._childCount = n.children ? n.children.length : 0; });
  const chain = buildSiblingChainWithIndiceFix(treeTop, outlinesRootRef);
  context.assign(outlinesRootRef, context.obj({
    Type: "Outlines",
    First: chain.firstRef,
    Last: chain.lastRef,
    Count: chain.count,
  }));

  function buildSiblingChainWithIndiceFix(nodes, parentRef) {
    // igual a buildSiblingChain, mas resolve o destino especial do nó "Índice" (página final 2)
    const refs = nodes.map(() => context.nextRef());
    nodes.forEach((n, i) => {
      const destArr = n._isIndice
        ? context.obj([mainDoc.getPage(1).ref, PDFName.of("Fit")])
        : dest(n.page);
      const fields = { Title: PDFString.of(n.title), Parent: parentRef, Dest: destArr };
      if (i > 0) fields.Prev = refs[i - 1];
      if (i < refs.length - 1) fields.Next = refs[i + 1];
      let childCount = 0;
      if (n.children && n.children.length) {
        const sub = buildSiblingChain(n.children, refs[i]);
        fields.First = sub.firstRef;
        fields.Last = sub.lastRef;
        fields.Count = sub.count;
        childCount = sub.count;
      }
      context.assign(refs[i], context.obj(fields));
    });
    const total = nodes.length + nodes.reduce((a, n) => a + (n._childCount || 0), 0);
    return { firstRef: refs[0], lastRef: refs[refs.length - 1], count: total };
  }

  mainDoc.catalog.set(PDFName.of("Outlines"), outlinesRootRef);
  mainDoc.catalog.set(PDFName.of("PageMode"), PDFName.of("UseOutlines"));

  console.log("Outline construído.");

  // ---------- 3) link annotations ----------
  function addLink(origPage1, rectPts, targetOrigPage1, borderWidth) {
    const page = getFinalPage(origPage1);
    const annotDict = context.obj({
      Type: "Annot",
      Subtype: "Link",
      Rect: rectPts,
      Border: [0, 0, borderWidth || 0],
      Dest: dest(targetOrigPage1),
    });
    const annotRef = context.register(annotDict);
    const existing = page.node.Annots();
    if (existing) existing.push(annotRef);
    else page.node.set(PDFName.of("Annots"), context.obj([annotRef]));
  }

  function cssRectToPts(r, pageHeightPts) {
    const x1 = r.x * CSS_TO_PT;
    const x2 = (r.x + r.width) * CSS_TO_PT;
    const y2 = pageHeightPts - r.y * CSS_TO_PT;
    const y1 = pageHeightPts - (r.y + r.height) * CSS_TO_PT;
    return [x1, y1, x2, y2];
  }

  // 3a) página de índice: cada entrada -> destino
  const indiceFinalPage = getFinalPage(1 /*placeholder, corrigido abaixo*/);
  const indiceFinalPageObj = mainDoc.getPage(1);
  const { height: indicePageHeightPts } = indiceFinalPageObj.getSize();

  function destRectAnnot(origPage1ForDest, cssRect) {
    const page = indiceFinalPageObj;
    const annotDict = context.obj({
      Type: "Annot",
      Subtype: "Link",
      Rect: cssRectToPts(cssRect, indicePageHeightPts),
      Border: [0, 0, 0],
      Dest: dest(origPage1ForDest),
    });
    const annotRef = context.register(annotDict);
    const existing = page.node.Annots();
    if (existing) existing.push(annotRef);
    else page.node.set(PDFName.of("Annots"), context.obj([annotRef]));
  }

  const parte1Group = pageMap.groupInfo.find((g) => g.kind === "parte" && /Parte 1/.test(g.label));
  const parte2Group = pageMap.groupInfo.find((g) => g.kind === "parte" && /Parte 2/.test(g.label));
  destRectAnnot(parte1Group.start, indiceRects.entries["idx-fixo-0"]);
  destRectAnnot(parte2Group.start, indiceRects.entries["idx-fixo-1"]);
  MESES.forEach((m) => {
    const g = pageMap.groupInfo.find((gg) => gg.kind === "mes" && gg.label === m);
    destRectAnnot(g.capaPage, indiceRects.entries["idx-mes-" + m]);
  });
  console.log("Links do índice adicionados.");

  // 3b) "Voltar ao Índice" + aba do mês em cada página de conteúdo
  // zona segura: borda externa (par=esquerda, impar=direita), centrada verticalmente.
  // empilha 2 selos pequenos (índice acima do centro, aba do mês abaixo), each ~9mm alto.
  const TAB_W = 7 * (72 / 25.4); // 7mm em pt
  const TAB_H = 9 * (72 / 25.4); // 9mm em pt
  const GAP = 2 * (72 / 25.4);

  function stampLinkTab(origPage1, label, color, slot, targetOrigPage1) {
    const page = getFinalPage(origPage1);
    const { width: pw, height: ph } = page.getSize();
    const side = parimparOf(origPage1); // "par" => esquerda é a borda externa; "impar" => direita
    const isPar = side === "par";
    const marginZonePt = 6 * (72 / 25.4); // dentro dos 6mm de margem externa (--mx), sem invadir sangria
    const x = isPar ? marginZonePt - TAB_W - 1 : pw - marginZonePt + 1;
    const yCenter = ph / 2;
    const y = slot === "top" ? yCenter + GAP / 2 : yCenter - GAP / 2 - TAB_H;

    page.drawRectangle({ x, y, width: TAB_W, height: TAB_H, color, opacity: 0.85, borderWidth: 0 });
    page.drawText(label, {
      x: x + TAB_W / 2 - font.widthOfTextAtSize(label, 5.2) / 2,
      y: y + TAB_H / 2 - 1.8,
      size: 5.2,
      font,
      color: rgb(1, 1, 1),
    });

    const annotDict = context.obj({
      Type: "Annot",
      Subtype: "Link",
      Rect: [x, y, x + TAB_W, y + TAB_H],
      Border: [0, 0, 0],
      Dest: dest(targetOrigPage1),
    });
    const annotRef = context.register(annotDict);
    const existing = page.node.Annots();
    if (existing) existing.push(annotRef);
    else page.node.set(PDFName.of("Annots"), context.obj([annotRef]));
  }

  const INDICE_ORIG_PAGE = 1; // usamos a própria capa como alvo "voltar" não; o destino real é a pág. de índice
  function stampVoltarIndice(origPage1) {
    // "voltar ao índice" aponta para a página de índice recém-inserida (posição final 2)
    const page = getFinalPage(origPage1);
    const { width: pw, height: ph } = page.getSize();
    const side = parimparOf(origPage1);
    const isPar = side === "par";
    const marginZonePt = 6 * (72 / 25.4);
    const x = isPar ? marginZonePt - TAB_W - 1 : pw - marginZonePt + 1;
    const yCenter = ph / 2;
    const y = yCenter + GAP / 2;
    page.drawRectangle({ x, y, width: TAB_W, height: TAB_H, color: rgb(0.45, 0.15, 0.2), opacity: 0.85 });
    const label = "IDX";
    page.drawText(label, {
      x: x + TAB_W / 2 - font.widthOfTextAtSize(label, 5.2) / 2,
      y: y + TAB_H / 2 - 1.8,
      size: 5.2,
      font,
      color: rgb(1, 1, 1),
    });
    const annotDict = context.obj({
      Type: "Annot",
      Subtype: "Link",
      Rect: [x, y, x + TAB_W, y + TAB_H],
      Border: [0, 0, 0],
      Dest: context.obj([indiceFinalPageObj.ref, PDFName.of("Fit")]),
    });
    const annotRef = context.register(annotDict);
    const existing = page.node.Annots();
    if (existing) existing.push(annotRef);
    else page.node.set(PDFName.of("Annots"), context.obj([annotRef]));
  }

  let stampedVoltar = 0, stampedMes = 0, stampedCal = 0, stampedNav = 0;
  pageMap.groupInfo.forEach((g) => {
    if (g.kind === "cover") return; // capa principal: sem selos (bookend)
    const lastItem = g.items[g.items.length - 1];
    for (let p = g.start; p <= g.end; p++) {
      const isContracapa = lastItem.titulo === "Contracapa" && p === lastItem.start;
      if (isContracapa) continue; // contracapa: sem selos (bookend)
      stampVoltarIndice(p);
      stampedVoltar++;
      if (g.kind === "mes" && p !== g.capaPage) {
        const idx = MESES.indexOf(g.label);
        stampLinkTab(p, ABREV[g.label], ACCENTS[idx % 4], "bottom", g.capaPage);
        stampedMes++;
      }
    }
  });
  console.log("Selos 'Voltar ao Índice':", stampedVoltar, "| Abas de mês:", stampedMes);

  // 3c) calendário <-> semanas do mês + navegação entre meses (nas capas)
  const mesGroups = pageMap.groupInfo.filter((g) => g.kind === "mes");
  mesGroups.forEach((g, gi) => {
    if (g.calendarioPage && g.primeiraSemanaPage) {
      const calPage = getFinalPage(g.calendarioPage);
      const { width: pw } = calPage.getSize();
      const label = "Semanas >";
      const tw = font.widthOfTextAtSize(label, 7);
      const x = pw / 2 - tw / 2;
      const y = 8 * (72 / 25.4);
      calPage.drawText(label, { x, y, size: 7, font, color: rgb(0.45, 0.15, 0.2) });
      const annotDict = context.obj({
        Type: "Annot", Subtype: "Link",
        Rect: [x - 2, y - 2, x + tw + 2, y + 9],
        Border: [0, 0, 0], Dest: dest(g.primeiraSemanaPage),
      });
      const annotRef = context.register(annotDict);
      const existing = calPage.node.Annots();
      if (existing) existing.push(annotRef); else calPage.node.set(PDFName.of("Annots"), context.obj([annotRef]));
      stampedCal++;
    }
    // link "Calendário" em cada página de semana (item titulo /^Semana de /) do mês, na página impar do par
    const semanaItems = g.items.filter((it) => /^Semana de /.test(it.titulo));
    semanaItems.forEach((it) => {
      for (let p = it.start; p <= it.end; p++) {
        if (parimparOf(p) !== "impar") continue;
        if (!g.calendarioPage) continue;
        const wpage = getFinalPage(p);
        const { width: pw } = wpage.getSize();
        const label = "< Calendário";
        const tw = font.widthOfTextAtSize(label, 6.5);
        const x = pw / 2 - tw / 2;
        const y = 8 * (72 / 25.4);
        wpage.drawText(label, { x, y, size: 6.5, font, color: rgb(0.45, 0.15, 0.2) });
        const annotDict = context.obj({
          Type: "Annot", Subtype: "Link",
          Rect: [x - 2, y - 2, x + tw + 2, y + 8.5],
          Border: [0, 0, 0], Dest: dest(g.calendarioPage),
        });
        const annotRef = context.register(annotDict);
        const existing = wpage.node.Annots();
        if (existing) existing.push(annotRef); else wpage.node.set(PDFName.of("Annots"), context.obj([annotRef]));
        stampedCal++;
      }
    });

    // navegação entre meses, na capa — posicionada nos 2 cantos SEM paisley
    // (capaMes usa paisley nos cantos superior-esquerdo e inferior-direito;
    // os cantos inferior-esquerdo e superior-direito ficam livres e são usados aqui,
    // com cor vinho sólida para garantir legibilidade sobre o fundo bege claro).
    const capaPage = getFinalPage(g.capaPage);
    const { width: pw, height: ph } = capaPage.getSize();
    const prevG = gi > 0 ? mesGroups[gi - 1] : null;
    const nextG = gi < mesGroups.length - 1 ? mesGroups[gi + 1] : null;
    const navCor = rgb(0.45, 0.15, 0.2);
    if (prevG) {
      const label = "< " + prevG.label;
      const tw = font.widthOfTextAtSize(label, 7);
      const x = 14 * (72 / 25.4);
      const y = 10 * (72 / 25.4); // canto inferior-esquerdo, livre de paisley
      capaPage.drawText(label, { x, y, size: 7, font, color: navCor });
      const annotDict = context.obj({ Type: "Annot", Subtype: "Link", Rect: [x - 2, y - 2, x + tw + 2, y + 8], Border: [0, 0, 0], Dest: dest(prevG.capaPage) });
      const annotRef = context.register(annotDict);
      const existing = capaPage.node.Annots();
      if (existing) existing.push(annotRef); else capaPage.node.set(PDFName.of("Annots"), context.obj([annotRef]));
      stampedNav++;
    }
    if (nextG) {
      const label = nextG.label + " >";
      const tw = font.widthOfTextAtSize(label, 7);
      const x = pw - 14 * (72 / 25.4) - tw;
      const y = ph - 18 * (72 / 25.4); // canto superior-direito, livre de paisley
      capaPage.drawText(label, { x, y, size: 7, font, color: navCor });
      const annotDict = context.obj({ Type: "Annot", Subtype: "Link", Rect: [x - 2, y - 2, x + tw + 2, y + 8], Border: [0, 0, 0], Dest: dest(nextG.capaPage) });
      const annotRef = context.register(annotDict);
      const existing = capaPage.node.Annots();
      if (existing) existing.push(annotRef); else capaPage.node.set(PDFName.of("Annots"), context.obj([annotRef]));
      stampedNav++;
    }
  });
  console.log("Links calendário<->semanas:", stampedCal, "| Navegação entre meses:", stampedNav);

  const outBytes = await mainDoc.save();
  fs.writeFileSync(OUT_PDF, outBytes);
  console.log("PDF tablet gerado em:", OUT_PDF, "-", mainDoc.getPageCount(), "páginas");
}

main().catch((err) => { console.error(err); process.exit(1); });
