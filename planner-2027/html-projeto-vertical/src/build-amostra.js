// Gera amostra.html — as 9 páginas de amostra do NOVO FORMATO VERTICAL, para
// aprovação da Eduarda antes de replicar a reformulação para o planner inteiro.
// Preserva: paleta, tipografia, conteúdo e identidade já aprovados. Novo: proporção
// vertical (0,695:1, igual à referência), chrome de navegação integrado à página
// (abas dos 12 meses + atalhos de categoria) e redesenho de calendário/semana.
"use strict";
const fs = require("fs");
const path = require("path");

const ANO = 2027;
function addDias(d, n) { const r = new Date(d); r.setDate(r.getDate() + n); return r; }
function ymd(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
const FERIADOS = {};
[[0, 1, "Confraternização Universal"]].forEach(([m, d, nome]) => { FERIADOS[ymd(new Date(ANO, m, d))] = nome; });

const DIAS_SEMANA = ["SEGUNDA", "TERÇA", "QUARTA", "QUINTA", "SEXTA", "SÁBADO", "DOMINGO"];
const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
const CICLO4 = ["var(--vinho)", "var(--laranja)", "var(--verde)", "var(--rosa)"];

let fieldSeq = 0;
function campo(styleExtra = "", placeholder = "") {
  fieldSeq++;
  return `<input type="text" class="campo campo-input" data-field="a${fieldSeq}" style="${styleExtra}" ${placeholder ? `placeholder="${placeholder}"` : ""}>`;
}
function campoArea(styleExtra = "") {
  fieldSeq++;
  return `<textarea class="campo campo-input" data-field="a${fieldSeq}" style="${styleExtra}"></textarea>`;
}
function ornamento(src, style) { return `<img class="orn" src="assets/ornamentos/${src}" style="${style}">`; }
function quadroIndicador(label, cor, bg = "#F5EBDD", placeholder = "") {
  return `<div style="background:${bg}; border-radius:2.5mm; padding:1.8mm 2mm; display:flex; flex-direction:column; align-items:center; text-align:center;">
    <div class="legenda" style="opacity:.65; margin-bottom:1mm; font-size:2.4mm;">${label}</div>
    ${campo("display:block; width:100%; height:5mm; text-align:center; font-family:'Montserrat',sans-serif; font-size:4mm; font-weight:800; border:none; border-bottom:.4mm solid " + cor + ";", placeholder)}
  </div>`;
}

// ---------- chrome de navegação integrado (faixa superior + aba lateral) ----------
const CATEGORIAS = [
  { id: "vida", label: "Vida pessoal" },
  { id: "gestao", label: "Gestão escolar" },
  { id: "financeiro", label: "Financeiro" },
  { id: "extras", label: "Extras" },
  { id: "adesivos", label: "Adesivos" },
];
function navChrome(mesAtivoIdx, categoriaAtivaId) {
  const topo = `<div class="nav-topo">
    <a class="inicio" href="#capa-principal" title="Início">⌂</a>
    ${CATEGORIAS.map(c => `<a href="#${c.id}" class="${c.id === categoriaAtivaId ? "ativo" : ""}">${c.label}</a>`).join("")}
  </div>`;
  const lateral = `<div class="nav-lateral">
    <div class="ano">27</div>
    ${MESES.map((m, i) => `<a class="mes ${i === mesAtivoIdx ? "ativa" : "inativa"}" href="${i === 0 ? "#capa-janeiro" : "#"}" title="${i === mesAtivoIdx ? m : m + " (ainda não construído nesta amostra)"}">${m.slice(0, 3).toUpperCase()}</a>`).join("")}
  </div>`;
  return `<div class="nav-pagina">${topo}${lateral}</div>`;
}
function pag(id, inner, cls = "com-chrome", mesAtivoIdx = 0, categoriaAtivaId = "", estiloExtra = "") {
  return `<section id="${id}" class="pagina ${cls}"${estiloExtra ? ` style="${estiloExtra}"` : ""}>${cls.includes("com-chrome") ? navChrome(mesAtivoIdx, categoriaAtivaId) : ""}${inner}</section>`;
}

const paginas = [];

// ============================================================
// 1 — CAPA PRINCIPAL (vertical, sem chrome, composição 100% artística)
// Reconstruída a partir dos mesmos 4 ornamentos de canto (não é a imagem
// achatada original, que tem proporção 1,166:1 — esticá-la distorceria a
// composição). Mesmo texto, mesmas cores, mesma tipografia.
// ============================================================
paginas.push(pag("capa-principal", `
  <div style="position:relative; width:100%; height:100%; background:var(--bege);">
    ${ornamento("canto_superior_esquerdo.png", "top:3mm; left:3mm; width:108mm; z-index:1;")}
    ${ornamento("canto_superior_direito.png", "top:3mm; right:3mm; width:108mm; z-index:1;")}
    ${ornamento("canto_inferior_esquerdo.png", "bottom:3mm; left:3mm; width:102mm; z-index:1;")}
    ${ornamento("canto_inferior_direito.png", "bottom:3mm; right:3mm; width:102mm; z-index:1;")}
    <div style="position:absolute; inset:0; z-index:2; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:0 12mm;">
      <div style="font-family:'Montserrat',sans-serif; font-weight:700; font-size:6mm; letter-spacing:3mm; color:var(--rosa);">2027</div>
      <div style="font-family:'Montserrat',sans-serif; font-weight:800; font-size:10mm; line-height:1.3; color:var(--verde); margin-top:10mm; max-width:150mm;">É justo que muito custe o que muito vale.</div>
      <div class="assinatura" style="margin-top:9mm; font-size:4mm;">@nasaladadiretora</div>
    </div>
  </div>
`, "pagina sem-chrome"));

// ============================================================
// 2 — CAPA DE JANEIRO (vertical, com chrome)
// ============================================================
paginas.push(pag("capa-janeiro", `
  ${ornamento("canto_superior_esquerdo.png", "top:9mm; left:3mm; width:48mm; z-index:1;")}
  ${ornamento("canto_inferior_direito.png", "bottom:3mm; right:3mm; width:52mm; z-index:1;")}
  <div style="position:relative; z-index:2; display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; text-align:center;">
    <div style="font-family:'Montserrat',sans-serif; font-weight:800; font-size:24mm; line-height:.85; letter-spacing:-1mm; text-transform:lowercase; color:var(--laranja);">janeiro.</div>
    <div style="font-family:'Montserrat',sans-serif; font-weight:800; font-size:4.6mm; letter-spacing:.2mm; text-transform:uppercase; color:var(--rosa); margin:6mm 0 4mm;">o ano começa com você</div>
    <p style="font-family:'Montserrat',sans-serif; font-weight:500; font-style:italic; font-size:4mm; line-height:1.4; color:var(--tinta); opacity:.85; max-width:120mm;">Ano novo, página em branco e uma diretora pronta para escrever a sua melhor versão — dentro e fora da escola.</p>
  </div>
`, "pagina com-chrome", 0, "", "background:var(--bege);"));

// ============================================================
// 3 — CALENDÁRIO DE JANEIRO (vertical) — inspirado na referência: cabeçalho
// compacto, 7 colunas rigorosamente iguais, semana começando segunda,
// numeração lateral das semanas, datas em etiqueta circular, feriados
// discretos, quadrantes amplos, sem predominância de uma única cor.
// ============================================================
function construirCalendarioJaneiroInner() {
  const ano = ANO, mes = 0;
  const primeiro = new Date(ano, mes, 1), ultimo = new Date(ano, mes + 1, 0);
  let inicio = new Date(primeiro); inicio.setDate(inicio.getDate() - ((inicio.getDay() + 6) % 7));
  let fim = new Date(ultimo); fim.setDate(fim.getDate() + ((7 - ((fim.getDay() + 6) % 7 + 1)) % 7));
  const dias = []; for (let d = new Date(inicio); d <= fim; d.setDate(d.getDate() + 1)) dias.push(new Date(d));
  const semanas = dias.length / 7;

  const header = `<div style="display:flex; gap:.4mm; margin-bottom:1mm;">
    <div style="flex:0 0 9mm;"></div>
    ${DIAS_SEMANA.map(d => `<div class="legenda" style="flex:1; text-align:center; font-size:2.3mm;">${d.slice(0, 3)}</div>`).join("")}
  </div>`;

  let linhasHtml = "";
  for (let s = 0; s < semanas; s++) {
    const semanaDias = dias.slice(s * 7, s * 7 + 7);
    const primeiraDoAno = Math.ceil((((semanaDias[0] - new Date(ano, 0, 1)) / 86400000) + new Date(ano, 0, 1).getDay() + 1) / 7);
    linhasHtml += `<div style="display:flex; gap:.4mm; flex:1; min-height:0;">
      <div style="flex:0 0 9mm; display:flex; align-items:center; justify-content:center;"><span class="legenda" style="writing-mode:vertical-rl; opacity:.45; font-size:2.1mm;">SEMANA ${String(primeiraDoAno).padStart(2, "0")}</span></div>
      ${semanaDias.map(d => {
        const foraDoMes = d.getMonth() !== mes;
        const feriado = FERIADOS[ymd(d)];
        return `<div style="flex:1; min-width:0; background:#fff; border:.25mm solid var(--linha); display:flex; flex-direction:column; padding:1.2mm 1.6mm; overflow:hidden;">
          <div style="display:flex; align-items:center; justify-content:center; width:5.2mm; height:5.2mm; border-radius:50%; background:${foraDoMes ? "transparent" : "var(--bege)"}; font-family:'Montserrat',sans-serif; font-weight:800; font-size:2.6mm; color:${foraDoMes ? "var(--linha)" : "var(--laranja)"}; flex:none;">${d.getDate()}</div>
          ${feriado ? `<div class="feriado-label" style="font-size:1.9mm; margin-top:.3mm;">${feriado}</div>` : ""}
          ${campoArea("flex:1; min-height:0; margin-top:.5mm; width:100%; font-size:2.5mm; line-height:1.25; border-bottom:none;")}
        </div>`;
      }).join("")}
    </div>`;
  }

  const notas = `<div style="flex:none; margin-top:2.4mm;">
    <div class="legenda" style="color:var(--verde); margin-bottom:1.2mm;">Anotações do mês</div>
    ${[1, 2].map(() => `<div class="campo" style="margin-bottom:1.6mm;"></div>`).join("")}
  </div>`;

  return `<div style="display:flex; flex-direction:column; height:100%;">
      <div style="display:flex; align-items:baseline; justify-content:space-between; margin-bottom:2mm; flex:none;">
        <div><div class="eyebrow" style="margin-bottom:0;">Calendário de</div><div class="h1" style="color:var(--laranja); font-size:7.5mm;">Janeiro</div></div>
        <div class="legenda" style="opacity:.55;">segunda a domingo</div>
      </div>
      ${header}
      <div style="flex:1; min-height:0; display:flex; flex-direction:column; gap:.4mm;">${linhasHtml}</div>
      ${notas}
    </div>`;
}
paginas.push(pag("calendario-janeiro", construirCalendarioJaneiroInner(), "pagina com-chrome", 0, "gestao"));

// ============================================================
// 4 — PLANEJAMENTO SEMANAL (2 páginas) — faixas HORIZONTAIS por dia (não mais
// colunas verticais), cada uma dividida em 3 áreas de escrita: manhã/tarde/noite.
// Página esquerda: segunda a quinta. Página direita: sexta, sábado, domingo +
// organização da semana.
// ============================================================
(function () {
  const segunda = new Date(ANO, 0, 4); // 04/jan/2027 — primeira semana completa
  const datas = []; for (let i = 0; i < 7; i++) datas.push(addDias(segunda, i));

  function faixaDia(d) {
    const feriado = FERIADOS[ymd(d)];
    const diaIdx = (d.getDay() + 6) % 7;
    const cor = CICLO4[diaIdx % 4];
    return `<div style="flex:1; min-height:0; display:flex; border-bottom:.3mm solid var(--linha); padding:2.5mm 0;">
      <div style="flex:0 0 22mm; padding-right:2mm;">
        <div class="legenda" style="color:${cor};">${DIAS_SEMANA[diaIdx]}</div>
        <div style="font-family:'Montserrat',sans-serif; font-weight:800; font-size:6mm; color:var(--tinta);">${String(d.getDate()).padStart(2, "0")}</div>
        ${feriado ? `<div class="feriado-label">${feriado}</div>` : ""}
      </div>
      <div style="flex:1; min-width:0; display:flex; gap:2.5mm;">
        ${["manhã", "tarde", "noite"].map(p => `<div style="flex:1; min-width:0; display:flex; flex-direction:column;">
          <div class="legenda" style="opacity:.5; font-size:2mm; margin-bottom:1mm; flex:none;">${p}</div>
          <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">
            ${[0, 1, 2].map(() => campo("display:block; width:100%; height:auto; flex:1; border-bottom-color:var(--cinza-claro);")).join("")}
          </div>
        </div>`).join("")}
      </div>
    </div>`;
  }

  const esquerda = pag("semana-04jan-esq", `
    <div style="display:flex; flex-direction:column; height:100%;">
      <div class="h2" style="color:var(--rosa); font-style:italic; font-weight:700; margin-bottom:2.5mm; flex:none;">Semana de 04 a 10 de janeiro</div>
      <div style="flex:1; min-height:0; display:flex; flex-direction:column;">${datas.slice(0, 4).map(faixaDia).join("")}</div>
    </div>
  `, "pagina com-chrome", 0, "gestao");

  const organizacaoSemana = `<div style="flex:1; min-height:0; display:flex; flex-direction:column; margin-top:3mm;">
    <div class="h2" style="color:var(--rosa); font-style:italic; font-weight:700; margin-bottom:3mm; flex:none;">Organização da semana</div>
    <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">
      <div style="flex:1; min-height:0; display:flex; flex-direction:column;"><div class="legenda" style="color:var(--rosa); margin-bottom:1.4mm; flex:none;">Prioridades</div><div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1, 2, 3].map(() => campo("display:block; width:100%; height:auto; flex:1; border-bottom-color:var(--cinza-claro);")).join("")}</div></div>
      <div style="flex:1; min-height:0; display:flex; flex-direction:column; margin-top:3mm;"><div class="legenda" style="color:var(--rosa); margin-bottom:1.4mm; flex:none;">Delegações</div><div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1, 2, 3].map(() => campo("display:block; width:100%; height:auto; flex:1; border-bottom-color:var(--cinza-claro);")).join("")}</div></div>
      <div style="flex:1; min-height:0; display:flex; flex-direction:column; margin-top:3mm;"><div class="legenda" style="color:var(--rosa); margin-bottom:1.4mm; flex:none;">Pendências</div><div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1, 2, 3].map(() => campo("display:block; width:100%; height:auto; flex:1; border-bottom-color:var(--cinza-claro);")).join("")}</div></div>
    </div>
    <p class="epigrafe" style="font-size:3.2mm; opacity:.75; margin-top:3mm; flex:none;">A primeira semana de um novo ciclo não precisa ser perfeita — precisa ser real.</p>
  </div>`;

  const direita = pag("semana-04jan-dir", `
    <div style="display:flex; flex-direction:column; height:100%;">
      <div style="flex:0 0 58%; min-height:0; display:flex; flex-direction:column;">${datas.slice(4, 7).map(faixaDia).join("")}</div>
      ${organizacaoSemana}
    </div>
  `, "pagina com-chrome", 0, "gestao");

  paginas.push(`<div class="dupla">${esquerda}${direita}</div>`);
})();

// ============================================================
// 5 — MEUS NÚMEROS, MINHAS DECISÕES (vertical) — mesmo conteúdo, aproveitando
// a altura adicional para ampliar os espaços e a legibilidade.
// ============================================================
(function () {
  const campoFin2 = (cls, extra = "") => { fieldSeq++; return `<input type="text" class="campo campo-input ${cls}" data-field="a${fieldSeq}" style="width:28mm; height:auto; text-align:right; ${extra}" placeholder="R$">`; };
  const campoNum = (cls, extra = "") => { fieldSeq++; return `<input type="text" class="campo campo-input ${cls}" data-field="a${fieldSeq}" style="width:20mm; height:auto; text-align:right; ${extra}">`; };
  const linhaFin = (label, cls) => `<div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:2.2mm;"><span class="corpo-medium" style="font-size:3.6mm;">${label}</span>${campoFin2(cls)}</div>`;
  const linhaAluno = (label, cls) => `<div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:2.2mm;"><span class="corpo-medium" style="font-size:3.6mm;">${label}</span>${campoNum(cls)}</div>`;
  const indicadorCalc = (label, cor, bgClara) => `<div style="flex:1; display:flex; flex-direction:column; align-items:center;">
    <div class="legenda" style="color:${cor}; margin-bottom:2.4mm; text-align:center;">${label}</div>
    <div style="width:28mm; height:28mm; border-radius:50%; border:.9mm solid ${cor}; background:${bgClara}; display:flex; align-items:center; justify-content:center;">
      <output style="font-family:'Montserrat',sans-serif; font-weight:800; font-size:4.6mm; color:${cor};">—</output>
    </div>
  </div>`;
  const quadroReflexao = (label, cor) => `<div style="flex:1; background:#fff; border-left:1mm solid ${cor}; padding:1mm 0 1mm 3.6mm; display:flex; flex-direction:column;"><p class="corpo-medium" style="color:${cor}; margin-bottom:2mm; font-size:3.6mm; flex:none;">${label}</p>${campo("display:block; width:100%; height:6mm; margin-bottom:1.6mm; background:transparent;")}${campo("display:block; width:100%; height:6mm; background:transparent;")}</div>`;

  paginas.push(pag("meus-numeros", `
    <div style="display:flex; flex-direction:column; height:100%;">
      <div class="titulo-secao" style="color:var(--laranja); font-size:6.6mm; margin-bottom:1.4mm; flex:none;">Meus números,<br>minhas decisões</div>
      <p class="corpo" style="margin-bottom:3.4mm; font-size:3.6mm; flex:none;">Acompanhamento financeiro e de matrículas de janeiro.</p>
      <div style="display:flex; gap:5mm; flex:none; margin-bottom:4mm;">
        ${indicadorCalc("Resultado do mês", "var(--verde)", "#E2EDEB")}
        ${indicadorCalc("Saldo final", "var(--laranja)", "#FDEDDF")}
      </div>
      <div style="background:#fff; border-top:.6mm solid var(--verde); padding:4mm 1mm 0; flex:none; margin-bottom:5mm;">
        <div class="legenda" style="color:var(--verde); font-weight:500; margin-bottom:2.2mm;">Acompanhamento financeiro</div>
        ${linhaFin("Saldo inicial", "fin-si")}${linhaFin("Receita prevista", "fin-rp")}${linhaFin("Receita realizada", "fin-rr")}${linhaFin("Despesas previstas", "fin-dp")}${linhaFin("Despesas realizadas", "fin-dr")}${linhaFin("Valores em aberto", "fin-va")}
      </div>
      <div style="background:#fff; border-top:.6mm solid var(--rosa); padding:4mm 1mm 0; flex:none; margin-bottom:5mm;">
        <div class="legenda" style="color:var(--rosa); font-weight:500; margin-bottom:2.2mm;">Acompanhamento de alunos</div>
        ${linhaAluno("Alunos no início do mês", "al-i")}${linhaAluno("Meta de novas matrículas", "al-m")}${linhaAluno("Novas matrículas realizadas", "al-r")}${linhaAluno("Cancelamentos", "al-c")}${linhaAluno("Alunos no final do mês", "al-f")}
        <div style="display:flex; justify-content:space-between; align-items:baseline;"><span class="corpo-medium" style="font-size:3.6mm;">Taxa de ocupação</span><output style="font-weight:700; color:var(--rosa); font-size:4.2mm;">—</output></div>
      </div>
      <div style="display:flex; gap:5mm; flex:1; min-height:0;">
        ${quadroReflexao("O que preciso antecipar neste mês?", "var(--coral)")}
        ${quadroReflexao("O que não precisa depender só de mim?", "var(--rosa)")}
      </div>
    </div>
  `, "pagina com-chrome", 0, "financeiro"));
})();

