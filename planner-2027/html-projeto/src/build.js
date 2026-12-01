// Gera planner.html (páginas físicas, com campos digitáveis) a partir dos templates
// e do calendário. Node puro, sem dependências externas.
"use strict";
const fs = require("fs");
const path = require("path");

const ANO = 2027;

function pascoa(ano) {
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100, d = Math.floor(b / 4), e = b % 4,
    f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30,
    i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
    mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(ano, mes - 1, dia);
}
function addDias(d, n) { const r = new Date(d); r.setDate(r.getDate() + n); return r; }
function ymd(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }

const PASCOA = pascoa(ANO);
const FERIADOS = {};
[[0, 1, "Confraternização Universal"], [3, 21, "Tiradentes"], [4, 1, "Dia do Trabalho"], [8, 7, "Independência do Brasil"],
[9, 12, "Nossa Senhora Aparecida"], [10, 2, "Finados"], [10, 15, "Proclamação da República"], [10, 20, "Consciência Negra"], [11, 25, "Natal"]
].forEach(([m, d, nome]) => { FERIADOS[ymd(new Date(ANO, m, d))] = nome; });
FERIADOS[ymd(addDias(PASCOA, -47))] = "Carnaval";
FERIADOS[ymd(addDias(PASCOA, -2))] = "Sexta-feira Santa";
FERIADOS[ymd(PASCOA)] = "Páscoa";

const DIAS_SEMANA = ["SEGUNDA", "TERÇA", "QUARTA", "QUINTA", "SEXTA", "SÁBADO", "DOMINGO"];
const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
const CICLO_CORES = ["#246B64", "#D33683", "#ED8749"];
const CICLO4 = ["var(--vinho)", "var(--laranja)", "var(--verde)", "var(--rosa)"];

// ---------- campos digitáveis (ids estáveis por ordem de aparição) ----------
let fieldSeq = 0;
function campo(styleExtra = "", placeholder = "") {
  fieldSeq++;
  return `<input type="text" class="campo campo-input" data-field="f${fieldSeq}" style="${styleExtra}" ${placeholder ? `placeholder="${placeholder}"` : ""}>`;
}
function campoCheck() {
  fieldSeq++;
  return `<input type="checkbox" class="campo-check" data-field="f${fieldSeq}">`;
}
function campoArea(styleExtra = "") {
  fieldSeq++;
  return `<textarea class="campo campo-input" data-field="f${fieldSeq}" style="${styleExtra}"></textarea>`;
}

// ---------- roda da vida (SVG estático, 10 setores) ----------
const SETORES_RODA = ["Saúde física", "Saúde emocional", "Família", "Relacionamentos e amizades", "Espiritualidade e propósito", "Desenvolvimento pessoal", "Finanças pessoais", "Lazer e descanso", "Trabalho e realização profissional", "Qualidade de vida"];
function construirRodaSVG(setores, larguraMM, alturaMM) {
  const n = setores.length, cx = 150, cy = 145, rMax = 118;
  let g = "";
  for (let v = 1; v <= 10; v++) {
    const r = rMax * (v / 10);
    g += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#D8C6AE" stroke-width=".7"/>`;
  }
  for (let v = 1; v <= 10; v++) {
    g += `<text x="${cx}" y="${cy - rMax * (v / 10) + 3}" text-anchor="middle" font-family="Montserrat,sans-serif" font-size="7" fill="#2E2420" opacity=".6">${v}</text>`;
  }
  for (let k = 0; k < n; k++) {
    const ang = (Math.PI * 2 * k / n) - Math.PI / 2;
    const x2 = cx + rMax * Math.cos(ang), y2 = cy + rMax * Math.sin(ang);
    const cor = CICLO_CORES[k % CICLO_CORES.length];
    g += `<line x1="${cx}" y1="${cy}" x2="${x2}" y2="${y2}" stroke="${cor}" stroke-width="1.2" opacity=".85"/>`;
    const labelR = rMax + 20;
    const lx = cx + labelR * Math.cos(ang), ly = cy + labelR * Math.sin(ang);
    const words = setores[k].split(" ");
    const tspans = words.map((w, wi) => `<tspan x="${lx}" dy="${wi === 0 ? 0 : 9}">${w}</tspan>`).join("");
    g += `<text x="${lx}" y="${ly}" text-anchor="middle" font-family="Montserrat,sans-serif" font-size="7.3" font-weight="600" fill="#2E2420">${tspans}</text>`;
  }
  return `<svg width="420" height="400" viewBox="0 0 420 400" style="width:${larguraMM}mm; height:${alturaMM}mm; display:block;"><g transform="translate(60,55)">${g}</g></svg>`;
}
function rodaSVG() { return construirRodaSVG(SETORES_RODA, 116, 110.5); }
function rodaLista() {
  return SETORES_RODA.map((s, i) => `<div style="display:flex; align-items:baseline; gap:1.3mm; margin-bottom:1.4mm;"><span class="corpo-medium" style="flex:none; font-size:3.1mm;">${i + 1}. ${s}:</span>${campo("flex:1; height:auto;")}</div>`).join("\n");
}

// ---------- roda dos pilares da gestão escolar ----------
const PILARES = ["Pedagógico", "Administrativo", "Financeiro", "Gestão de pessoas", "Estrutura física", "Comunicação", "Marketing e captação", "Relacionamento com as famílias"];
function rodaPilaresSVG() { return construirRodaSVG(PILARES, 133, 126.7); }

// ---------- tabela genérica em branco (linhas e colunas totalmente preenchíveis) ----------
function tabelaBranco(cols, n, headerBg) {
  const header = `<tr style="background:${headerBg};">` + cols.map(c => `<td class="legenda" style="color:#fff; padding:1mm 1.6mm;">${c}</td>`).join("") + `</tr>`;
  const rows = [...Array(n)].map(() => `<tr>` + cols.map(() => `<td style="padding:.7mm 1.6mm; border-bottom:.3mm solid var(--linha);">${campo("display:block; width:100%; height:4mm;")}</td>`).join("") + `</tr>`).join("");
  return `<table style="width:100%; border-collapse:collapse;"><thead>${header}</thead><tbody>${rows}</tbody></table>`;
}
function quadroIndicador(label, cor, bg = "#F5EBDD", placeholder = "") {
  return `<div style="background:${bg}; border-radius:2.5mm; padding:1.6mm 2mm; display:flex; flex-direction:column; align-items:center; text-align:center;">
    <div class="legenda" style="opacity:.65; margin-bottom:1mm; font-size:2.5mm;">${label}</div>
    ${campo("display:block; width:100%; height:5mm; text-align:center; font-family:'Montserrat',sans-serif; font-size:4mm; font-weight:800; border:none; border-bottom:.4mm solid " + cor + ";", placeholder)}
  </div>`;
}
function checklistItens(itens) {
  return itens.map(t => `<div style="display:flex; align-items:center; gap:2mm; margin-bottom:1.6mm;">${campoCheck()}<span class="corpo-medium">${t}</span></div>`).join("");
}
function quadroChecklist(cor, corClara, titulo, itens) {
  return `<div style="background:${corClara}; border-radius:2.6mm; padding:2.2mm 2.8mm; margin-bottom:2.4mm;">
    <div class="legenda" style="color:${cor}; margin-bottom:1.3mm;">${titulo}</div>
    ${itens.map(t => `<div style="display:flex; align-items:center; gap:1.6mm; margin-bottom:1mm;">${campoCheck()}<span class="corpo-medium" style="font-size:3mm;">${t}</span></div>`).join("")}
  </div>`;
}
// régua de evolução: 10 segmentos pintáveis/clicáveis (0–100%) + leitura numérica,
// calculada automaticamente via app.js quando os campos-fonte citados existirem, ou preenchida à mão.
function reguaEvolucao(label, cor, outputClass) {
  const segmentos = [...Array(10)].map(() => { fieldSeq++; return `<input type="checkbox" class="campo-check segmento" style="--seg-cor:${cor};" data-field="f${fieldSeq}">`; }).join("");
  return `<div style="margin-bottom:2mm;">
    <div style="display:flex; align-items:baseline; justify-content:space-between; margin-bottom:.8mm;">
      <span class="corpo-medium" style="font-size:3.1mm; color:${cor};">${label}</span>
      <span class="legenda" style="opacity:.6;">cálculo automático: <output class="${outputClass}" style="font-weight:800; opacity:1; color:${cor};">—</output></span>
    </div>
    <div style="display:flex; width:100%;">${segmentos}</div>
    <div style="display:flex; justify-content:space-between; margin-top:.4mm;"><span class="legenda" style="opacity:.5; font-size:2.2mm;">0%</span><span class="legenda" style="opacity:.5; font-size:2.2mm;">50%</span><span class="legenda" style="opacity:.5; font-size:2.2mm;">100%</span></div>
  </div>`;
}

// ---------- capa mensal (artística — mesma família visual da capa principal) ----------
function capaMes(nomeMes, tema, frase, corMes) {
  return pag("par", `
  ${ornamento("canto_superior_esquerdo.png", "top:-8mm; left:-8mm; width:96mm; z-index:1;")}
  ${ornamento("canto_inferior_direito.png", "bottom:-9mm; right:-9mm; width:104mm; z-index:1;")}
  <div style="position:relative; z-index:2; display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; text-align:center;">
    <div style="font-family:'Montserrat',sans-serif; font-weight:800; font-size:29mm; line-height:.85; letter-spacing:-1.5mm; text-transform:lowercase; color:${corMes};">${nomeMes}.</div>
    <div style="font-family:'Montserrat',sans-serif; font-weight:800; font-size:5.6mm; letter-spacing:.2mm; text-transform:uppercase; color:var(--laranja); margin:5mm 0 4mm;">${tema}</div>
    <p style="font-family:'Montserrat',sans-serif; font-weight:500; font-style:italic; font-size:4.6mm; line-height:1.4; color:var(--tinta); opacity:.85; max-width:140mm;">${frase}</p>
  </div>
  `, "background:var(--bege);");
}

// ---------- painel mensal: financeiro + matrículas + régua (genérico, a partir de fevereiro) ----------
// Campos escopados dentro de .painel-mensal[data-mes] — app.js recalcula por wrapper via closest(),
// sem precisar de uma função e um conjunto de classes diferentes para cada mês.
function painelMensal(nomeMes, opt) {
  const campoFin2 = (cls, extra = "") => { fieldSeq++; return `<input type="text" class="campo campo-input ${cls}" data-field="f${fieldSeq}" style="width:26mm; height:auto; text-align:right; ${extra}" placeholder="R$">`; };
  const campoNum = (cls, extra = "") => { fieldSeq++; return `<input type="text" class="campo campo-input ${cls}" data-field="f${fieldSeq}" style="width:18mm; height:auto; text-align:right; ${extra}">`; };
  const linhaFin = (label, cls) => `<div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:1.4mm;"><span class="corpo-medium" style="font-size:3.3mm;">${label}</span>${campoFin2(cls)}</div>`;
  const linhaAluno = (label, cls) => `<div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:1.4mm;"><span class="corpo-medium" style="font-size:3.3mm;">${label}</span>${campoNum(cls)}</div>`;
  const indicadorCalc = (label, cls, bgVar) => `<div style="flex:1; background:${bgVar}; border-radius:2.6mm; padding:2.8mm 3mm; text-align:center;"><div class="legenda" style="color:#fff; opacity:.85; margin-bottom:1.2mm;">${label}</div><output class="${cls}" style="display:block; font-family:'Montserrat',sans-serif; font-weight:800; font-size:5.4mm; color:#fff;"></output></div>`;
  const quadroReflexao = (label, cor, corClara) => `<div style="flex:1; background:${corClara}; border-radius:2.6mm; padding:2.4mm 3mm; display:flex; flex-direction:column;"><p class="corpo-medium" style="color:${cor}; margin-bottom:1.3mm; font-size:3.3mm; flex:none;">${label}</p><div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1].map(() => campo("display:block; width:100%; height:5.6mm; background:transparent;")).join("")}</div></div>`;
  return pag("par", `
  <div class="painel-mensal" data-mes="${nomeMes}" style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="color:${opt.corTitulo}; font-size:6mm; margin-bottom:.8mm; flex:none;">Meus números,<br>minhas decisões</div>
    <p class="corpo" style="margin-bottom:2.2mm; font-size:3.3mm; flex:none;">Acompanhamento financeiro e de matrículas de ${nomeMes}.</p>
    <div style="display:flex; gap:5mm; flex:none; margin-bottom:2.4mm;">
      ${indicadorCalc("Resultado do mês", "painel-resultado", opt.corResultado)}
      ${indicadorCalc("Saldo final", "painel-saldo-final", opt.corSaldo)}
    </div>
    <div style="display:flex; gap:6mm; flex:none; margin-bottom:2.6mm;">
      <div style="flex:1; background:${opt.bgFin}; border-radius:3mm; padding:2.4mm 3.5mm;">
        <div class="legenda" style="color:${opt.corFinLabel}; margin-bottom:1.5mm;">Acompanhamento financeiro</div>
        ${linhaFin("Saldo inicial", "fin-saldo-inicial")}
        ${linhaFin("Receita prevista", "fin-receita-prevista")}
        ${linhaFin("Receita realizada", "fin-receita-realizada")}
        ${linhaFin("Despesas previstas", "fin-despesas-previstas")}
        ${linhaFin("Despesas realizadas", "fin-despesas-realizadas")}
        ${linhaFin("Valores em aberto", "fin-valores-aberto")}
      </div>
      <div style="flex:1; background:${opt.bgAluno}; border-radius:3mm; padding:2.4mm 3.5mm;">
        <div class="legenda" style="color:${opt.corAlunoLabel}; margin-bottom:1.5mm;">Acompanhamento de alunos</div>
        ${linhaAluno("Alunos no início do mês", "aluno-inicio")}
        ${linhaAluno("Meta de novas matrículas", "aluno-meta")}
        ${linhaAluno("Novas matrículas realizadas", "aluno-realizadas")}
        ${linhaAluno("Cancelamentos", "aluno-cancelamentos")}
        ${linhaAluno("Alunos no final do mês", "aluno-final")}
        ${linhaAluno("Vagas disponíveis", "aluno-vagas")}
        <div style="display:flex; justify-content:space-between; align-items:baseline;"><span class="corpo-medium" style="font-size:3.4mm;">Taxa de ocupação</span><output class="painel-ocupacao" style="font-weight:800; color:${opt.corAlunoLabel}; font-size:3.8mm;">—</output></div>
      </div>
    </div>
    <div class="legenda" style="color:var(--tinta); opacity:.7; margin-bottom:1.8mm; flex:none;">Régua mensal de evolução</div>
    ${reguaEvolucao("Ocupação das vagas", opt.corOcupacao, "painel-regua-ocupacao")}
    ${reguaEvolucao("Alcance da meta de faturamento", opt.corFaturamento, "painel-regua-faturamento")}
    <div style="display:flex; gap:6mm; flex:1; min-height:0; margin-top:1.5mm;">
      ${quadroReflexao(opt.labelReflexao1, opt.corReflexao1, opt.bgReflexao1)}
      ${quadroReflexao(opt.labelReflexao2, opt.corReflexao2, opt.bgReflexao2)}
    </div>
  </div>
  `);
}

