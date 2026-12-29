"use strict";
const fs = require("fs");
const path = require("path");
const srcPath = path.join(__dirname, "build.js");
const src = fs.readFileSync(srcPath, "utf8");
const m = src.match(/const INDICE = \[([\s\S]*?)\n\];/);
const INDICE = eval("[" + m[1] + "]");

const MESES = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];

// 1) agrupa exatamente como o app.js faz no site (capa sozinha, cada Parte fora dos
// meses, e um grupo novo sempre que o título bate com um nome de mês).
const groups = [];
let cur = null;
let phys = 0;
const itemPages = []; // { titulo, start, end (1-indexed, inclusivo), paginas }
INDICE.forEach((entry) => {
  const start = phys + 1;
  phys += entry.paginas;
  const end = phys;
  itemPages.push({ titulo: entry.titulo, start, end, paginas: entry.paginas });

  if (entry.parte === null) { groups.push({ kind: "cover", items: [itemPages.length - 1] }); cur = null; return; }
  if (MESES.indexOf(entry.titulo) !== -1) { cur = { kind: "mes", label: entry.titulo, items: [itemPages.length - 1] }; groups.push(cur); return; }
  if (cur && cur.kind === "mes") { cur.items.push(itemPages.length - 1); return; }
  if (!cur || cur.kind !== "parte" || cur.label !== entry.parte) { cur = { kind: "parte", label: entry.parte, items: [] }; groups.push(cur); }
  cur.items.push(itemPages.length - 1);
});

const totalPages = phys;

// 2) para cada grupo, calcula seu range de páginas físicas e metadados úteis.
const groupInfo = groups.map((g) => {
  const items = g.items.map((i) => itemPages[i]);
  const start = items[0].start;
  const end = items[items.length - 1].end;
  const capaItem = g.kind === "mes" ? items.find((it) => it.titulo === g.label) : null;
  const calendarioItem = g.kind === "mes" ? items.find((it) => /^Calend[aá]rio de /.test(it.titulo)) : null;
  const primeiraSemanaItem = g.kind === "mes" ? items.find((it) => /^Semana de /.test(it.titulo)) : null;
  return {
    kind: g.kind,
    label: g.label || (g.kind === "cover" ? itemPages[g.items[0]].titulo : null),
    start, end,
    capaPage: capaItem ? capaItem.start : start,
    calendarioPage: calendarioItem ? calendarioItem.start : null,
    primeiraSemanaPage: primeiraSemanaItem ? primeiraSemanaItem.start : null,
    items: items.map((it) => ({ titulo: it.titulo, start: it.start, end: it.end })),
  };
});

// 3) mapa página física -> grupo (índice do groupInfo), 1-indexado.
const pageToGroup = new Array(totalPages + 1).fill(-1);
groupInfo.forEach((g, gi) => { for (let p = g.start; p <= g.end; p++) pageToGroup[p] = gi; });

fs.writeFileSync(path.join(__dirname, "..", "tablet-page-map.json"), JSON.stringify({ totalPages, groupInfo, pageToGroup }, null, 1));
console.log("Total de páginas (antes de inserir o índice):", totalPages);
console.log("Total de grupos:", groupInfo.length);
groupInfo.forEach((g) => console.log(g.kind, g.label || "(capa)", "páginas", g.start + "-" + g.end, "| capa:", g.capaPage, "| calendário:", g.calendarioPage, "| 1a semana:", g.primeiraSemanaPage));