// ============================================================
// 6 — QUEM SOU E QUEM DESEJO SER (vertical)
// ============================================================
paginas.push(pag("quem-sou", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="color:var(--rosa); font-size:6mm; white-space:nowrap; margin-bottom:3.2mm; flex:none;">Quem sou e quem desejo ser?</div>
    <p class="corpo" style="margin-bottom:4mm; flex:none;">Você já parou para pensar em quem está se tornando enquanto constrói tudo aquilo que deseja? Mais do que alcançar resultados, crescer também significa reconhecer nossas qualidades, enfrentar nossos limites e escolher conscientemente a pessoa que queremos ser.</p>
    <div style="background:#fff; border-left:1.4mm solid var(--laranja); border-radius:2mm; padding:4.5mm 5mm; flex:none; margin-bottom:4mm;">
      <p class="h2" style="color:var(--laranja); margin-bottom:3mm;">A mulher que sou hoje</p>
      <p class="corpo-medium" style="margin-bottom:2mm;">Três qualidades que reconheço em mim:</p>
      ${[1, 2, 3].map(n => `<div style="display:flex; align-items:baseline; gap:2.4mm; margin-bottom:2mm;"><span class="legenda" style="color:var(--coral); flex:none;">0${n}</span>${campo("flex:1; height:6mm; background:transparent;")}</div>`).join("")}
      <p class="corpo-medium" style="margin:3mm 0 1.6mm;">Uma característica que desejo desenvolver:</p>
      ${campo("display:block; width:100%; height:6mm; background:transparent;")}
      <p class="corpo-medium" style="margin:3mm 0 1.6mm;">Algo em mim de que tenho orgulho:</p>
      ${campo("display:block; width:100%; height:6mm; background:transparent;")}
    </div>
    <div style="background:#fff; border-left:1.4mm solid var(--verde); border-radius:2mm; padding:4.5mm 5mm; flex:1; min-height:0; display:flex; flex-direction:column;">
      <p class="h2" style="color:var(--verde); margin-bottom:3mm; flex:none;">A mulher que desejo ser</p>
      <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">
        ${["Quero ser mais…", "Quero aprender a…", "Quero ter coragem para…", "Quero parar de…"].map((l, i) => `<div><p class="corpo-medium" style="margin-bottom:1.6mm; color:${["var(--rosa)", "var(--laranja)", "var(--coral)", "var(--verde)"][i]};">${l}</p>${campo("display:block; width:100%; height:6mm; background:transparent;")}</div>`).join("")}
      </div>
    </div>
    <p class="epigrafe" style="text-align:center; background:#F8E3EF; color:var(--rosa); border-radius:3mm; padding:3.4mm 5mm; margin-top:4mm; flex:none;">Que minhas conquistas não me afastem da pessoa que desejo ser.</p>
  </div>
`, "pagina com-chrome", 0, "vida"));

// ============================================================
// 7 — FECHAMENTO DE JANEIRO (2 páginas)
// ============================================================
(function () {
  const quadro = (cor, corClara, titulo, nLinhas) => `<div style="flex:1; background:${corClara}; border-radius:3mm; padding:3.4mm 3.8mm; display:flex; flex-direction:column;"><p class="corpo-medium" style="color:${cor}; margin-bottom:2mm; font-size:3.6mm; flex:none;">${titulo}</p><div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[...Array(nLinhas)].map(() => campo("display:block; width:100%; height:6mm; background:transparent;")).join("")}</div></div>`;

  const pA = pag("fechamento-jan-a", `
    <div style="display:flex; flex-direction:column; height:100%;">
      <div class="eyebrow" style="flex:none;">Antes de seguir, reconheça o caminho</div>
      <div class="h1" style="color:var(--verde); font-style:italic; font-weight:700; margin-bottom:3mm; flex:none;">Fechamento de janeiro</div>
      <div style="display:grid; grid-template-columns:1fr 1fr; grid-template-rows:minmax(0,1fr) minmax(0,1fr); gap:3.4mm; flex:1; min-height:0; margin-bottom:4mm;">
        ${quadro("var(--verde)", "#E2EDEB", "Metas alcançadas", 3)}
        ${quadro("var(--rosa)", "#F8E3EF", "Metas não alcançadas", 3)}
        ${quadro("var(--laranja)", "#FDEDDF", "Principais resultados", 3)}
        ${quadro("var(--vinho)", "#F4E6EE", "Dificuldades enfrentadas", 3)}
      </div>
      <div style="background:var(--bege); border-radius:3mm; padding:3.4mm 4mm; flex:none;">
        <p class="corpo-medium" style="color:var(--laranja); margin-bottom:2mm;">Pendências</p>
        ${[0, 1, 2].map(() => campo("display:block; width:100%; margin-bottom:2mm; background:transparent;")).join("")}
      </div>
    </div>
  `, "pagina com-chrome", 0, "gestao");

  const pB = pag("fechamento-jan-b", `
    <div style="display:flex; flex-direction:column; height:100%;">
      <div class="legenda" style="color:var(--rosa); margin-bottom:2.4mm; flex:none;">Minha vida</div>
      <div style="display:grid; grid-template-columns:1fr 1fr; grid-template-rows:minmax(0,1fr) minmax(0,1fr); gap:3.4mm; flex:1; min-height:0; margin-bottom:4mm;">
        ${quadro("var(--rosa)", "#F8E3EF", "Uma conquista da qual me orgulho", 3)}
        ${quadro("var(--laranja)", "#FDEDDF", "Um momento especial fora da escola", 3)}
        ${quadro("var(--verde)", "#E2EDEB", "O que consegui fazer por mim", 3)}
        ${quadro("var(--vinho)", "#F4E6EE", "O que não quero carregar adiante", 3)}
      </div>
      <div style="background:var(--bege); border-radius:3mm; padding:3.4mm 4mm; flex:none; margin-bottom:3mm;">
        <p class="corpo-medium" style="color:var(--rosa); margin-bottom:2mm;">Prioridades para fevereiro</p>
        ${[0, 1, 2].map(() => campo("display:block; width:100%; margin-bottom:2mm; background:transparent;")).join("")}
      </div>
      <p class="epigrafe" style="flex:none;">Nem todo progresso pode ser medido em números. Reconheça também aquilo que mudou em você.</p>
    </div>
  `, "pagina com-chrome", 0, "vida");

  paginas.push(`<div class="dupla">${pA}${pB}</div>`);
})();

// ============================================================
// 8 — CENTRAL DE ADESIVOS (mockup) — biblioteca aberta sobre uma página real,
// no novo chrome claro. Reaproveita a lógica já existente de stickers.js
// (categorias, arrastar/redimensionar/girar/duplicar/excluir), só com a
// identidade visual clara/delicada deste novo formato.
// ============================================================
paginas.push(pag("central-adesivos", `
  <div style="position:absolute; inset:0; opacity:.5; pointer-events:none;">${pag("calendario-janeiro-fundo", construirCalendarioJaneiroInner(), "pagina com-chrome")}</div>
  <div style="position:absolute; top:calc(var(--sangria) + var(--nav-topo-h) + 4mm); right:calc(var(--sangria) + var(--nav-lateral-w) + 4mm); bottom:14mm; width:62mm; background:#fff; border:.3mm solid var(--linha); border-radius:4mm; box-shadow:0 2mm 6mm rgba(0,0,0,.15); display:flex; flex-direction:column; padding:4mm;">
    <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:3mm;">
      <div class="h2" style="color:var(--rosa); font-size:4mm;">Meus adesivos</div>
      <div style="width:6mm; height:6mm; border-radius:50%; background:var(--bege); display:flex; align-items:center; justify-content:center; font-weight:800; color:var(--rosa);">×</div>
    </div>
    <div style="display:flex; flex-wrap:wrap; gap:1.4mm; margin-bottom:3mm;">
      ${["Gestão", "Financeiro", "Pessoal", "Organização", "Ilustrados", "Funcionais", "Frases"].map((c, i) => `<div style="padding:1.2mm 2.4mm; border-radius:10mm; font-size:2.3mm; font-weight:700; text-transform:uppercase; letter-spacing:.2mm; background:${i === 0 ? "var(--rosa)" : "var(--bege)"}; color:${i === 0 ? "#fff" : "var(--tinta)"};">${c}</div>`).join("")}
    </div>
    <div style="flex:1; min-height:0; display:grid; grid-template-columns:repeat(3,1fr); gap:2mm; align-content:start;">
      ${["planejamento", "dia-de-pagamento", "autocuidado", "concluido", "xicara-de-cafe", "post-it", "reuniao-de-pais", "cafe", "hoje"].map(s => `<div style="aspect-ratio:1; background:var(--bege); border-radius:2.4mm; display:flex; align-items:center; justify-content:center; padding:2mm;"><img src="assets/stickers-mockup/${s}.png" style="max-width:100%; max-height:100%; object-fit:contain;"></div>`).join("")}
    </div>
  </div>
  <div style="position:absolute; top:40%; left:48%; width:18mm; transform:rotate(-8deg); filter:drop-shadow(0 1mm 2mm rgba(0,0,0,.25));">
    <img src="assets/stickers-mockup/planejamento.png" style="width:100%; display:block;">
  </div>
`, "pagina com-chrome", 0, "adesivos"));

// ============================================================
// índice mínimo (amostra) + montagem final
// ============================================================
const INDICE = [
  { id: "capa-principal", titulo: "Capa principal" },
  { id: "capa-janeiro", titulo: "Capa de janeiro" },
  { id: "calendario-janeiro", titulo: "Calendário de janeiro" },
  { id: "semana-04jan-esq", titulo: "Semana 04–10 jan. (1/2)" },
  { id: "semana-04jan-dir", titulo: "Semana 04–10 jan. (2/2)" },
  { id: "meus-numeros", titulo: "Meus números, minhas decisões" },
  { id: "quem-sou", titulo: "Quem sou e quem desejo ser" },
  { id: "fechamento-jan-a", titulo: "Fechamento de janeiro (1/2)" },
  { id: "fechamento-jan-b", titulo: "Fechamento de janeiro (2/2)" },
  { id: "central-adesivos", titulo: "Central de adesivos (mockup)" },
];

const corpo = paginas.join("\n");

const printHtml = `<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8"><title>Amostra — Planner vertical 2027</title>
<link rel="stylesheet" href="styles/tokens.css">
<link rel="stylesheet" href="styles/print.css">
<link rel="stylesheet" href="styles/nav-vertical.css">
</head>
<body>${corpo}</body>
</html>`;
fs.writeFileSync(path.join(__dirname, "..", "amostra.html"), printHtml, "utf8");

const siteHtml = `<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8"><title>Amostra — Planner vertical 2027</title>
<link rel="stylesheet" href="styles/tokens.css">
<link rel="stylesheet" href="styles/print.css">
<link rel="stylesheet" href="styles/nav-vertical.css">
<link rel="stylesheet" href="styles/app.css">
</head>
<body>
<div id="app">
  <button id="btn-expand" type="button" title="Mostrar menu">☰</button>
  <nav id="sidebar">
    <div id="sidebar-head">
      <div><div id="sidebar-title">Planner da Diretora<br>2027 · vertical</div><div id="sidebar-sub">amostra — 10 páginas</div></div>
      <button id="btn-collapse" type="button" title="Recolher menu">‹</button>
    </div>
    <div id="indice"></div>
    <div id="sidebar-foot">
      <div id="tools-menu">
        <button id="btn-export" type="button">Exportar preenchimento (.json)</button>
        <label id="btn-import">Importar preenchimento (.json)<input type="file" id="input-import" accept="application/json"></label>
        <button id="btn-print" type="button">Exportar / imprimir PDF</button>
      </div>
      <button id="btn-tools" type="button">⚙ Ferramentas</button>
    </div>
  </nav>
  <div id="scrim"></div>
  <div id="toolbar">
    <button id="btn-prev" type="button" title="Página anterior">‹</button>
    <span id="toolbar-label"></span>
    <button id="btn-next" type="button" title="Próxima página">›</button>
    <span class="sep"></span>
    <button id="btn-single" type="button" class="toggle">Página única</button>
    <button id="btn-spread" type="button" class="toggle">Dupla</button>
    <span class="sep"></span>
    <button id="btn-fit" type="button" class="toggle">Ajustar à tela</button>
    <button id="btn-zoom-out" type="button" title="Reduzir">−</button>
    <span id="zoom-label">100%</span>
    <button id="btn-zoom-in" type="button" title="Ampliar">+</button>
  </div>
  <main id="stage"><div id="stage-inner">
${corpo}
  </div></main>
</div>
<script type="application/json" id="indice-data">${JSON.stringify(INDICE)}</script>
<script src="styles/app.js"></script>
</body>
</html>`;
fs.writeFileSync(path.join(__dirname, "..", "amostra-site.html"), siteHtml, "utf8");

console.log(`OK — ${paginas.length} itens (${INDICE.length} páginas físicas no índice).`);
console.log(`Trim: 180x259mm (0,695:1) — artboard: 186x265mm.`);