// ---------- fechamento mensal (2 páginas) e preparação do próximo mês — genéricos ----------
function fechamentoMesA(nomeMes) {
  const quadro = (cor, corClara, titulo, nLinhas) => `<div style="flex:1; background:${corClara}; border-radius:2.8mm; padding:2.6mm 3mm; display:flex; flex-direction:column;"><p class="corpo-medium" style="color:${cor}; margin-bottom:1.4mm; font-size:3.3mm; flex:none;">${titulo}</p><div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[...Array(nLinhas)].map(() => campo("display:block; width:100%; height:5.6mm; background:transparent;")).join("")}</div></div>`;
  return pag("par", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="flex:none;">Antes de seguir, reconheça o caminho</div>
    <div class="h1" style="color:var(--verde); margin-bottom:2mm; flex:none;">Fechamento de ${nomeMes}</div>
    <p class="corpo" style="margin-bottom:2.6mm; font-size:3.3mm; flex:none;">Reserve alguns minutos para avaliar o mês que está terminando.</p>
    <div style="display:grid; grid-template-columns:1fr 1fr; grid-template-rows:minmax(0,1fr) minmax(0,1fr); gap:3mm; flex:1; min-height:0; margin-bottom:3mm;">
      ${quadro("var(--verde)", "#E2EDEB", "Metas alcançadas", 3)}
      ${quadro("var(--rosa)", "#F8E3EF", "Metas não alcançadas", 3)}
      ${quadro("var(--laranja)", "#FDEDDF", "Principais resultados", 3)}
      ${quadro("var(--vinho)", "#F4E6EE", "Dificuldades enfrentadas", 3)}
    </div>
    <div style="display:flex; gap:6mm; flex:none; margin-bottom:2.6mm;">
      <div style="flex:1;"><p class="corpo-medium" style="color:var(--verde); margin-bottom:1mm; font-size:3.3mm;">Uma decisão importante que precisei tomar:</p>${campo("display:block; width:100%; margin-bottom:1.2mm;")}${campo("display:block; width:100%;")}</div>
      <div style="flex:1;"><p class="corpo-medium" style="color:var(--vinho); margin-bottom:1mm; font-size:3.3mm;">Algo que aprendi como líder:</p>${campo("display:block; width:100%; margin-bottom:1.2mm;")}${campo("display:block; width:100%;")}</div>
    </div>
    <div style="background:var(--bege); border-radius:2.8mm; padding:2.8mm 3.5mm; flex:none;">
      <p class="corpo-medium" style="color:var(--laranja); margin-bottom:1.4mm; font-size:3.4mm;">Pendências</p>
      ${[0, 1, 2, 3].map(() => campo("display:block; width:100%; margin-bottom:1.6mm; background:transparent;")).join("")}
    </div>
  </div>
  `);
}
function fechamentoMesB(nomeMesSeguinte) {
  const quadro = (cor, corClara, titulo, nLinhas) => `<div style="flex:1; background:${corClara}; border-radius:2.8mm; padding:2.6mm 3mm; display:flex; flex-direction:column;"><p class="corpo-medium" style="color:${cor}; margin-bottom:1.4mm; font-size:3.3mm; flex:none;">${titulo}</p><div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[...Array(nLinhas)].map(() => campo("display:block; width:100%; height:5.6mm; background:transparent;")).join("")}</div></div>`;
  return pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="legenda" style="color:var(--rosa); margin-bottom:1.8mm; flex:none;">Minha vida</div>
    <div style="display:grid; grid-template-columns:1fr 1fr; grid-template-rows:minmax(0,1fr) minmax(0,1fr); gap:3mm; flex:1; min-height:0; margin-bottom:3mm;">
      ${quadro("var(--rosa)", "#F8E3EF", "Uma conquista da qual me orgulho", 3)}
      ${quadro("var(--laranja)", "#FDEDDF", "Um momento especial que vivi fora da escola", 3)}
      ${quadro("var(--verde)", "#E2EDEB", "O que consegui fazer por mim", 3)}
      ${quadro("var(--vinho)", "#F4E6EE", "O que não quero carregar para o próximo mês", 3)}
    </div>
    <div style="background:var(--bege); border-radius:2.8mm; padding:2.8mm 3.5mm; flex:none; margin-bottom:2.6mm;">
      <p class="corpo-medium" style="color:var(--rosa); margin-bottom:1.4mm; font-size:3.4mm;">Prioridades para ${nomeMesSeguinte}</p>
      ${[0, 1, 2].map(() => campo("display:block; width:100%; margin-bottom:1.6mm; background:transparent;")).join("")}
    </div>
    <p class="epigrafe" style="flex:none;">Nem todo progresso pode ser medido em números. Reconheça também aquilo que mudou em você.</p>
  </div>
  `);
}
function preparacaoProximoMes(nomeMesSeguinte) {
  return pag("par", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="font-size:3.6mm; flex:none;">O próximo mês começa agora</div>
    <div class="titulo-secao" style="color:var(--laranja); font-size:9mm; margin-bottom:5mm; flex:none;">Preparação de ${nomeMesSeguinte}</div>
    <div style="flex:none; margin-bottom:5mm;">${["Revisar o calendário escolar.", "Definir as prioridades de gestão.", "Organizar o comunicado “O que vem por aí” para as famílias.", "Preparar o cronograma de orientações para a equipe.", "Conferir as demandas de manutenção e estrutura física.", "Organizar as ações pedagógicas e os eventos.", "Revisar as previsões financeiras.", "Planejar as ações de comunicação e marketing.", "Reservar tempo para meus compromissos pessoais."].map(t => `<div style="display:flex; align-items:center; gap:2.6mm; margin-bottom:3.2mm;">${campoCheck()}<span class="corpo-medium" style="font-size:4mm;">${t}</span></div>`).join("")}</div>
    <p class="corpo-medium" style="font-size:4mm; margin-bottom:1.6mm; flex:none;">O que preciso antecipar?</p>
    <div style="flex:1; min-height:0; background:#FDEDDF; border-radius:3mm; padding:3.5mm 4mm;">${campoArea("display:block; width:100%; height:100%; border:none; background:transparent; font-size:4mm;")}</div>
  </div>
  `);
}

// ---------- calendário mensal ----------
// 7 colunas rigorosamente iguais (minmax(0,1fr), não "1fr" puro — isso impede que um
// feriado comprido alargue a coluna) e linhas que esticam para ocupar a altura
// disponível (grid-template-rows com fr), em vez de altura fixa por célula.
function calendarioMes(ano, mes) {
  const primeiro = new Date(ano, mes, 1), ultimo = new Date(ano, mes + 1, 0);
  let inicio = new Date(primeiro); inicio.setDate(inicio.getDate() - ((inicio.getDay() + 6) % 7));
  let fim = new Date(ultimo); fim.setDate(fim.getDate() + ((7 - ((fim.getDay() + 6) % 7 + 1)) % 7));
  const dias = []; for (let d = new Date(inicio); d <= fim; d.setDate(d.getDate() + 1)) dias.push(new Date(d));
  const semanas = dias.length / 7;

  const header = `<div style="display:grid; grid-template-columns:repeat(7,minmax(0,1fr)); gap:.3mm; margin-bottom:.6mm; flex:none;">`
    + DIAS_SEMANA.map(d => `<div class="legenda" style="padding:0 2mm 1mm;">${d}</div>`).join("") + `</div>`;

  let grid = `<div style="flex:1; min-height:0; display:grid; grid-template-columns:repeat(7,minmax(0,1fr)); grid-template-rows:repeat(${semanas},1fr); gap:.4mm; background:var(--linha); border:.3mm solid var(--linha);">`;
  dias.forEach(d => {
    const foraDoMes = d.getMonth() !== mes;
    const feriado = FERIADOS[ymd(d)];
    grid += `<div style="background:#fff; min-width:0; min-height:0; padding:1.4mm 2mm; display:flex; flex-direction:column; overflow:hidden;">`
      + `<div class="numero-data" style="flex:none;${foraDoMes ? " color:var(--linha);" : ""}">${d.getDate()}</div>`
      + (feriado ? `<div class="feriado-label">${feriado}</div>` : "")
      + campoArea("flex:1; min-height:0; margin-top:.6mm; width:100%; font-size:3mm; line-height:1.3; border-bottom:none;")
      + `</div>`;
  });
  grid += "</div>";

  const notas = `<div style="flex:none; margin-top:3mm;">`
    + `<div class="legenda" style="color:var(--verde); margin-bottom:1.6mm;">Anotações do mês</div>`
    + [1, 2, 3, 4].map(() => `<div class="campo" style="margin-bottom:2.2mm;"></div>`).join("") + `</div>`;

  return `<div style="display:flex; flex-direction:column; height:100%;">${header}${grid}${notas}</div>`;
}

// ---------- mini-mês (calendário anual, visão do ano inteiro) ----------
const LETRAS_SEMANA = ["S", "T", "Q", "Q", "S", "S", "D"];
function miniMes(mesIdx) {
  const cor = CICLO4[mesIdx % 4];
  const primeiro = new Date(ANO, mesIdx, 1);
  let inicio = new Date(primeiro); inicio.setDate(inicio.getDate() - ((inicio.getDay() + 6) % 7));
  const dias = []; for (let d = new Date(inicio); dias.length < 42; d.setDate(d.getDate() + 1)) dias.push(new Date(d));
  const header = LETRAS_SEMANA.map(l => `<div style="text-align:center; font-size:2.3mm; font-weight:700; opacity:.4;">${l}</div>`).join("");
  const corpoGrid = dias.map(d => {
    const foraDoMes = d.getMonth() !== mesIdx;
    const feriado = FERIADOS[ymd(d)];
    const estilo = foraDoMes ? "opacity:.2;" : feriado ? `font-weight:800; color:var(--vinho);` : "";
    return `<div style="text-align:center; font-size:2.6mm; padding:.5mm 0; ${estilo}">${d.getDate()}</div>`;
  }).join("");
  return `<div>
    <div style="font-family:'Montserrat',sans-serif; font-weight:800; font-size:3.6mm; letter-spacing:-.05mm; text-transform:uppercase; color:${cor}; margin-bottom:1mm;">${MESES[mesIdx]}</div>
    <div style="display:grid; grid-template-columns:repeat(7,1fr); gap:.2mm; margin-bottom:.3mm;">${header}</div>
    <div style="display:grid; grid-template-columns:repeat(7,1fr); grid-template-rows:repeat(6,1fr); gap:.2mm;">${corpoGrid}</div>
  </div>`;
}

// ---------- página dupla semanal — Alternativa A ----------
// Largura de coluna fixa (igual nas duas páginas — 4 colunas à esquerda, 3 +
// barra lateral à direita, mas todas as 7 colunas de dia com a MESMA largura)
// e linhas em cinza-claro, não no tom bege do resto do planner.
const SEMANA_COL_W = "46.5mm";
function semanaDatas(segunda) { const out = []; for (let i = 0; i < 7; i++) out.push(addDias(segunda, i)); return out; }
function campoSemana(extra = "") { return campo(`border-bottom-color:var(--cinza-claro); ${extra}`); }
function diaSemanaIdx(d) { return (d.getDay() + 6) % 7; }
function cabecalhoDia(d) {
  const feriado = FERIADOS[ymd(d)];
  return `<div style="display:flex; align-items:baseline; justify-content:space-between; border-bottom:.35mm solid var(--tinta); padding-bottom:.8mm; margin-bottom:1.8mm;">`
    + `<span class="legenda" style="color:var(--verde);">${DIAS_SEMANA[diaSemanaIdx(d)]}</span><span class="numero-data">${String(d.getDate()).padStart(2, "0")}</span></div>`
    + (feriado ? `<div class="feriado-label" style="margin:-1mm 0 1.6mm;">${feriado}</div>` : "");
}
function colunaDia(d) {
  const periodos = ["MANHÃ", "TARDE", "NOITE"];
  let h = `<div style="flex:0 0 ${SEMANA_COL_W}; min-width:0; padding:0 1.6mm; border-right:.3mm solid var(--cinza-claro); display:flex; flex-direction:column;">${cabecalhoDia(d)}`;
  periodos.forEach((p, pi) => {
    h += `<div class="legenda" style="opacity:.55; margin:${pi === 0 ? "0" : "1.8mm"} 0 .9mm;">${p}</div>`
      + `<div style="flex:1; display:flex; flex-direction:column; justify-content:space-between; min-height:0;">`
      + [0, 1, 2, 3, 4].map(() => campoSemana("display:block; width:100%;")).join("")
      + `</div>`;
  });
  return h + "</div>";
}
function barraLateralSemana(provocacao) {
  return `<div style="flex:1; min-width:0; padding-left:3mm; display:flex; flex-direction:column;">`
    + `<div class="h2" style="color:var(--vinho); margin-bottom:3mm;">Esta semana</div>`
    + `<div class="legenda" style="color:var(--vinho); margin-bottom:1mm;">Prioridades</div>${[0, 1, 2, 3].map(() => campoSemana("display:block; margin-bottom:1.4mm;")).join("")}`
    + `<div class="legenda" style="color:var(--vinho); margin:2.4mm 0 1mm;">Delegações</div>${[0, 1, 2, 3].map(() => campoSemana("display:block; margin-bottom:1.4mm;")).join("")}`
    + `<div class="legenda" style="color:var(--vinho); margin:2.4mm 0 1mm;">Pendências</div>`
    + `<div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1, 2, 3, 4].map(() => campoSemana("display:block;")).join("")}</div>`
    + (provocacao ? `<p class="epigrafe" style="font-size:2.9mm; opacity:.7; margin-top:1.6mm; flex:none;">${provocacao}</p>` : "")
    + `</div>`;
}
function semanalAltA(segunda, provocacao) {
  const datasSemana = semanaDatas(segunda);
  const esquerda = `<section class="pagina par semanal"><div style="display:flex; height:100%;">${[0, 1, 2, 3].map(j => colunaDia(datasSemana[j])).join("")}</div></section>`;
  const direita = `<section class="pagina impar semanal"><div style="display:flex; height:100%;">`
    + [4, 5, 6].map(j => colunaDia(datasSemana[j])).join("")
    + barraLateralSemana(provocacao)
    + `</div></section>`;
  return `<div class="dupla">${esquerda}${direita}</div>`;
}
// semana parcial: menos de 7 dias (início ou fim do ano) — cabe numa página só,
// no mesmo layout da página direita (colunas de dia + barra "Esta semana").
function semanaParcial(datas, provocacao) {
  return pag("impar", `<div style="display:flex; height:100%;">`
    + datas.map(d => colunaDia(d)).join("")
    + barraLateralSemana(provocacao)
    + `</div>`);
}
// semana parcial em dupla página: para a última semana do ano (27 a 31/12, 5 dias),
// que não cabe numa página só mas também não tem os 7 dias de uma semana cheia.
// Mesmo recorte de colunas do semanalAltA (até 4 à esquerda, o restante + barra à direita).
function semanaParcialDupla(datas, provocacao) {
  const esquerdaDatas = datas.slice(0, Math.min(4, datas.length));
  const direitaDatas = datas.slice(4);
  const esquerda = `<section class="pagina par semanal"><div style="display:flex; height:100%;">${esquerdaDatas.map(d => colunaDia(d)).join("")}</div></section>`;
  const direita = `<section class="pagina impar semanal"><div style="display:flex; height:100%;">`
    + direitaDatas.map(d => colunaDia(d)).join("")
    + barraLateralSemana(provocacao)
    + `</div></section>`;
  return `<div class="dupla">${esquerda}${direita}</div>`;
}

// ---------- ornamentos paisley: pack oficial, PNG com canal alfa real ----------
// aplicados individualmente, pequenos, nascendo da borda — nunca como estampa
// inteira, nunca sobre título/texto/campo de preenchimento.
function ornamento(src, style) { return `<img class="orn" src="assets/ornamentos/${src}" style="${style}">`; }

// ---------- montagem das páginas ----------
function pag(cls, inner, estiloExtra) { return `<section class="pagina ${cls}"${estiloExtra ? ` style="${estiloExtra}"` : ""}>${inner}</section>`; }

const paginas = [];

// 1 — CAPA: imagem aprovada, usada tal como enviada (sem recriar tipografia nem reposicionar elementos)
paginas.push(`<section class="pagina unica" style="padding:0;"><img src="assets/capa-aprovada.png" alt="Capa — Planner da Diretora 2027" style="position:absolute; inset:0; width:100%; height:100%; object-fit:cover;"></section>`);

// 2 — ESTE PLANNER PERTENCE A
paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="flex:none;">Planner da Diretora · 2027</div>
    <div class="titulo-secao" style="margin-bottom:3mm; flex:none;">Este planner pertence a</div>
    <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">
      <div><div class="legenda" style="margin-bottom:1mm;">Nome</div>${campo("display:block; width:100%;")}</div>
      <div><div class="legenda" style="margin-bottom:1mm;">Minha escola</div>${campo("display:block; width:100%;")}</div>
      <div><div class="legenda" style="margin-bottom:1mm;">Meu contato</div>${campo("display:block; width:100%;")}</div>
      <div><div class="legenda" style="margin-bottom:1mm;">Minha palavra para 2027</div>${campo("display:block; width:100%;")}</div>
      <div><div class="legenda" style="margin-bottom:1mm;">Um sonho que quero realizar neste ano</div>${campo("display:block; width:100%;")}</div>
    </div>
    <p class="epigrafe" style="text-align:center; margin-top:4mm; flex:none;">Que estas páginas guardem não apenas os meus compromissos, mas também os sonhos que me fazem continuar.</p>
  </div>
`));

// 3 — CARTA DE BOAS-VINDAS
paginas.push(pag("par", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="flex:none;">Uma carta para você</div>
    <div class="titulo-secao" style="margin-bottom:3.5mm;">Carta de boas-vindas</div>
    <p class="corpo" style="max-width:175mm; margin-bottom:2.6mm;">Querida diretora,</p>
    <p class="corpo" style="max-width:175mm; margin-bottom:2.6mm;">Mais um ano começa. E, com ele, chegam novos planos, desafios, expectativas e aquela vontade de fazer tudo acontecer.</p>
    <p class="corpo" style="max-width:175mm; margin-bottom:2.6mm;">Eu sei que, por trás de uma escola, existe uma mulher que pensa em mil coisas ao mesmo tempo. Que organiza, resolve, acolhe, lidera, toma decisões e, muitas vezes, leva para casa preocupações que ninguém vê.</p>
    <p class="corpo" style="max-width:175mm; margin-bottom:2.6mm;">Mas também sei que, antes de ser diretora, você é uma pessoa. Tem sonhos que não envolvem a escola, compromissos que não cabem na agenda profissional e uma vida que merece ser vivida com a mesma dedicação que você oferece ao seu trabalho.</p>
    <p class="corpo-medium" style="max-width:175mm; color:var(--vinho); margin-bottom:2.6mm;">Foi pensando nisso que este planner nasceu.</p>
    <p class="corpo" style="max-width:175mm; margin-bottom:2.6mm;">Não para que você consiga fazer ainda mais coisas, mas para que consiga fazer o que realmente importa, com mais intenção, organização e equilíbrio.</p>
    <p class="corpo" style="max-width:175mm; margin-bottom:2.6mm;">Aqui, vamos planejar a escola que você deseja construir, mas também olhar para a mulher que existe além da direção.</p>
    <p class="corpo-medium" style="max-width:175mm; color:var(--vinho); margin-bottom:2.6mm;">Você não precisa dar conta de tudo, todos os dias. Precisa aprender a reconhecer suas prioridades, respeitar seus limites e celebrar o caminho que está construindo.</p>
    <p class="corpo" style="max-width:175mm; margin-bottom:2.6mm;">Que 2027 seja um ano de crescimento, conquistas e, principalmente, de uma vida que faça sentido para você.</p>
    <p class="corpo" style="margin-top:auto;">Com carinho,<br>Eduarda<br><span style="opacity:.6;">Na Sala da Diretora</span></p>
  </div>
`));

// 4 — ANTES DE PLANEJAR, OLHE PARA VOCÊ
paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="flex:none;">Parte 1 — Eu, além da direção</div>
    <div class="titulo-secao" style="color:var(--laranja); margin-bottom:3.5mm; flex:none;">Antes de planejar,<br>olhe para você</div>
    <p class="corpo" style="max-width:178mm; margin-bottom:1.2mm; flex:none;">Antes de escrever suas metas, organizar seus compromissos e definir tudo o que deseja conquistar, quero te fazer um convite: olhe para a sua vida como ela está hoje.</p>
    <p class="corpo" style="max-width:178mm; margin-bottom:1.2mm; flex:none;">Não para julgar o que você fez ou deixou de fazer, mas para reconhecer o que precisa de atenção.</p>
    <p class="corpo" style="max-width:178mm; margin-bottom:2.2mm; flex:none;">Às vezes, estamos tão ocupadas construindo uma escola melhor que esquecemos de perguntar se estamos construindo uma vida da qual também gostamos. Reserve alguns minutos para responder com sinceridade.</p>
    <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between; max-width:178mm;">
      ${[
        "Como estou chegando a 2027?",
        "O que mais me trouxe alegria no último ano?",
        "O que mais consumiu minha energia?",
        "O que preciso deixar para trás?",
        "O que quero fazer diferente neste novo ano?"
      ].map(q => `<div style="flex:none;"><p class="corpo-medium" style="margin-bottom:1mm;">${q}</p>${campo("display:block; width:100%; height:5.6mm; margin-bottom:1mm;")}${campo("display:block; width:100%; height:5.6mm;")}</div>`).join("")}
    </div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Não existe planejamento verdadeiro sem reconhecer o ponto de partida.</p>
  </div>
`));

// 5 — MINHA RODA DA VIDA
paginas.push(pag("par", `
  <div class="titulo-secao" style="color:var(--coral); margin-bottom:1.2mm;">Minha roda da vida</div>
  <p class="corpo" style="max-width:178mm; font-size:3.2mm; margin-bottom:1mm;">A vida é feita de diferentes áreas que, juntas, influenciam nosso bem-estar. Nem todas estarão em equilíbrio o tempo inteiro, e tudo bem. O importante é reconhecer quais precisam de mais cuidado neste momento.</p>
  <p class="corpo-medium" style="color:var(--vinho); font-size:3.2mm; margin-bottom:1.4mm;">Avalie de 0 a 10 o quanto você está satisfeita com cada área da sua vida.</p>
  <div style="display:flex; gap:6mm; align-items:flex-start;">
    <div style="flex:none;">${rodaSVG()}</div>
    <div style="flex:1; padding-top:1mm;">${rodaLista()}</div>
  </div>
  <p class="corpo-medium" style="color:var(--vinho); font-size:3.2mm; margin:1mm 0 .5mm;">Depois de preencher sua roda, reflita:</p>
  <p class="corpo-medium" style="font-size:3.2mm; margin-bottom:.5mm;">Qual área está pedindo mais atenção?</p>
  ${campo("display:block; margin-bottom:.5mm; width:100%; height:5mm;")}
  <p class="corpo-medium" style="font-size:3.2mm; margin:.8mm 0 .5mm;">Qual pequena atitude posso tomar para melhorá-la?</p>
  ${campo("display:block; width:100%; height:5mm; margin-bottom:.8mm;")}
  <p class="epigrafe" style="font-size:3.3mm; margin-bottom:.6mm;">Equilíbrio não significa dedicar o mesmo tempo a tudo, mas não abandonar o que também importa.</p>
  <div class="assinatura" style="text-align:right;">@nasaladadiretora</div>
`));

// 6 — QUEM SOU E QUEM DESEJO SER
paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="color:var(--rosa); margin-bottom:2.5mm; flex:none;">Quem sou e<br>quem desejo ser</div>
    <p class="corpo" style="max-width:178mm; margin-bottom:3mm; flex:none;">Você já parou para pensar em quem está se tornando enquanto constrói tudo aquilo que deseja? Mais do que alcançar resultados, crescer também significa reconhecer nossas qualidades, enfrentar nossos limites e escolher conscientemente a pessoa que queremos ser.</p>
    <div style="display:flex; gap:5mm; flex:1; min-height:0; margin-bottom:2.8mm;">
      <div style="flex:1; min-width:0; background:var(--bege); border-radius:3mm; padding:3.5mm 4mm; display:flex; flex-direction:column;">
        <p class="h2" style="color:var(--laranja); margin-bottom:2.6mm; flex:none;">A mulher que sou hoje</p>
        <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">
          <div>
            <p class="corpo-medium" style="margin-bottom:1.6mm; font-size:3.4mm;">Três qualidades que reconheço em mim:</p>
            ${[1, 2, 3].map(n => `<div style="display:flex; align-items:baseline; gap:2mm; margin-bottom:1.6mm;"><span class="legenda" style="color:var(--coral); flex:none;">0${n}</span>${campo("flex:1; height:5mm; background:transparent;")}</div>`).join("")}
          </div>
          <div>
            <p class="corpo-medium" style="margin-bottom:1.3mm; font-size:3.4mm;">Uma característica que desejo desenvolver:</p>
            ${campo("display:block; width:100%; height:5mm; margin-bottom:1mm; background:transparent;")}
            ${campo("display:block; width:100%; height:5mm; background:transparent;")}
          </div>
          <div>
            <p class="corpo-medium" style="margin-bottom:1.3mm; font-size:3.4mm;">Algo em mim de que tenho orgulho:</p>
            ${campo("display:block; width:100%; height:5mm; margin-bottom:1mm; background:transparent;")}
            ${campo("display:block; width:100%; height:5mm; background:transparent;")}
          </div>
        </div>
      </div>
      <div style="flex:1; min-width:0; background:#E2EDEB; border-radius:3mm; padding:3.5mm 4mm; display:flex; flex-direction:column;">
        <p class="h2" style="color:var(--verde); margin-bottom:2.6mm; flex:none;">A mulher que desejo ser</p>
        <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">
          ${["Quero ser mais…", "Quero aprender a…", "Quero ter coragem para…", "Quero parar de…"].map((l, i) => `<div><p class="corpo-medium" style="margin-bottom:1.3mm; font-size:3.4mm; color:${["var(--vinho)", "var(--laranja)", "var(--coral)", "var(--rosa)"][i]};">${l}</p>${campo("display:block; width:100%; height:5mm; margin-bottom:1mm; background:transparent;")}${campo("display:block; width:100%; height:5mm; background:transparent;")}</div>`).join("")}
        </div>
      </div>
    </div>
    <p class="epigrafe" style="text-align:center; background:#F8E3EF; color:var(--vinho); border-radius:3mm; padding:3mm 4mm; flex:none;">Que minhas conquistas não me afastem da pessoa que desejo ser.</p>
  </div>
`));

// 7 — MINHA PALAVRA PARA 2027
paginas.push(pag("par", `
  <div style="display:flex; flex-direction:column; height:100%; position:relative;">
    <div class="titulo-secao" style="color:var(--vinho); text-align:center; margin-bottom:2.5mm; flex:none;">Minha palavra para 2027</div>
    <p class="corpo" style="max-width:150mm; margin:0 auto 1mm; text-align:center; flex:none;">Se você pudesse escolher uma palavra para orientar suas decisões, atitudes e prioridades durante este ano, qual seria?</p>
    <p class="corpo" style="max-width:150mm; margin:0 auto 1mm; text-align:center; flex:none;">Pode ser coragem, leveza, constância, equilíbrio, prosperidade, presença, fé, transformação…</p>
    <p class="corpo-medium" style="max-width:150mm; margin:0 auto; text-align:center; color:var(--rosa); flex:none;">Não precisa ser uma palavra bonita para os outros. Precisa fazer sentido para você.</p>
    <div style="flex:1; min-height:0; display:flex; align-items:center; justify-content:center;">
      <div style="background:var(--bege); border-radius:4mm; padding:6mm 10mm; display:flex; flex-direction:column; align-items:center; width:100%; max-width:150mm;">
        <div class="legenda" style="color:var(--rosa); margin-bottom:2.2mm;">Minha palavra é:</div>
        ${campo("display:block; width:100%; text-align:center; height:auto; font-family:'Montserrat',sans-serif; font-size:10mm; font-weight:800; color:var(--laranja); border:none; border-bottom:.5mm solid var(--coral); padding-bottom:2mm; background:transparent;")}
      </div>
    </div>
    <div style="max-width:170mm; margin:0 auto; width:100%; flex:none;">
      <p class="corpo-medium" style="color:var(--verde); margin-bottom:1mm;">Escolhi essa palavra porque…</p>
      ${campo("display:block; width:100%; margin-bottom:1mm;")}${campo("display:block; width:100%; margin-bottom:2.2mm;")}
      <p class="corpo-medium" style="color:var(--vinho); margin-bottom:1mm;">Quero que ela esteja presente nas minhas decisões quando…</p>
      ${campo("display:block; width:100%; margin-bottom:1mm;")}${campo("display:block; width:100%; margin-bottom:2.2mm;")}
      <p class="corpo-medium" style="color:var(--coral); margin-bottom:1mm;">Uma atitude que vai me aproximar dessa palavra:</p>
      ${campo("display:block; width:100%;")}
    </div>
    <p class="epigrafe" style="text-align:center; margin-top:2.2mm; flex:none;">Que essa palavra seja um lembrete da vida que você escolheu construir.</p>
  </div>
`));

// 8 — MEUS SONHOS E INSPIRAÇÕES
paginas.push(pag("impar", `
  ${ornamento("canto_superior_esquerdo.png", "top:-3mm; left:-3mm; width:46mm;")}
  ${ornamento("canto_inferior_direito.png", "bottom:-3mm; right:-3mm; width:50mm;")}
  <div class="titulo-secao" style="margin:17mm 0 3.5mm;">Meus sonhos<br>e inspirações</div>
  <p class="corpo" style="max-width:165mm; margin-bottom:1.5mm;">Nem tudo precisa ser uma meta com prazo e resultado. Algumas coisas começam como uma vontade, uma ideia, uma viagem que desejamos fazer, um lugar que queremos conhecer ou uma experiência que sonhamos viver.</p>
  <p class="corpo" style="max-width:165mm; margin-bottom:4.5mm;">Esta página é um espaço para imaginar sem precisar resolver como tudo vai acontecer.</p>
  <p class="corpo-medium" style="color:var(--vinho); margin-bottom:1.6mm;">O que eu desejo viver, conhecer, aprender ou conquistar?</p>
  <p class="corpo" style="margin-bottom:5mm;">Cole imagens, escreva palavras, faça desenhos e registre tudo aquilo que representa a vida que você deseja construir.</p>
  <p class="epigrafe" style="position:absolute; left:13mm; bottom:18mm;">Permita-se sonhar com coisas que não tenham nenhuma relação com a sua escola.</p>
  <div class="assinatura" style="position:absolute; left:13mm; bottom:13mm;">@nasaladadiretora</div>
`));

// 7 — MINHAS METAS PESSOAIS
paginas.push(pag("par", `
  <div class="titulo-secao" style="color:var(--laranja); margin-bottom:2mm; font-size:6.6mm;">Minhas metas<br>pessoais para 2027</div>
  <p class="corpo" style="margin-bottom:.8mm;">Sonhos nos inspiram. Metas nos ajudam a transformar desejos em realidade. Mas não precisamos transformar cada área da vida em uma lista interminável de obrigações.</p>
  <p class="corpo-medium" style="color:var(--vinho); margin-bottom:2mm;">Escolha até três metas pessoais que realmente façam sentido para você neste momento.</p>
  ${[["var(--vinho)", "#F4E6EE"], ["var(--laranja)", "#FDEDDF"], ["var(--verde)", "#E2EDEB"]].map(([cor, corClara], i) => { const n = i + 1; return `
  <div style="background:${corClara}; border-radius:3mm; padding:3mm 4mm; margin-bottom:3.5mm;">
    <div class="h1" style="color:${cor}; margin-bottom:2.2mm; font-size:5.6mm;">META ${n}</div>
    <div style="display:flex; gap:2.5mm; margin-bottom:2.6mm;"><span class="corpo-medium" style="flex:none;">O que desejo conquistar?</span>${campo("flex:1; height:auto;")}</div>
    <div style="display:flex; gap:2.5mm; margin-bottom:2.6mm;"><span class="corpo-medium" style="flex:none;">Por que isso é importante?</span>${campo("flex:1; height:auto;")}</div>
    <div style="display:flex; gap:2.5mm;">
      <span class="corpo-medium" style="flex:none;">Primeiro passo</span>${campo("flex:1; height:auto;")}
      <span class="corpo-medium" style="color:${cor}; flex:none;">Prazo</span>${campo("width:24mm; height:auto;", "__/__/__")}
    </div>
  </div>`; }).join("")}
  <p class="epigrafe" style="text-align:center; margin-top:3mm;">Não é sobre fazer tudo. É sobre avançar na direção do que realmente importa.</p>
  <div class="assinatura" style="text-align:center; margin-top:1mm;">@nasaladadiretora</div>
`));

// 8 — EU TAMBÉM PRECISO DE CUIDADO
paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="color:var(--verde); margin-bottom:1.8mm; flex:none;"><span class="acento">Eu também</span><br>preciso de cuidado</div>
    <p class="corpo" style="max-width:165mm; margin-bottom:1mm; flex:none;">Cuidar de uma escola exige presença, responsabilidade e dedicação. Mas nenhuma dessas responsabilidades elimina a necessidade de cuidar de si mesma. Seu descanso não precisa ser conquistado depois de terminar todas as tarefas. Sua saúde não pode ser sempre o último compromisso da agenda.</p>
    <p class="corpo-medium" style="color:var(--verde); margin-bottom:1.5mm; flex:none;">Cuidar de você também faz parte do seu planejamento.</p>
    <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">
      ${[
        "O que me faz bem e quero fazer com mais frequência?",
        "Quais sinais mostram que estou ultrapassando meus limites?",
        "O que preciso aprender a dizer não?",
        "Quais cuidados comigo quero priorizar em 2027?",
        "Um compromisso que assumo com meu bem-estar:"
      ].map(q => `<div style="flex:none;"><p class="corpo-medium" style="margin-bottom:.9mm;">${q}</p>${campo("display:block; width:100%; height:5.4mm; margin-bottom:.9mm;")}${campo("display:block; width:100%; height:5.4mm;")}</div>`).join("")}
    </div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Eu não preciso me abandonar para dar conta das minhas responsabilidades.</p>
    <div class="assinatura" style="text-align:right; flex:none;">@nasaladadiretora</div>
  </div>
`));

// 9 — PEQUENOS HÁBITOS, GRANDES MUDANÇAS
paginas.push(pag("par", `
  <div class="titulo-secao" style="color:var(--coral); margin:0 0 2.5mm;">Pequenos hábitos,<br><span class="acento">grandes mudanças</span></div>
  <p class="corpo" style="max-width:165mm; margin-bottom:1mm;">Nem sempre são as grandes decisões que transformam nossa vida. Muitas vezes, são as pequenas atitudes que conseguimos repetir, mesmo nos dias comuns, que nos aproximam de quem desejamos ser.</p>
  <p class="corpo" style="max-width:165mm; margin-bottom:4mm;">Pense em hábitos simples, possíveis e alinhados à sua realidade.</p>
  <div style="display:flex; gap:10mm;">
    <div style="flex:1;">
      <p class="h2" style="color:var(--verde); margin-bottom:3mm;">Três hábitos que quero<br>cultivar em 2027</p>
      ${[1, 2, 3].map(n => `<div style="margin-bottom:4mm;"><div style="display:flex; align-items:baseline; gap:2mm;"><span class="h1" style="color:${CICLO_CORES[(n - 1) % 3]};">0${n}.</span>${campo("flex:1; height:auto;")}</div><p class="legenda" style="opacity:.6; margin:1.5mm 0 .6mm;">Por que quero cultivá-lo?</p>${campo("display:block; width:100%;")}</div>`).join("")}
    </div>
    <div style="flex:1;">
      <p class="h2" style="color:var(--verde); margin-bottom:1.5mm;">Meu acompanhamento<br>ao longo do ano</p>
      <p class="corpo" style="margin-bottom:1.5mm;">Marque os meses em que conseguiu praticar cada hábito com regularidade.</p>
      ${[["JAN", "FEV", "MAR", "ABR", "MAI", "JUN"], ["JUL", "AGO", "SET", "OUT", "NOV", "DEZ"]].map(meses => `
      <table style="width:100%; border-collapse:collapse; margin-bottom:1.5mm;">
        <thead><tr style="background:var(--coral);">
          <td class="legenda" style="color:#fff; padding:1.4mm 2mm;">Hábito</td>
          ${meses.map(m => `<td class="legenda" style="color:#fff; padding:1.4mm; text-align:center;">${m}</td>`).join("")}
        </tr></thead>
        <tbody>${[1, 2, 3].map(n => `<tr><td class="corpo-medium" style="padding:1.6mm 2mm; border-bottom:.3mm solid var(--linha);">0${n}</td>${meses.map(() => `<td style="padding:1.6mm; border-bottom:.3mm solid var(--linha); text-align:center;">${campoCheck()}</td>`).join("")}</tr>`).join("")}</tbody>
      </table>`).join("")}
    </div>
  </div>
  <p class="epigrafe" style="text-align:center;">Constância não é fazer perfeitamente. É continuar, mesmo quando precisamos recomeçar.</p>
`));

// 10 — MEU COMPROMISSO COMIGO MESMA
paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="color:var(--rosa); margin-bottom:3mm; flex:none;">Meu compromisso<br>comigo mesma</div>
    <p class="corpo" style="max-width:165mm; margin-bottom:1mm; flex:none;">Antes de começar a planejar a escola, quero que você faça um último exercício. Pense em tudo o que escreveu até aqui: seus sonhos, suas necessidades, seus limites, suas metas e a mulher que deseja ser.</p>
    <p class="corpo-medium" style="margin-bottom:3.5mm; flex:none;">Agora, transforme essas reflexões em um compromisso pessoal.</p>
    <p class="h1" style="color:var(--coral); margin-bottom:3mm; flex:none;">Em 2027, eu me comprometo a…</p>
    <div style="flex:none; margin-bottom:2.5mm;">${["Cuidar mais de:", "Dedicar tempo para:", "Respeitar:", "Ter coragem de:", "Não deixar para depois:"].map((l, i) => `<div style="display:flex; gap:2mm; margin-bottom:3mm;"><span class="corpo-medium" style="color:${["var(--laranja)", "var(--verde)", "var(--rosa)", "var(--vinho)", "var(--coral)"][i]}; flex:none;">${l}</span>${campo("flex:1; height:auto;")}</div>`).join("")}</div>
    <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">
      <div style="background:var(--bege); border-radius:3mm; padding:3.5mm 4mm; flex:none;">
        <p class="h2" style="color:var(--laranja); margin-bottom:2mm;">Uma promessa que faço a mim mesma:</p>
        <div style="display:flex; flex-direction:column; gap:2mm;">${[0, 1, 2].map(() => campo("display:block; width:100%; background:transparent;")).join("")}</div>
      </div>
      <p class="epigrafe" style="flex:none;">Que, ao final deste ano, eu possa olhar para trás e reconhecer não apenas tudo o que construí, mas também o quanto vivi.</p>
      <div style="flex:none;">
        <p class="corpo-medium" style="color:var(--verde); margin-bottom:3mm;">Agora, vamos construir a escola que você deseja liderar.</p>
        <div style="display:flex; gap:12mm; max-width:160mm; align-items:baseline; padding-top:2.5mm; border-top:.3mm solid var(--linha);">
          <span class="corpo-medium" style="flex:none;">Data:</span>${campo("width:28mm; height:auto;", "___/___/2027")}
          <span class="corpo-medium" style="flex:none;">Assinatura:</span>${campo("flex:1; height:auto;")}
        </div>
      </div>
    </div>
  </div>
`));

// 13 — MINHA IDENTIDADE COMO LÍDER
paginas.push(pag("par", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="flex:none;">Parte 2 — A escola que eu quero construir</div>
    <div class="titulo-secao" style="color:var(--vinho); margin-bottom:3mm; flex:none;">Minha identidade<br>como líder</div>
    <p class="corpo" style="max-width:178mm; margin-bottom:1.2mm; flex:none;">Uma escola carrega muito da identidade de quem a lidera. Nossas decisões, nossos valores e a forma como conduzimos as pessoas influenciam diretamente a cultura que construímos.</p>
    <p class="corpo" style="max-width:178mm; margin-bottom:3mm; flex:none;">Antes de definir as metas da sua escola, reflita sobre a líder que você é e a líder que deseja se tornar.</p>
    <div style="display:flex; gap:8mm; flex:1; min-height:0;">
      <div style="flex:1; min-width:0; border-right:.35mm solid var(--linha); padding-right:4mm; display:flex; flex-direction:column;">
        <p class="corpo-medium" style="margin-bottom:1.2mm;">Meu propósito como gestora:</p>
        ${campo("display:block; width:100%; margin-bottom:1.2mm;")}${campo("display:block; width:100%; margin-bottom:3mm;")}
        <p class="corpo-medium" style="margin-bottom:1.4mm;">Três valores dos quais não abro mão:</p>
        ${[1, 2, 3].map(n => `<div style="display:flex; align-items:baseline; gap:2mm; margin-bottom:1.4mm;"><span class="legenda" style="color:var(--vinho); flex:none;">0${n}</span>${campo("flex:1; height:auto;")}</div>`).join("")}
      </div>
      <div style="flex:1; min-width:0; display:flex; flex-direction:column; justify-content:space-between;">
        ${["Como desejo que minha equipe me reconheça?", "Como desejo que as famílias reconheçam minha escola?", "O que preciso desenvolver na minha liderança?", "O que preciso aprender a delegar?"].map(q => `<div><p class="corpo-medium" style="margin-bottom:1.2mm;">${q}</p>${campo("display:block; width:100%;")}</div>`).join("")}
      </div>
    </div>
    <p class="epigrafe" style="margin-top:2.5mm; flex:none;">Uma escola não cresce apenas quando aumenta seus números. Ela cresce quando sua liderança também evolui.</p>
  </div>
`));

// 14 — RETRATO ATUAL DA MINHA ESCOLA
paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="color:var(--laranja); margin-bottom:2mm; flex:none;">Retrato atual<br>da minha escola</div>
    <p class="corpo" style="max-width:178mm; margin-bottom:2.6mm; flex:none;">Antes de estabelecer metas, precisamos conhecer a realidade da escola. Registre os principais indicadores do seu ponto de partida.</p>
    <div class="legenda" style="color:var(--vinho); margin-bottom:1.2mm; flex:none;">Identificação</div>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:1mm 8mm; margin-bottom:2mm; flex:none;">
      <div><div class="legenda" style="opacity:.6; margin-bottom:.6mm;">Nome da escola</div>${campo("display:block; width:100%; height:5mm;")}</div>
      <div><div class="legenda" style="opacity:.6; margin-bottom:.6mm;">Ano de fundação</div>${campo("display:block; width:100%; height:5mm;")}</div>
      <div><div class="legenda" style="opacity:.6; margin-bottom:.6mm;">Segmentos atendidos</div>${campo("display:block; width:100%; height:5mm;")}</div>
      <div><div class="legenda" style="opacity:.6; margin-bottom:.6mm;">Capacidade total de atendimento</div>${campo("display:block; width:100%; height:5mm;")}</div>
    </div>
    <div class="legenda" style="color:var(--vinho); margin-bottom:1.2mm; flex:none;">Meus indicadores atuais</div>
    <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:2mm; margin-bottom:2mm; flex:none;">
      ${quadroIndicador("Total de alunos matriculados", "var(--vinho)")}
      ${quadroIndicador("Total de vagas disponíveis", "var(--laranja)")}
      ${quadroIndicador("Total de colaboradores", "var(--verde)")}
      ${quadroIndicador("Mensalidade média", "var(--rosa)")}
      ${quadroIndicador("Faturamento médio mensal", "var(--vinho)")}
      ${quadroIndicador("Taxa de ocupação", "var(--laranja)")}
    </div>
    <div class="legenda" style="color:var(--vinho); margin-bottom:1mm; flex:none;">Minha estrutura atual</div>
    <div style="flex:none; margin-bottom:1.8mm;">${tabelaBranco(["Segmento ou turma", "Capacidade", "Matriculados", "Vagas"], 7, "var(--laranja)")}</div>
    <p class="corpo-medium" style="margin-bottom:.8mm; flex:none;">Qual é o principal desafio da minha escola hoje?</p>
    ${campo("display:block; width:100%; height:5mm; margin-bottom:1.6mm;")}
    <p class="epigrafe" style="flex:none;">Conhecer os números da escola é o primeiro passo para tomar decisões mais conscientes.</p>
  </div>
`));

// 15 — RODA DOS PILARES DA GESTÃO ESCOLAR
paginas.push(pag("par", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="color:var(--verde); margin-bottom:1.2mm; flex:none;">Roda dos pilares<br>da gestão escolar</div>
    <p class="corpo" style="margin-bottom:1.6mm; font-size:3.2mm; flex:none;">Avalie cada pilar de 0 a 10 no início, no meio e no final do ano, e registre uma ação concreta para evoluir.</p>
    <div style="display:flex; gap:4mm; align-items:flex-start; flex:1; min-height:0;">
      <div style="flex:none;">${rodaPilaresSVG()}</div>
      <div style="flex:1; min-width:0;">
        <div style="display:flex; gap:1mm; margin-bottom:.8mm; padding-right:.5mm;">
          <span style="flex:1;"></span>
          <span class="legenda" style="width:6.5mm; text-align:center; opacity:.6; font-size:1.9mm;">INÍ.</span>
          <span class="legenda" style="width:6.5mm; text-align:center; opacity:.6; font-size:1.9mm;">MEIO</span>
          <span class="legenda" style="width:6.5mm; text-align:center; opacity:.6; font-size:1.9mm;">FIM</span>
        </div>
        ${PILARES.map((p, i) => `
        <div style="margin-bottom:1.9mm;">
          <div style="display:flex; align-items:baseline; gap:1mm;">
            <span class="corpo-medium" style="color:${CICLO_CORES[i % 3]}; flex:1; font-size:2.9mm;">${p}</span>
            ${campo("width:6.5mm; height:auto; text-align:center;")}
            ${campo("width:6.5mm; height:auto; text-align:center;")}
            ${campo("width:6.5mm; height:auto; text-align:center;")}
          </div>
          ${campo("display:block; width:100%; height:auto; font-size:3mm; margin-top:.5mm;", "uma ação para evoluir")}
        </div>`).join("")}
      </div>
    </div>
    <p class="epigrafe" style="margin-top:1mm; font-size:3.4mm; flex:none;">Uma escola estruturada não depende de uma única área funcionando bem, mas do equilíbrio entre todos os seus pilares.</p>
  </div>
`));

// 16 — DIAGNÓSTICO DA MINHA ESCOLA (SWOT)
paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="color:var(--rosa); margin-bottom:2mm; flex:none;">Diagnóstico<br>da minha escola</div>
    <p class="corpo" style="max-width:178mm; margin-bottom:1mm; flex:none;">Olhar estrategicamente para a escola significa reconhecer suas potencialidades, identificar fragilidades e compreender o ambiente em que ela está inserida.</p>
    <p class="corpo-medium" style="color:var(--vinho); margin-bottom:2.6mm; flex:none;">Preencha os quatro quadros abaixo.</p>
    <div style="display:grid; grid-template-columns:1fr 1fr; grid-template-rows:minmax(0,1fr) minmax(0,1fr); gap:3mm; flex:1; min-height:0; margin-bottom:2.6mm;">
      <div style="background:#E2EDEB; border-radius:3mm; padding:2.6mm 3mm; display:flex; flex-direction:column;"><div class="h2" style="color:var(--verde); margin-bottom:1mm; flex:none;">Pontos fortes</div><p class="legenda" style="opacity:.7; margin-bottom:1.4mm; flex:none;">O que fazemos bem? Quais são nossos diferenciais? O que as famílias valorizam em nossa escola?</p>${campoArea("flex:1; width:100%; border:none; background:transparent;")}</div>
      <div style="background:#F8E3EF; border-radius:3mm; padding:2.6mm 3mm; display:flex; flex-direction:column;"><div class="h2" style="color:var(--rosa); margin-bottom:1mm; flex:none;">Pontos que precisam melhorar</div><p class="legenda" style="opacity:.7; margin-bottom:1.4mm; flex:none;">Quais processos, resultados ou situações precisam de atenção?</p>${campoArea("flex:1; width:100%; border:none; background:transparent;")}</div>
      <div style="background:#FDEDDF; border-radius:3mm; padding:2.6mm 3mm; display:flex; flex-direction:column;"><div class="h2" style="color:var(--laranja); margin-bottom:1mm; flex:none;">Oportunidades</div><p class="legenda" style="opacity:.7; margin-bottom:1.4mm; flex:none;">Quais possibilidades de crescimento, inovação, parcerias ou melhorias podemos aproveitar?</p>${campoArea("flex:1; width:100%; border:none; background:transparent;")}</div>
      <div style="background:#F4E6EE; border-radius:3mm; padding:2.6mm 3mm; display:flex; flex-direction:column;"><div class="h2" style="color:var(--vinho); margin-bottom:1mm; flex:none;">Ameaças e desafios</div><p class="legenda" style="opacity:.7; margin-bottom:1.4mm; flex:none;">Quais fatores internos ou externos podem dificultar nossos resultados?</p>${campoArea("flex:1; width:100%; border:none; background:transparent;")}</div>
    </div>
    <p class="corpo-medium" style="margin-bottom:1mm; flex:none;">Minha prioridade a partir deste diagnóstico:</p>
    ${campo("display:block; width:100%; flex-shrink:0;")}
  </div>
`));

// 17 — MINHA VISÃO DE FUTURO PARA 2027
paginas.push(pag("par", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="color:var(--coral); margin-bottom:2.2mm; flex:none;">Minha visão de futuro<br>para 2027</div>
    <p class="corpo" style="max-width:178mm; margin-bottom:1mm; flex:none;">Imagine que chegamos ao último dia de 2027 e você está olhando para tudo o que sua escola construiu ao longo do ano.</p>
    <p class="corpo-medium" style="color:var(--laranja); margin-bottom:2.4mm; flex:none;">Quais resultados fariam você sentir orgulho da gestão que realizou?</p>
    <div style="display:flex; flex-direction:column; gap:1.8mm; flex:none;">${[
      ["Quero que minha escola seja reconhecida por…", "var(--laranja)", "#FDEDDF"],
      ["Quero alcançar os seguintes resultados financeiros…", "var(--verde)", "#E2EDEB"],
      ["Quero que minha equipe esteja…", "var(--rosa)", "#F8E3EF"],
      ["Quero que nossas famílias e nossos alunos vivenciem…", "var(--vinho)", "#F4E6EE"],
      ["Quero que minha rotina como diretora seja…", "var(--coral)", "var(--bege)"]
    ].map(([q, cor, bg]) => `<div style="background:${bg}; border-radius:2.5mm; padding:2mm 3mm; display:flex; gap:2.5mm; align-items:baseline;"><span class="corpo-medium" style="color:${cor}; flex:none; max-width:64mm; font-size:3.4mm;">${q}</span>${campo("flex:1; height:auto; background:transparent;")}</div>`).join("")}</div>
    <div class="legenda" style="color:var(--rosa); margin:2.2mm 0 1.4mm; flex:none;">Minha visão de sucesso para 2027</div>
    <div style="flex:1; min-height:0; background:#FDE3DE; border-radius:3mm; padding:3mm;">${campoArea("display:block; width:100%; height:100%; border:none; background:transparent;")}</div>
    <p class="epigrafe" style="margin-top:2.4mm; flex:none;">Antes de construir um plano, precisamos saber onde queremos chegar.</p>
  </div>
`));

// 18 — MINHAS CINCO GRANDES METAS DE GESTÃO
paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="color:var(--laranja); margin-bottom:2.2mm; flex:none;">Minhas cinco grandes<br>metas de gestão</div>
    <p class="corpo" style="max-width:178mm; margin-bottom:2.2mm; flex:none;">Uma escola pode ter muitas demandas, mas precisa ter prioridades claras. Defina as cinco grandes metas que orientarão suas decisões e ações ao longo de 2027.</p>
    <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">
      ${[0, 1, 2, 3, 4].map(i => { const cor = CICLO4[i], claras = ["#F4E6EE", "#FDEDDF", "#E2EDEB", "#F8E3EF"][i % 4]; return `
      <div style="background:${claras}; border-radius:2.6mm; padding:1.8mm 3mm;">
        <div style="display:flex; align-items:baseline; gap:2.5mm; margin-bottom:1mm;"><span class="h2" style="color:${cor}; flex:none;">META 0${i + 1}</span><span class="corpo-medium" style="opacity:.7;">O que quero alcançar?</span>${campo("flex:1; height:auto;")}</div>
        <div style="display:flex; gap:2mm;">
          <span class="legenda" style="opacity:.6; flex:none;">Ação:</span>${campo("flex:1.6; height:auto;")}
          <span class="legenda" style="opacity:.6; flex:none;">Responsável:</span>${campo("flex:1; height:auto;")}
          <span class="legenda" style="opacity:.6; flex:none;">Prazo:</span>${campo("width:16mm; height:auto;")}
          <span class="legenda" style="opacity:.6; flex:none;">Indicador:</span>${campo("flex:1; height:auto;")}
        </div>
      </div>`; }).join("")}
    </div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Uma meta sem ação definida continua sendo apenas uma intenção.</p>
  </div>
`));

// 19 — PLANEJAMENTO FINANCEIRO ANUAL
(function () {
  function campoFin(tipo, placeholder) {
    fieldSeq++;
    return `<input type="text" class="campo campo-input fin-input" data-field="f${fieldSeq}" data-fin="${tipo}" style="display:block; width:100%; height:4.6mm; text-align:center; font-size:2.9mm;" placeholder="${placeholder || "R$ 0,00"}">`;
  }
  const linhasFin = MESES.map((m, i) => `<tr class="fin-row" style="background:${i % 2 ? "#FBF6EF" : "transparent"};">
      <td class="corpo-medium" style="padding:.6mm 1.6mm; border-bottom:.3mm solid var(--linha); font-size:2.9mm;">${m}</td>
      <td style="padding:.6mm 1mm; border-bottom:.3mm solid var(--linha);">${campoFin("prevista")}</td>
      <td style="padding:.6mm 1mm; border-bottom:.3mm solid var(--linha);">${campoFin("realizada")}</td>
      <td style="padding:.6mm 1mm; border-bottom:.3mm solid var(--linha);">${campoFin("despesa")}</td>
      <td style="padding:.6mm 1mm; border-bottom:.3mm solid var(--linha); background:#E2EDEB; text-align:center; font-size:2.9mm; font-weight:700; color:var(--verde);" class="fin-resultado">R$ 0,00</td>
    </tr>`).join("");
  const quadroPrioridade = (cor, bg, titulo, nLinhas) => `<div style="flex:1; background:${bg}; border-radius:2.8mm; padding:2.4mm 3mm; display:flex; flex-direction:column;"><p class="corpo-medium" style="color:${cor}; margin-bottom:1.2mm; font-size:3.3mm; flex:none;">${titulo}</p><div style="display:flex; flex-direction:column; gap:1mm;">${[...Array(nLinhas)].map(() => campo("display:block; width:100%; height:5mm; background:transparent;")).join("")}</div></div>`;
  paginas.push(pag("par", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="color:var(--laranja); margin-bottom:1.6mm; flex:none;">Planejamento<br>financeiro anual</div>
    <p class="corpo" style="max-width:178mm; margin-bottom:2mm; flex:none;">Uma escola financeiramente saudável consegue investir, crescer e oferecer melhores condições de trabalho e atendimento. Planejar as finanças é uma responsabilidade estratégica da direção.</p>
    <div class="legenda" style="color:var(--laranja); margin-bottom:1.2mm; flex:none;">Meus objetivos financeiros</div>
    <div style="display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:2mm; margin-bottom:2.4mm; flex:none;">
      ${quadroIndicador("Meta de faturamento mensal", "var(--laranja)", "#FDEDDF", "R$")}
      ${quadroIndicador("Meta de faturamento anual", "var(--verde)", "#E2EDEB", "R$")}
      ${quadroIndicador("Limite de despesas mensais", "var(--vinho)", "#F4E6EE", "R$")}
      ${quadroIndicador("Meta de reserva financeira", "var(--rosa)", "#F8E3EF", "R$")}
      ${quadroIndicador("Meta de inadimplência", "var(--coral)", "#FDE3DE", "%")}
      ${quadroIndicador("Margem de resultado desejada", "var(--verde)", "var(--bege)", "%")}
    </div>
    <div class="legenda" style="color:var(--verde); margin-bottom:.8mm; flex:none;">Acompanhamento financeiro anual</div>
    <div style="flex:none;">
      <table style="width:100%; border-collapse:collapse;">
        <thead><tr style="background:var(--verde);">
          <td class="legenda" style="color:#fff; padding:1mm 1.6mm;">Mês</td>
          <td class="legenda" style="color:#fff; padding:1mm; text-align:center;">Receita prevista</td>
          <td class="legenda" style="color:#fff; padding:1mm; text-align:center;">Receita realizada</td>
          <td class="legenda" style="color:#fff; padding:1mm; text-align:center;">Despesas</td>
          <td class="legenda" style="color:#fff; padding:1mm; text-align:center;">Resultado</td>
        </tr></thead>
        <tbody>${linhasFin}
        <tr class="fin-total-row" style="background:var(--laranja);">
          <td class="corpo-medium" style="color:#fff; padding:1mm 1.6mm; font-size:2.9mm; font-weight:800;">TOTAL</td>
          <td class="fin-total" data-fin="prevista" style="color:#fff; padding:1mm; text-align:center; font-size:2.8mm; font-weight:700;">R$ 0,00</td>
          <td class="fin-total" data-fin="realizada" style="color:#fff; padding:1mm; text-align:center; font-size:2.8mm; font-weight:700;">R$ 0,00</td>
          <td class="fin-total" data-fin="despesa" style="color:#fff; padding:1mm; text-align:center; font-size:2.8mm; font-weight:700;">R$ 0,00</td>
          <td class="fin-resultado-total" style="color:#fff; padding:1mm; text-align:center; font-size:2.8mm; font-weight:800;">R$ 0,00</td>
        </tr>
        </tbody>
      </table>
    </div>
    <div style="display:flex; gap:6mm; margin-top:2.6mm; flex:none;">
      ${quadroPrioridade("var(--coral)", "#FDE3DE", "Minha principal prioridade financeira em 2027:", 2)}
      ${quadroPrioridade("var(--rosa)", "#F8E3EF", "O que preciso deixar de fazer para alcançá-la:", 2)}
    </div>
  </div>
`));
})();

// 20 — METAS DE MATRÍCULAS E REMATRÍCULAS
(function () {
  const colEsq = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN"], colDir = ["JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];
  const linhasMat = colEsq.map((m, i) => `<tr style="background:${i % 2 ? "#FBF6EF" : "transparent"};">
      <td class="corpo-medium" style="padding:1mm 1.6mm; border-bottom:.3mm solid var(--linha); font-size:3mm;">${m}</td>
      <td style="padding:1mm; border-bottom:.3mm solid var(--linha);">${campo("display:block; width:100%; height:4.4mm; background:transparent;")}</td>
      <td style="padding:1mm; border-bottom:.3mm solid var(--linha);">${campo("display:block; width:100%; height:4.4mm; background:transparent;")}</td>
      <td class="corpo-medium" style="padding:1mm 1.6mm; border-bottom:.3mm solid var(--linha); font-size:3mm;">${colDir[i]}</td>
      <td style="padding:1mm; border-bottom:.3mm solid var(--linha);">${campo("display:block; width:100%; height:4.4mm; background:transparent;")}</td>
      <td style="padding:1mm; border-bottom:.3mm solid var(--linha);">${campo("display:block; width:100%; height:4.4mm; background:transparent;")}</td>
    </tr>`).join("");
  const quadroEstrategia = (cor, bg, titulo) => `<div style="flex:1; background:${bg}; border-radius:2.8mm; padding:2.6mm 3mm; display:flex; flex-direction:column;"><p class="corpo-medium" style="color:${cor}; margin-bottom:1.4mm; font-size:3.3mm; flex:none;">${titulo}</p><div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1, 2, 3].map(() => campo("display:block; width:100%; height:5mm; background:transparent;")).join("")}</div></div>`;
  paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="color:var(--laranja); margin-bottom:2mm; flex:none;">Metas de matrículas<br>e rematrículas</div>
    <p class="corpo" style="max-width:178mm; margin-bottom:2.4mm; flex:none;">O crescimento da escola precisa ser planejado. Captar novos alunos é importante, mas manter as famílias que já confiam no nosso trabalho também é fundamental.</p>
    <div class="legenda" style="color:var(--verde); margin-bottom:1.4mm; flex:none;">Meus indicadores</div>
    <div style="display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:2.5mm; margin-bottom:3mm; flex:none;">
      ${quadroIndicador("Alunos no início do ano", "var(--rosa)", "#FDE3DE")}
      ${quadroIndicador("Capacidade total da escola", "var(--verde)", "#E2EDEB")}
      ${quadroIndicador("Meta de alunos ao final do ano", "var(--laranja)", "#FDEDDF")}
      ${quadroIndicador("Meta de novas matrículas", "var(--vinho)", "#F8E3EF")}
      ${quadroIndicador("Meta de rematrículas", "var(--coral)", "var(--bege)")}
      ${quadroIndicador("Meta de retenção (%)", "var(--vinho)", "#F4E6EE")}
    </div>
    <div class="legenda" style="color:var(--vinho); margin-bottom:1mm; flex:none;">Metas mensais de captação</div>
    <table style="width:100%; border-collapse:collapse; margin-bottom:2.6mm; flex:none;">
      <thead><tr style="background:var(--laranja);">
        <td class="legenda" style="color:#fff; padding:1mm 1.6mm;">Mês</td><td class="legenda" style="color:#fff; padding:1mm; text-align:center;">Meta</td><td class="legenda" style="color:#fff; padding:1mm; text-align:center;">Realizado</td>
        <td class="legenda" style="color:#fff; padding:1mm 1.6mm;">Mês</td><td class="legenda" style="color:#fff; padding:1mm; text-align:center;">Meta</td><td class="legenda" style="color:#fff; padding:1mm; text-align:center;">Realizado</td>
      </tr></thead>
      <tbody>${linhasMat}</tbody>
    </table>
    <div style="display:flex; gap:6mm; flex:1; min-height:0;">
      ${quadroEstrategia("var(--verde)", "#E2EDEB", "Minhas principais estratégias de captação")}
      ${quadroEstrategia("var(--rosa)", "#F8E3EF", "Minhas principais estratégias de retenção")}
    </div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Uma escola que deseja crescer precisa trabalhar suas matrículas durante todo o ano.</p>
  </div>
`));
})();

// 21 — GESTÃO DE PESSOAS E DESENVOLVIMENTO DA EQUIPE
paginas.push(pag("par", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="color:var(--vinho); margin-bottom:2.2mm; flex:none;">Gestão de pessoas e<br>desenvolvimento da equipe</div>
    <p class="corpo" style="max-width:178mm; margin-bottom:2mm; flex:none;">Uma equipe alinhada não se constrói apenas com cobranças. Ela precisa de clareza, formação, acompanhamento e direcionamento.</p>
    <div style="display:flex; gap:8mm; margin-bottom:2.6mm; flex:none;">
      <div style="flex:1;"><p class="corpo-medium" style="margin-bottom:1mm;">O que minha equipe precisa desenvolver neste ano?</p>${campo("display:block; width:100%;")}</div>
      <div style="flex:1;"><p class="corpo-medium" style="margin-bottom:1mm;">Quais comportamentos quero fortalecer na cultura da escola?</p>${campo("display:block; width:100%;")}</div>
    </div>
    <div class="legenda" style="color:var(--vinho); margin-bottom:1mm; flex:none;">Plano de desenvolvimento da equipe</div>
    <div style="flex:none; margin-bottom:2.8mm;">${tabelaBranco(["Tema da formação", "Público", "Previsão"], 5, "var(--vinho)")}</div>
    <div class="legenda" style="color:var(--vinho); margin-bottom:1.4mm; flex:none;">Processos de gestão de pessoas que preciso fortalecer</div>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0 6mm; margin-bottom:2.4mm; flex:none;">${checklistItens(["Descrição de cargos e responsabilidades.", "Integração de novos colaboradores.", "Formação continuada.", "Reuniões de alinhamento.", "Avaliação de desempenho.", "Feedbacks individuais.", "Reconhecimento e valorização.", "Acompanhamento de metas e resultados."])}</div>
    <p class="corpo-medium" style="margin-bottom:1mm; flex:none;">Minha principal ação para fortalecer a equipe:</p>
    ${campo("display:block; width:100%; flex:none;")}
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Desenvolver pessoas também é desenvolver a escola.</p>
  </div>
`));

// 22 — QUALIDADE PEDAGÓGICA E EXPERIÊNCIA DO ALUNO
paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="color:var(--verde); margin-bottom:2.2mm; flex:none;">Qualidade pedagógica e<br>experiência do aluno</div>
    <p class="corpo" style="max-width:178mm; margin-bottom:2.2mm; flex:none;">A qualidade de uma escola precisa ser percebida no cotidiano: nas experiências das crianças, no trabalho dos professores, na organização dos ambientes e no relacionamento com as famílias.</p>
    <div style="display:flex; gap:6mm; margin-bottom:2.6mm; flex:none;">
      <div style="flex:1;"><p class="corpo-medium" style="margin-bottom:1mm;">O que queremos fortalecer em nossa proposta pedagógica?</p>${campo("display:block; width:100%;")}</div>
      <div style="flex:1;"><p class="corpo-medium" style="margin-bottom:1mm;">Quais experiências queremos proporcionar aos nossos alunos?</p>${campo("display:block; width:100%;")}</div>
      <div style="flex:1;"><p class="corpo-medium" style="margin-bottom:1mm;">O que precisamos melhorar na rotina pedagógica?</p>${campo("display:block; width:100%;")}</div>
    </div>
    <div class="legenda" style="color:var(--vinho); margin-bottom:1mm; flex:none;">Prioridades pedagógicas de 2027</div>
    <div style="flex:none; margin-bottom:2.8mm;">${tabelaBranco(["Prioridade", "Ação", "Prazo"], 4, "var(--verde)")}</div>
    <div class="legenda" style="color:var(--vinho); margin-bottom:1.4mm; flex:none;">Como vamos acompanhar a qualidade?</div>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0 6mm; margin-bottom:2.4mm; flex:none;">${checklistItens(["Acompanhamento dos planejamentos.", "Observação das práticas pedagógicas.", "Registros do desenvolvimento dos alunos.", "Formação dos professores.", "Avaliação dos projetos realizados.", "Escuta das famílias."])}</div>
    <p class="corpo-medium" style="margin-bottom:1mm; flex:none;">Um diferencial pedagógico que desejo fortalecer:</p>
    ${campo("display:block; width:100%; flex:none;")}
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Qualidade pedagógica não se sustenta apenas no discurso. Ela precisa aparecer nas práticas diárias.</p>
  </div>
`));

// 23 — MARKETING, COMUNICAÇÃO E RELACIONAMENTO
paginas.push(pag("par", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="color:var(--laranja); margin-bottom:2.2mm; flex:none;">Marketing, comunicação<br>e relacionamento</div>
    <p class="corpo" style="max-width:178mm; margin-bottom:2.4mm; flex:none;">A comunicação da escola precisa ser intencional. Ela deve transmitir nossa identidade, fortalecer a confiança das famílias e tornar nossos diferenciais conhecidos.</p>
    <div style="display:flex; gap:5mm; flex:none; margin-bottom:2.6mm;">
      <div style="flex:1; background:#FDEDDF; border-radius:2.6mm; padding:2.4mm 3mm;">
        <div class="h2" style="color:var(--laranja); margin-bottom:1.4mm;">Posicionamento</div>
        <p class="legenda" style="opacity:.7; margin-bottom:.8mm;">Como desejo que minha escola seja percebida?</p>${campo("display:block; width:100%; margin-bottom:1.6mm;")}
        <p class="legenda" style="opacity:.7; margin-bottom:.8mm;">Três diferenciais que precisamos comunicar melhor:</p>${campo("display:block; width:100%;")}
      </div>
      <div style="flex:1; background:#E2EDEB; border-radius:2.6mm; padding:2.4mm 3mm;">
        <div class="h2" style="color:var(--verde); margin-bottom:1.4mm;">Marketing e captação</div>
        <p class="legenda" style="opacity:.7; margin-bottom:.8mm;">Quais canais de divulgação vamos fortalecer?</p>${campo("display:block; width:100%; margin-bottom:1.6mm;")}
        <p class="legenda" style="opacity:.7; margin-bottom:.8mm;">Quais ações de captação pretendemos realizar?</p>${campo("display:block; width:100%;")}
      </div>
      <div style="flex:1; background:#F4E6EE; border-radius:2.6mm; padding:2.4mm 3mm;">
        <div class="h2" style="color:var(--vinho); margin-bottom:1.4mm;">Comunicação com as famílias</div>
        <p class="legenda" style="opacity:.7; margin-bottom:.8mm;">O que precisamos melhorar em nossa comunicação?</p>${campo("display:block; width:100%; margin-bottom:1.6mm;")}
        <p class="legenda" style="opacity:.7; margin-bottom:.8mm;">Ações para fortalecer o relacionamento e a fidelização?</p>${campo("display:block; width:100%;")}
      </div>
    </div>
    <div class="legenda" style="color:var(--vinho); margin-bottom:1mm; flex:none;">Meu plano de ação</div>
    <div style="flex:none;">${tabelaBranco(["Ação", "Responsável", "Prazo"], 8, "var(--laranja)")}</div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Não basta oferecer um bom trabalho. Precisamos saber comunicar o valor daquilo que entregamos.</p>
  </div>
`));

// 24 — CALENDÁRIO ANUAL 2027
paginas.push(pag("par", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div style="display:flex; align-items:baseline; gap:3mm; margin-bottom:3mm; flex:none;">
      <div class="h1" style="color:var(--vinho);">Calendário anual</div>
      <div class="h1" style="color:var(--verde);">2027</div>
    </div>
    <div style="display:grid; grid-template-columns:repeat(4,1fr); grid-template-rows:repeat(3,1fr); gap:4mm 6mm; flex:1; min-height:0;">
      ${[...Array(12)].map((_, i) => miniMes(i)).join("")}
    </div>
    <p class="legenda" style="opacity:.6; margin-top:2.5mm; flex:none;">Em vinho, os feriados nacionais já considerados neste planner.</p>
  </div>
`));

// 25 — CALENDÁRIO ESCOLAR (cole o seu)
paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="color:var(--laranja); margin-bottom:2.5mm; flex:none;">Calendário escolar</div>
    <p class="corpo" style="max-width:170mm; margin-bottom:3mm; flex:none;">Cada escola tem o seu próprio calendário letivo. Cole aqui o calendário oficial da sua instituição ou registre abaixo as datas que não podem passar despercebidas.</p>
    <div style="flex:1; min-height:0; background:#F3EFE8; border-radius:4mm; border:.4mm dashed var(--linha); padding:4mm; margin-bottom:3.5mm;">
      ${campoArea("display:block; width:100%; height:100%; border:none; background:transparent;")}
    </div>
    <div class="legenda" style="color:var(--vinho); margin-bottom:2mm; flex:none;">Datas que não posso esquecer</div>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:2mm 8mm; flex:none;">
      ${["Início do ano letivo", "Recesso escolar", "Conselhos de classe", "Reuniões de pais", "Provas e avaliações finais", "Formatura / encerramento"].map(l => `<div style="display:flex; align-items:center; gap:2mm;">${campoCheck()}<span class="corpo-medium" style="flex:none;">${l}:</span>${campo("flex:1; height:auto;")}</div>`).join("")}
    </div>
  </div>
`));

// 12a — CAPA DE JANEIRO (abertura mensal, artística — mesma família visual da capa principal)
paginas.push(pag("par", `
  ${ornamento("canto_superior_esquerdo.png", "top:-8mm; left:-8mm; width:96mm; z-index:1;")}
  ${ornamento("canto_inferior_direito.png", "bottom:-9mm; right:-9mm; width:104mm; z-index:1;")}
  <div style="position:relative; z-index:2; display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; text-align:center;">
    <div style="font-family:'Montserrat',sans-serif; font-weight:800; font-size:29mm; line-height:.85; letter-spacing:-1.5mm; text-transform:lowercase; color:var(--verde);">janeiro.</div>
    <div style="font-family:'Montserrat',sans-serif; font-weight:800; font-size:5.6mm; letter-spacing:.2mm; text-transform:uppercase; color:var(--laranja); margin:5mm 0 4mm;">Tempo de preparar.</div>
    <p style="font-family:'Montserrat',sans-serif; font-weight:500; font-style:italic; font-size:4.6mm; line-height:1.4; color:var(--tinta); opacity:.85; max-width:140mm;">O que você organiza hoje sustenta aquilo que deseja construir amanhã.</p>
  </div>
`, "background:var(--bege);"));

// 12b/12c — NA SALA DA DIRETORA (conversa de janeiro) + FERRAMENTA ESTRATÉGICA
paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="color:var(--laranja); flex:none;">Na Sala da Diretora · Janeiro</div>
    <div style="font-family:'Montserrat',sans-serif; font-weight:800; font-size:9mm; letter-spacing:-.3mm; line-height:1; margin-bottom:4.5mm; flex:none;"><span style="color:var(--tinta);">Antes de</span> <span style="color:var(--rosa);">começar</span></div>
    <div style="display:flex; gap:6mm; flex:none; margin-bottom:3.5mm;">
      <div style="flex:1.35;">
        <p class="corpo" style="font-size:4mm; margin-bottom:3mm;">Diretora, um bom ano letivo começa antes da chegada dos alunos.</p>
        <p class="corpo" style="font-size:4mm; margin-bottom:3mm;">Janeiro é o momento de preparar a escola, organizar processos, alinhar a equipe e revisar tudo aquilo que precisa funcionar quando as aulas começarem.</p>
        <p class="corpo-medium" style="font-size:4mm; color:var(--coral);">Não espere os problemas aparecerem para decidir como resolvê-los. Antecipe situações, distribua responsabilidades e estabeleça prioridades.</p>
      </div>
      <div style="flex:1; background:#FDE3DE; border-radius:3mm; padding:4mm 3.6mm; display:flex; align-items:center;">
        <p class="corpo-medium" style="color:var(--laranja); font-size:4.3mm; text-align:center;">Uma escola organizada não é aquela que nunca enfrenta imprevistos, mas aquela que possui estrutura para lidar com eles.</p>
      </div>
    </div>
    <p class="corpo-medium" style="font-size:4.1mm; color:var(--rosa); margin-bottom:3.5mm; flex:none;">Neste mês, concentre sua energia em construir uma base sólida para o ano que está começando.</p>
    <div style="display:flex; gap:7mm; flex:1; min-height:0; margin-bottom:3mm;">
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="font-size:3.8mm; min-height:11.5mm; margin-bottom:1.2mm;">O que preciso antecipar neste mês?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="font-size:3.8mm; min-height:11.5mm; margin-bottom:1.2mm;">O que não precisa depender exclusivamente de mim?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
    </div>
    <p style="background:#FDEDDF; color:var(--laranja); border-radius:3mm; padding:4.5mm 5mm; font-family:'Montserrat',sans-serif; font-weight:800; font-size:5.4mm; text-align:center; flex:none;">E lembre-se: você não precisa fazer tudo sozinha.</p>
  </div>
`));
paginas.push(pag("par", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="color:var(--laranja); margin-bottom:1.4mm; flex:none;">Minha escola está preparada?</div>
    <p class="corpo" style="margin-bottom:2mm; font-size:3.3mm; flex:none;">Utilize este checklist para acompanhar a preparação da escola para o início do ano letivo.</p>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0 6mm; flex:1; min-height:0;">
      <div>
        ${quadroChecklist("var(--vinho)", "#F4E6EE", "Gestão administrativa", ["Conferir contratos e documentos dos alunos.", "Atualizar cadastros e autorizações.", "Revisar regulamentos e procedimentos internos.", "Organizar horários e funcionamento da escola."])}
        ${quadroChecklist("var(--verde)", "#E2EDEB", "Gestão financeira", ["Atualizar a previsão de receitas e despesas.", "Conferir os pagamentos de matrículas.", "Organizar o fluxo de cobrança.", "Revisar o orçamento para o início do ano."])}
        ${quadroChecklist("var(--rosa)", "#F8E3EF", "Gestão de pessoas", ["Definir a distribuição da equipe.", "Organizar a formação inicial.", "Alinhar funções e responsabilidades.", "Apresentar os procedimentos internos."])}
        ${quadroChecklist("var(--laranja)", "#FDEDDF", "Gestão pedagógica", ["Revisar o planejamento pedagógico.", "Organizar o período de adaptação.", "Conferir os materiais das turmas.", "Alinhar as rotinas com a coordenação."])}
      </div>
      <div style="display:flex; flex-direction:column;">
        ${quadroChecklist("var(--vinho)", "#F4E6EE", "Estrutura física", ["Revisar os ambientes da escola.", "Conferir materiais e equipamentos.", "Organizar a limpeza e a manutenção.", "Verificar as condições de segurança."])}
        ${quadroChecklist("var(--verde)", "#E2EDEB", "Comunicação e relacionamento", ["Enviar as orientações de início do ano às famílias.", "Atualizar os canais de comunicação.", "Organizar a reunião inicial com os responsáveis.", "Alinhar as informações que serão repassadas pela equipe."])}
        ${quadroChecklist("var(--rosa)", "#F8E3EF", "Marketing e captação", ["Atualizar a disponibilidade de vagas.", "Revisar os materiais de divulgação.", "Retomar o contato com famílias interessadas.", "Organizar as ações de captação do mês."])}
        <div style="flex:1; min-height:0; display:flex; flex-direction:column;">
          <p class="corpo-medium" style="margin-bottom:1mm;">O que ainda preciso resolver?</p>
          <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1].map(() => campo("display:block; width:100%;")).join("")}</div>
        </div>
      </div>
    </div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Uma escola preparada não depende de improvisos.</p>
  </div>
`));

// 13 — CALENDÁRIO MENSAL
paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="h1" style="color:var(--laranja); text-transform:uppercase; margin-bottom:3mm; flex:none;">Calendário de janeiro</div>
    <div style="flex:1; min-height:0;">${calendarioMes(ANO, 0)}</div>
  </div>
`));

// 13b — ACOMPANHAMENTO FINANCEIRO E DE MATRÍCULAS DE JANEIRO
(function () {
  const campoFin2 = (cls, extra = "") => { fieldSeq++; return `<input type="text" class="campo campo-input ${cls}" data-field="f${fieldSeq}" style="width:26mm; height:auto; text-align:right; ${extra}" placeholder="R$">`; };
  const campoNum = (cls, extra = "") => { fieldSeq++; return `<input type="text" class="campo campo-input ${cls}" data-field="f${fieldSeq}" style="width:18mm; height:auto; text-align:right; ${extra}">`; };
  const linhaFin = (label, cls) => `<div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:1.4mm;"><span class="corpo-medium" style="font-size:3.3mm;">${label}</span>${campoFin2(cls)}</div>`;
  const linhaAluno = (label, cls) => `<div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:1.4mm;"><span class="corpo-medium" style="font-size:3.3mm;">${label}</span>${campoNum(cls)}</div>`;
  const indicadorCalc = (label, cls, bgVar) => `<div style="flex:1; background:${bgVar}; border-radius:2.6mm; padding:2.8mm 3mm; text-align:center;"><div class="legenda" style="color:#fff; opacity:.85; margin-bottom:1.2mm;">${label}</div><output class="${cls}" style="display:block; font-family:'Montserrat',sans-serif; font-weight:800; font-size:5.4mm; color:#fff;"></output></div>`;
  const quadroReflexao = (label, cor, corClara) => `<div style="flex:1; background:${corClara}; border-radius:2.6mm; padding:2.4mm 3mm; display:flex; flex-direction:column;"><p class="corpo-medium" style="color:${cor}; margin-bottom:1.3mm; font-size:3.3mm; flex:none;">${label}</p><div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1].map(() => campo("display:block; width:100%; height:5.6mm; background:transparent;")).join("")}</div></div>`;
  paginas.push(pag("par", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="color:var(--verde); font-size:6mm; margin-bottom:.8mm; flex:none;">Meus números,<br>minhas decisões</div>
    <p class="corpo" style="margin-bottom:2.2mm; font-size:3.3mm; flex:none;">Acompanhamento financeiro e de matrículas de janeiro.</p>
    <div style="display:flex; gap:5mm; flex:none; margin-bottom:2.4mm;">
      ${indicadorCalc("Resultado do mês", "jf-resultado", "var(--verde)")}
      ${indicadorCalc("Saldo final", "jf-saldo-final", "var(--laranja)")}
    </div>
    <div style="display:flex; gap:6mm; flex:none; margin-bottom:2.6mm;">
      <div style="flex:1; background:var(--bege); border-radius:3mm; padding:2.4mm 3.5mm;">
        <div class="legenda" style="color:var(--coral); margin-bottom:1.5mm;">Acompanhamento financeiro</div>
        ${linhaFin("Saldo inicial", "jf-saldo-inicial")}
        ${linhaFin("Receita prevista", "jf-receita-prevista")}
        ${linhaFin("Receita realizada", "jf-receita-realizada")}
        ${linhaFin("Despesas previstas", "jf-despesas-previstas")}
        ${linhaFin("Despesas realizadas", "jf-despesas-realizadas")}
        ${linhaFin("Valores em aberto", "jf-valores-aberto")}
      </div>
      <div style="flex:1; background:#F8E3EF; border-radius:3mm; padding:2.4mm 3.5mm;">
        <div class="legenda" style="color:var(--rosa); margin-bottom:1.5mm;">Acompanhamento de alunos</div>
        ${linhaAluno("Alunos no início do mês", "ja-inicio")}
        ${linhaAluno("Meta de novas matrículas", "ja-meta")}
        ${linhaAluno("Novas matrículas realizadas", "ja-realizadas")}
        ${linhaAluno("Cancelamentos", "ja-cancelamentos")}
        ${linhaAluno("Alunos no final do mês", "ja-final")}
        ${linhaAluno("Vagas disponíveis", "ja-vagas")}
        <div style="display:flex; justify-content:space-between; align-items:baseline;"><span class="corpo-medium" style="font-size:3.4mm;">Taxa de ocupação</span><output class="ja-ocupacao" style="font-weight:800; color:var(--rosa); font-size:3.8mm;">—</output></div>
      </div>
    </div>
    <div class="legenda" style="color:var(--tinta); opacity:.7; margin-bottom:1.8mm; flex:none;">Régua mensal de evolução</div>
    ${reguaEvolucao("Ocupação das vagas", "var(--verde)", "regua-ocupacao-jan")}
    ${reguaEvolucao("Alcance da meta de faturamento", "var(--laranja)", "regua-faturamento-jan")}
    <div style="display:flex; gap:6mm; flex:1; min-height:0; margin-top:1.5mm;">
      ${quadroReflexao("Minha principal ação financeira neste mês:", "var(--laranja)", "#FDE3DE")}
      ${quadroReflexao("O que preciso acompanhar com mais atenção?", "var(--rosa)", "#F8E3EF")}
    </div>
  </div>
`));
})();

// 14 — SEMANA PARCIAL: 01 A 03 DE JANEIRO
paginas.push(semanaParcial(
  [new Date(2027, 0, 1), new Date(2027, 0, 2), new Date(2027, 0, 3)],
  "O que você está fazendo que já deveria ter delegado?"
));

// 15–22 — QUATRO SEMANAS COMPLETAS DE JANEIRO
paginas.push(semanalAltA(new Date(2027, 0, 4), "Você está gerenciando sua escola ou apenas resolvendo problemas?"));
paginas.push(semanalAltA(new Date(2027, 0, 11), "Sua equipe sabe exatamente o que você espera dela?"));
paginas.push(semanalAltA(new Date(2027, 0, 18), "O que você fez nesta semana pelo crescimento da sua escola?"));
paginas.push(semanalAltA(new Date(2027, 0, 25), "O que você fez nesta semana por você?"));

// 23 — FECHAMENTO DE JANEIRO (página A: gestão + pendências)
(function () {
  const quadro = (cor, corClara, titulo, nLinhas) => `<div style="flex:1; background:${corClara}; border-radius:2.8mm; padding:2.6mm 3mm; display:flex; flex-direction:column;"><p class="corpo-medium" style="color:${cor}; margin-bottom:1.4mm; font-size:3.3mm; flex:none;">${titulo}</p><div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[...Array(nLinhas)].map(() => campo("display:block; width:100%; height:5.6mm; background:transparent;")).join("")}</div></div>`;
  paginas.push(pag("par", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="flex:none;">Antes de seguir, reconheça o caminho</div>
    <div class="h1" style="color:var(--verde); margin-bottom:2mm; flex:none;">Fechamento de janeiro</div>
    <p class="corpo" style="margin-bottom:2.6mm; font-size:3.3mm; flex:none;">Reserve alguns minutos para avaliar o mês que está terminando.</p>
    <div style="display:grid; grid-template-columns:1fr 1fr; grid-template-rows:minmax(0,1fr) minmax(0,1fr); gap:3mm; flex:1; min-height:0; margin-bottom:3mm;">
      ${quadro("var(--verde)", "#E2EDEB", "Metas alcançadas", 3)}
      ${quadro("var(--rosa)", "#F8E3EF", "Metas não alcançadas", 3)}
      ${quadro("var(--laranja)", "#FDEDDF", "Principais resultados", 3)}
      ${quadro("var(--vinho)", "#F4E6EE", "Dificuldades enfrentadas", 3)}
    </div>
    <div style="display:flex; gap:6mm; flex:none; margin-bottom:2.6mm;">
      <div style="flex:1;"><p class="corpo-medium" style="color:var(--verde); margin-bottom:1mm; font-size:3.3mm;">Uma decisão importante que precisei tomar:</p>${campo("display:block; width:100%; margin-bottom:1.2mm;")}${campo("display:block; width:100%;")}</div>
      <div style="flex:1;"><p class="corpo-medium" style="color:var(--vinho); margin-bottom:1mm; font-size:3.3mm;">Algo que aprendi como líder:</p>${campo("display:block; width:100%; margin-bottom:1.2mm;")}${campo("display:block; width:100%;")}</div>
    </div>
    <div style="background:var(--bege); border-radius:2.8mm; padding:2.8mm 3.5mm; flex:none;">
      <p class="corpo-medium" style="color:var(--laranja); margin-bottom:1.4mm; font-size:3.4mm;">Pendências</p>
      ${[0, 1, 2, 3].map(() => campo("display:block; width:100%; margin-bottom:1.6mm; background:transparent;")).join("")}
    </div>
  </div>
`));
})();
// 24 — FECHAMENTO DE JANEIRO (página B: vida + prioridades)
(function () {
  const quadro = (cor, corClara, titulo, nLinhas) => `<div style="flex:1; background:${corClara}; border-radius:2.8mm; padding:2.6mm 3mm; display:flex; flex-direction:column;"><p class="corpo-medium" style="color:${cor}; margin-bottom:1.4mm; font-size:3.3mm; flex:none;">${titulo}</p><div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[...Array(nLinhas)].map(() => campo("display:block; width:100%; height:5.6mm; background:transparent;")).join("")}</div></div>`;
  paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="legenda" style="color:var(--rosa); margin-bottom:1.8mm; flex:none;">Minha vida</div>
    <div style="display:grid; grid-template-columns:1fr 1fr; grid-template-rows:minmax(0,1fr) minmax(0,1fr); gap:3mm; flex:1; min-height:0; margin-bottom:3mm;">
      ${quadro("var(--rosa)", "#F8E3EF", "Uma conquista da qual me orgulho", 3)}
      ${quadro("var(--laranja)", "#FDEDDF", "Um momento especial que vivi fora da escola", 3)}
      ${quadro("var(--verde)", "#E2EDEB", "O que consegui fazer por mim", 3)}
      ${quadro("var(--vinho)", "#F4E6EE", "O que não quero carregar para o próximo mês", 3)}
    </div>
    <div style="background:var(--bege); border-radius:2.8mm; padding:2.8mm 3.5mm; flex:none; margin-bottom:2.6mm;">
      <p class="corpo-medium" style="color:var(--rosa); margin-bottom:1.4mm; font-size:3.4mm;">Prioridades para fevereiro</p>
      ${[0, 1, 2].map(() => campo("display:block; width:100%; margin-bottom:1.6mm; background:transparent;")).join("")}
    </div>
    <p class="epigrafe" style="flex:none;">Nem todo progresso pode ser medido em números. Reconheça também aquilo que mudou em você.</p>
  </div>
`));
})();

// 25 — PREPARAÇÃO DE FEVEREIRO
paginas.push(pag("par", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="font-size:3.6mm; flex:none;">O próximo mês começa agora</div>
    <div class="titulo-secao" style="color:var(--laranja); font-size:9mm; margin-bottom:5mm; flex:none;">Preparação de fevereiro</div>
    <div style="flex:none; margin-bottom:5mm;">${["Revisar o calendário escolar.", "Definir as prioridades de gestão.", "Organizar o comunicado “O que vem por aí” para as famílias.", "Preparar o cronograma de orientações para a equipe.", "Conferir as demandas de manutenção e estrutura física.", "Organizar as ações pedagógicas e os eventos.", "Revisar as previsões financeiras.", "Planejar as ações de comunicação e marketing.", "Reservar tempo para meus compromissos pessoais."].map(t => `<div style="display:flex; align-items:center; gap:2.6mm; margin-bottom:3.2mm;">${campoCheck()}<span class="corpo-medium" style="font-size:4mm;">${t}</span></div>`).join("")}</div>
    <p class="corpo-medium" style="font-size:4mm; margin-bottom:1.6mm; flex:none;">O que preciso antecipar?</p>
    <div style="flex:1; min-height:0; background:#FDEDDF; border-radius:3mm; padding:3.5mm 4mm;">${campoArea("display:block; width:100%; height:100%; border:none; background:transparent; font-size:4mm;")}</div>
  </div>
`));

// configuração padrão do painel mensal (financeiro + matrículas + régua) — igual em todos os meses,
// para que seja uma ferramenta reconhecível e previsível mês a mês.
const PAINEL_PADRAO = {
  corResultado: "var(--verde)", corSaldo: "var(--laranja)",
  bgFin: "var(--bege)", corFinLabel: "var(--coral)",
  bgAluno: "#F8E3EF", corAlunoLabel: "var(--rosa)",
  corOcupacao: "var(--verde)", corFaturamento: "var(--laranja)",
  labelReflexao1: "Minha principal ação financeira neste mês:", corReflexao1: "var(--laranja)", bgReflexao1: "#FDE3DE",
  labelReflexao2: "O que preciso acompanhar com mais atenção?", corReflexao2: "var(--rosa)", bgReflexao2: "#F8E3EF",
};

// =====================================================================
// FEVEREIRO — período de adaptação (início do ano letivo)
// =====================================================================

// 26 — CAPA DE FEVEREIRO
paginas.push(capaMes("fevereiro", "Tempo de acolher.", "A segurança de uma criança começa no acolhimento de quem a recebe — e o mesmo vale para você.", "var(--rosa)"));

// 27/28 — NA SALA DA DIRETORA (conversa de fevereiro) + FERRAMENTA ESTRATÉGICA
paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="color:var(--rosa); flex:none;">Na Sala da Diretora · Fevereiro</div>
    <div style="font-family:'Montserrat',sans-serif; font-weight:800; font-size:9mm; letter-spacing:-.3mm; line-height:1; margin-bottom:4.5mm; flex:none;"><span style="color:var(--tinta);">O começo que</span> <span style="color:var(--laranja);">acolhe</span></div>
    <div style="display:flex; gap:6mm; flex:none; margin-bottom:3.5mm;">
      <div style="flex:1.35;">
        <p class="corpo" style="font-size:4mm; margin-bottom:3mm;">Diretora, se janeiro foi sobre preparar, fevereiro é sobre acolher.</p>
        <p class="corpo" style="font-size:4mm; margin-bottom:3mm;">As crianças chegam — muitas pela primeira vez — trazendo famílias inteiras cheias de expectativas, dúvidas e, às vezes, medo. O período de adaptação não é só delas: também é seu, e da sua equipe.</p>
        <p class="corpo-medium" style="font-size:4mm; color:var(--rosa);">Cada choro, cada estranhamento, cada pequena conquista faz parte de um processo que não pode ser apressado.</p>
      </div>
      <div style="flex:1; background:#FDEDDF; border-radius:3mm; padding:4mm 3.6mm; display:flex; align-items:center;">
        <p class="corpo-medium" style="color:var(--laranja); font-size:4.3mm; text-align:center;">Uma adaptação bem conduzida não elimina o choro. Ela constrói confiança.</p>
      </div>
    </div>
    <p class="corpo-medium" style="font-size:4.1mm; color:var(--verde); margin-bottom:3.5mm; flex:none;">Neste mês, acolher é tão importante quanto organizar.</p>
    <div style="display:flex; gap:7mm; flex:1; min-height:0; margin-bottom:3mm;">
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="font-size:3.8mm; min-height:11.5mm; margin-bottom:1.2mm;">O que preciso observar com mais atenção nesta fase de adaptação?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="font-size:3.8mm; min-height:11.5mm; margin-bottom:1.2mm;">Como posso apoiar minha equipe nos momentos mais sensíveis deste mês?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
    </div>
    <p style="background:#F8E3EF; color:var(--rosa); border-radius:3mm; padding:4.5mm 5mm; font-family:'Montserrat',sans-serif; font-weight:800; font-size:5.4mm; text-align:center; flex:none;">Toda criança — e toda família — tem o seu próprio tempo de confiança.</p>
  </div>
`));
paginas.push(pag("par", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="color:var(--rosa); margin-bottom:1.4mm; flex:none;">Checklist do período<br>de adaptação</div>
    <p class="corpo" style="margin-bottom:2mm; font-size:3.3mm; flex:none;">Utilize este checklist para acompanhar a adaptação das crianças, das famílias e da equipe em fevereiro.</p>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0 6mm; flex:1; min-height:0;">
      <div>
        ${quadroChecklist("var(--vinho)", "#F4E6EE", "Acolhimento das famílias", ["Realizar a reunião de acolhimento com as famílias novas.", "Apresentar a rotina e os combinados da escola.", "Esclarecer dúvidas sobre o processo de adaptação.", "Compartilhar os canais de comunicação com os responsáveis."])}
        ${quadroChecklist("var(--verde)", "#E2EDEB", "Rotina das crianças", ["Observar o comportamento de cada criança nos primeiros dias.", "Ajustar horários de sono e alimentação conforme necessário.", "Registrar observações individuais de adaptação.", "Criar rituais de acolhimento na chegada e na saída."])}
        ${quadroChecklist("var(--rosa)", "#F8E3EF", "Comunicação com as famílias", ["Enviar relatos diários da adaptação.", "Agendar conversas individuais quando necessário.", "Orientar sobre os sinais normais da fase de adaptação.", "Reforçar a parceria entre escola e família."])}
      </div>
      <div style="display:flex; flex-direction:column;">
        ${quadroChecklist("var(--laranja)", "#FDEDDF", "Apoio à equipe", ["Garantir suporte emocional para os educadores.", "Organizar escalas que evitem sobrecarga.", "Alinhar o discurso da equipe com as famílias.", "Celebrar os pequenos avanços de cada turma."])}
        ${quadroChecklist("var(--vinho)", "#F4E6EE", "Observação pedagógica", ["Registrar o desenvolvimento de cada criança.", "Identificar necessidades específicas de apoio.", "Planejar atividades que facilitem o vínculo.", "Avaliar a adequação dos espaços às turmas."])}
        <div style="flex:1; min-height:0; display:flex; flex-direction:column;">
          <p class="corpo-medium" style="margin-bottom:1mm;">O que ainda precisa de atenção?</p>
          <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1].map(() => campo("display:block; width:100%;")).join("")}</div>
        </div>
      </div>
    </div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Uma escola preparada acolhe não apenas os alunos, mas também as famílias e a equipe.</p>
  </div>
`));

// 29 — CALENDÁRIO DE FEVEREIRO
paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="h1" style="color:var(--rosa); text-transform:uppercase; margin-bottom:3mm; flex:none;">Calendário de fevereiro</div>
    <div style="flex:1; min-height:0;">${calendarioMes(ANO, 1)}</div>
  </div>
`));

// 30 — ACOMPANHAMENTO FINANCEIRO E DE MATRÍCULAS DE FEVEREIRO
paginas.push(painelMensal("fevereiro", Object.assign({ corTitulo: "var(--rosa)" }, PAINEL_PADRAO)));

// 31–34 — QUATRO SEMANAS COMPLETAS DE FEVEREIRO (Carnaval na semana de 08 a 14)
paginas.push(semanalAltA(new Date(2027, 1, 1), "Como está sendo a adaptação das crianças novas na sua escola?"));
paginas.push(semanalAltA(new Date(2027, 1, 8), "O recesso de Carnaval também pode ser um descanso para você?"));
paginas.push(semanalAltA(new Date(2027, 1, 15), "Sua equipe está dando conta emocionalmente deste início de ano?"));
paginas.push(semanalAltA(new Date(2027, 1, 22), "O que já mudou na rotina da escola desde o primeiro dia de aula?"));

// 35/36 — FECHAMENTO DE FEVEREIRO
paginas.push(fechamentoMesA("fevereiro"));
paginas.push(fechamentoMesB("março"));

// 37 — PREPARAÇÃO DE MARÇO
paginas.push(preparacaoProximoMes("março"));

// =====================================================================
// MARÇO — consolidação da rotina e primeira reunião de pais
// =====================================================================

// 38 — CAPA DE MARÇO
paginas.push(capaMes("março", "Tempo de consolidar.", "Depois do acolhimento, vem a rotina — e é nela que a confiança se constrói todos os dias.", "var(--verde)"));

// 39/40 — NA SALA DA DIRETORA (conversa de março) + FERRAMENTA ESTRATÉGICA
paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="color:var(--verde); flex:none;">Na Sala da Diretora · Março</div>
    <div style="font-family:'Montserrat',sans-serif; font-weight:800; font-size:9mm; letter-spacing:-.3mm; line-height:1; margin-bottom:4.5mm; flex:none;"><span style="color:var(--tinta);">Da adaptação</span> <span style="color:var(--coral);">à rotina</span></div>
    <div style="display:flex; gap:6mm; flex:none; margin-bottom:3.5mm;">
      <div style="flex:1.35;">
        <p class="corpo" style="font-size:4mm; margin-bottom:3mm;">Diretora, se fevereiro foi sobre acolher, março é sobre sustentar.</p>
        <p class="corpo" style="font-size:4mm; margin-bottom:3mm;">As famílias já conhecem a escola. As crianças já têm uma rotina. Agora é hora de observar com mais profundidade o que está funcionando — e o que ainda precisa de ajuste.</p>
        <p class="corpo-medium" style="font-size:4mm; color:var(--verde);">Março também é o mês da primeira reunião de pais do ano, um momento importante para fortalecer a parceria com as famílias.</p>
      </div>
      <div style="flex:1; background:#E2EDEB; border-radius:3mm; padding:4mm 3.6mm; display:flex; align-items:center;">
        <p class="corpo-medium" style="color:var(--verde); font-size:4.3mm; text-align:center;">Rotina não é repetição vazia. É o que dá segurança para crescer.</p>
      </div>
    </div>
    <p class="corpo-medium" style="font-size:4.1mm; color:var(--coral); margin-bottom:3.5mm; flex:none;">Neste mês, observe, ajuste e comunique com clareza.</p>
    <div style="display:flex; gap:7mm; flex:1; min-height:0; margin-bottom:3mm;">
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="font-size:3.8mm; min-height:11.5mm; margin-bottom:1.2mm;">O que já está funcionando bem na rotina da escola?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="font-size:3.8mm; min-height:11.5mm; margin-bottom:1.2mm;">O que ainda precisa de ajuste?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
    </div>
    <p style="background:#FDE3DE; color:var(--coral); border-radius:3mm; padding:4.5mm 5mm; font-family:'Montserrat',sans-serif; font-weight:800; font-size:5.4mm; text-align:center; flex:none;">E neste mês, não esqueça: você também merece ser celebrada.</p>
  </div>
`));
paginas.push(pag("par", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="color:var(--laranja); margin-bottom:1.4mm; flex:none;">Checklist da primeira<br>reunião de pais</div>
    <p class="corpo" style="margin-bottom:2mm; font-size:3.3mm; flex:none;">Utilize este checklist para organizar a primeira reunião de pais e consolidar a rotina do primeiro trimestre.</p>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0 6mm; flex:1; min-height:0;">
      <div>
        ${quadroChecklist("var(--vinho)", "#F4E6EE", "Preparação da reunião", ["Definir pauta e objetivos da reunião.", "Preparar relatório de desenvolvimento das turmas.", "Organizar a logística (data, local, materiais).", "Convidar e confirmar presença das famílias."])}
        ${quadroChecklist("var(--verde)", "#E2EDEB", "Observação do desenvolvimento", ["Registrar avanços individuais de cada criança.", "Identificar pontos de atenção a comunicar às famílias.", "Atualizar portfólios ou registros pedagógicos.", "Alinhar observações com a equipe pedagógica."])}
        ${quadroChecklist("var(--rosa)", "#F8E3EF", "Comunicação com as famílias", ["Preparar materiais de apoio para a reunião.", "Definir como acolher dúvidas e sugestões.", "Planejar os próximos passos após a reunião.", "Reforçar os canais de comunicação contínua."])}
      </div>
      <div style="display:flex; flex-direction:column;">
        ${quadroChecklist("var(--laranja)", "#FDEDDF", "Gestão de equipe", ["Alinhar o discurso da equipe para a reunião.", "Reconhecer o esforço da equipe neste trimestre.", "Ajustar escalas considerando a Semana Santa.", "Planejar a formação continuada do próximo bimestre."])}
        ${quadroChecklist("var(--vinho)", "#F4E6EE", "Estrutura e manutenção", ["Revisar manutenções pendentes da estrutura física.", "Conferir materiais pedagógicos para o próximo bimestre.", "Avaliar necessidades de compra ou reposição.", "Organizar o espaço para a reunião de pais."])}
        <div style="flex:1; min-height:0; display:flex; flex-direction:column;">
          <p class="corpo-medium" style="margin-bottom:1mm;">O que ainda precisa de atenção?</p>
          <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1].map(() => campo("display:block; width:100%;")).join("")}</div>
        </div>
      </div>
    </div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Consolidar uma rotina é um trabalho silencioso — mas é o que sustenta tudo o que vem depois.</p>
  </div>
`));

// 41 — CALENDÁRIO DE MARÇO
paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="h1" style="color:var(--verde); text-transform:uppercase; margin-bottom:3mm; flex:none;">Calendário de março</div>
    <div style="flex:1; min-height:0;">${calendarioMes(ANO, 2)}</div>
  </div>
`));

// 42 — ACOMPANHAMENTO FINANCEIRO E DE MATRÍCULAS DE MARÇO
paginas.push(painelMensal("março", Object.assign({ corTitulo: "var(--verde)" }, PAINEL_PADRAO)));

// 43–47 — CINCO SEMANAS COMPLETAS DE MARÇO (a última cruza para abril; Semana Santa na semana de 22 a 28)
paginas.push(semanalAltA(new Date(2027, 2, 1), "O que já está funcionando bem na rotina da escola?"));
paginas.push(semanalAltA(new Date(2027, 2, 8), "Como você tem se preparado para a primeira reunião de pais do ano?"));
paginas.push(semanalAltA(new Date(2027, 2, 15), "O que as famílias têm comunicado sobre a adaptação dos filhos?"));
paginas.push(semanalAltA(new Date(2027, 2, 22), "Nesta Semana Santa, o que você quer celebrar antes de descansar?"));
paginas.push(semanalAltA(new Date(2027, 2, 29), "O que você aprendeu sobre sua liderança neste primeiro trimestre?"));

// 48/49 — FECHAMENTO DE MARÇO
paginas.push(fechamentoMesA("março"));
paginas.push(fechamentoMesB("abril"));

// 50 — PREPARAÇÃO DE ABRIL
paginas.push(preparacaoProximoMes("abril"));

// =====================================================================
// ABRIL — observação pedagógica e fechamento do primeiro bimestre
// =====================================================================

// CAPA DE ABRIL
paginas.push(capaMes("abril", "Tempo de observar.", "Observar com atenção é a forma mais honesta de cuidar.", "var(--coral)"));

// NA SALA DA DIRETORA (conversa de abril) + FERRAMENTA ESTRATÉGICA
paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="color:var(--coral); flex:none;">Na Sala da Diretora · Abril</div>
    <div style="font-family:'Montserrat',sans-serif; font-weight:800; font-size:9mm; letter-spacing:-.3mm; line-height:1; margin-bottom:4.5mm; flex:none;"><span style="color:var(--tinta);">Olhar que</span> <span style="color:var(--laranja);">transforma</span></div>
    <div style="display:flex; gap:6mm; flex:none; margin-bottom:3.5mm;">
      <div style="flex:1.35;">
        <p class="corpo" style="font-size:4mm; margin-bottom:3mm;">Diretora, depois de acolher e consolidar a rotina, abril convida a um olhar mais profundo.</p>
        <p class="corpo" style="font-size:4mm; margin-bottom:3mm;">É tempo de observar com atenção o desenvolvimento de cada criança, perceber o que a rotina já revelou e ajustar o que for preciso antes do fechamento do primeiro bimestre.</p>
        <p class="corpo-medium" style="font-size:4mm; color:var(--verde);">Pequenos ajustes, feitos a tempo, evitam grandes problemas mais à frente.</p>
      </div>
      <div style="flex:1; background:#FDEDDF; border-radius:3mm; padding:4mm 3.6mm; display:flex; align-items:center;">
        <p class="corpo-medium" style="color:var(--laranja); font-size:4.3mm; text-align:center;">Observar não é vigiar. É enxergar o que cada criança está pronta para mostrar.</p>
      </div>
    </div>
    <p class="corpo-medium" style="font-size:4.1mm; color:var(--coral); margin-bottom:3.5mm; flex:none;">Neste mês, o detalhe importa mais do que o volume de tarefas.</p>
    <div style="display:flex; gap:7mm; flex:1; min-height:0; margin-bottom:3mm;">
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="font-size:3.8mm; min-height:11.5mm; margin-bottom:1.2mm;">O que a observação deste bimestre revelou sobre minha escola?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="font-size:3.8mm; min-height:11.5mm; margin-bottom:1.2mm;">Que ajuste pedagógico preciso priorizar agora?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
    </div>
    <p style="background:#E2EDEB; color:var(--verde); border-radius:3mm; padding:4.5mm 5mm; font-family:'Montserrat',sans-serif; font-weight:800; font-size:5.4mm; text-align:center; flex:none;">Pequenos ajustes, feitos a tempo, evitam grandes problemas mais à frente.</p>
  </div>
`));
paginas.push(pag("par", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="color:var(--coral); margin-bottom:1.4mm; flex:none;">Checklist do fechamento<br>do bimestre</div>
    <p class="corpo" style="margin-bottom:2mm; font-size:3.3mm; flex:none;">Utilize este checklist para organizar o fechamento do primeiro bimestre e o planejamento do próximo.</p>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0 6mm; flex:1; min-height:0;">
      <div>
        ${quadroChecklist("var(--vinho)", "#F4E6EE", "Registro pedagógico", ["Atualizar os registros de desenvolvimento de cada criança.", "Organizar os portfólios do bimestre.", "Revisar os planejamentos semanais aplicados.", "Identificar lacunas a trabalhar no próximo bimestre."])}
        ${quadroChecklist("var(--verde)", "#E2EDEB", "Avaliação da equipe", ["Conversar individualmente com cada educadora.", "Reconhecer avanços e desafios da equipe.", "Alinhar expectativas para o segundo bimestre.", "Planejar formação sobre os pontos identificados."])}
        ${quadroChecklist("var(--rosa)", "#F8E3EF", "Comunicação com as famílias", ["Preparar o retorno pedagógico do bimestre.", "Agendar conversas individuais quando necessário.", "Compartilhar conquistas e desafios com transparência.", "Reforçar os combinados para o próximo período."])}
      </div>
      <div style="display:flex; flex-direction:column;">
        ${quadroChecklist("var(--laranja)", "#FDEDDF", "Estrutura e materiais", ["Avaliar o desgaste de materiais e brinquedos.", "Planejar reposições para o próximo bimestre.", "Revisar a adequação dos espaços às turmas.", "Conferir a manutenção preventiva agendada."])}
        ${quadroChecklist("var(--vinho)", "#F4E6EE", "Planejamento do próximo bimestre", ["Definir os objetivos pedagógicos do 2º bimestre.", "Revisar o calendário de eventos e datas comemorativas.", "Alinhar o projeto pedagógico com a coordenação.", "Preparar a comunicação sobre o que vem a seguir."])}
        <div style="flex:1; min-height:0; display:flex; flex-direction:column;">
          <p class="corpo-medium" style="margin-bottom:1mm;">O que ainda precisa de atenção?</p>
          <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1].map(() => campo("display:block; width:100%;")).join("")}</div>
        </div>
      </div>
    </div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Observar com cuidado é o primeiro passo para ajustar com acerto.</p>
  </div>
`));

// CALENDÁRIO DE ABRIL
paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="h1" style="color:var(--coral); text-transform:uppercase; margin-bottom:3mm; flex:none;">Calendário de abril</div>
    <div style="flex:1; min-height:0;">${calendarioMes(ANO, 3)}</div>
  </div>
`));

// ACOMPANHAMENTO FINANCEIRO E DE MATRÍCULAS DE ABRIL
paginas.push(painelMensal("abril", Object.assign({ corTitulo: "var(--coral)" }, PAINEL_PADRAO)));

// QUATRO SEMANAS COMPLETAS DE ABRIL (Tiradentes na semana de 19 a 25; a última cruza para maio)
paginas.push(semanalAltA(new Date(2027, 3, 5), "O que a rotina das últimas semanas revelou sobre cada criança?"));
paginas.push(semanalAltA(new Date(2027, 3, 12), "Você tem reservado tempo para observar, não só para resolver?"));
paginas.push(semanalAltA(new Date(2027, 3, 19), "O que precisa de ajuste antes do fechamento do bimestre?"));
paginas.push(semanalAltA(new Date(2027, 3, 26), "O que você quer celebrar neste fechamento de bimestre?"));

// FECHAMENTO DE ABRIL
paginas.push(fechamentoMesA("abril"));
paginas.push(fechamentoMesB("maio"));

// PREPARAÇÃO DE MAIO
paginas.push(preparacaoProximoMes("maio"));

// =====================================================================
// MAIO — festa das mães e celebração dos vínculos
// =====================================================================

// CAPA DE MAIO
paginas.push(capaMes("maio", "Tempo de celebrar.", "O amor que atravessa gerações também passa pela escola.", "var(--rosa)"));

// NA SALA DA DIRETORA (conversa de maio) + FERRAMENTA ESTRATÉGICA
paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="color:var(--rosa); flex:none;">Na Sala da Diretora · Maio</div>
    <div style="font-family:'Montserrat',sans-serif; font-weight:800; font-size:9mm; letter-spacing:-.3mm; line-height:1; margin-bottom:4.5mm; flex:none;"><span style="color:var(--tinta);">O mês que</span> <span style="color:var(--rosa);">celebra</span></div>
    <div style="display:flex; gap:6mm; flex:none; margin-bottom:3.5mm;">
      <div style="flex:1.35;">
        <p class="corpo" style="font-size:4mm; margin-bottom:3mm;">Diretora, maio é um dos meses mais emocionantes do calendário escolar — e um dos mais exigentes.</p>
        <p class="corpo" style="font-size:4mm; margin-bottom:3mm;">A festa das mães mobiliza a escola inteira: ensaios, lembrancinhas, decoração, logística... e, no meio de tudo isso, é fácil esquecer de também se incluir na celebração.</p>
        <p class="corpo-medium" style="font-size:4mm; color:var(--coral);">Você também é mãe, filha, ou alguém que ama — não se esqueça de se incluir nesta celebração.</p>
      </div>
      <div style="flex:1; background:#F8E3EF; border-radius:3mm; padding:4mm 3.6mm; display:flex; align-items:center;">
        <p class="corpo-medium" style="color:var(--rosa); font-size:4.3mm; text-align:center;">Celebrar o vínculo entre família e escola é também celebrar o seu trabalho.</p>
      </div>
    </div>
    <p class="corpo-medium" style="font-size:4.1mm; color:var(--verde); margin-bottom:3.5mm; flex:none;">Neste mês, organize a celebração sem se perder dela.</p>
    <div style="display:flex; gap:7mm; flex:1; min-height:0; margin-bottom:3mm;">
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="font-size:3.8mm; min-height:11.5mm; margin-bottom:1.2mm;">Como você está se sentindo neste mês de tantas emoções?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="font-size:3.8mm; min-height:11.5mm; margin-bottom:1.2mm;">O que a festa das mães representa para a cultura da sua escola?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
    </div>
    <p style="background:#FDE3DE; color:var(--coral); border-radius:3mm; padding:4.5mm 5mm; font-family:'Montserrat',sans-serif; font-weight:800; font-size:5.4mm; text-align:center; flex:none;">Celebrar o vínculo entre família e escola é também celebrar o seu trabalho.</p>
  </div>
`));
paginas.push(pag("par", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="color:var(--rosa); margin-bottom:1.4mm; flex:none;">Checklist da festa<br>das mães</div>
    <p class="corpo" style="margin-bottom:2mm; font-size:3.3mm; flex:none;">Utilize este checklist para organizar a celebração do Dia das Mães com leveza e cuidado.</p>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0 6mm; flex:1; min-height:0;">
      <div>
        ${quadroChecklist("var(--vinho)", "#F4E6EE", "Planejamento do evento", ["Definir data, horário e formato da celebração.", "Reservar ou organizar o espaço do evento.", "Definir o tema e a estética da decoração.", "Elaborar o cronograma do dia."])}
        ${quadroChecklist("var(--verde)", "#E2EDEB", "Produção pedagógica", ["Planejar a atividade ou apresentação das turmas.", "Preparar as lembrancinhas com as crianças.", "Ensaiar com tempo e sem pressão.", "Envolver as famílias que não puderem comparecer."])}
        ${quadroChecklist("var(--rosa)", "#F8E3EF", "Comunicação com as famílias", ["Enviar o convite com antecedência.", "Confirmar presença das famílias.", "Orientar sobre horários e logística de chegada.", "Agradecer a presença após o evento."])}
      </div>
      <div style="display:flex; flex-direction:column;">
        ${quadroChecklist("var(--laranja)", "#FDEDDF", "Logística e estrutura", ["Organizar a decoração do espaço.", "Providenciar materiais e lembrancinhas.", "Planejar o cafezinho ou lanche de confraternização.", "Definir responsáveis por cada etapa do evento."])}
        ${quadroChecklist("var(--vinho)", "#F4E6EE", "Depois da festa", ["Agradecer à equipe pelo empenho.", "Registrar fotos e momentos especiais.", "Coletar feedback das famílias.", "Celebrar o resultado com a equipe."])}
        <div style="flex:1; min-height:0; display:flex; flex-direction:column;">
          <p class="corpo-medium" style="margin-bottom:1mm;">O que ainda precisa de atenção?</p>
          <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1].map(() => campo("display:block; width:100%;")).join("")}</div>
        </div>
      </div>
    </div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Uma festa bem planejada não sobrecarrega. Ela aproxima.</p>
  </div>
`));

// CALENDÁRIO DE MAIO
paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="h1" style="color:var(--rosa); text-transform:uppercase; margin-bottom:3mm; flex:none;">Calendário de maio</div>
    <div style="flex:1; min-height:0;">${calendarioMes(ANO, 4)}</div>
  </div>
`));

// ACOMPANHAMENTO FINANCEIRO E DE MATRÍCULAS DE MAIO
paginas.push(painelMensal("maio", Object.assign({ corTitulo: "var(--rosa)" }, PAINEL_PADRAO)));

// CINCO SEMANAS COMPLETAS DE MAIO (Dia das Mães em 09/05; Corpus Christi em 27/05; a última cruza para junho)
paginas.push(semanalAltA(new Date(2027, 4, 3), "Como você está se preparando, emocionalmente, para este mês?"));
paginas.push(semanalAltA(new Date(2027, 4, 10), "O que a festa das mães revelou sobre a cultura da sua escola?"));
paginas.push(semanalAltA(new Date(2027, 4, 17), "Você tem comemorado também as suas próprias conquistas?"));
paginas.push(semanalAltA(new Date(2027, 4, 24), "Um feriado no meio da semana — o que você fez com esse tempo?"));
paginas.push(semanalAltA(new Date(2027, 4, 31), "O que você quer levar deste mês para o próximo?"));

// FECHAMENTO DE MAIO
paginas.push(fechamentoMesA("maio"));
paginas.push(fechamentoMesB("junho"));

// PREPARAÇÃO DE JUNHO
paginas.push(preparacaoProximoMes("junho"));

// =====================================================================
// JUNHO — festa junina e cultura escolar
// =====================================================================

// CAPA DE JUNHO
paginas.push(capaMes("junho", "Tempo de festejar.", "A alegria também educa — e uma festa bem planejada ensina sobre cultura, comunidade e pertencimento.", "var(--laranja)"));

// NA SALA DA DIRETORA (conversa de junho) + FERRAMENTA ESTRATÉGICA
paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="color:var(--laranja); flex:none;">Na Sala da Diretora · Junho</div>
    <div style="font-family:'Montserrat',sans-serif; font-weight:800; font-size:9mm; letter-spacing:-.3mm; line-height:1; margin-bottom:4.5mm; flex:none;"><span style="color:var(--tinta);">A festa que</span> <span style="color:var(--laranja);">une</span></div>
    <div style="display:flex; gap:6mm; flex:none; margin-bottom:3.5mm;">
      <div style="flex:1.35;">
        <p class="corpo" style="font-size:4mm; margin-bottom:3mm;">Diretora, junho traz uma das tradições mais queridas da escola brasileira: a festa junina.</p>
        <p class="corpo" style="font-size:4mm; margin-bottom:3mm;">Quadrilhas, comidas típicas, decoração caprichada — tudo isso exige organização, mas também é uma oportunidade enorme de fortalecer o senso de comunidade entre famílias, equipe e crianças.</p>
        <p class="corpo-medium" style="font-size:4mm; color:var(--verde);">Festejar também é uma forma de cuidar da cultura da sua escola.</p>
      </div>
      <div style="flex:1; background:#FDE3DE; border-radius:3mm; padding:4mm 3.6mm; display:flex; align-items:center;">
        <p class="corpo-medium" style="color:var(--coral); font-size:4.3mm; text-align:center;">Uma festa bem planejada não sobrecarrega — ela aproxima.</p>
      </div>
    </div>
    <p class="corpo-medium" style="font-size:4.1mm; color:var(--laranja); margin-bottom:3.5mm; flex:none;">Neste mês, celebre sem perder o controle da logística.</p>
    <div style="display:flex; gap:7mm; flex:1; min-height:0; margin-bottom:3mm;">
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="font-size:3.8mm; min-height:11.5mm; margin-bottom:1.2mm;">O que esta festa pode ensinar às crianças sobre cultura e comunidade?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="font-size:3.8mm; min-height:11.5mm; margin-bottom:1.2mm;">Como posso dividir melhor as responsabilidades da organização?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
    </div>
    <p style="background:#E2EDEB; color:var(--verde); border-radius:3mm; padding:4.5mm 5mm; font-family:'Montserrat',sans-serif; font-weight:800; font-size:5.4mm; text-align:center; flex:none;">Festejar também é uma forma de cuidar da cultura da sua escola.</p>
  </div>
`));
paginas.push(pag("par", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="color:var(--laranja); margin-bottom:1.4mm; flex:none;">Checklist da festa<br>junina</div>
    <p class="corpo" style="margin-bottom:2mm; font-size:3.3mm; flex:none;">Utilize este checklist para planejar uma festa junina alegre, segura e bem organizada.</p>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0 6mm; flex:1; min-height:0;">
      <div>
        ${quadroChecklist("var(--vinho)", "#F4E6EE", "Planejamento geral", ["Definir data, tema e formato da festa.", "Montar o cronograma de preparação.", "Definir orçamento e fontes de arrecadação.", "Formar uma comissão organizadora."])}
        ${quadroChecklist("var(--verde)", "#E2EDEB", "Produção pedagógica", ["Planejar atividades culturais com as turmas.", "Ensaiar apresentações ou quadrilha infantil.", "Trabalhar o tema junino em sala de forma lúdica.", "Envolver as crianças na decoração."])}
        ${quadroChecklist("var(--rosa)", "#F8E3EF", "Comunicação com as famílias", ["Enviar o convite e as orientações do evento.", "Organizar a lista de contribuições (comidas, materiais).", "Confirmar presença e ajudas voluntárias.", "Agradecer o envolvimento das famílias."])}
      </div>
      <div style="display:flex; flex-direction:column;">
        ${quadroChecklist("var(--laranja)", "#FDEDDF", "Logística e estrutura", ["Organizar decoração e ambientação.", "Planejar a praça de alimentação.", "Providenciar materiais e brindes.", "Definir escalas de apoio da equipe no dia."])}
        ${quadroChecklist("var(--vinho)", "#F4E6EE", "Segurança e organização do dia", ["Definir fluxo de entrada e saída.", "Organizar sinalização e acessibilidade.", "Alinhar protocolos de segurança com a equipe.", "Preparar um plano B para imprevistos (chuva, etc.)."])}
        <div style="flex:1; min-height:0; display:flex; flex-direction:column;">
          <p class="corpo-medium" style="margin-bottom:1mm;">O que ainda precisa de atenção?</p>
          <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1].map(() => campo("display:block; width:100%;")).join("")}</div>
        </div>
      </div>
    </div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Uma festa que celebra a cultura também fortalece o pertencimento.</p>
  </div>
`));

// CALENDÁRIO DE JUNHO
paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="h1" style="color:var(--laranja); text-transform:uppercase; margin-bottom:3mm; flex:none;">Calendário de junho</div>
    <div style="flex:1; min-height:0;">${calendarioMes(ANO, 5)}</div>
  </div>
`));

// ACOMPANHAMENTO FINANCEIRO E DE MATRÍCULAS DE JUNHO
paginas.push(painelMensal("junho", Object.assign({ corTitulo: "var(--laranja)" }, PAINEL_PADRAO)));

// QUATRO SEMANAS COMPLETAS DE JUNHO (a última cruza para julho)
paginas.push(semanalAltA(new Date(2027, 5, 7), "O que você quer que as crianças sintam nesta festa?"));
paginas.push(semanalAltA(new Date(2027, 5, 14), "Como está a divisão de tarefas da organização?"));
paginas.push(semanalAltA(new Date(2027, 5, 21), "Você reservou um momento para aproveitar a festa, e não só organizá-la?"));
paginas.push(semanalAltA(new Date(2027, 5, 28), "O que fica de aprendizado desta festa para o próximo ano?"));

// FECHAMENTO DE JUNHO
paginas.push(fechamentoMesA("junho"));
paginas.push(fechamentoMesB("julho"));

// PREPARAÇÃO DE JULHO
paginas.push(preparacaoProximoMes("julho"));

// =====================================================================
// JULHO — recesso e fechamento do primeiro semestre
// =====================================================================

// CAPA DE JULHO
paginas.push(capaMes("julho", "Tempo de pausar.", "Parar não é desistir. É reunir forças para a segunda metade do caminho.", "var(--verde)"));

// NA SALA DA DIRETORA (conversa de julho) + FERRAMENTA ESTRATÉGICA
paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="color:var(--verde); flex:none;">Na Sala da Diretora · Julho</div>
    <div style="font-family:'Montserrat',sans-serif; font-weight:800; font-size:9mm; letter-spacing:-.3mm; line-height:1; margin-bottom:4.5mm; flex:none;"><span style="color:var(--tinta);">A pausa que</span> <span style="color:var(--coral);">prepara</span></div>
    <div style="display:flex; gap:6mm; flex:none; margin-bottom:3.5mm;">
      <div style="flex:1.35;">
        <p class="corpo" style="font-size:4mm; margin-bottom:3mm;">Diretora, julho marca o meio do ano — e, para muitas escolas, o recesso escolar.</p>
        <p class="corpo" style="font-size:4mm; margin-bottom:3mm;">É tempo de olhar para trás com honestidade: o que funcionou no primeiro semestre, o que não funcionou, e o que precisa mudar na volta.</p>
        <p class="corpo-medium" style="font-size:4mm; color:var(--laranja);">Um bom segundo semestre começa com um bom encerramento do primeiro.</p>
      </div>
      <div style="flex:1; background:#E2EDEB; border-radius:3mm; padding:4mm 3.6mm; display:flex; align-items:center;">
        <p class="corpo-medium" style="color:var(--verde); font-size:4.3mm; text-align:center;">O descanso da equipe também faz parte do planejamento do ano.</p>
      </div>
    </div>
    <p class="corpo-medium" style="font-size:4.1mm; color:var(--coral); margin-bottom:3.5mm; flex:none;">Neste mês, use a pausa para pensar — não apenas para descansar (embora isso também importe).</p>
    <div style="display:flex; gap:7mm; flex:1; min-height:0; margin-bottom:3mm;">
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="font-size:3.8mm; min-height:11.5mm; margin-bottom:1.2mm;">O que o primeiro semestre me ensinou sobre minha gestão?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="font-size:3.8mm; min-height:11.5mm; margin-bottom:1.2mm;">O que preciso fazer diferente no segundo semestre?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
    </div>
    <p style="background:#FDEDDF; color:var(--laranja); border-radius:3mm; padding:4.5mm 5mm; font-family:'Montserrat',sans-serif; font-weight:800; font-size:5.4mm; text-align:center; flex:none;">Um bom segundo semestre começa com um bom encerramento do primeiro.</p>
  </div>
`));
paginas.push(pag("par", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="color:var(--verde); margin-bottom:1.4mm; flex:none;">Checklist de fechamento<br>do primeiro semestre</div>
    <p class="corpo" style="margin-bottom:2mm; font-size:3.3mm; flex:none;">Utilize este checklist para avaliar o semestre que termina e preparar o que vem a seguir.</p>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0 6mm; flex:1; min-height:0;">
      <div>
        ${quadroChecklist("var(--vinho)", "#F4E6EE", "Avaliação pedagógica", ["Consolidar os registros de desenvolvimento do semestre.", "Avaliar o cumprimento do planejamento pedagógico.", "Identificar os principais avanços das turmas.", "Definir prioridades pedagógicas para o 2º semestre."])}
        ${quadroChecklist("var(--verde)", "#E2EDEB", "Avaliação financeira", ["Fechar o balanço financeiro do semestre.", "Revisar a taxa de inadimplência acumulada.", "Avaliar o cumprimento das metas de matrícula.", "Ajustar a previsão orçamentária do 2º semestre."])}
        ${quadroChecklist("var(--rosa)", "#F8E3EF", "Gestão de pessoas", ["Avaliar o desempenho e o bem-estar da equipe.", "Planejar a formação de férias.", "Organizar escalas e folgas do recesso.", "Reconhecer publicamente o esforço do semestre."])}
      </div>
      <div style="display:flex; flex-direction:column;">
        ${quadroChecklist("var(--laranja)", "#FDEDDF", "Estrutura física", ["Planejar manutenções que exigem a escola vazia.", "Avaliar necessidades de reforma ou pintura.", "Organizar a limpeza profunda dos ambientes.", "Revisar o inventário de materiais e equipamentos."])}
        ${quadroChecklist("var(--vinho)", "#F4E6EE", "Planejamento do 2º semestre", ["Revisar o calendário escolar do semestre.", "Definir as prioridades de gestão até dezembro.", "Planejar as ações de marketing e captação.", "Reservar tempo para o seu próprio descanso."])}
        <div style="flex:1; min-height:0; display:flex; flex-direction:column;">
          <p class="corpo-medium" style="margin-bottom:1mm;">O que ainda precisa de atenção?</p>
          <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1].map(() => campo("display:block; width:100%;")).join("")}</div>
        </div>
      </div>
    </div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Encerrar bem um ciclo é também uma forma de liderar.</p>
  </div>
`));

// CALENDÁRIO DE JULHO
paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="h1" style="color:var(--verde); text-transform:uppercase; margin-bottom:3mm; flex:none;">Calendário de julho</div>
    <div style="flex:1; min-height:0;">${calendarioMes(ANO, 6)}</div>
  </div>
`));

// ACOMPANHAMENTO FINANCEIRO E DE MATRÍCULAS DE JULHO
paginas.push(painelMensal("julho", Object.assign({ corTitulo: "var(--verde)" }, PAINEL_PADRAO)));

// QUATRO SEMANAS COMPLETAS DE JULHO (a última cruza para agosto)
paginas.push(semanalAltA(new Date(2027, 6, 5), "O que você faria diferente se pudesse recomeçar o semestre?"));
paginas.push(semanalAltA(new Date(2027, 6, 12), "Durante o recesso, o que você está priorizando: descanso ou produtividade?"));
paginas.push(semanalAltA(new Date(2027, 6, 19), "O que você quer deixar para trás ao entrar no segundo semestre?"));
paginas.push(semanalAltA(new Date(2027, 6, 26), "Qual é a sua intenção para os próximos seis meses?"));

// FECHAMENTO DE JULHO
paginas.push(fechamentoMesA("julho"));
paginas.push(fechamentoMesB("agosto"));

// PREPARAÇÃO DE AGOSTO
paginas.push(preparacaoProximoMes("agosto"));

// =====================================================================
// AGOSTO — retomada pós-recesso e Dia dos Pais
// =====================================================================

paginas.push(capaMes("agosto", "Tempo de retomar.", "Retomar com leveza é mais eficiente do que recomeçar com pressa.", "var(--laranja)"));

paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="color:var(--laranja); flex:none;">Na Sala da Diretora · Agosto</div>
    <div style="font-family:'Montserrat',sans-serif; font-weight:800; font-size:9mm; letter-spacing:-.3mm; line-height:1; margin-bottom:4.5mm; flex:none;"><span style="color:var(--tinta);">Retomar com</span> <span style="color:var(--coral);">leveza</span></div>
    <div style="display:flex; gap:6mm; flex:none; margin-bottom:3.5mm;">
      <div style="flex:1.35;">
        <p class="corpo" style="font-size:4mm; margin-bottom:3mm;">Diretora, depois do recesso, agosto pede um reinício suave.</p>
        <p class="corpo" style="font-size:4mm; margin-bottom:3mm;">As crianças (e a equipe) precisam de alguns dias para se readaptar à rotina — e isso é normal, mesmo depois de poucas semanas de pausa.</p>
        <p class="corpo-medium" style="font-size:4mm; color:var(--verde);">Agosto também traz o Dia dos Pais, uma nova oportunidade de fortalecer os vínculos entre família e escola.</p>
      </div>
      <div style="flex:1; background:#FDEDDF; border-radius:3mm; padding:4mm 3.6mm; display:flex; align-items:center;">
        <p class="corpo-medium" style="color:var(--laranja); font-size:4.3mm; text-align:center;">Retomar não precisa ser abrupto. Pode ser, aos poucos, com acolhimento.</p>
      </div>
    </div>
    <p class="corpo-medium" style="font-size:4.1mm; color:var(--coral); margin-bottom:3.5mm; flex:none;">Neste mês, equilibre a retomada da rotina com a celebração dos pais.</p>
    <div style="display:flex; gap:7mm; flex:1; min-height:0; margin-bottom:3mm;">
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="font-size:3.8mm; min-height:11.5mm; margin-bottom:1.2mm;">Como a equipe está retomando o ritmo depois do recesso?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="font-size:3.8mm; min-height:11.5mm; margin-bottom:1.2mm;">O que aprendi no recesso que quero aplicar agora?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
    </div>
    <p style="background:#E2EDEB; color:var(--verde); border-radius:3mm; padding:4.5mm 5mm; font-family:'Montserrat',sans-serif; font-weight:800; font-size:5.4mm; text-align:center; flex:none;">Cada reinício é também uma oportunidade de fazer diferente.</p>
  </div>
`));
paginas.push(pag("par", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="color:var(--laranja); margin-bottom:1.4mm; flex:none;">Checklist da retomada<br>e do Dia dos Pais</div>
    <p class="corpo" style="margin-bottom:2mm; font-size:3.3mm; flex:none;">Utilize este checklist para organizar a retomada da rotina e a celebração do Dia dos Pais.</p>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0 6mm; flex:1; min-height:0;">
      <div>
        ${quadroChecklist("var(--vinho)", "#F4E6EE", "Retomada da rotina", ["Reacolher as crianças após o recesso.", "Retomar os combinados e rotinas com a equipe.", "Observar sinais de dificuldade na retomada.", "Revisar o planejamento do segundo semestre."])}
        ${quadroChecklist("var(--verde)", "#E2EDEB", "Celebração do Dia dos Pais", ["Definir o formato da celebração.", "Planejar a atividade com as turmas.", "Preparar lembrancinhas ou cartões.", "Envolver os pais que não puderem comparecer."])}
        ${quadroChecklist("var(--rosa)", "#F8E3EF", "Comunicação com as famílias", ["Enviar o convite e as orientações.", "Confirmar presença das famílias.", "Compartilhar as novidades do segundo semestre.", "Agradecer o envolvimento de todos."])}
      </div>
      <div style="display:flex; flex-direction:column;">
        ${quadroChecklist("var(--laranja)", "#FDEDDF", "Gestão de equipe", ["Reorganizar escalas pós-recesso.", "Alinhar expectativas para o segundo semestre.", "Retomar formações ou capacitações planejadas.", "Reconhecer o esforço da equipe na retomada."])}
        ${quadroChecklist("var(--vinho)", "#F4E6EE", "Estrutura e materiais", ["Conferir manutenções feitas durante o recesso.", "Revisar materiais e reposições necessárias.", "Organizar os ambientes para o retorno.", "Avaliar a necessidade de ajustes de espaço."])}
        <div style="flex:1; min-height:0; display:flex; flex-direction:column;">
          <p class="corpo-medium" style="margin-bottom:1mm;">O que ainda precisa de atenção?</p>
          <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1].map(() => campo("display:block; width:100%;")).join("")}</div>
        </div>
      </div>
    </div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Retomar bem o ritmo é o primeiro passo de um segundo semestre sólido.</p>
  </div>
`));

paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="h1" style="color:var(--laranja); text-transform:uppercase; margin-bottom:3mm; flex:none;">Calendário de agosto</div>
    <div style="flex:1; min-height:0;">${calendarioMes(ANO, 7)}</div>
  </div>
`));

paginas.push(painelMensal("agosto", Object.assign({ corTitulo: "var(--laranja)" }, PAINEL_PADRAO)));

// CINCO SEMANAS COMPLETAS DE AGOSTO (Dia dos Pais em 08/08; a última cruza para setembro)
paginas.push(semanalAltA(new Date(2027, 7, 2), "Como está sendo a retomada da rotina depois do recesso?"));
paginas.push(semanalAltA(new Date(2027, 7, 9), "O que a celebração do Dia dos Pais revelou sobre os vínculos da sua escola?"));
paginas.push(semanalAltA(new Date(2027, 7, 16), "Você aplicou algo que aprendeu durante a pausa?"));
paginas.push(semanalAltA(new Date(2027, 7, 23), "Como está o ritmo da equipe neste retorno?"));
paginas.push(semanalAltA(new Date(2027, 7, 30), "O que ainda precisa de atenção antes de virarmos a página para setembro?"));

paginas.push(fechamentoMesA("agosto"));
paginas.push(fechamentoMesB("setembro"));

paginas.push(preparacaoProximoMes("setembro"));

// =====================================================================
// SETEMBRO — identidade, primavera e Semana da Pátria
// =====================================================================

paginas.push(capaMes("setembro", "Tempo de florescer.", "Assim como a primavera, o crescimento de uma escola também pede tempo, luz e cuidado constante.", "var(--verde)"));

paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="color:var(--verde); flex:none;">Na Sala da Diretora · Setembro</div>
    <div style="font-family:'Montserrat',sans-serif; font-weight:800; font-size:9mm; letter-spacing:-.3mm; line-height:1; margin-bottom:4.5mm; flex:none;"><span style="color:var(--tinta);">O que floresce</span> <span style="color:var(--verde);">com cuidado</span></div>
    <div style="display:flex; gap:6mm; flex:none; margin-bottom:3.5mm;">
      <div style="flex:1.35;">
        <p class="corpo" style="font-size:4mm; margin-bottom:3mm;">Diretora, setembro chega com a primavera e com a Semana da Pátria.</p>
        <p class="corpo" style="font-size:4mm; margin-bottom:3mm;">É um mês simbólico: tempo de celebrar a identidade brasileira com as crianças, e também de observar o que floresceu na sua escola ao longo do ano.</p>
        <p class="corpo-medium" style="font-size:4mm; color:var(--laranja);">O que cresce com cuidado tende a florescer com força.</p>
      </div>
      <div style="flex:1; background:#E2EDEB; border-radius:3mm; padding:4mm 3.6mm; display:flex; align-items:center;">
        <p class="corpo-medium" style="color:var(--verde); font-size:4.3mm; text-align:center;">Toda primavera começa com o que foi plantado em silêncio.</p>
      </div>
    </div>
    <p class="corpo-medium" style="font-size:4.1mm; color:var(--coral); margin-bottom:3.5mm; flex:none;">Neste mês, celebre a identidade e observe o crescimento.</p>
    <div style="display:flex; gap:7mm; flex:1; min-height:0; margin-bottom:3mm;">
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="font-size:3.8mm; min-height:11.5mm; margin-bottom:1.2mm;">O que já floresceu na sua escola desde janeiro?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="font-size:3.8mm; min-height:11.5mm; margin-bottom:1.2mm;">Como você quer trabalhar identidade e pertencimento com as crianças?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
    </div>
    <p style="background:#FDE3DE; color:var(--coral); border-radius:3mm; padding:4.5mm 5mm; font-family:'Montserrat',sans-serif; font-weight:800; font-size:5.4mm; text-align:center; flex:none;">Toda primavera começa com o que foi plantado em silêncio.</p>
  </div>
`));
paginas.push(pag("par", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="color:var(--verde); margin-bottom:1.4mm; flex:none;">Checklist da Semana<br>da Pátria</div>
    <p class="corpo" style="margin-bottom:2mm; font-size:3.3mm; flex:none;">Utilize este checklist para celebrar a Semana da Pátria e observar o crescimento do bimestre.</p>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0 6mm; flex:1; min-height:0;">
      <div>
        ${quadroChecklist("var(--vinho)", "#F4E6EE", "Planejamento cívico-pedagógico", ["Definir as atividades sobre a Semana da Pátria.", "Planejar uma atividade lúdica sobre identidade brasileira.", "Envolver as turmas de forma adequada à idade.", "Preparar materiais e decoração temática."])}
        ${quadroChecklist("var(--verde)", "#E2EDEB", "Observação do desenvolvimento", ["Avaliar o crescimento das turmas desde o início do ano.", "Atualizar registros pedagógicos do terceiro bimestre.", "Identificar pontos fortes a celebrar com as famílias.", "Planejar ajustes para o bimestre final."])}
        ${quadroChecklist("var(--rosa)", "#F8E3EF", "Comunicação com as famílias", ["Compartilhar os avanços do terceiro bimestre.", "Enviar informações sobre as atividades cívicas.", "Agendar conversas individuais quando necessário.", "Reforçar os combinados para o fim do ano."])}
      </div>
      <div style="display:flex; flex-direction:column;">
        ${quadroChecklist("var(--laranja)", "#FDEDDF", "Estrutura e ambientes", ["Renovar a decoração de primavera nos ambientes.", "Avaliar a necessidade de reposição de plantas ou jardim.", "Revisar a manutenção dos espaços externos.", "Planejar atividades ao ar livre."])}
        ${quadroChecklist("var(--vinho)", "#F4E6EE", "Planejamento do bimestre final", ["Revisar as metas pedagógicas até dezembro.", "Planejar os eventos de encerramento do ano.", "Alinhar o calendário com a coordenação.", "Reservar tempo para o planejamento financeiro de fim de ano."])}
        <div style="flex:1; min-height:0; display:flex; flex-direction:column;">
          <p class="corpo-medium" style="margin-bottom:1mm;">O que ainda precisa de atenção?</p>
          <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1].map(() => campo("display:block; width:100%;")).join("")}</div>
        </div>
      </div>
    </div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Celebrar a identidade também é celebrar a trajetória construída até aqui.</p>
  </div>
`));

paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="h1" style="color:var(--verde); text-transform:uppercase; margin-bottom:3mm; flex:none;">Calendário de setembro</div>
    <div style="flex:1; min-height:0;">${calendarioMes(ANO, 8)}</div>
  </div>
`));

paginas.push(painelMensal("setembro", Object.assign({ corTitulo: "var(--verde)" }, PAINEL_PADRAO)));

// QUATRO SEMANAS COMPLETAS DE SETEMBRO (Independência em 07/09; a última cruza para outubro)
paginas.push(semanalAltA(new Date(2027, 8, 6), "O que a identidade da sua escola representa para as famílias?"));
paginas.push(semanalAltA(new Date(2027, 8, 13), "O que já floresceu neste ano que você não esperava?"));
paginas.push(semanalAltA(new Date(2027, 8, 20), "Como está o equilíbrio entre rotina e leveza neste momento do ano?"));
paginas.push(semanalAltA(new Date(2027, 8, 27), "O que você quer priorizar no bimestre final?"));

paginas.push(fechamentoMesA("setembro"));
paginas.push(fechamentoMesB("outubro"));

paginas.push(preparacaoProximoMes("outubro"));

// =====================================================================
// OUTUBRO — Dia das Crianças e Dia do Professor
// =====================================================================

paginas.push(capaMes("outubro", "Tempo de brincar.", "Quem valoriza o brincar entende que ali também se aprende e se cresce.", "var(--rosa)"));

paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="color:var(--rosa); flex:none;">Na Sala da Diretora · Outubro</div>
    <div style="font-family:'Montserrat',sans-serif; font-weight:800; font-size:9mm; letter-spacing:-.3mm; line-height:1; margin-bottom:4.5mm; flex:none;"><span style="color:var(--tinta);">O mês das</span> <span style="color:var(--rosa);">crianças</span></div>
    <div style="display:flex; gap:6mm; flex:none; margin-bottom:3.5mm;">
      <div style="flex:1.35;">
        <p class="corpo" style="font-size:4mm; margin-bottom:3mm;">Diretora, outubro é, talvez, o mês mais aguardado do calendário infantil: o Dia das Crianças.</p>
        <p class="corpo" style="font-size:4mm; margin-bottom:3mm;">Mas é também o mês do Dia do Professor — e nenhuma festa das crianças acontece sem uma equipe dedicada por trás dela.</p>
        <p class="corpo-medium" style="font-size:4mm; color:var(--verde);">Uma escola que celebra o brincar também celebra a infância.</p>
      </div>
      <div style="flex:1; background:#F8E3EF; border-radius:3mm; padding:4mm 3.6mm; display:flex; align-items:center;">
        <p class="corpo-medium" style="color:var(--rosa); font-size:4.3mm; text-align:center;">Brincar é a forma mais séria de uma criança aprender sobre o mundo.</p>
      </div>
    </div>
    <p class="corpo-medium" style="font-size:4.1mm; color:var(--laranja); margin-bottom:3.5mm; flex:none;">Neste mês, celebre as crianças sem esquecer de celebrar quem cuida delas.</p>
    <div style="display:flex; gap:7mm; flex:1; min-height:0; margin-bottom:3mm;">
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="font-size:3.8mm; min-height:11.5mm; margin-bottom:1.2mm;">O que você quer que as crianças sintam no Dia delas?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="font-size:3.8mm; min-height:11.5mm; margin-bottom:1.2mm;">Como você pode valorizar sua equipe no Dia do Professor?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
    </div>
    <p style="background:#FDEDDF; color:var(--laranja); border-radius:3mm; padding:4.5mm 5mm; font-family:'Montserrat',sans-serif; font-weight:800; font-size:5.4mm; text-align:center; flex:none;">Uma escola que celebra o brincar também celebra a infância.</p>
  </div>
`));
paginas.push(pag("par", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="color:var(--rosa); margin-bottom:1.4mm; flex:none;">Checklist do Dia das Crianças<br>e do Professor</div>
    <p class="corpo" style="margin-bottom:2mm; font-size:3.3mm; flex:none;">Utilize este checklist para celebrar as crianças e valorizar quem cuida delas todos os dias.</p>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0 6mm; flex:1; min-height:0;">
      <div>
        ${quadroChecklist("var(--vinho)", "#F4E6EE", "Celebração do Dia das Crianças", ["Definir o tema e o formato da celebração.", "Planejar brincadeiras e atividades lúdicas.", "Providenciar lembrancinhas ou guloseimas.", "Organizar a decoração e ambientação do dia."])}
        ${quadroChecklist("var(--verde)", "#E2EDEB", "Valorização da equipe (Dia do Professor)", ["Planejar um gesto de reconhecimento para a equipe.", "Organizar um momento de confraternização.", "Preparar mensagens ou lembrancinhas individuais.", "Reservar um tempo para agradecer pessoalmente."])}
        ${quadroChecklist("var(--rosa)", "#F8E3EF", "Comunicação com as famílias", ["Enviar o convite e as orientações do evento.", "Organizar contribuições, se houver.", "Compartilhar fotos e registros do dia.", "Agradecer o envolvimento das famílias."])}
      </div>
      <div style="display:flex; flex-direction:column;">
        ${quadroChecklist("var(--laranja)", "#FDEDDF", "Logística e estrutura", ["Organizar brinquedos e materiais necessários.", "Planejar o espaço para as brincadeiras.", "Definir escalas de apoio da equipe no dia.", "Preparar um plano B para imprevistos."])}
        ${quadroChecklist("var(--vinho)", "#F4E6EE", "Segurança", ["Revisar a segurança dos brinquedos e espaços.", "Organizar o fluxo de entrada e saída, se houver famílias.", "Alinhar protocolos com a equipe.", "Conferir a sinalização dos ambientes."])}
        <div style="flex:1; min-height:0; display:flex; flex-direction:column;">
          <p class="corpo-medium" style="margin-bottom:1mm;">O que ainda precisa de atenção?</p>
          <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1].map(() => campo("display:block; width:100%;")).join("")}</div>
        </div>
      </div>
    </div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Celebrar a infância é lembrar por que escolhemos esta profissão.</p>
  </div>
`));

paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="h1" style="color:var(--rosa); text-transform:uppercase; margin-bottom:3mm; flex:none;">Calendário de outubro</div>
    <div style="flex:1; min-height:0;">${calendarioMes(ANO, 9)}</div>
  </div>
`));

paginas.push(painelMensal("outubro", Object.assign({ corTitulo: "var(--rosa)" }, PAINEL_PADRAO)));

// QUATRO SEMANAS COMPLETAS DE OUTUBRO (Nossa Senhora Aparecida/Dia das Crianças em 12/10; Dia do Professor em 15/10; nenhuma cruza para novembro)
paginas.push(semanalAltA(new Date(2027, 9, 4), "O que a infância te ensina todos os dias, mesmo sendo você a adulta no comando?"));
paginas.push(semanalAltA(new Date(2027, 9, 11), "Como foi celebrar as crianças — e ser celebrada como educadora?"));
paginas.push(semanalAltA(new Date(2027, 9, 18), "O que você observou nas crianças depois da festa?"));
paginas.push(semanalAltA(new Date(2027, 9, 25), "O que você quer consolidar neste bimestre final?"));

paginas.push(fechamentoMesA("outubro"));
paginas.push(fechamentoMesB("novembro"));

paginas.push(preparacaoProximoMes("novembro"));

// =====================================================================
// NOVEMBRO — Consciência Negra e planejamento do encerramento do ano
// =====================================================================

paginas.push(capaMes("novembro", "Tempo de respeitar.", "Uma escola que ensina a respeitar as diferenças forma crianças que constroem um mundo mais justo.", "var(--vinho)"));

paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="color:var(--vinho); flex:none;">Na Sala da Diretora · Novembro</div>
    <div style="font-family:'Montserrat',sans-serif; font-weight:800; font-size:9mm; letter-spacing:-.3mm; line-height:1; margin-bottom:4.5mm; flex:none;"><span style="color:var(--tinta);">Educar para o</span> <span style="color:var(--vinho);">respeito</span></div>
    <div style="display:flex; gap:6mm; flex:none; margin-bottom:3.5mm;">
      <div style="flex:1.35;">
        <p class="corpo" style="font-size:4mm; margin-bottom:3mm;">Diretora, novembro traz o Dia da Consciência Negra, uma data que convida à reflexão sobre representatividade, diversidade e antirracismo na educação infantil.</p>
        <p class="corpo" style="font-size:4mm; margin-bottom:3mm;">É também o mês em que começamos a planejar o encerramento do ano letivo — com tudo o que isso envolve, emocional e logisticamente.</p>
        <p class="corpo-medium" style="font-size:4mm; color:var(--coral);">Respeitar as diferenças é um dos ensinamentos mais importantes que uma escola pode oferecer.</p>
      </div>
      <div style="flex:1; background:#F4E6EE; border-radius:3mm; padding:4mm 3.6mm; display:flex; align-items:center;">
        <p class="corpo-medium" style="color:var(--vinho); font-size:4.3mm; text-align:center;">Ensinar sobre diversidade desde cedo é construir, agora, o mundo que queremos para amanhã.</p>
      </div>
    </div>
    <p class="corpo-medium" style="font-size:4.1mm; color:var(--verde); margin-bottom:3.5mm; flex:none;">Neste mês, una a reflexão sobre diversidade aos preparativos do fim de ano.</p>
    <div style="display:flex; gap:7mm; flex:1; min-height:0; margin-bottom:3mm;">
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="font-size:3.8mm; min-height:11.5mm; margin-bottom:1.2mm;">Como minha escola trabalha a diversidade no dia a dia?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="font-size:3.8mm; min-height:11.5mm; margin-bottom:1.2mm;">O que preciso planejar agora para o encerramento do ano letivo?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
    </div>
    <p style="background:#FDE3DE; color:var(--coral); border-radius:3mm; padding:4.5mm 5mm; font-family:'Montserrat',sans-serif; font-weight:800; font-size:5.4mm; text-align:center; flex:none;">Respeitar as diferenças é um dos ensinamentos mais importantes que uma escola pode oferecer.</p>
  </div>
`));
paginas.push(pag("par", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="color:var(--vinho); margin-bottom:1.4mm; flex:none;">Checklist da Consciência Negra<br>e do encerramento</div>
    <p class="corpo" style="margin-bottom:2mm; font-size:3.3mm; flex:none;">Utilize este checklist para trabalhar a diversidade e começar a planejar o fim do ano.</p>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0 6mm; flex:1; min-height:0;">
      <div>
        ${quadroChecklist("var(--vinho)", "#F4E6EE", "Educação para a diversidade", ["Planejar atividades sobre a Consciência Negra adequadas à idade.", "Revisar a representatividade nos materiais e livros usados.", "Conversar com a equipe sobre práticas antirracistas.", "Envolver as famílias na reflexão, se apropriado."])}
        ${quadroChecklist("var(--verde)", "#E2EDEB", "Planejamento do encerramento", ["Definir a data e o formato da festa de encerramento.", "Organizar a comissão responsável pelo evento.", "Planejar apresentações ou atividades das turmas.", "Definir o orçamento do evento."])}
        ${quadroChecklist("var(--rosa)", "#F8E3EF", "Comunicação com as famílias", ["Enviar um aviso antecipado sobre o encerramento.", "Compartilhar as reflexões trabalhadas sobre diversidade.", "Organizar a logística de convites e confirmações.", "Preparar a comunicação de fim de ano."])}
      </div>
      <div style="display:flex; flex-direction:column;">
        ${quadroChecklist("var(--laranja)", "#FDEDDF", "Avaliação pedagógica", ["Consolidar os registros do quarto bimestre.", "Avaliar o desenvolvimento anual de cada criança.", "Preparar os relatórios finais.", "Planejar as conversas de encerramento com as famílias."])}
        ${quadroChecklist("var(--vinho)", "#F4E6EE", "Gestão de pessoas", ["Avaliar o desempenho da equipe no ano.", "Planejar o reconhecimento de fim de ano.", "Organizar escalas para o período de festas.", "Iniciar o planejamento de contratações para o próximo ano, se necessário."])}
        <div style="flex:1; min-height:0; display:flex; flex-direction:column;">
          <p class="corpo-medium" style="margin-bottom:1mm;">O que ainda precisa de atenção?</p>
          <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1].map(() => campo("display:block; width:100%;")).join("")}</div>
        </div>
      </div>
    </div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Encerrar bem um ano começa com planejamento — e com respeito.</p>
  </div>
`));

paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="h1" style="color:var(--vinho); text-transform:uppercase; margin-bottom:3mm; flex:none;">Calendário de novembro</div>
    <div style="flex:1; min-height:0;">${calendarioMes(ANO, 10)}</div>
  </div>
`));

paginas.push(painelMensal("novembro", Object.assign({ corTitulo: "var(--vinho)" }, PAINEL_PADRAO)));

// CINCO SEMANAS COMPLETAS DE NOVEMBRO (Finados em 02/11; Proclamação da República em 15/11; Consciência Negra em 20/11; a última cruza para dezembro)
paginas.push(semanalAltA(new Date(2027, 10, 1), "Como sua escola trabalha o tema da diversidade no dia a dia?"));
paginas.push(semanalAltA(new Date(2027, 10, 8), "O que você já planejou para o encerramento do ano?"));
paginas.push(semanalAltA(new Date(2027, 10, 15), "O que esta semana te fez refletir sobre representatividade e respeito?"));
paginas.push(semanalAltA(new Date(2027, 10, 22), "O que ainda falta para o encerramento do ano estar pronto?"));
paginas.push(semanalAltA(new Date(2027, 10, 29), "Como você está se sentindo com a proximidade do fim do ano?"));

paginas.push(fechamentoMesA("novembro"));
paginas.push(fechamentoMesB("dezembro"));

paginas.push(preparacaoProximoMes("dezembro"));

// =====================================================================
// DEZEMBRO — festa de encerramento, Natal e fechamento do ano
// =====================================================================

paginas.push(capaMes("dezembro", "Tempo de encerrar com gratidão.", "Fechar um ciclo com gratidão é o primeiro passo para abrir o próximo com leveza.", "var(--coral)"));

paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="color:var(--coral); flex:none;">Na Sala da Diretora · Dezembro</div>
    <div style="font-family:'Montserrat',sans-serif; font-weight:800; font-size:9mm; letter-spacing:-.3mm; line-height:1; margin-bottom:4.5mm; flex:none;"><span style="color:var(--tinta);">Fechar com</span> <span style="color:var(--coral);">gratidão</span></div>
    <div style="display:flex; gap:6mm; flex:none; margin-bottom:3.5mm;">
      <div style="flex:1.35;">
        <p class="corpo" style="font-size:4mm; margin-bottom:3mm;">Diretora, chegamos a dezembro — o mês da festa de encerramento, do Natal, e do fechamento de um ciclo inteiro de gestão.</p>
        <p class="corpo" style="font-size:4mm; margin-bottom:3mm;">É tempo de celebrar tudo o que foi construído, agradecer a cada pessoa que caminhou com você, e também descansar.</p>
        <p class="corpo-medium" style="font-size:4mm; color:var(--verde);">Um ano não se mede apenas pelo que foi alcançado, mas por tudo o que foi vivido no caminho.</p>
      </div>
      <div style="flex:1; background:#FDEDDF; border-radius:3mm; padding:4mm 3.6mm; display:flex; align-items:center;">
        <p class="corpo-medium" style="color:var(--laranja); font-size:4.3mm; text-align:center;">Que a festa de encerramento seja também uma celebração de quem você se tornou como líder.</p>
      </div>
    </div>
    <p class="corpo-medium" style="font-size:4.1mm; color:var(--rosa); margin-bottom:3.5mm; flex:none;">Neste mês, celebre com presença — e permita-se também descansar.</p>
    <div style="display:flex; gap:7mm; flex:1; min-height:0; margin-bottom:3mm;">
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="font-size:3.8mm; min-height:11.5mm; margin-bottom:1.2mm;">O que você mais quer celebrar neste encerramento de ano?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="font-size:3.8mm; min-height:11.5mm; margin-bottom:1.2mm;">Como você quer se despedir de 2027 e abrir espaço para 2028?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
    </div>
    <p style="background:#E2EDEB; color:var(--verde); border-radius:3mm; padding:4.5mm 5mm; font-family:'Montserrat',sans-serif; font-weight:800; font-size:5.4mm; text-align:center; flex:none;">Que a festa de encerramento seja também uma celebração de quem você se tornou como líder.</p>
  </div>
`));
paginas.push(pag("par", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="color:var(--coral); margin-bottom:1.4mm; flex:none;">Checklist da festa de encerramento<br>e do Natal</div>
    <p class="corpo" style="margin-bottom:2mm; font-size:3.3mm; flex:none;">Utilize este checklist para fechar o ano com organização, leveza e gratidão.</p>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0 6mm; flex:1; min-height:0;">
      <div>
        ${quadroChecklist("var(--vinho)", "#F4E6EE", "Planejamento do evento", ["Definir data, tema e formato da festa de encerramento.", "Organizar a comissão responsável.", "Planejar apresentações das turmas.", "Definir o orçamento e a logística geral."])}
        ${quadroChecklist("var(--verde)", "#E2EDEB", "Comunicação com as famílias", ["Enviar o convite com antecedência.", "Confirmar presença e contribuições, se houver.", "Compartilhar os destaques do ano com as famílias.", "Agradecer formalmente o ano de parceria."])}
        ${quadroChecklist("var(--rosa)", "#F8E3EF", "Fechamento pedagógico", ["Entregar os relatórios finais de desenvolvimento.", "Organizar os materiais e trabalhos das crianças.", "Planejar as conversas de despedida com as turmas que mudam de fase.", "Arquivar os registros pedagógicos do ano."])}
      </div>
      <div style="display:flex; flex-direction:column;">
        ${quadroChecklist("var(--laranja)", "#FDEDDF", "Estrutura e logística", ["Organizar a decoração natalina e de encerramento.", "Planejar o lanche ou confraternização.", "Providenciar lembrancinhas de fim de ano.", "Definir escalas da equipe para o período."])}
        ${quadroChecklist("var(--vinho)", "#F4E6EE", "Fechamento de gestão", ["Consolidar o balanço financeiro do ano.", "Avaliar o cumprimento das metas anuais.", "Reconhecer publicamente a equipe pelo ano.", "Planejar o seu próprio descanso de fim de ano."])}
        <div style="flex:1; min-height:0; display:flex; flex-direction:column;">
          <p class="corpo-medium" style="margin-bottom:1mm;">O que ainda precisa de atenção?</p>
          <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1].map(() => campo("display:block; width:100%;")).join("")}</div>
        </div>
      </div>
    </div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Fechar bem um ciclo é um presente que você dá a si mesma.</p>
  </div>
`));

paginas.push(pag("impar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="h1" style="color:var(--coral); text-transform:uppercase; margin-bottom:3mm; flex:none;">Calendário de dezembro</div>
    <div style="flex:1; min-height:0;">${calendarioMes(ANO, 11)}</div>
  </div>
`));

paginas.push(painelMensal("dezembro", Object.assign({ corTitulo: "var(--coral)" }, PAINEL_PADRAO)));

// TRÊS SEMANAS COMPLETAS + 1 SEMANA PARCIAL FINAL (27 a 31/12, 5 dias — não cabem mais 7 dias dentro do ano)
paginas.push(semanalAltA(new Date(2027, 11, 6), "O que você mais quer celebrar neste fechamento de ano?"));
paginas.push(semanalAltA(new Date(2027, 11, 13), "Como está a preparação da festa de encerramento?"));
paginas.push(semanalAltA(new Date(2027, 11, 20), "O que o Natal representa para você neste ano específico?"));
paginas.push(semanaParcialDupla(
  [new Date(2027, 11, 27), new Date(2027, 11, 28), new Date(2027, 11, 29), new Date(2027, 11, 30), new Date(2027, 11, 31)],
  "O que você quer deixar para trás, e o que quer levar para 2028?"
));

paginas.push(fechamentoMesA("dezembro"));
paginas.push(fechamentoMesB("2028"));

// PENÚLTIMA PÁGINA — À MULHER QUE CHEGA A 2028 (substitui a "preparação do mês seguinte";
// não há mês seguinte neste planner — é o encerramento da jornada, não da gestão)
paginas.push(pag("par", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="color:var(--laranja); flex:none;">Antes de um novo ciclo</div>
    <div style="font-family:'Montserrat',sans-serif; font-weight:800; font-size:9.5mm; letter-spacing:-.4mm; line-height:.98; margin-bottom:3.5mm; flex:none;"><span style="color:var(--verde);">À mulher que</span><br><span style="color:var(--rosa);">chega a 2028</span></div>
    <p class="corpo" style="max-width:175mm; margin-bottom:1.6mm; flex:none;">Querida eu do futuro,</p>
    <p class="corpo" style="max-width:175mm; margin-bottom:1.6mm; flex:none;">Ao longo deste ano, você planejou, tomou decisões, enfrentou desafios, liderou pessoas e construiu novas possibilidades.</p>
    <p class="corpo" style="max-width:175mm; margin-bottom:1.8mm; flex:none;">Talvez nem tudo tenha acontecido como você imaginou. Talvez alguns sonhos tenham mudado de direção. Mas, certamente, você já não é exatamente a mesma mulher que começou a preencher estas páginas.</p>
    <p style="background:#FDE3DE; color:var(--coral); border-radius:3mm; padding:2.8mm 3.8mm; font-family:'Montserrat',sans-serif; font-weight:700; font-size:3.9mm; line-height:1.4; margin-bottom:1.8mm; flex:none;">Antes de iniciar um novo ciclo, escreva uma carta para a mulher que você será em 2028.</p>
    <p class="corpo" style="max-width:175mm; margin-bottom:1.4mm; flex:none;">Conte sobre suas conquistas, seus aprendizados, seus sonhos e tudo aquilo que deseja levar consigo.</p>
    <p class="corpo-medium" style="color:var(--verde); font-size:4mm; margin-bottom:2.2mm; flex:none;">Não escreva apenas sobre a escola que você construiu. Escreva sobre a mulher que você se tornou.</p>
    <div style="flex:1; min-height:0; margin-bottom:2.2mm;">${campoArea("display:block; width:100%; height:100%; border:.3mm solid var(--linha); border-radius:2mm; background:transparent; padding:3mm;")}</div>
    <div style="display:flex; justify-content:space-between; align-items:baseline; flex:none;">
      <span class="corpo-medium" style="color:var(--laranja);">Data: ${campo("width:30mm; height:auto; display:inline-block;", "__/__/2027")}</span>
      <span style="font-family:'Montserrat',sans-serif; font-style:italic; font-weight:500; font-size:3.6mm; color:var(--rosa);">Com carinho, de mim para mim.</span>
    </div>
  </div>
`));

// ÚLTIMA PÁGINA — CONTRACAPA (dialoga diretamente com a capa principal: mesmo fundo bege,
// mesmos 4 grandes paisleys de canto, mesma família tipográfica/paleta)
paginas.push(pag("impar", `
  ${ornamento("canto_superior_esquerdo.png", "top:-8mm; left:-8mm; width:100mm; z-index:1;")}
  ${ornamento("canto_superior_direito.png", "top:-8mm; right:-8mm; width:92mm; z-index:1;")}
  ${ornamento("canto_inferior_esquerdo.png", "bottom:-8mm; left:-8mm; width:92mm; z-index:1;")}
  ${ornamento("canto_inferior_direito.png", "bottom:-9mm; right:-9mm; width:104mm; z-index:1;")}
  <div style="position:relative; z-index:2; display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; text-align:center; padding:0 16mm;">
    <div style="font-family:'Montserrat',sans-serif; font-weight:800; font-size:8mm; line-height:1.08; letter-spacing:-.3mm;">
      <span style="color:var(--verde);">Que a escola que você constrói</span><br>
      <span style="color:var(--vinho);">nunca custe a vida</span><br>
      <span style="color:var(--coral);">que você deseja viver.</span>
    </div>
    <div style="font-family:'Montserrat',sans-serif; font-style:italic; font-weight:500; font-size:4mm; color:var(--vinho); margin-top:7mm;">@nasaladadiretora</div>
  </div>
`, "background:var(--bege);"));

// ---------- índice lógico (para a barra lateral do site) ----------
const INDICE = [
  { titulo: "Capa", parte: null, paginas: 1 },
  { titulo: "Este planner pertence a", parte: "Parte 1 — Eu, além da direção", paginas: 1 },
  { titulo: "Carta de boas-vindas", parte: "Parte 1 — Eu, além da direção", paginas: 1 },
  { titulo: "Antes de planejar, olhe para você", parte: "Parte 1 — Eu, além da direção", paginas: 1 },
  { titulo: "Minha roda da vida", parte: "Parte 1 — Eu, além da direção", paginas: 1 },
  { titulo: "Quem sou e quem desejo ser", parte: "Parte 1 — Eu, além da direção", paginas: 1 },
  { titulo: "Minha palavra para 2027", parte: "Parte 1 — Eu, além da direção", paginas: 1 },
  { titulo: "Meus sonhos e inspirações", parte: "Parte 1 — Eu, além da direção", paginas: 1 },
  { titulo: "Minhas metas pessoais", parte: "Parte 1 — Eu, além da direção", paginas: 1 },
  { titulo: "Eu também preciso de cuidado", parte: "Parte 1 — Eu, além da direção", paginas: 1 },
  { titulo: "Pequenos hábitos, grandes mudanças", parte: "Parte 1 — Eu, além da direção", paginas: 1 },
  { titulo: "Meu compromisso comigo mesma", parte: "Parte 1 — Eu, além da direção", paginas: 1 },
  { titulo: "Minha identidade como líder", parte: "Parte 2 — A escola que eu quero construir", paginas: 1 },
  { titulo: "Retrato atual da minha escola", parte: "Parte 2 — A escola que eu quero construir", paginas: 1 },
  { titulo: "Roda dos pilares da gestão escolar", parte: "Parte 2 — A escola que eu quero construir", paginas: 1 },
  { titulo: "Diagnóstico da minha escola", parte: "Parte 2 — A escola que eu quero construir", paginas: 1 },
  { titulo: "Minha visão de futuro para 2027", parte: "Parte 2 — A escola que eu quero construir", paginas: 1 },
  { titulo: "Minhas cinco grandes metas de gestão", parte: "Parte 2 — A escola que eu quero construir", paginas: 1 },
  { titulo: "Planejamento financeiro anual", parte: "Parte 2 — A escola que eu quero construir", paginas: 1 },
  { titulo: "Metas de matrículas e rematrículas", parte: "Parte 2 — A escola que eu quero construir", paginas: 1 },
  { titulo: "Gestão de pessoas e desenvolvimento da equipe", parte: "Parte 2 — A escola que eu quero construir", paginas: 1 },
  { titulo: "Qualidade pedagógica e experiência do aluno", parte: "Parte 2 — A escola que eu quero construir", paginas: 1 },
  { titulo: "Marketing, comunicação e relacionamento", parte: "Parte 2 — A escola que eu quero construir", paginas: 1 },
  { titulo: "Calendário anual 2027", parte: "Parte 2 — A escola que eu quero construir", paginas: 1 },
  { titulo: "Calendário escolar", parte: "Parte 2 — A escola que eu quero construir", paginas: 1 },
  { titulo: "Janeiro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Na Sala da Diretora · Janeiro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Minha escola está preparada?", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Calendário de janeiro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Meus números, minhas decisões — janeiro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Semana de 01 a 03 de janeiro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Semana de 04 a 10 de janeiro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 11 a 17 de janeiro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 18 a 24 de janeiro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 25 a 31 de janeiro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Fechamento de janeiro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Fechamento de janeiro (vida e prioridades)", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Preparação de fevereiro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Fevereiro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Na Sala da Diretora · Fevereiro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Checklist do período de adaptação", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Calendário de fevereiro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Meus números, minhas decisões — fevereiro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Semana de 01 a 07 de fevereiro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 08 a 14 de fevereiro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 15 a 21 de fevereiro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 22 a 28 de fevereiro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Fechamento de fevereiro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Fechamento de fevereiro (vida e prioridades)", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Preparação de março", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Março", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Na Sala da Diretora · Março", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Checklist da primeira reunião de pais", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Calendário de março", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Meus números, minhas decisões — março", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Semana de 01 a 07 de março", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 08 a 14 de março", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 15 a 21 de março", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 22 a 28 de março", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 29 de março a 04 de abril", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Fechamento de março", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Fechamento de março (vida e prioridades)", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Preparação de abril", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Abril", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Na Sala da Diretora · Abril", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Checklist do fechamento do bimestre", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Calendário de abril", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Meus números, minhas decisões — abril", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Semana de 05 a 11 de abril", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 12 a 18 de abril", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 19 a 25 de abril", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 26 de abril a 02 de maio", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Fechamento de abril", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Fechamento de abril (vida e prioridades)", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Preparação de maio", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Maio", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Na Sala da Diretora · Maio", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Checklist da festa das mães", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Calendário de maio", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Meus números, minhas decisões — maio", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Semana de 03 a 09 de maio", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 10 a 16 de maio", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 17 a 23 de maio", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 24 a 30 de maio", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 31 de maio a 06 de junho", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Fechamento de maio", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Fechamento de maio (vida e prioridades)", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Preparação de junho", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Junho", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Na Sala da Diretora · Junho", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Checklist da festa junina", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Calendário de junho", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Meus números, minhas decisões — junho", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Semana de 07 a 13 de junho", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 14 a 20 de junho", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 21 a 27 de junho", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 28 de junho a 04 de julho", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Fechamento de junho", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Fechamento de junho (vida e prioridades)", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Preparação de julho", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Julho", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Na Sala da Diretora · Julho", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Checklist de fechamento do primeiro semestre", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Calendário de julho", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Meus números, minhas decisões — julho", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Semana de 05 a 11 de julho", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 12 a 18 de julho", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 19 a 25 de julho", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 26 de julho a 01 de agosto", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Fechamento de julho", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Fechamento de julho (vida e prioridades)", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Preparação de agosto", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Agosto", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Na Sala da Diretora · Agosto", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Checklist da retomada e do Dia dos Pais", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Calendário de agosto", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Meus números, minhas decisões — agosto", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Semana de 02 a 08 de agosto", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 09 a 15 de agosto", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 16 a 22 de agosto", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 23 a 29 de agosto", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 30 de agosto a 05 de setembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Fechamento de agosto", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Fechamento de agosto (vida e prioridades)", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Preparação de setembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Setembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Na Sala da Diretora · Setembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Checklist da Semana da Pátria", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Calendário de setembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Meus números, minhas decisões — setembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Semana de 06 a 12 de setembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 13 a 19 de setembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 20 a 26 de setembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 27 de setembro a 03 de outubro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Fechamento de setembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Fechamento de setembro (vida e prioridades)", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Preparação de outubro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Outubro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Na Sala da Diretora · Outubro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Checklist do Dia das Crianças e do Professor", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Calendário de outubro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Meus números, minhas decisões — outubro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Semana de 04 a 10 de outubro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 11 a 17 de outubro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 18 a 24 de outubro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 25 a 31 de outubro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Fechamento de outubro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Fechamento de outubro (vida e prioridades)", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Preparação de novembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Novembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Na Sala da Diretora · Novembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Checklist da Consciência Negra e do encerramento", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Calendário de novembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Meus números, minhas decisões — novembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Semana de 01 a 07 de novembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 08 a 14 de novembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 15 a 21 de novembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 22 a 28 de novembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 29 de novembro a 05 de dezembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Fechamento de novembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Fechamento de novembro (vida e prioridades)", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Preparação de dezembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Dezembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Na Sala da Diretora · Dezembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Checklist da festa de encerramento e do Natal", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Calendário de dezembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Meus números, minhas decisões — dezembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Semana de 06 a 12 de dezembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 13 a 19 de dezembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 20 a 26 de dezembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Semana de 27 a 31 de dezembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Fechamento de dezembro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Fechamento de dezembro (vida e prioridades)", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "À mulher que chega a 2028", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Contracapa", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
];

const corpo = paginas.join("\n");
const totalPaginasFisicas = (corpo.match(/class="pagina/g) || []).length;

// ---------- planner.html: só as páginas, para impressão/exportação ----------
const printHtml = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>Planner da Diretora 2027</title>
<link rel="stylesheet" href="styles/tokens.css">
<link rel="stylesheet" href="styles/print.css">
</head>
<body>
${corpo}
</body>
</html>
`;
fs.writeFileSync(path.join(__dirname, "..", "planner.html"), printHtml, "utf8");

// ---------- index.html: site navegável (sidebar + páginas + campos digitáveis) ----------
const siteHtml = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>Planner da Diretora 2027</title>
<link rel="stylesheet" href="styles/tokens.css">
<link rel="stylesheet" href="styles/print.css">
<link rel="stylesheet" href="styles/app.css">
</head>
<body>
<div id="app">
  <button id="btn-expand" type="button" title="Mostrar menu">☰</button>
  <nav id="sidebar">
    <div id="sidebar-head">
      <div>
        <div id="sidebar-title">Planner da Diretora<br>2027</div>
        <div id="sidebar-sub">${totalPaginasFisicas} páginas</div>
      </div>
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
</html>
`;
fs.writeFileSync(path.join(__dirname, "..", "index.html"), siteHtml, "utf8");

console.log("Gerado: planner.html + index.html —", paginas.length, "itens (" + totalPaginasFisicas + " páginas físicas), " + fieldSeq + " campos digitáveis");
