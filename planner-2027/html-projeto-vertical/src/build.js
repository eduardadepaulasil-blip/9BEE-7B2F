// Gera planner.html e index.html do PLANNER VERTICAL 2027 — identidade de
// papelaria premium (brief de refinamento visual). Construção incremental,
// a cada 2–3 meses, com aprovação da Eduarda entre os lotes.
//
// LOTE 1 (este arquivo, nesta rodada): Partes 1+2 (reflexão pessoal e
// estratégia escolar, 25 páginas) + Janeiro completo (17 páginas) = 42
// páginas físicas. Conteúdo e cálculos preservados integralmente da versão
// horizontal aprovada — só a diagramação, a paleta e a tipografia mudam.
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
// slug ASCII de um nome de mês, para usar em ids/hrefs (ex.: "Março" → "marco") — nunca usar
// nomeMes.toLowerCase() puro em id/href, só em texto exibido, porque "março" quebraria os links
function slugMes(nomeMes) { return nomeMes.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }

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
// ciclo de acentos suaves para variar texto entre meses/seções — nunca usado como fundo em grande superfície
const CICLO_ACENTO = ["var(--framboesa)", "var(--acento-laranja)", "var(--acento-verde)", "var(--rosa-antigo)"];
const CICLO_BG = ["var(--rosa-cha)", "var(--pessego)", "var(--areia)"];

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
function ornamento(src, style) { return `<img class="orn" src="assets/ornamentos/${src}" style="${style}">`; }

// ---------- roda da vida (SVG estático) — recolorida: linhas e texto em
// tons neutros/suaves, nunca o ciclo saturado antigo. ----------
const SETORES_RODA = ["Saúde física", "Saúde emocional", "Família", "Relacionamentos e amizades", "Espiritualidade e propósito", "Desenvolvimento pessoal", "Finanças pessoais", "Lazer e descanso", "Trabalho e realização profissional", "Qualidade de vida"];
function construirRodaSVG(setores, larguraMM, alturaMM) {
  const n = setores.length, cx = 150, cy = 145, rMax = 118;
  let g = "";
  for (let v = 1; v <= 10; v++) {
    const r = rMax * (v / 10);
    g += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#E7D9D6" stroke-width=".7"/>`;
  }
  for (let v = 1; v <= 10; v++) {
    g += `<text x="${cx}" y="${cy - rMax * (v / 10) + 3}" text-anchor="middle" font-family="Montserrat,sans-serif" font-size="7" fill="#343130" opacity=".45">${v}</text>`;
  }
  for (let k = 0; k < n; k++) {
    const ang = (Math.PI * 2 * k / n) - Math.PI / 2;
    const x2 = cx + rMax * Math.cos(ang), y2 = cy + rMax * Math.sin(ang);
    const cor = k % 2 === 0 ? "#B64D70" : "#E8A0B2";
    g += `<line x1="${cx}" y1="${cy}" x2="${x2}" y2="${y2}" stroke="${cor}" stroke-width="1" opacity=".8"/>`;
    const labelR = rMax + 20;
    const lx = cx + labelR * Math.cos(ang), ly = cy + labelR * Math.sin(ang);
    const words = setores[k].split(" ");
    const tspans = words.map((w, wi) => `<tspan x="${lx}" dy="${wi === 0 ? 0 : 9}">${w}</tspan>`).join("");
    g += `<text x="${lx}" y="${ly}" text-anchor="middle" font-family="Montserrat,sans-serif" font-size="7" font-weight="500" fill="#343130">${tspans}</text>`;
  }
  return `<svg width="420" height="400" viewBox="0 0 420 400" style="width:${larguraMM}mm; height:${alturaMM}mm; display:block;"><g transform="translate(60,55)">${g}</g></svg>`;
}
function rodaSVG() { return construirRodaSVG(SETORES_RODA, 100, 95.3); }
function rodaLista() {
  return SETORES_RODA.map((s, i) => `<div style="margin-bottom:.8mm;"><span class="legenda">${i + 1}. ${s}</span>${campo("display:block; width:100%; height:auto;")}</div>`).join("\n");
}

// ---------- roda dos pilares da gestão escolar ----------
const PILARES = ["Pedagógico", "Administrativo", "Financeiro", "Gestão de pessoas", "Estrutura física", "Comunicação", "Marketing e captação", "Relacionamento com as famílias"];
function rodaPilaresSVG() { return construirRodaSVG(PILARES, 90, 85.7); }

// ---------- tabela genérica em branco — minimalista, sem cabeçalho escuro ----------
function tabelaBranco(cols, n) {
  const header = `<tr>` + cols.map(c => `<td class="legenda" style="padding:.8mm 1.6mm; border-bottom:.3mm solid var(--grafite);">${c}</td>`).join("") + `</tr>`;
  const rows = [...Array(n)].map(() => `<tr>` + cols.map(() => `<td style="padding:1mm 1.6mm; border-bottom:.2mm solid var(--linha);">${campo("display:block; width:100%; height:4mm;")}</td>`).join("") + `</tr>`).join("");
  return `<table style="width:100%; border-collapse:collapse;"><thead>${header}</thead><tbody>${rows}</tbody></table>`;
}
// cartão de meta discreto — fundo clarinho, valor sublinhado
function cartaoMeta(label, bg, placeholder = "") {
  return `<div style="background:${bg}; border-radius:2mm; padding:3mm 3.2mm; display:flex; flex-direction:column; align-items:center; text-align:center;">
    <div class="legenda" style="margin-bottom:1.6mm;">${label}</div>
    ${campo("display:block; width:100%; height:5mm; text-align:center; font-family:'Montserrat',sans-serif; font-size:3.8mm; font-weight:700; color:var(--framboesa); border:none; border-bottom:.3mm solid var(--rosa-antigo);", placeholder)}
  </div>`;
}
function checklistItens(itens) {
  return itens.map(t => `<div style="display:flex; align-items:center; gap:2mm; margin-bottom:1.8mm;">${campoCheck()}<span class="corpo-medium" style="font-size:3.5mm;">${t}</span></div>`).join("");
}
// quadro de checklist — fundo suave cíclico (rosa-chá/pêssego/areia/branco), título em framboesa
function quadroChecklist(bg, titulo, itens) {
  return `<div style="background:${bg}; border-radius:2.5mm; padding:2.6mm 3mm; margin-bottom:2.6mm;${bg === "var(--branco)" ? " border:.2mm solid var(--linha);" : ""}">
    <div class="legenda" style="color:var(--framboesa); font-weight:600; margin-bottom:1.4mm;">${titulo}</div>
    ${itens.map(t => `<div style="display:flex; align-items:center; gap:1.8mm; margin-bottom:1.1mm;">${campoCheck()}<span class="corpo-medium" style="font-size:3.2mm;">${t}</span></div>`).join("")}
  </div>`;
}
// régua de evolução — linha fina contínua em vez de segmentos grossos
function reguaEvolucao(label, outputClass) {
  const segmentos = [...Array(20)].map(() => { fieldSeq++; return `<input type="checkbox" class="campo-check segmento" data-field="f${fieldSeq}">`; }).join("");
  return `<div style="margin-bottom:4mm;">
    <div style="display:flex; align-items:baseline; justify-content:space-between; margin-bottom:1.4mm;">
      <span class="corpo-medium" style="font-size:3.4mm;">${label}</span>
      <output class="${outputClass} legenda" style="opacity:.5;">—</output>
    </div>
    <div style="display:flex; width:100%; border-radius:2mm; overflow:hidden;">${segmentos}</div>
    <div style="display:flex; justify-content:space-between; margin-top:.8mm;"><span class="legenda" style="font-size:2.1mm;">0%</span><span class="legenda" style="font-size:2.1mm;">50%</span><span class="legenda" style="font-size:2.1mm;">100%</span></div>
  </div>`;
}

// ---------- capa mensal — um único ornamento completo, fundo suave cíclico ----------
function capaMes(nomeMes, tema, frase, mesIdx) {
  return pag(`capa-${slugMes(nomeMes)}`, `
  ${ornamento("canto_inferior_direito.png", "bottom:-2mm; right:-2mm; width:118mm; z-index:1; opacity:.95;")}
  <div style="position:relative; z-index:2; display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; text-align:center;">
    <div class="titulo-mes" style="font-size:22mm;">${nomeMes.toLowerCase()}.</div>
    <div style="font-family:'Montserrat',sans-serif; font-weight:600; font-size:3.8mm; letter-spacing:.3mm; text-transform:uppercase; color:var(--rosa-antigo); margin:6mm 0 5mm;">${tema}</div>
    <p class="frase-capa" style="max-width:118mm; opacity:.85; margin-bottom:7mm;">${frase}</p>
    ${atalhosCapa(nomeMes, mesIdx)}
  </div>
`, "pagina com-chrome", MESES.findIndex(m => m === nomeMes), "", "background:var(--areia);");
}

// ---------- painel mensal: financeiro + matrículas + decisões — igual todo mês,
// é uma ferramenta reconhecível e previsível (redesenho pedido no brief). ----------
function painelMensal(nomeMes) {
  const campoValor = (w = "26mm") => { fieldSeq++; return `<input type="text" class="campo campo-input" data-field="f${fieldSeq}" style="width:${w}; height:auto; text-align:right;" placeholder="R$">`; };
  const campoNum = (w = "16mm") => { fieldSeq++; return `<input type="text" class="campo campo-input" data-field="f${fieldSeq}" style="width:${w}; height:auto; text-align:right;">`; };
  const linha = (label, campoHtml) => `<div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:2mm;"><span class="corpo-medium" style="font-size:3.5mm;">${label}</span>${campoHtml}</div>`;

  const resumoMes = `<div style="display:flex; gap:4mm; flex:none; margin-bottom:4.5mm;">
    <div style="flex:1; background:var(--rosa-cha); border-radius:2mm; padding:3mm 4mm; display:flex; justify-content:space-between; align-items:baseline;">
      <span class="corpo-medium" style="font-size:3.5mm;">Resultado do mês</span>${campoValor("24mm")}
    </div>
    <div style="flex:1; background:var(--pessego); border-radius:2mm; padding:3mm 4mm; display:flex; justify-content:space-between; align-items:baseline;">
      <span class="corpo-medium" style="font-size:3.5mm;">Saldo final</span>${campoValor("24mm")}
    </div>
  </div>`;

  const tabelaPlanejadoRealizado = `<div style="flex:none; margin-bottom:4.5mm;">
    <div class="legenda" style="margin-bottom:1.6mm;">Planejado × realizado</div>
    <div style="display:flex; border-bottom:.3mm solid var(--grafite); padding-bottom:1.2mm; margin-bottom:1.6mm;">
      <span class="legenda" style="flex:1;">Indicador</span><span class="legenda" style="width:26mm; text-align:right;">Previsto</span><span class="legenda" style="width:26mm; text-align:right;">Realizado</span>
    </div>
    ${["Receitas", "Despesas"].map(l => `<div style="display:flex; align-items:baseline; border-bottom:.2mm solid var(--linha); padding:1.8mm 0;">
      <span class="corpo-medium" style="flex:1; font-size:3.5mm;">${l}</span>${campoValor("26mm")}${campoValor("26mm")}
    </div>`).join("")}
  </div>`;

  const acompanhamentoFinanceiro = `<div style="flex:1; min-width:0;">
    <div class="legenda" style="margin-bottom:1.8mm;">Acompanhamento financeiro</div>
    ${linha("Saldo inicial", campoValor())}
    ${linha("Valores a receber", campoValor())}
    ${linha("Inadimplência", campoValor("16mm"))}
  </div>`;

  const acompanhamentoMatriculas = `<div style="flex:1; min-width:0;">
    <div class="legenda" style="margin-bottom:1.8mm;">Acompanhamento de matrículas</div>
    ${linha("Alunos no início do mês", campoNum())}
    ${linha("Meta de novas matrículas", campoNum())}
    ${linha("Novas matrículas realizadas", campoNum())}
    ${linha("Cancelamentos", campoNum())}
    ${linha("Alunos no final do mês", campoNum())}
    ${linha("Vagas disponíveis", campoNum())}
    <div style="display:flex; justify-content:space-between; align-items:baseline;"><span class="corpo-medium" style="font-size:3.5mm;">Taxa de ocupação</span><output class="painel-ocupacao legenda" style="opacity:.5;">—</output></div>
  </div>`;

  const minhaEvolucao = `<div style="flex:none; margin:5mm 0 4mm;">
    <div class="legenda" style="margin-bottom:2mm;">Minha evolução</div>
    ${reguaEvolucao("Alcance da meta de faturamento", "painel-regua-faturamento")}
    ${reguaEvolucao("Ocupação das vagas", "painel-regua-ocupacao")}
  </div>`;

  const minhasDecisoes = `<div style="flex:1; min-height:0; background:var(--areia); border-radius:2mm; padding:4mm 4.5mm; display:flex; flex-direction:column; justify-content:space-between;">
    <div class="legenda" style="margin-bottom:0;">Minhas decisões</div>
    ${[
      "Minha principal prioridade financeira neste mês.",
      "Uma oportunidade de crescimento que identifiquei.",
      "Uma ação para melhorar meus resultados."
    ].map(t => `<div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:flex-end;"><p class="corpo-medium" style="font-size:3.4mm; margin-bottom:1.2mm;">${t}</p>${campo("display:block; width:100%; background:transparent;")}</div>`).join("")}
  </div>`;

  return pag(`meus-numeros-${slugMes(nomeMes)}`, `
    <div class="painel-mensal" data-mes="${nomeMes}" style="display:flex; flex-direction:column; height:100%;">
      <div class="titulo-secao" style="font-size:6.6mm; margin-bottom:1.6mm; flex:none;">meus números,<br>minhas decisões</div>
      <p class="corpo" style="margin-bottom:3.6mm; font-size:3.5mm; flex:none;">Acompanhamento financeiro e de matrículas de ${nomeMes.toLowerCase()}.</p>
      ${resumoMes}
      ${tabelaPlanejadoRealizado}
      <div style="display:flex; gap:6mm; flex:none;">${acompanhamentoFinanceiro}${acompanhamentoMatriculas}</div>
      ${minhaEvolucao}
      ${minhasDecisoes}
    </div>
  `, "pagina com-chrome", MESES.findIndex(m => m === nomeMes), "financeiro");
}

// ---------- fechamento mensal (2 páginas) + preparação do próximo mês ----------
function fechamentoMesA(nomeMes, mesIdx) {
  const quadro = (bg, titulo, nLinhas) => `<div style="flex:1; background:${bg}; border-radius:2.5mm; padding:3.4mm 3.8mm; display:flex; flex-direction:column;${bg === "var(--branco)" ? " border:.2mm solid var(--linha);" : ""}"><p class="corpo-medium" style="color:var(--framboesa); margin-bottom:2mm; font-size:3.6mm; flex:none;">${titulo}</p><div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[...Array(nLinhas)].map(() => campo("display:block; width:100%; height:6mm; background:transparent;")).join("")}</div></div>`;
  return pag(`fechamento-${slugMes(nomeMes)}-a`, `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="flex:none;">Antes de seguir, reconheça o caminho</div>
    <div class="h1" style="font-style:italic; margin-bottom:3mm; flex:none;">fechamento de ${nomeMes.toLowerCase()}</div>
    <div class="legenda" style="margin-bottom:1.6mm; flex:none;">Gestão escolar</div>
    <div style="display:grid; grid-template-columns:1fr 1fr; grid-template-rows:minmax(0,1fr) minmax(0,1fr); gap:3.4mm; flex:1; min-height:0; margin-bottom:4mm;">
      ${quadro("var(--rosa-cha)", "Metas alcançadas", 3)}
      ${quadro("var(--pessego)", "Metas não alcançadas", 3)}
      ${quadro("var(--areia)", "Principais resultados", 3)}
      ${quadro("var(--branco)", "Dificuldades enfrentadas", 3)}
    </div>
    <div style="display:flex; gap:6mm; flex:none; margin-bottom:2.6mm;">
      <div style="flex:1;"><p class="corpo-medium" style="color:var(--framboesa); margin-bottom:1mm; font-size:3.3mm;">Uma decisão importante que precisei tomar:</p>${campo("display:block; width:100%; margin-bottom:1.2mm;")}${campo("display:block; width:100%;")}</div>
      <div style="flex:1;"><p class="corpo-medium" style="color:var(--framboesa); margin-bottom:1mm; font-size:3.3mm;">Algo que aprendi como líder:</p>${campo("display:block; width:100%; margin-bottom:1.2mm;")}${campo("display:block; width:100%;")}</div>
    </div>
    <div style="background:var(--areia); border-radius:2.5mm; padding:3.4mm 4mm; flex:none;">
      <p class="corpo-medium" style="color:var(--framboesa); margin-bottom:2mm;">Pendências</p>
      ${[0, 1, 2, 3].map(() => campo("display:block; width:100%; margin-bottom:2mm; background:transparent;")).join("")}
    </div>
  </div>
`, "pagina com-chrome", mesIdx, "gestao");
}
function fechamentoMesB(nomeMesSeguinte, mesIdx) {
  const quadro = (bg, titulo, nLinhas) => `<div style="flex:1; background:${bg}; border-radius:2.5mm; padding:3.4mm 3.8mm; display:flex; flex-direction:column;${bg === "var(--branco)" ? " border:.2mm solid var(--linha);" : ""}"><p class="corpo-medium" style="color:var(--framboesa); margin-bottom:2mm; font-size:3.6mm; flex:none;">${titulo}</p><div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[...Array(nLinhas)].map(() => campo("display:block; width:100%; height:6mm; background:transparent;")).join("")}</div></div>`;
  return pag(`fechamento-${slugMes(MESES[mesIdx])}-b`, `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="legenda" style="margin-bottom:2.6mm; flex:none;">Minha vida</div>
    <div style="display:grid; grid-template-columns:1fr 1fr; grid-template-rows:minmax(0,1fr) minmax(0,1fr); gap:3.4mm; flex:1; min-height:0; margin-bottom:4mm;">
      ${quadro("var(--pessego)", "Uma conquista da qual me orgulho", 3)}
      ${quadro("var(--rosa-cha)", "Um momento especial que vivi fora da escola", 3)}
      ${quadro("var(--branco)", "O que consegui fazer por mim", 3)}
      ${quadro("var(--areia)", "O que não quero carregar para o próximo mês", 3)}
    </div>
    <div style="background:var(--rosa-cha); border-radius:2.5mm; padding:3.4mm 4mm; flex:none; margin-bottom:3mm;">
      <p class="corpo-medium" style="color:var(--framboesa); margin-bottom:2mm;">Prioridades para ${nomeMesSeguinte.toLowerCase()}</p>
      ${[0, 1, 2].map(() => campo("display:block; width:100%; margin-bottom:2mm; background:transparent;")).join("")}
    </div>
    <p class="epigrafe" style="flex:none;">Nem todo progresso pode ser medido em números. Reconheça também aquilo que mudou em você.</p>
  </div>
`, "pagina com-chrome", mesIdx, "vida");
}
function preparacaoProximoMes(nomeMesSeguinte, mesIdx) {
  return pag(`preparacao-${slugMes(nomeMesSeguinte)}`, `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="flex:none;">O próximo mês começa agora</div>
    <div class="titulo-secao" style="font-size:9mm; margin-bottom:5mm; flex:none;">preparação de ${nomeMesSeguinte.toLowerCase()}</div>
    <div style="flex:none; margin-bottom:5mm;">${["Revisar o calendário escolar.", "Definir as prioridades de gestão.", "Organizar o comunicado “O que vem por aí” para as famílias.", "Preparar o cronograma de orientações para a equipe.", "Conferir as demandas de manutenção e estrutura física.", "Organizar as ações pedagógicas e os eventos.", "Revisar as previsões financeiras.", "Planejar as ações de comunicação e marketing.", "Reservar tempo para meus compromissos pessoais."].map(t => `<div style="display:flex; align-items:center; gap:2.6mm; margin-bottom:3.2mm;">${campoCheck()}<span class="corpo-medium" style="font-size:3.8mm;">${t}</span></div>`).join("")}</div>
    <p class="corpo-medium" style="font-size:3.8mm; margin-bottom:1.6mm; flex:none;">O que preciso antecipar?</p>
    <div style="flex:1; min-height:0; background:var(--areia); border-radius:2.5mm; padding:3.5mm 4mm;">${campoArea("display:block; width:100%; height:100%; border:none; background:transparent; font-size:3.8mm;")}</div>
  </div>
`, "pagina com-chrome", mesIdx, "gestao");
}

// ---------- calendário mensal ----------
function calendarioMes(ano, mesIdx) {
  const primeiro = new Date(ano, mesIdx, 1), ultimo = new Date(ano, mesIdx + 1, 0);
  let inicio = new Date(primeiro); inicio.setDate(inicio.getDate() - ((inicio.getDay() + 6) % 7));
  let fim = new Date(ultimo); fim.setDate(fim.getDate() + ((7 - ((fim.getDay() + 6) % 7 + 1)) % 7));
  const dias = []; for (let d = new Date(inicio); d <= fim; d.setDate(d.getDate() + 1)) dias.push(new Date(d));
  const semanas = dias.length / 7;

  const header = `<div style="display:flex; gap:.4mm; margin-bottom:1.4mm;">
    <div style="flex:0 0 7mm;"></div>
    ${DIAS_SEMANA.map(d => `<div class="legenda" style="flex:1; text-align:center; font-size:2.2mm;">${d.slice(0, 3)}</div>`).join("")}
  </div>`;

  let linhasHtml = "";
  for (let s = 0; s < semanas; s++) {
    const semanaDias = dias.slice(s * 7, s * 7 + 7);
    const primeiraDoAno = Math.ceil((((semanaDias[0] - new Date(ano, 0, 1)) / 86400000) + new Date(ano, 0, 1).getDay() + 1) / 7);
    linhasHtml += `<div style="display:flex; gap:.4mm; flex:1; min-height:0;">
      <div style="flex:0 0 7mm; display:flex; align-items:center; justify-content:center;"><span class="legenda" style="writing-mode:vertical-rl; font-size:1.9mm;">S${String(primeiraDoAno).padStart(2, "0")}</span></div>
      ${semanaDias.map(d => {
        const foraDoMes = d.getMonth() !== mesIdx;
        const feriado = FERIADOS[ymd(d)];
        return `<div style="flex:1; min-width:0; background:#fff; border:.2mm solid var(--linha); display:flex; flex-direction:column; padding:1.6mm 1.8mm; overflow:hidden;">
          <div class="numero-data" data-dia="${ymd(d)}" style="${foraDoMes ? "opacity:.25;" : ""}">${d.getDate()}</div>
          ${feriado ? `<div class="feriado-label" style="font-size:1.8mm; margin-top:.3mm;">${feriado}</div>` : ""}
          ${campoArea("flex:1; min-height:0; margin-top:.5mm; width:100%; font-size:2.4mm; line-height:1.3; border-bottom:none;")}
        </div>`;
      }).join("")}
    </div>`;
  }

  const notas = `<div style="flex:none; margin-top:2.8mm;">
    <div class="legenda" style="margin-bottom:1.4mm;">Anotações do mês</div>
    ${[1, 2].map(() => `<div class="campo" style="margin-bottom:2mm;"></div>`).join("")}
  </div>`;

  return `<div style="display:flex; flex-direction:column; height:100%;">
      <div style="display:flex; align-items:baseline; justify-content:space-between; margin-bottom:2.4mm; flex:none;">
        <div><div class="eyebrow" style="margin-bottom:0;">Calendário de</div><div class="h1" style="font-size:7mm;">${MESES[mesIdx].toLowerCase()}</div></div>
        <div class="legenda">segunda a domingo</div>
      </div>
      ${header}
      <div style="flex:1; min-height:0; display:flex; flex-direction:column; gap:.4mm;">${linhasHtml}</div>
      ${notas}
    </div>`;
}

// ---------- mini-mês (calendário anual) ----------
const LETRAS_SEMANA = ["S", "T", "Q", "Q", "S", "S", "D"];
// datas comemorativas por mês — [dia, descrição, éFeriadoNacional]. Só os 9
// feriados nacionais por lei levam `true`; as demais (comemorativas, pontos
// facultativos, Carnaval/Páscoa) levam `false` e aparecem em tom neutro.
const DATAS_COMEMORATIVAS = [
  [[1, "Confraternização Universal", true], [7, "Dia do Leitor", false], [24, "Dia Internacional da Educação", false], [30, "Dia da Saudade", false]],
  [[9, "Carnaval", false], [14, "Dia Internacional da Doação de Livros", false], [19, "Dia do Esportista", false]],
  [[8, "Dia Internacional da Mulher", false], [15, "Dia da Escola", false], [20, "Início do Outono", false], [21, "Dia Internacional da Síndrome de Down", false], [22, "Dia Mundial da Água", false], [26, "Sexta-feira da Paixão", false], [28, "Páscoa", false]],
  [[2, "Dia Mundial de Conscientização do Autismo", false], [7, "Dia Mundial da Saúde", false], [18, "Dia Nacional do Livro Infantil", false], [19, "Dia dos Povos Indígenas", false], [21, "Tiradentes", true], [22, "Dia da Terra", false], [28, "Dia da Educação", false]],
  [[1, "Dia do Trabalhador", true], [9, "Dia das Mães", false], [15, "Dia Internacional da Família", false], [18, "Dia Nacional de Combate ao Abuso e à Exploração Sexual de Crianças e Adolescentes", false], [27, "Corpus Christi", false], [28, "Dia Mundial do Brincar", false]],
  [[5, "Dia Mundial do Meio Ambiente", false], [12, "Dia Mundial contra o Trabalho Infantil", false], [13, "Santo Antônio", false], [21, "Início do Inverno", false], [24, "São João", false], [29, "São Pedro", false]],
  [[20, "Dia do Amigo", false], [26, "Dia dos Avós", false]],
  [[8, "Dia dos Pais", false], [11, "Dia do Estudante", false], [22, "Dia do Folclore", false], [25, "Dia Nacional da Educação Infantil", false]],
  [[7, "Independência do Brasil", true], [8, "Dia Internacional da Alfabetização", false], [19, "Dia Nacional do Teatro", false], [21, "Dia da Árvore", false], [21, "Dia Nacional de Luta da Pessoa com Deficiência", false], [23, "Início da Primavera", false], [25, "Dia Nacional do Trânsito", false]],
  [[4, "Dia Mundial dos Animais", false], [12, "Dia das Crianças / Nossa Senhora Aparecida", true], [15, "Dia dos Professores", false], [29, "Dia Nacional do Livro", false], [31, "Dia do Saci", false]],
  [[2, "Finados", true], [5, "Dia Nacional da Cultura", false], [12, "Dia do Diretor Escolar", false], [15, "Proclamação da República", true], [19, "Dia da Bandeira", false], [20, "Dia Nacional de Zumbi e da Consciência Negra", true]],
  [[3, "Dia Internacional das Pessoas com Deficiência", false], [10, "Dia dos Direitos Humanos", false], [21, "Início do Verão", false], [25, "Natal", true], [31, "Véspera de Ano-Novo", false]],
];

function miniMes(mesIdx) {
  const primeiro = new Date(ANO, mesIdx, 1);
  let inicio = new Date(primeiro); inicio.setDate(inicio.getDate() - ((inicio.getDay() + 6) % 7));
  const dias = []; for (let d = new Date(inicio); dias.length < 42; d.setDate(d.getDate() + 1)) dias.push(new Date(d));
  const header = LETRAS_SEMANA.map(l => `<div style="text-align:center; font-size:2.3mm; font-weight:600; opacity:.4;">${l}</div>`).join("");
  const corpoGrid = dias.map(d => {
    const foraDoMes = d.getMonth() !== mesIdx;
    const feriado = FERIADOS[ymd(d)];
    const estilo = foraDoMes ? "opacity:.2;" : feriado ? `font-weight:700; color:var(--framboesa);` : "";
    return `<div style="text-align:center; font-size:2.6mm; padding:.5mm 0; ${estilo}">${d.getDate()}</div>`;
  }).join("");
  const datas = DATAS_COMEMORATIVAS[mesIdx].map(([dia, desc, ehFeriado]) => `<div style="display:flex; gap:1.2mm; margin-top:.7mm;">
    <span style="font-family:'Montserrat',sans-serif; font-weight:${ehFeriado ? 700 : 500}; font-size:2mm; color:${ehFeriado ? "var(--framboesa)" : "var(--grafite)"}; flex:none;">${String(dia).padStart(2, "0")}</span>
    <span style="font-family:'Montserrat',sans-serif; font-weight:400; font-size:2mm; color:var(--grafite); opacity:.75;">${desc}</span>
  </div>`).join("");
  return `<div>
    <div style="font-family:'Montserrat',sans-serif; font-weight:700; font-size:3.6mm; letter-spacing:-.05mm; text-transform:lowercase; color:var(--framboesa); margin-bottom:1mm;">${MESES[mesIdx].toLowerCase()}</div>
    <div style="display:grid; grid-template-columns:repeat(7,1fr); gap:.2mm; margin-bottom:.3mm;">${header}</div>
    <div style="display:grid; grid-template-columns:repeat(7,1fr); grid-template-rows:repeat(6,1fr); gap:.2mm;">${corpoGrid}</div>
    <div style="margin-top:.4mm;">${datas}</div>
  </div>`;
}

// ---------- planejamento semanal — faixas horizontais por dia (manhã/tarde/noite) ----------
function semanaDatas(segunda) { const out = []; for (let i = 0; i < 7; i++) out.push(addDias(segunda, i)); return out; }
function faixaDia(d) {
  const feriado = FERIADOS[ymd(d)];
  const diaIdx = (d.getDay() + 6) % 7;
  return `<div style="flex:1; min-height:0; display:flex; border-bottom:.2mm solid var(--linha); padding:2.6mm 0;">
    <div style="flex:0 0 22mm; padding-right:2mm;">
      <div class="legenda">${DIAS_SEMANA[diaIdx]}</div>
      <div style="font-family:'Montserrat',sans-serif; font-weight:700; font-size:5.6mm; color:var(--framboesa);">${String(d.getDate()).padStart(2, "0")}</div>
      ${feriado ? `<div class="feriado-label">${feriado}</div>` : ""}
    </div>
    <div style="flex:1; min-width:0; display:flex; gap:2.5mm;">
      ${["manhã", "tarde", "noite"].map(p => `<div style="flex:1; min-width:0; display:flex; flex-direction:column;">
        <div class="legenda" style="font-size:1.9mm; margin-bottom:1mm; flex:none;">${p}</div>
        <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">
          ${[0, 1, 2].map(() => campo("display:block; width:100%; height:auto; flex:1;")).join("")}
        </div>
      </div>`).join("")}
    </div>
  </div>`;
}
function organizacaoSemana(provocacao) {
  return `<div style="flex:1; min-height:0; display:flex; flex-direction:column; margin-top:3mm;">
    <div class="h2" style="font-style:italic; margin-bottom:3mm; flex:none;">organização da semana</div>
    <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">
      ${["Prioridades", "Delegações", "Pendências"].map(t => `<div style="flex:1; min-height:0; display:flex; flex-direction:column;"><div class="legenda" style="margin-bottom:1.4mm; flex:none;">${t}</div><div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1, 2, 3].map(() => campo("display:block; width:100%; height:auto; flex:1;")).join("")}</div></div>`).join("")}
    </div>
    ${provocacao ? `<p class="epigrafe" style="font-size:3.1mm; opacity:.75; margin-top:3mm; flex:none;">${provocacao}</p>` : ""}
  </div>`;
}
// navegação discreta no topo das páginas semanais: semana anterior / calendário do mês / próxima semana
function navSemana(idAnterior, idProximo, idCalendario) {
  const link = (id, label) => id
    ? `<a href="#${id}">${label}</a>`
    : `<a class="inativo">${label}</a>`;
  return `<div class="nav-semana">
    ${link(idAnterior, "‹ semana anterior")}
    <a class="central" href="#${idCalendario}">calendário</a>
    ${link(idProximo, "próxima semana ›")}
  </div>`;
}
function semanalAltA(segunda, provocacao, mesIdx, idAnterior, idProximo) {
  const datas = semanaDatas(segunda);
  const titulo = datas[6].getMonth() === datas[0].getMonth()
    ? `semana de ${String(datas[0].getDate()).padStart(2, "0")} a ${String(datas[6].getDate()).padStart(2, "0")} de ${MESES[mesIdx].toLowerCase()}`
    : `semana de ${String(datas[0].getDate()).padStart(2, "0")} de ${MESES[datas[0].getMonth()].toLowerCase()} a ${String(datas[6].getDate()).padStart(2, "0")} de ${MESES[datas[6].getMonth()].toLowerCase()}`;
  const id = `semana-${ymd(datas[0])}`;
  const idCalendario = `calendario-${slugMes(MESES[mesIdx])}`;
  datas.forEach(d => { MAPA_SEMANA_POR_DIA[ymd(d)] = `${id}-esq`; });
  const esquerda = pag(`${id}-esq`, `
    <div style="display:flex; flex-direction:column; height:100%;">
      ${navSemana(idAnterior, idProximo, idCalendario)}
      <div class="h2" style="font-style:italic; margin-bottom:2.6mm; flex:none;">${titulo}</div>
      <div style="flex:1; min-height:0; display:flex; flex-direction:column;">${datas.slice(0, 4).map(faixaDia).join("")}</div>
    </div>
  `, "pagina com-chrome", mesIdx, "gestao");
  const direita = pag(`${id}-dir`, `
    <div style="display:flex; flex-direction:column; height:100%;">
      <div style="flex:0 0 58%; min-height:0; display:flex; flex-direction:column;">${datas.slice(4, 7).map(faixaDia).join("")}</div>
      ${organizacaoSemana(provocacao)}
    </div>
  `, "pagina com-chrome", mesIdx, "gestao");
  return { html: `<div class="dupla">${esquerda}${direita}</div>`, ids: [`${id}-esq`, `${id}-dir`], titulo };
}
// semana parcial (início/fim do ano) — cabe numa página só
function semanaParcial(datas, provocacao, mesIdx, idAnterior, idProximo) {
  const id = `semana-${ymd(datas[0])}`;
  const idCalendario = `calendario-${slugMes(MESES[mesIdx])}`;
  datas.forEach(d => { MAPA_SEMANA_POR_DIA[ymd(d)] = id; });
  return { html: pag(id, `
    <div style="display:flex; flex-direction:column; height:100%;">
      ${navSemana(idAnterior, idProximo, idCalendario)}
      <div style="flex:0 0 58%; min-height:0; display:flex; flex-direction:column;">${datas.map(faixaDia).join("")}</div>
      ${organizacaoSemana(provocacao)}
    </div>
  `, "pagina com-chrome", mesIdx, "gestao"), ids: [id], titulo: `semana de ${String(datas[0].getDate()).padStart(2, "0")} a ${String(datas[datas.length - 1].getDate()).padStart(2, "0")} de ${MESES[mesIdx].toLowerCase()}` };
}
// semana parcial final do ano (5 dias, segunda a sexta — não há mais sábado/domingo em 2027), em 2 páginas
function semanaParcialFinal(datas, provocacao, mesIdx, idAnterior) {
  const idCalendario = `calendario-${slugMes(MESES[mesIdx])}`;
  const id = `semana-${ymd(datas[0])}`;
  const titulo = `semana de ${String(datas[0].getDate()).padStart(2, "0")} a ${String(datas[datas.length - 1].getDate()).padStart(2, "0")} de ${MESES[mesIdx].toLowerCase()}`;
  datas.forEach(d => { MAPA_SEMANA_POR_DIA[ymd(d)] = `${id}-esq`; });
  const esquerda = pag(`${id}-esq`, `
    <div style="display:flex; flex-direction:column; height:100%;">
      ${navSemana(idAnterior, null, idCalendario)}
      <div class="h2" style="font-style:italic; margin-bottom:2.6mm; flex:none;">${titulo}</div>
      <div style="flex:1; min-height:0; display:flex; flex-direction:column;">${datas.slice(0, 4).map(faixaDia).join("")}</div>
    </div>
  `, "pagina com-chrome", mesIdx, "gestao");
  const direita = pag(`${id}-dir`, `
    <div style="display:flex; flex-direction:column; height:100%;">
      <div style="flex:0 0 30%; min-height:0; display:flex; flex-direction:column;">${datas.slice(4).map(faixaDia).join("")}</div>
      ${organizacaoSemana(provocacao)}
    </div>
  `, "pagina com-chrome", mesIdx, "gestao");
  return { html: `<div class="dupla">${esquerda}${direita}</div>`, ids: [`${id}-esq`, `${id}-dir`], titulo };
}

// ---------- chrome de navegação integrado ----------
const CATEGORIAS = [
  { id: "vida", label: "Vida pessoal" },
  { id: "gestao", label: "Gestão escolar" },
  { id: "financeiro", label: "Financeiro" },
  { id: "extras", label: "Extras" },
  { id: "adesivos", label: "Adesivos" },
];
// âncoras reais de cada categoria — preenchidas conforme as páginas são construídas
const CATEGORIA_DESTINO = {
  vida: "planner-pertence-a",
  gestao: "identidade-lider",
  financeiro: "meus-numeros-janeiro",
  extras: null,
  adesivos: null,
};
const MES_CONSTRUIDO = [true, true, true, true, true, true, true, true, true, true, true, true]; // jan–dez, planner completo
// id da primeira semana completa de cada mês (para o atalho "rotina semanal" da capa)
const PRIMEIRA_SEMANA_ID = ["semana-2027-01-04-esq", "semana-2027-02-01-esq", "semana-2027-03-01-esq", "semana-2027-04-05-esq", "semana-2027-05-03-esq", "semana-2027-06-07-esq", "semana-2027-07-05-esq", "semana-2027-08-02-esq", "semana-2027-09-06-esq", "semana-2027-10-04-esq", "semana-2027-11-01-esq", "semana-2027-12-06-esq"];
// mapa data (ymd) → id da página de semana correspondente — preenchido por semanalAltA/semanaParcial
const MAPA_SEMANA_POR_DIA = {};

// ---------- ícones lineares (capa do mês + navegação) ----------
function iconeSvg(tipo) {
  const base = `fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"`;
  const miolo = {
    calendario: `<rect x="3" y="4.5" width="18" height="16" rx="2" ${base}/><line x1="16" y1="2.5" x2="16" y2="6.5" ${base}/><line x1="8" y1="2.5" x2="8" y2="6.5" ${base}/><line x1="3" y1="9.5" x2="21" y2="9.5" ${base}/>`,
    checklist: `<path d="M3 6l1.6 1.6L7.2 4.6" ${base}/><line x1="10" y1="6" x2="21" y2="6" ${base}/><path d="M3 13l1.6 1.6L7.2 11.6" ${base}/><line x1="10" y1="13" x2="21" y2="13" ${base}/><path d="M3 20l1.6 1.6L7.2 18.6" ${base}/><line x1="10" y1="20" x2="21" y2="20" ${base}/>`,
    metas: `<circle cx="12" cy="12" r="9" ${base}/><circle cx="12" cy="12" r="5.2" ${base}/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/>`,
    financeiro: `<rect x="3" y="6" width="18" height="13" rx="2" ${base}/><path d="M3 10h14a3 3 0 010 6" ${base}/><circle cx="16.3" cy="13" r="1" fill="currentColor" stroke="none"/>`,
    rotina: `<rect x="3" y="4.5" width="18" height="16" rx="2" ${base}/><line x1="16" y1="2.5" x2="16" y2="6.5" ${base}/><line x1="8" y1="2.5" x2="8" y2="6.5" ${base}/><line x1="3" y1="9.5" x2="21" y2="9.5" ${base}/><circle cx="8" cy="15" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="15" r="1" fill="currentColor" stroke="none"/><circle cx="16" cy="15" r="1" fill="currentColor" stroke="none"/>`,
    fechamento: `<rect x="5" y="3.5" width="14" height="18" rx="2" ${base}/><rect x="9" y="1.5" width="6" height="3.4" rx="1" ${base}/><path d="M8.5 13l2.2 2.2L15.8 10" ${base}/>`,
    voltar: `<path d="M14 6l-6 6 6 6" ${base}/>`,
  }[tipo] || "";
  return `<svg viewBox="0 0 24 24" width="100%" height="100%">${miolo}</svg>`;
}
function atalhoCapa(tipo, label, href, ativo) {
  return `<a href="${ativo ? "#" + href : "#"}" class="atalho-capa${ativo ? "" : " inativo"}" title="${ativo ? label : label + " (ainda não construído)"}">
    <span class="atalho-capa-icone">${iconeSvg(tipo)}</span>
    <span class="atalho-capa-label">${label}</span>
  </a>`;
}
// seis atalhos da abertura de cada mês, apontando para as páginas reais daquele mês
function atalhosCapa(nomeMes, mesIdx) {
  const m = slugMes(nomeMes);
  const construido = !!MES_CONSTRUIDO[mesIdx];
  const itens = [
    ["calendario", "Calendário", `calendario-${m}`],
    ["checklist", "Checklist", `ferramenta-${m}`],
    ["metas", "Metas do mês", `conversa-${m}`],
    ["financeiro", "Financeiro", `meus-numeros-${m}`],
    ["rotina", "Rotina semanal", PRIMEIRA_SEMANA_ID[mesIdx] || ""],
    ["fechamento", "Fechamento", `fechamento-${m}-a`],
  ];
  return `<div class="atalhos-capa">${itens.map(([tipo, label, destino]) => atalhoCapa(tipo, label, destino, construido && !!destino)).join("")}</div>`;
}

function navChrome(mesAtivoIdx, categoriaAtivaId) {
  const voltarMes = (mesAtivoIdx >= 0 && MES_CONSTRUIDO[mesAtivoIdx])
    ? `<a class="voltar-mes" href="#capa-${slugMes(MESES[mesAtivoIdx])}" title="Voltar à abertura de ${MESES[mesAtivoIdx]}"><span class="voltar-mes-icone">${iconeSvg("voltar")}</span></a>`
    : "";
  const topo = `<div class="nav-topo">
    <a class="inicio" href="#capa-principal" title="Início">⌂</a>
    ${voltarMes}
    ${CATEGORIAS.map(c => {
      const destino = CATEGORIA_DESTINO[c.id];
      const ativo = c.id === categoriaAtivaId;
      return `<a href="${destino ? "#" + destino : "#"}" class="${ativo ? "ativo" : ""}" title="${destino ? c.label : c.label + " (ainda não construído)"}">${c.label}</a>`;
    }).join("")}
  </div>`;
  const lateral = `<div class="nav-lateral">
    <div class="ano">27</div>
    ${MESES.map((m, i) => `<a class="mes ${i === mesAtivoIdx ? "ativa" : "inativa"}" href="${MES_CONSTRUIDO[i] ? "#capa-" + slugMes(m) : "#"}" title="${MES_CONSTRUIDO[i] ? m : m + " (ainda não construído)"}">${m.slice(0, 3).toUpperCase()}</a>`).join("")}
  </div>`;
  return `<div class="nav-pagina">${topo}${lateral}</div>`;
}
function pag(id, inner, cls = "com-chrome", mesAtivoIdx = -1, categoriaAtivaId = "", estiloExtra = "") {
  return `<section id="${id}" class="pagina ${cls}"${estiloExtra ? ` style="${estiloExtra}"` : ""}>${cls.includes("com-chrome") ? navChrome(mesAtivoIdx, categoriaAtivaId) : ""}${inner}</section>`;
}

const paginas = [];
const INDICE = [];
function add(id, titulo, html) { paginas.push(html); INDICE.push({ id, titulo }); }
function addDupla(ids, titulos, html) { paginas.push(html); ids.forEach((id, i) => INDICE.push({ id, titulo: titulos[i] })); }

// ============================================================
// CAPA PRINCIPAL — imagem enviada pela Eduarda, usada integralmente.
// ============================================================
add("capa-principal", "Capa principal", pag("capa-principal", `
  <img src="assets/capa-aprovada-vertical.png" alt="Capa — Planner da Diretora 2027" style="position:absolute; inset:0; width:100%; height:100%; object-fit:cover;">
`, "pagina sem-chrome"));

// ============================================================
// PARTE 1 — EU, ALÉM DA DIREÇÃO
// ============================================================

add("planner-pertence-a", "Este planner pertence a", pag("planner-pertence-a", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="flex:none;">Planner da Diretora · 2027</div>
    <div class="titulo-secao" style="margin-bottom:3mm; flex:none;">este planner pertence a</div>
    <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">
      <div><div class="legenda" style="margin-bottom:1mm;">Nome</div>${campo("display:block; width:100%;")}</div>
      <div><div class="legenda" style="margin-bottom:1mm;">Minha escola</div>${campo("display:block; width:100%;")}</div>
      <div><div class="legenda" style="margin-bottom:1mm;">Meu contato</div>${campo("display:block; width:100%;")}</div>
      <div><div class="legenda" style="margin-bottom:1mm;">Minha palavra para 2027</div>${campo("display:block; width:100%;")}</div>
      <div><div class="legenda" style="margin-bottom:1mm;">Um sonho que quero realizar neste ano</div>${campo("display:block; width:100%;")}</div>
    </div>
    <p class="epigrafe" style="text-align:center; margin-top:4mm; flex:none;">Que estas páginas guardem não apenas os meus compromissos, mas também os sonhos que me fazem continuar.</p>
  </div>
`, "pagina com-chrome", -1, "vida"));

add("carta-boas-vindas", "Carta de boas-vindas", pag("carta-boas-vindas", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="flex:none;">Uma carta para você</div>
    <div class="titulo-secao" style="margin-bottom:3.5mm; flex:none;">carta de boas-vindas</div>
    <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:center;">
      <p class="corpo" style="max-width:150mm; margin-bottom:3.4mm;">Querida diretora,</p>
      <p class="corpo" style="max-width:150mm; margin-bottom:3.4mm;">Mais um ano começa. E, com ele, chegam novos planos, desafios, expectativas e aquela vontade de fazer tudo acontecer.</p>
      <p class="corpo" style="max-width:150mm; margin-bottom:3.4mm;">Eu sei que, por trás de uma escola, existe uma mulher que pensa em mil coisas ao mesmo tempo. Que organiza, resolve, acolhe, lidera, toma decisões e, muitas vezes, leva para casa preocupações que ninguém vê.</p>
      <p class="corpo" style="max-width:150mm; margin-bottom:3.4mm;">Mas também sei que, antes de ser diretora, você é uma pessoa. Tem sonhos que não envolvem a escola, compromissos que não cabem na agenda profissional e uma vida que merece ser vivida com a mesma dedicação que você oferece ao seu trabalho.</p>
      <p class="corpo-medium" style="max-width:150mm; color:var(--framboesa); margin-bottom:3.4mm;">Foi pensando nisso que este planner nasceu.</p>
      <p class="corpo" style="max-width:150mm; margin-bottom:3.4mm;">Não para que você consiga fazer ainda mais coisas, mas para que consiga fazer o que realmente importa, com mais intenção, organização e equilíbrio.</p>
      <p class="corpo" style="max-width:150mm; margin-bottom:3.4mm;">Aqui, vamos planejar a escola que você deseja construir, mas também olhar para a mulher que existe além da direção.</p>
      <p class="corpo-medium" style="max-width:150mm; color:var(--framboesa); margin-bottom:3.4mm;">Você não precisa dar conta de tudo, todos os dias. Precisa aprender a reconhecer suas prioridades, respeitar seus limites e celebrar o caminho que está construindo.</p>
      <p class="corpo" style="max-width:150mm; margin-bottom:3.4mm;">Que 2027 seja um ano de crescimento, conquistas e, principalmente, de uma vida que faça sentido para você.</p>
    </div>
    <p class="corpo" style="flex:none;">Com carinho,<br>Eduarda<br><span style="opacity:.6;">Na Sala da Diretora</span></p>
  </div>
`, "pagina com-chrome", -1, "vida"));

add("olhe-para-voce", "Antes de planejar, olhe para você", pag("olhe-para-voce", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="flex:none;">Parte 1 — Eu, além da direção</div>
    <div class="titulo-secao" style="margin-bottom:3.5mm; flex:none;">antes de planejar,<br>olhe para você</div>
    <p class="corpo" style="margin-bottom:1.2mm; flex:none;">Antes de escrever suas metas, organizar seus compromissos e definir tudo o que deseja conquistar, quero te fazer um convite: olhe para a sua vida como ela está hoje.</p>
    <p class="corpo" style="margin-bottom:1.2mm; flex:none;">Não para julgar o que você fez ou deixou de fazer, mas para reconhecer o que precisa de atenção.</p>
    <p class="corpo" style="margin-bottom:2.2mm; flex:none;">Às vezes, estamos tão ocupadas construindo uma escola melhor que esquecemos de perguntar se estamos construindo uma vida da qual também gostamos. Reserve alguns minutos para responder com sinceridade.</p>
    <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">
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
`, "pagina com-chrome", -1, "vida"));

add("roda-da-vida", "Minha roda da vida", pag("roda-da-vida", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="margin-bottom:1.6mm; flex:none;">minha roda da vida</div>
    <p class="corpo" style="font-size:3.4mm; margin-bottom:1.2mm; flex:none;">A vida é feita de diferentes áreas que, juntas, influenciam nosso bem-estar. Nem todas estarão em equilíbrio o tempo inteiro, e tudo bem. O importante é reconhecer quais precisam de mais cuidado neste momento.</p>
    <p class="corpo-medium" style="color:var(--framboesa); font-size:3.4mm; margin-bottom:2mm; flex:none;">Avalie de 0 a 10 o quanto você está satisfeita com cada área da sua vida.</p>
    <div style="display:flex; flex-direction:column; align-items:center; flex:none; margin-bottom:1.5mm;">${rodaSVG()}</div>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:1mm 10mm; flex:none;">${rodaLista()}</div>
    <p class="corpo-medium" style="color:var(--framboesa); font-size:3.3mm; margin:2mm 0 .8mm; flex:none;">Depois de preencher sua roda, reflita:</p>
    <p class="corpo-medium" style="font-size:3.3mm; margin-bottom:.8mm; flex:none;">Qual área está pedindo mais atenção?</p>
    ${campo("display:block; margin-bottom:1mm; width:100%; height:5.6mm;")}
    <p class="corpo-medium" style="font-size:3.3mm; margin:1mm 0 .8mm; flex:none;">Qual pequena atitude posso tomar para melhorá-la?</p>
    ${campo("display:block; width:100%; height:5.6mm; margin-bottom:1.6mm;")}
    <p class="epigrafe" style="font-size:3.4mm; margin-bottom:1.2mm; flex:none;">Equilíbrio não significa dedicar o mesmo tempo a tudo, mas não abandonar o que também importa.</p>
    <div class="assinatura" style="text-align:right; flex:none;">@nasaladadiretora</div>
  </div>
`, "pagina com-chrome", -1, "vida"));

add("quem-sou", "Quem sou e quem desejo ser", pag("quem-sou", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="font-size:6mm; white-space:nowrap; margin-bottom:3.4mm; flex:none;">quem sou e quem desejo ser?</div>
    <p class="corpo" style="margin-bottom:4mm; flex:none;">Você já parou para pensar em quem está se tornando enquanto constrói tudo aquilo que deseja? Mais do que alcançar resultados, crescer também significa reconhecer nossas qualidades, enfrentar nossos limites e escolher conscientemente a pessoa que queremos ser.</p>
    <div style="background:var(--rosa-cha); border-radius:2.5mm; padding:4.5mm 5mm; flex:none; margin-bottom:4mm;">
      <p class="h2" style="margin-bottom:3mm;">a mulher que sou hoje</p>
      <p class="corpo-medium" style="margin-bottom:2mm;">Três qualidades que reconheço em mim:</p>
      ${[1, 2, 3].map(n => `<div style="display:flex; align-items:baseline; gap:2.4mm; margin-bottom:2mm;"><span class="legenda" style="flex:none;">0${n}</span>${campo("flex:1; height:6mm; background:transparent;")}</div>`).join("")}
      <p class="corpo-medium" style="margin:3mm 0 1.6mm;">Uma característica que desejo desenvolver:</p>
      ${campo("display:block; width:100%; height:6mm; background:transparent;")}
      <p class="corpo-medium" style="margin:3mm 0 1.6mm;">Algo em mim de que tenho orgulho:</p>
      ${campo("display:block; width:100%; height:6mm; background:transparent;")}
    </div>
    <div style="background:var(--pessego); border-radius:2.5mm; padding:4.5mm 5mm; flex:1; min-height:0; display:flex; flex-direction:column;">
      <p class="h2" style="margin-bottom:3mm; flex:none;">a mulher que desejo ser</p>
      <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">
        ${["Quero ser mais…", "Quero aprender a…", "Quero ter coragem para…", "Quero parar de…"].map((l) => `<div><p class="corpo-medium" style="margin-bottom:1.6mm; color:var(--framboesa);">${l}</p>${campo("display:block; width:100%; height:6mm; background:transparent;")}</div>`).join("")}
      </div>
    </div>
    <p class="epigrafe" style="text-align:center; background:var(--areia); border-radius:2.5mm; padding:3.4mm 5mm; margin-top:4mm; flex:none;">Que minhas conquistas não me afastem da pessoa que desejo ser.</p>
  </div>
`, "pagina com-chrome", -1, "vida"));

add("minha-palavra", "Minha palavra para 2027", pag("minha-palavra", `
  <div style="display:flex; flex-direction:column; height:100%; position:relative;">
    <div class="titulo-secao" style="text-align:center; margin-bottom:2.6mm; flex:none;">minha palavra para 2027</div>
    <p class="corpo" style="max-width:140mm; margin:0 auto 1mm; text-align:center; flex:none;">Se você pudesse escolher uma palavra para orientar suas decisões, atitudes e prioridades durante este ano, qual seria?</p>
    <p class="corpo" style="max-width:140mm; margin:0 auto 1mm; text-align:center; flex:none;">Pode ser coragem, leveza, constância, equilíbrio, prosperidade, presença, fé, transformação…</p>
    <p class="corpo-medium" style="max-width:140mm; margin:0 auto; text-align:center; color:var(--framboesa); flex:none;">Não precisa ser uma palavra bonita para os outros. Precisa fazer sentido para você.</p>
    <div style="flex:1; min-height:0; display:flex; align-items:center; justify-content:center;">
      <div style="background:var(--rosa-cha); border-radius:3mm; padding:6mm 10mm; display:flex; flex-direction:column; align-items:center; width:100%; max-width:140mm;">
        <div class="legenda" style="margin-bottom:2.2mm;">Minha palavra é:</div>
        ${campo("display:block; width:100%; text-align:center; height:auto; font-family:'Montserrat',sans-serif; font-size:9mm; font-weight:700; color:var(--framboesa); border:none; border-bottom:.4mm solid var(--rosa-antigo); padding-bottom:2mm; background:transparent;")}
      </div>
    </div>
    <div style="max-width:155mm; margin:0 auto; width:100%; flex:none;">
      <p class="corpo-medium" style="margin-bottom:1mm;">Escolhi essa palavra porque…</p>
      ${campo("display:block; width:100%; margin-bottom:1mm;")}${campo("display:block; width:100%; margin-bottom:2.4mm;")}
      <p class="corpo-medium" style="margin-bottom:1mm;">Quero que ela esteja presente nas minhas decisões quando…</p>
      ${campo("display:block; width:100%; margin-bottom:1mm;")}${campo("display:block; width:100%; margin-bottom:2.4mm;")}
      <p class="corpo-medium" style="margin-bottom:1mm;">Uma atitude que vai me aproximar dessa palavra:</p>
      ${campo("display:block; width:100%;")}
    </div>
    <p class="epigrafe" style="text-align:center; margin-top:2.4mm; flex:none;">Que essa palavra seja um lembrete da vida que você escolheu construir.</p>
  </div>
`, "pagina com-chrome", -1, "vida"));

add("sonhos-inspiracoes", "Meus sonhos e inspirações", pag("sonhos-inspiracoes", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="margin-bottom:3.5mm; flex:none;">meus sonhos<br>e inspirações</div>
    <p class="corpo" style="max-width:150mm; margin-bottom:1.5mm; flex:none;">Nem tudo precisa ser uma meta com prazo e resultado. Algumas coisas começam como uma vontade, uma ideia, uma viagem que desejamos fazer, um lugar que queremos conhecer ou uma experiência que sonhamos viver.</p>
    <p class="corpo" style="max-width:150mm; margin-bottom:4mm; flex:none;">Esta página é um espaço para imaginar sem precisar resolver como tudo vai acontecer.</p>
    <p class="corpo-medium" style="color:var(--framboesa); margin-bottom:1.6mm; flex:none;">O que eu desejo viver, conhecer, aprender ou conquistar?</p>
    <p class="corpo" style="margin-bottom:5mm; flex:none;">Cole imagens, escreva palavras, faça desenhos e registre tudo aquilo que representa a vida que você deseja construir.</p>
    <div style="flex:1; min-height:0; border:.4mm dashed var(--linha); border-radius:3mm;"></div>
    <p class="epigrafe" style="margin-top:3mm; flex:none;">Permita-se sonhar com coisas que não tenham nenhuma relação com a sua escola.</p>
    <div class="assinatura" style="text-align:right; flex:none;">@nasaladadiretora</div>
  </div>
`, "pagina com-chrome", -1, "vida"));

add("metas-pessoais", "Minhas metas pessoais", pag("metas-pessoais", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="font-size:6.6mm; margin-bottom:2mm; flex:none;">minhas metas<br>pessoais para 2027</div>
    <p class="corpo" style="margin-bottom:.8mm; flex:none;">Sonhos nos inspiram. Metas nos ajudam a transformar desejos em realidade. Mas não precisamos transformar cada área da vida em uma lista interminável de obrigações.</p>
    <p class="corpo-medium" style="color:var(--framboesa); margin-bottom:3mm; flex:none;">Escolha até três metas pessoais que realmente façam sentido para você neste momento.</p>
    <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">
      ${["var(--rosa-cha)", "var(--pessego)", "var(--areia)"].map((bg, i) => { const n = i + 1; return `
      <div style="background:${bg}; border-radius:2.5mm; padding:3mm 4mm;">
        <div class="h1" style="font-size:5mm; margin-bottom:2.2mm;">meta ${n}</div>
        <div style="display:flex; gap:2.5mm; margin-bottom:2.2mm;"><span class="corpo-medium" style="flex:none;">O que desejo conquistar?</span>${campo("flex:1; height:auto;")}</div>
        <div style="display:flex; gap:2.5mm; margin-bottom:2.2mm;"><span class="corpo-medium" style="flex:none;">Por que isso é importante?</span>${campo("flex:1; height:auto;")}</div>
        <div style="display:flex; gap:2mm;">
          <span class="corpo-medium" style="flex:none;">Primeiro passo</span>${campo("flex:1; height:auto;")}
          <span class="corpo-medium" style="color:var(--framboesa); flex:none;">Prazo</span>${campo("width:22mm; height:auto;", "__/__/__")}
        </div>
      </div>`; }).join("")}
    </div>
    <p class="epigrafe" style="text-align:center; margin-top:3mm; flex:none;">Não é sobre fazer tudo. É sobre avançar na direção do que realmente importa.</p>
    <div class="assinatura" style="text-align:center; margin-top:1mm; flex:none;">@nasaladadiretora</div>
  </div>
`, "pagina com-chrome", -1, "vida"));

add("preciso-de-cuidado", "Eu também preciso de cuidado", pag("preciso-de-cuidado", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="margin-bottom:1.8mm; flex:none;">eu também<br>preciso de cuidado</div>
    <p class="corpo" style="max-width:150mm; margin-bottom:1mm; flex:none;">Cuidar de uma escola exige presença, responsabilidade e dedicação. Mas nenhuma dessas responsabilidades elimina a necessidade de cuidar de si mesma. Seu descanso não precisa ser conquistado depois de terminar todas as tarefas. Sua saúde não pode ser sempre o último compromisso da agenda.</p>
    <p class="corpo-medium" style="color:var(--framboesa); margin-bottom:1.5mm; flex:none;">Cuidar de você também faz parte do seu planejamento.</p>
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
`, "pagina com-chrome", -1, "vida"));

add("pequenos-habitos", "Pequenos hábitos, grandes mudanças", pag("pequenos-habitos", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="margin:0 0 2.5mm; flex:none;">pequenos hábitos,<br>grandes mudanças</div>
    <p class="corpo" style="max-width:155mm; margin-bottom:1mm; flex:none;">Nem sempre são as grandes decisões que transformam nossa vida. Muitas vezes, são as pequenas atitudes que conseguimos repetir, mesmo nos dias comuns, que nos aproximam de quem desejamos ser.</p>
    <p class="corpo" style="max-width:155mm; margin-bottom:4mm; flex:none;">Pense em hábitos simples, possíveis e alinhados à sua realidade.</p>
    <p class="h2" style="margin-bottom:3mm; flex:none;">três hábitos que quero cultivar em 2027</p>
    <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">
      ${[1, 2, 3].map(n => `<div><div style="display:flex; align-items:baseline; gap:3mm; margin-bottom:2mm;"><span class="h1" style="font-size:6mm; flex:none;">0${n}.</span>${campo("flex:1; height:auto;")}</div><p class="legenda" style="margin-bottom:1.2mm;">Por que quero cultivá-lo?</p>${campo("display:block; width:100%; margin-bottom:1.2mm;")}${campo("display:block; width:100%;")}</div>`).join("")}
    </div>
    <p class="epigrafe" style="text-align:center; margin-top:3mm; flex:none;">Constância não é fazer perfeitamente. É continuar, mesmo quando precisamos recomeçar.</p>
  </div>
`, "pagina com-chrome", -1, "vida"));

const DIAS_NO_MES = MESES.map((_, i) => new Date(ANO, i + 1, 0).getDate());
function celulaHabito() {
  fieldSeq++;
  return `<div style="flex:0 0 4.3mm; height:4.3mm; display:flex; align-items:center; justify-content:center;"><input type="checkbox" class="campo-check" data-field="f${fieldSeq}" style="width:3mm; height:3mm; margin:0;"></div>`;
}
function tabelaHabitoSemestre(indicesMeses) {
  const header = `<div style="display:flex; margin-bottom:.8mm;">
    <div style="flex:0 0 9mm;"></div>
    ${[...Array(31)].map((_, i) => `<div style="flex:0 0 4.3mm; text-align:center; font-size:1.6mm; color:var(--grafite); opacity:.45;">${i + 1}</div>`).join("")}
  </div>`;
  const linhas = indicesMeses.map(mi => {
    const dias = DIAS_NO_MES[mi];
    return `<div style="display:flex; align-items:center; margin-bottom:.6mm;">
      <div style="flex:0 0 9mm;"><span class="legenda" style="font-size:2mm;">${MESES[mi].slice(0, 3)}</span></div>
      ${[...Array(31)].map((_, d) => d < dias ? celulaHabito() : `<div style="flex:0 0 4.3mm; height:4.3mm; background:var(--linha); opacity:.3; border-radius:.5mm;"></div>`).join("")}
    </div>`;
  }).join("");
  return header + linhas;
}
add("controle-habitos", "Meu controle de hábitos 2027", pag("controle-habitos", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="margin-bottom:2.4mm; flex:none;">meu controle de hábitos 2027</div>
    <p class="corpo" style="margin-bottom:3mm; flex:none;">Escolha um hábito prioritário e acompanhe sua constância dia a dia, durante o ano inteiro.</p>
    <div style="display:flex; gap:6mm; flex:none; margin-bottom:4mm;">
      <div style="flex:1;"><p class="legenda" style="margin-bottom:1mm;">O hábito que desejo cultivar</p>${campo("display:block; width:100%;")}</div>
      <div style="flex:1;"><p class="legenda" style="margin-bottom:1mm;">Minha motivação</p>${campo("display:block; width:100%;")}</div>
    </div>
    <div class="legenda" style="margin-bottom:1.6mm; flex:none;">Janeiro a junho</div>
    <div style="flex:none; margin-bottom:4mm;">${tabelaHabitoSemestre([0, 1, 2, 3, 4, 5])}</div>
    <div class="legenda" style="margin-bottom:1.6mm; flex:none;">Julho a dezembro</div>
    <div style="flex:none; margin-bottom:4mm;">${tabelaHabitoSemestre([6, 7, 8, 9, 10, 11])}</div>
    <p class="corpo-medium" style="margin-bottom:1mm; flex:none;">Minhas percepções sobre a evolução desse hábito</p>
    <div style="flex:1; min-height:0;">${campoArea("display:block; width:100%; height:100%; border:.2mm solid var(--linha); border-radius:2mm; padding:3mm;")}</div>
    <p class="epigrafe" style="text-align:center; margin-top:3mm; flex:none;">Pequenas escolhas, repetidas todos os dias, transformam grandes histórias.</p>
  </div>
`, "pagina com-chrome", -1, "vida"));

add("compromisso-comigo", "Meu compromisso comigo mesma", pag("compromisso-comigo", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="margin-bottom:3mm; flex:none;">meu compromisso<br>comigo mesma</div>
    <p class="corpo" style="max-width:150mm; margin-bottom:1mm; flex:none;">Antes de começar a planejar a escola, quero que você faça um último exercício. Pense em tudo o que escreveu até aqui: seus sonhos, suas necessidades, seus limites, suas metas e a mulher que deseja ser.</p>
    <p class="corpo-medium" style="margin-bottom:3.5mm; flex:none;">Agora, transforme essas reflexões em um compromisso pessoal.</p>
    <p class="h1" style="margin-bottom:3mm; flex:none;">em 2027, eu me comprometo a…</p>
    <div style="flex:none; margin-bottom:2.5mm;">${["Cuidar mais de:", "Dedicar tempo para:", "Respeitar:", "Ter coragem de:", "Não deixar para depois:"].map((l) => `<div style="display:flex; gap:2mm; margin-bottom:3mm;"><span class="corpo-medium" style="color:var(--framboesa); flex:none;">${l}</span>${campo("flex:1; height:auto;")}</div>`).join("")}</div>
    <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">
      <div style="background:var(--rosa-cha); border-radius:2.5mm; padding:3.5mm 4mm; flex:none;">
        <p class="h2" style="margin-bottom:2mm;">uma promessa que faço a mim mesma:</p>
        <div style="display:flex; flex-direction:column; gap:2mm;">${[0, 1, 2].map(() => campo("display:block; width:100%; background:transparent;")).join("")}</div>
      </div>
      <p class="epigrafe" style="flex:none;">Que, ao final deste ano, eu possa olhar para trás e reconhecer não apenas tudo o que construí, mas também o quanto vivi.</p>
      <div style="flex:none;">
        <p class="corpo-medium" style="margin-bottom:3mm;">Agora, vamos construir a escola que você deseja liderar.</p>
        <div style="display:flex; gap:12mm; max-width:150mm; align-items:baseline; padding-top:2.5mm; border-top:.2mm solid var(--linha);">
          <span class="corpo-medium" style="flex:none;">Data:</span>${campo("width:28mm; height:auto;", "___/___/2027")}
          <span class="corpo-medium" style="flex:none;">Assinatura:</span>${campo("flex:1; height:auto;")}
        </div>
      </div>
    </div>
  </div>
`, "pagina com-chrome", -1, "vida"));

// ============================================================
// PARTE 2 — A ESCOLA QUE EU QUERO CONSTRUIR
// ============================================================

add("identidade-lider", "Minha identidade como líder", pag("identidade-lider", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="flex:none;">Parte 2 — A escola que eu quero construir</div>
    <div class="titulo-secao" style="margin-bottom:3mm; flex:none;">minha identidade<br>como líder</div>
    <p class="corpo" style="max-width:155mm; margin-bottom:1.2mm; flex:none;">Uma escola carrega muito da identidade de quem a lidera. Nossas decisões, nossos valores e a forma como conduzimos as pessoas influenciam diretamente a cultura que construímos.</p>
    <p class="corpo" style="max-width:155mm; margin-bottom:3mm; flex:none;">Antes de definir as metas da sua escola, reflita sobre a líder que você é e a líder que deseja se tornar.</p>
    <div style="display:flex; gap:8mm; flex:1; min-height:0;">
      <div style="flex:1; min-width:0; border-right:.2mm solid var(--linha); padding-right:4mm; display:flex; flex-direction:column;">
        <p class="corpo-medium" style="margin-bottom:1.2mm;">Meu propósito como gestora:</p>
        ${campo("display:block; width:100%; margin-bottom:1.2mm;")}${campo("display:block; width:100%; margin-bottom:3mm;")}
        <p class="corpo-medium" style="margin-bottom:1.4mm;">Três valores dos quais não abro mão:</p>
        ${[1, 2, 3].map(n => `<div style="display:flex; align-items:baseline; gap:2mm; margin-bottom:1.4mm;"><span class="legenda" style="flex:none;">0${n}</span>${campo("flex:1; height:auto;")}</div>`).join("")}
      </div>
      <div style="flex:1; min-width:0; display:flex; flex-direction:column; justify-content:space-between;">
        ${["Como desejo que minha equipe me reconheça?", "Como desejo que as famílias reconheçam minha escola?", "O que preciso desenvolver na minha liderança?", "O que preciso aprender a delegar?"].map(q => `<div><p class="corpo-medium" style="margin-bottom:1.2mm;">${q}</p>${campo("display:block; width:100%;")}</div>`).join("")}
      </div>
    </div>
    <p class="epigrafe" style="margin-top:2.5mm; flex:none;">Uma escola não cresce apenas quando aumenta seus números. Ela cresce quando sua liderança também evolui.</p>
  </div>
`, "pagina com-chrome", -1, "gestao"));

add("retrato-escola", "Retrato atual da minha escola", pag("retrato-escola", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="margin-bottom:2mm; flex:none;">retrato atual<br>da minha escola</div>
    <p class="corpo" style="max-width:155mm; margin-bottom:2.6mm; flex:none;">Antes de estabelecer metas, precisamos conhecer a realidade da escola. Registre os principais indicadores do seu ponto de partida.</p>
    <div class="legenda" style="margin-bottom:1.2mm; flex:none;">Identificação</div>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:1mm 8mm; margin-bottom:2mm; flex:none;">
      <div><div class="legenda" style="margin-bottom:.6mm;">Nome da escola</div>${campo("display:block; width:100%; height:5mm;")}</div>
      <div><div class="legenda" style="margin-bottom:.6mm;">Ano de fundação</div>${campo("display:block; width:100%; height:5mm;")}</div>
      <div><div class="legenda" style="margin-bottom:.6mm;">Segmentos atendidos</div>${campo("display:block; width:100%; height:5mm;")}</div>
      <div><div class="legenda" style="margin-bottom:.6mm;">Capacidade total de atendimento</div>${campo("display:block; width:100%; height:5mm;")}</div>
    </div>
    <div class="legenda" style="margin-bottom:1.2mm; flex:none;">Meus indicadores atuais</div>
    <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:2mm; margin-bottom:2mm; flex:none;">
      ${cartaoMeta("Total de alunos matriculados", "var(--rosa-cha)")}
      ${cartaoMeta("Total de vagas disponíveis", "var(--pessego)")}
      ${cartaoMeta("Total de colaboradores", "var(--areia)")}
      ${cartaoMeta("Mensalidade média", "var(--rosa-cha)")}
      ${cartaoMeta("Faturamento médio mensal", "var(--pessego)")}
      ${cartaoMeta("Taxa de ocupação", "var(--areia)")}
    </div>
    <div class="legenda" style="margin-bottom:1mm; flex:none;">Minha estrutura atual</div>
    <div style="flex:none; margin-bottom:1.8mm;">${tabelaBranco(["Segmento ou turma", "Capacidade", "Matriculados", "Vagas"], 7)}</div>
    <p class="corpo-medium" style="margin-bottom:.8mm; flex:none;">Qual é o principal desafio da minha escola hoje?</p>
    ${campo("display:block; width:100%; height:5mm; margin-bottom:1.6mm;")}
    <p class="epigrafe" style="flex:none;">Conhecer os números da escola é o primeiro passo para tomar decisões mais conscientes.</p>
  </div>
`, "pagina com-chrome", -1, "gestao"));

add("roda-pilares", "Roda dos pilares da gestão escolar", pag("roda-pilares", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="margin-bottom:1.2mm; flex:none;">roda dos pilares<br>da gestão escolar</div>
    <p class="corpo" style="margin-bottom:1.6mm; font-size:3.3mm; flex:none;">Avalie cada pilar de 0 a 10 no início, no meio e no final do ano, e registre uma ação concreta para evoluir.</p>
    <div style="display:flex; flex-direction:column; align-items:center; flex:none; margin-bottom:2mm;">${rodaPilaresSVG()}</div>
    <div style="flex:1; min-height:0; display:grid; grid-template-columns:1fr 1fr; gap:0 6mm;">
      ${PILARES.map((p) => `
      <div style="margin-bottom:2.2mm;">
        <div style="display:flex; align-items:baseline; justify-content:space-between; gap:1mm;">
          <span class="corpo-medium" style="color:var(--framboesa); font-size:3.2mm;">${p}</span>
          <div style="display:flex; gap:1mm; flex:none;">
            <span class="legenda" style="font-size:1.8mm;">iní.</span>${campo("width:6.5mm; height:auto; text-align:center;")}
            <span class="legenda" style="font-size:1.8mm;">meio</span>${campo("width:6.5mm; height:auto; text-align:center;")}
            <span class="legenda" style="font-size:1.8mm;">fim</span>${campo("width:6.5mm; height:auto; text-align:center;")}
          </div>
        </div>
        ${campo("display:block; width:100%; height:auto; font-size:3mm; margin-top:.8mm;", "uma ação para evoluir")}
      </div>`).join("")}
    </div>
    <p class="epigrafe" style="margin-top:1mm; font-size:3.4mm; flex:none;">Uma escola estruturada não depende de uma única área funcionando bem, mas do equilíbrio entre todos os seus pilares.</p>
  </div>
`, "pagina com-chrome", -1, "gestao"));

add("diagnostico-swot", "Diagnóstico da minha escola", pag("diagnostico-swot", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="margin-bottom:2mm; flex:none;">diagnóstico<br>da minha escola</div>
    <p class="corpo" style="max-width:155mm; margin-bottom:1mm; flex:none;">Olhar estrategicamente para a escola significa reconhecer suas potencialidades, identificar fragilidades e compreender o ambiente em que ela está inserida.</p>
    <p class="corpo-medium" style="color:var(--framboesa); margin-bottom:2.6mm; flex:none;">Preencha os quatro quadros abaixo.</p>
    <div style="display:grid; grid-template-columns:1fr 1fr; grid-template-rows:minmax(0,1fr) minmax(0,1fr); gap:3mm; flex:1; min-height:0; margin-bottom:2.6mm;">
      <div style="background:var(--rosa-cha); border-radius:2.5mm; padding:2.6mm 3mm; display:flex; flex-direction:column;"><div class="h2" style="margin-bottom:1mm; flex:none;">pontos fortes</div><p class="legenda" style="margin-bottom:1.4mm; flex:none;">O que fazemos bem? Quais são nossos diferenciais? O que as famílias valorizam em nossa escola?</p>${campoArea("flex:1; width:100%; border:none; background:transparent;")}</div>
      <div style="background:var(--pessego); border-radius:2.5mm; padding:2.6mm 3mm; display:flex; flex-direction:column;"><div class="h2" style="margin-bottom:1mm; flex:none;">pontos que precisam melhorar</div><p class="legenda" style="margin-bottom:1.4mm; flex:none;">Quais processos, resultados ou situações precisam de atenção?</p>${campoArea("flex:1; width:100%; border:none; background:transparent;")}</div>
      <div style="background:var(--areia); border-radius:2.5mm; padding:2.6mm 3mm; display:flex; flex-direction:column;"><div class="h2" style="margin-bottom:1mm; flex:none;">oportunidades</div><p class="legenda" style="margin-bottom:1.4mm; flex:none;">Quais possibilidades de crescimento, inovação, parcerias ou melhorias podemos aproveitar?</p>${campoArea("flex:1; width:100%; border:none; background:transparent;")}</div>
      <div style="background:var(--branco); border:.2mm solid var(--linha); border-radius:2.5mm; padding:2.6mm 3mm; display:flex; flex-direction:column;"><div class="h2" style="margin-bottom:1mm; flex:none;">ameaças e desafios</div><p class="legenda" style="margin-bottom:1.4mm; flex:none;">Quais fatores internos ou externos podem dificultar nossos resultados?</p>${campoArea("flex:1; width:100%; border:none; background:transparent;")}</div>
    </div>
    <p class="corpo-medium" style="margin-bottom:1mm; flex:none;">Minha prioridade a partir deste diagnóstico:</p>
    ${campo("display:block; width:100%; flex-shrink:0;")}
  </div>
`, "pagina com-chrome", -1, "gestao"));

add("visao-futuro", "Minha visão de futuro para 2027", pag("visao-futuro", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="margin-bottom:2.2mm; flex:none;">minha visão de futuro<br>para 2027</div>
    <p class="corpo" style="max-width:155mm; margin-bottom:1mm; flex:none;">Imagine que chegamos ao último dia de 2027 e você está olhando para tudo o que sua escola construiu ao longo do ano.</p>
    <p class="corpo-medium" style="color:var(--framboesa); margin-bottom:2.4mm; flex:none;">Quais resultados fariam você sentir orgulho da gestão que realizou?</p>
    <div style="display:flex; flex-direction:column; gap:1.8mm; flex:none;">${[
      ["Quero que minha escola seja reconhecida por…", "var(--rosa-cha)"],
      ["Quero alcançar os seguintes resultados financeiros…", "var(--pessego)"],
      ["Quero que minha equipe esteja…", "var(--areia)"],
      ["Quero que nossas famílias e nossos alunos vivenciem…", "var(--rosa-cha)"],
      ["Quero que minha rotina como diretora seja…", "var(--pessego)"]
    ].map(([q, bg]) => `<div style="background:${bg}; border-radius:2.2mm; padding:2mm 3mm; display:flex; gap:2.5mm; align-items:baseline;"><span class="corpo-medium" style="color:var(--framboesa); flex:none; max-width:60mm; font-size:3.4mm;">${q}</span>${campo("flex:1; height:auto; background:transparent;")}</div>`).join("")}</div>
    <div class="legenda" style="margin:2.2mm 0 1.4mm; flex:none;">Minha visão de sucesso para 2027</div>
    <div style="flex:1; min-height:0; background:var(--areia); border-radius:2.5mm; padding:3mm;">${campoArea("display:block; width:100%; height:100%; border:none; background:transparent;")}</div>
    <p class="epigrafe" style="margin-top:2.4mm; flex:none;">Antes de construir um plano, precisamos saber onde queremos chegar.</p>
  </div>
`, "pagina com-chrome", -1, "gestao"));

add("cinco-metas-gestao", "Minhas cinco grandes metas de gestão", pag("cinco-metas-gestao", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="margin-bottom:2.2mm; flex:none;">minhas cinco grandes<br>metas de gestão</div>
    <p class="corpo" style="max-width:155mm; margin-bottom:2.2mm; flex:none;">Uma escola pode ter muitas demandas, mas precisa ter prioridades claras. Defina as cinco grandes metas que orientarão suas decisões e ações ao longo de 2027.</p>
    <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">
      ${[0, 1, 2, 3, 4].map(i => { const bg = CICLO_BG[i % 3]; return `
      <div style="background:${bg}; border-radius:2.2mm; padding:1.8mm 3mm;">
        <div style="display:flex; align-items:baseline; gap:2.5mm; margin-bottom:1mm;"><span class="h2" style="flex:none;">meta 0${i + 1}</span><span class="corpo-medium" style="opacity:.7;">O que quero alcançar?</span>${campo("flex:1; height:auto;")}</div>
        <div style="display:flex; gap:2mm;">
          <span class="legenda" style="flex:none;">Ação:</span>${campo("flex:1.6; height:auto;")}
          <span class="legenda" style="flex:none;">Responsável:</span>${campo("flex:1; height:auto;")}
          <span class="legenda" style="flex:none;">Prazo:</span>${campo("width:16mm; height:auto;")}
          <span class="legenda" style="flex:none;">Indicador:</span>${campo("flex:1; height:auto;")}
        </div>
      </div>`; }).join("")}
    </div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Uma meta sem ação definida continua sendo apenas uma intenção.</p>
  </div>
`, "pagina com-chrome", -1, "gestao"));

add("financeiro-anual", "Planejamento financeiro anual", (function () {
  const campoFin = (placeholder) => { fieldSeq++; return `<input type="text" class="campo campo-input" data-field="f${fieldSeq}" style="display:block; width:100%; height:3.6mm; text-align:center; font-size:2.6mm; border-bottom-color:var(--linha);" placeholder="${placeholder || "R$"}">`; };
  const linhasFin = MESES.map((m, i) => `<tr style="background:${i % 2 ? "var(--rosa-cha)" : "transparent"};">
      <td class="corpo-medium" style="padding:1mm 1.6mm; border-bottom:.2mm solid var(--linha); font-size:2.7mm;">${m}</td>
      <td style="padding:.6mm 1mm; border-bottom:.2mm solid var(--linha);">${campoFin()}</td>
      <td style="padding:.6mm 1mm; border-bottom:.2mm solid var(--linha);">${campoFin()}</td>
      <td style="padding:.6mm 1mm; border-bottom:.2mm solid var(--linha);">${campoFin()}</td>
      <td style="padding:.6mm 1mm; border-bottom:.2mm solid var(--linha); text-align:center; font-size:2.7mm; font-weight:700; color:var(--framboesa);">—</td>
    </tr>`).join("");
  return pag("financeiro-anual", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="font-size:6.6mm; margin-bottom:1.6mm; flex:none;">planejamento<br>financeiro anual</div>
    <p class="corpo" style="margin-bottom:3mm; font-size:3.5mm; flex:none;">Planejar as finanças da escola ao longo do ano é o que permite investir, crescer e oferecer melhores condições de trabalho e atendimento.</p>
    <div class="legenda" style="margin-bottom:1.4mm; flex:none;">Meus objetivos financeiros</div>
    <div style="display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:2mm; margin-bottom:4mm; flex:none;">
      ${cartaoMeta("Meta de faturamento mensal", "var(--rosa-cha)")}
      ${cartaoMeta("Meta de faturamento anual", "var(--pessego)")}
      ${cartaoMeta("Limite de despesas mensais", "var(--areia)")}
      ${cartaoMeta("Meta de reserva financeira", "var(--rosa-cha)")}
      ${cartaoMeta("Meta de inadimplência", "var(--pessego)", "%")}
      ${cartaoMeta("Margem de resultado desejada", "var(--areia)", "%")}
    </div>
    <div class="legenda" style="margin-bottom:1mm; flex:none;">Acompanhamento financeiro anual</div>
    <table style="width:100%; border-collapse:collapse; flex:none;">
      <thead><tr>
        <td class="legenda" style="padding:.8mm 1.6mm; border-bottom:.3mm solid var(--grafite);">Mês</td>
        <td class="legenda" style="padding:.8mm; text-align:center; border-bottom:.3mm solid var(--grafite);">Receita prevista</td>
        <td class="legenda" style="padding:.8mm; text-align:center; border-bottom:.3mm solid var(--grafite);">Receita realizada</td>
        <td class="legenda" style="padding:.8mm; text-align:center; border-bottom:.3mm solid var(--grafite);">Despesas</td>
        <td class="legenda" style="padding:.8mm; text-align:center; border-bottom:.3mm solid var(--grafite);">Resultado</td>
      </tr></thead>
      <tbody>${linhasFin}</tbody>
    </table>
    <div style="display:flex; gap:5mm; margin-top:4mm; flex:1; min-height:0;">
      <div style="flex:1; background:var(--rosa-cha); border-radius:2mm; padding:3.4mm 4mm;"><p class="corpo-medium" style="margin-bottom:1.6mm; font-size:3.4mm;">Minha principal prioridade financeira em 2027:</p>${campo("display:block; width:100%; background:transparent; margin-bottom:1.6mm;")}${campo("display:block; width:100%; background:transparent;")}</div>
      <div style="flex:1; background:var(--pessego); border-radius:2mm; padding:3.4mm 4mm;"><p class="corpo-medium" style="margin-bottom:1.6mm; font-size:3.4mm;">O que preciso deixar de fazer para alcançá-la:</p>${campo("display:block; width:100%; background:transparent; margin-bottom:1.6mm;")}${campo("display:block; width:100%; background:transparent;")}</div>
    </div>
  </div>
`, "pagina com-chrome", -1, "financeiro");
})());

add("metas-matriculas", "Metas de matrículas e rematrículas", (function () {
  const colEsq = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN"], colDir = ["JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];
  const linhasMat = colEsq.map((m, i) => `<tr style="background:${i % 2 ? "var(--rosa-cha)" : "transparent"};">
      <td class="corpo-medium" style="padding:1mm 1.6mm; border-bottom:.2mm solid var(--linha); font-size:3mm;">${m}</td>
      <td style="padding:1mm; border-bottom:.2mm solid var(--linha);">${campo("display:block; width:100%; height:4.4mm; background:transparent;")}</td>
      <td style="padding:1mm; border-bottom:.2mm solid var(--linha);">${campo("display:block; width:100%; height:4.4mm; background:transparent;")}</td>
      <td class="corpo-medium" style="padding:1mm 1.6mm; border-bottom:.2mm solid var(--linha); font-size:3mm;">${colDir[i]}</td>
      <td style="padding:1mm; border-bottom:.2mm solid var(--linha);">${campo("display:block; width:100%; height:4.4mm; background:transparent;")}</td>
      <td style="padding:1mm; border-bottom:.2mm solid var(--linha);">${campo("display:block; width:100%; height:4.4mm; background:transparent;")}</td>
    </tr>`).join("");
  const quadroEstrategia = (bg, titulo) => `<div style="flex:1; background:${bg}; border-radius:2.5mm; padding:2.6mm 3mm; display:flex; flex-direction:column;"><p class="corpo-medium" style="color:var(--framboesa); margin-bottom:1.4mm; font-size:3.3mm; flex:none;">${titulo}</p><div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1, 2, 3].map(() => campo("display:block; width:100%; height:5mm; background:transparent;")).join("")}</div></div>`;
  return pag("metas-matriculas", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="margin-bottom:2mm; flex:none;">metas de matrículas<br>e rematrículas</div>
    <p class="corpo" style="max-width:155mm; margin-bottom:2.4mm; flex:none;">O crescimento da escola precisa ser planejado. Captar novos alunos é importante, mas manter as famílias que já confiam no nosso trabalho também é fundamental.</p>
    <div class="legenda" style="margin-bottom:1.4mm; flex:none;">Meus indicadores</div>
    <div style="display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:2.5mm; margin-bottom:3mm; flex:none;">
      ${cartaoMeta("Alunos no início do ano", "var(--rosa-cha)")}
      ${cartaoMeta("Capacidade total da escola", "var(--pessego)")}
      ${cartaoMeta("Meta de alunos ao final do ano", "var(--areia)")}
      ${cartaoMeta("Meta de novas matrículas", "var(--rosa-cha)")}
      ${cartaoMeta("Meta de rematrículas", "var(--pessego)")}
      ${cartaoMeta("Meta de retenção (%)", "var(--areia)")}
    </div>
    <div class="legenda" style="margin-bottom:1mm; flex:none;">Metas mensais de captação</div>
    <table style="width:100%; border-collapse:collapse; margin-bottom:2.6mm; flex:none;">
      <thead><tr>
        <td class="legenda" style="padding:1mm 1.6mm; border-bottom:.3mm solid var(--grafite);">Mês</td><td class="legenda" style="padding:1mm; text-align:center; border-bottom:.3mm solid var(--grafite);">Meta</td><td class="legenda" style="padding:1mm; text-align:center; border-bottom:.3mm solid var(--grafite);">Realizado</td>
        <td class="legenda" style="padding:1mm 1.6mm; border-bottom:.3mm solid var(--grafite);">Mês</td><td class="legenda" style="padding:1mm; text-align:center; border-bottom:.3mm solid var(--grafite);">Meta</td><td class="legenda" style="padding:1mm; text-align:center; border-bottom:.3mm solid var(--grafite);">Realizado</td>
      </tr></thead>
      <tbody>${linhasMat}</tbody>
    </table>
    <div style="display:flex; gap:6mm; flex:1; min-height:0;">
      ${quadroEstrategia("var(--rosa-cha)", "Minhas principais estratégias de captação")}
      ${quadroEstrategia("var(--pessego)", "Minhas principais estratégias de retenção")}
    </div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Uma escola que deseja crescer precisa trabalhar suas matrículas durante todo o ano.</p>
  </div>
`, "pagina com-chrome", -1, "financeiro");
})());

add("gestao-pessoas", "Gestão de pessoas e desenvolvimento da equipe", pag("gestao-pessoas", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="margin-bottom:2.2mm; flex:none;">gestão de pessoas e<br>desenvolvimento da equipe</div>
    <p class="corpo" style="max-width:155mm; margin-bottom:2mm; flex:none;">Uma equipe alinhada não se constrói apenas com cobranças. Ela precisa de clareza, formação, acompanhamento e direcionamento.</p>
    <div style="display:flex; gap:8mm; margin-bottom:2.6mm; flex:none;">
      <div style="flex:1;"><p class="corpo-medium" style="margin-bottom:1mm;">O que minha equipe precisa desenvolver neste ano?</p>${campo("display:block; width:100%;")}</div>
      <div style="flex:1;"><p class="corpo-medium" style="margin-bottom:1mm;">Quais comportamentos quero fortalecer na cultura da escola?</p>${campo("display:block; width:100%;")}</div>
    </div>
    <div class="legenda" style="margin-bottom:1mm; flex:none;">Plano de desenvolvimento da equipe</div>
    <div style="flex:none; margin-bottom:2.8mm;">${tabelaBranco(["Tema da formação", "Público", "Previsão"], 5)}</div>
    <div class="legenda" style="margin-bottom:1.4mm; flex:none;">Processos de gestão de pessoas que preciso fortalecer</div>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0 6mm; margin-bottom:2.4mm; flex:none;">${checklistItens(["Descrição de cargos e responsabilidades.", "Integração de novos colaboradores.", "Formação continuada.", "Reuniões de alinhamento.", "Avaliação de desempenho.", "Feedbacks individuais.", "Reconhecimento e valorização.", "Acompanhamento de metas e resultados."])}</div>
    <p class="corpo-medium" style="margin-bottom:1mm; flex:none;">Minha principal ação para fortalecer a equipe:</p>
    ${campo("display:block; width:100%; flex:none;")}
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Desenvolver pessoas também é desenvolver a escola.</p>
  </div>
`, "pagina com-chrome", -1, "gestao"));

add("qualidade-pedagogica", "Qualidade pedagógica e experiência do aluno", pag("qualidade-pedagogica", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="margin-bottom:2.2mm; flex:none;">qualidade pedagógica e<br>experiência do aluno</div>
    <p class="corpo" style="max-width:155mm; margin-bottom:2.2mm; flex:none;">A qualidade de uma escola precisa ser percebida no cotidiano: nas experiências das crianças, no trabalho dos professores, na organização dos ambientes e no relacionamento com as famílias.</p>
    <div style="display:flex; gap:6mm; margin-bottom:2.6mm; flex:none;">
      <div style="flex:1;"><p class="corpo-medium" style="margin-bottom:1mm;">O que queremos fortalecer em nossa proposta pedagógica?</p>${campo("display:block; width:100%;")}</div>
      <div style="flex:1;"><p class="corpo-medium" style="margin-bottom:1mm;">Quais experiências queremos proporcionar aos nossos alunos?</p>${campo("display:block; width:100%;")}</div>
      <div style="flex:1;"><p class="corpo-medium" style="margin-bottom:1mm;">O que precisamos melhorar na rotina pedagógica?</p>${campo("display:block; width:100%;")}</div>
    </div>
    <div class="legenda" style="margin-bottom:1mm; flex:none;">Prioridades pedagógicas de 2027</div>
    <div style="flex:none; margin-bottom:2.8mm;">${tabelaBranco(["Prioridade", "Ação", "Prazo"], 4)}</div>
    <div class="legenda" style="margin-bottom:1.4mm; flex:none;">Como vamos acompanhar a qualidade?</div>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0 6mm; margin-bottom:2.4mm; flex:none;">${checklistItens(["Acompanhamento dos planejamentos.", "Observação das práticas pedagógicas.", "Registros do desenvolvimento dos alunos.", "Formação dos professores.", "Avaliação dos projetos realizados.", "Escuta das famílias."])}</div>
    <p class="corpo-medium" style="margin-bottom:1mm; flex:none;">Um diferencial pedagógico que desejo fortalecer:</p>
    ${campo("display:block; width:100%; flex:none;")}
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Qualidade pedagógica não se sustenta apenas no discurso. Ela precisa aparecer nas práticas diárias.</p>
  </div>
`, "pagina com-chrome", -1, "gestao"));

add("marketing-comunicacao", "Marketing, comunicação e relacionamento", pag("marketing-comunicacao", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="margin-bottom:2.2mm; flex:none;">marketing, comunicação<br>e relacionamento</div>
    <p class="corpo" style="max-width:155mm; margin-bottom:2.4mm; flex:none;">A comunicação da escola precisa ser intencional. Ela deve transmitir nossa identidade, fortalecer a confiança das famílias e tornar nossos diferenciais conhecidos.</p>
    <div style="display:flex; gap:5mm; flex:none; margin-bottom:2.6mm;">
      <div style="flex:1; background:var(--rosa-cha); border-radius:2.2mm; padding:2.4mm 3mm;">
        <div class="h2" style="margin-bottom:1.4mm;">posicionamento</div>
        <p class="legenda" style="margin-bottom:.8mm;">Como desejo que minha escola seja percebida?</p>${campo("display:block; width:100%; margin-bottom:1.6mm;")}
        <p class="legenda" style="margin-bottom:.8mm;">Três diferenciais que precisamos comunicar melhor:</p>${campo("display:block; width:100%;")}
      </div>
      <div style="flex:1; background:var(--pessego); border-radius:2.2mm; padding:2.4mm 3mm;">
        <div class="h2" style="margin-bottom:1.4mm;">marketing e captação</div>
        <p class="legenda" style="margin-bottom:.8mm;">Quais canais de divulgação vamos fortalecer?</p>${campo("display:block; width:100%; margin-bottom:1.6mm;")}
        <p class="legenda" style="margin-bottom:.8mm;">Quais ações de captação pretendemos realizar?</p>${campo("display:block; width:100%;")}
      </div>
      <div style="flex:1; background:var(--areia); border-radius:2.2mm; padding:2.4mm 3mm;">
        <div class="h2" style="margin-bottom:1.4mm;">comunicação com as famílias</div>
        <p class="legenda" style="margin-bottom:.8mm;">O que precisamos melhorar em nossa comunicação?</p>${campo("display:block; width:100%; margin-bottom:1.6mm;")}
        <p class="legenda" style="margin-bottom:.8mm;">Ações para fortalecer o relacionamento e a fidelização?</p>${campo("display:block; width:100%;")}
      </div>
    </div>
    <div class="legenda" style="margin-bottom:1mm; flex:none;">Meu plano de ação</div>
    <div style="flex:none;">${tabelaBranco(["Ação", "Responsável", "Prazo"], 8)}</div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Não basta oferecer um bom trabalho. Precisamos saber comunicar o valor daquilo que entregamos.</p>
  </div>
`, "pagina com-chrome", -1, "gestao"));

add("calendario-anual", "Calendário anual 2027", pag("calendario-anual", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="h1" style="margin-bottom:3mm; flex:none;">calendário anual 2027</div>
    <div style="display:grid; grid-template-columns:repeat(3,1fr); grid-template-rows:repeat(4,auto); gap:4mm 6mm; flex:none;">
      ${[...Array(12)].map((_, i) => miniMes(i)).join("")}
    </div>
    <p class="legenda" style="margin-top:2.5mm; flex:none;">Em framboesa, os feriados nacionais por lei; as demais datas são comemorativas ou facultativas.</p>
  </div>
`, "pagina com-chrome", -1, "gestao"));

add("calendario-escolar", "Calendário escolar", pag("calendario-escolar", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="margin-bottom:2.5mm; flex:none;">calendário escolar</div>
    <p class="corpo" style="max-width:150mm; margin-bottom:3mm; flex:none;">Cada escola tem o seu próprio calendário letivo. Cole aqui o calendário oficial da sua instituição ou registre abaixo as datas que não podem passar despercebidas.</p>
    <div style="flex:1; min-height:0; background:var(--areia); border-radius:3mm; border:.3mm dashed var(--linha); padding:4mm; margin-bottom:3.5mm;">
      ${campoArea("display:block; width:100%; height:100%; border:none; background:transparent;")}
    </div>
    <div class="legenda" style="margin-bottom:2mm; flex:none;">Datas que não posso esquecer</div>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:2mm 8mm; flex:none;">
      ${["Início do ano letivo", "Recesso escolar", "Conselhos de classe", "Reuniões de pais", "Provas e avaliações finais", "Formatura / encerramento"].map(l => `<div style="display:flex; align-items:center; gap:2mm;">${campoCheck()}<span class="corpo-medium" style="flex:none;">${l}:</span>${campo("flex:1; height:auto;")}</div>`).join("")}
    </div>
  </div>
`, "pagina com-chrome", -1, "gestao"));

// ============================================================
// PARTE 3 — JANEIRO (completo)
// ============================================================

add("capa-janeiro", "Capa de janeiro", capaMes("Janeiro", "o ano começa com você", "Ano novo, página em branco e uma diretora pronta para escrever a sua melhor versão — dentro e fora da escola.", 0));

add("conversa-janeiro", "Na Sala da Diretora · Janeiro", pag("conversa-janeiro", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="flex:none;">Na Sala da Diretora · Janeiro</div>
    <div class="h1" style="font-size:8mm; margin-bottom:4.5mm; flex:none;">antes de começar</div>
    <div style="display:flex; gap:6mm; flex:none; margin-bottom:3.5mm;">
      <div style="flex:1.35;">
        <p class="corpo" style="margin-bottom:3mm;">Diretora, um bom ano letivo começa antes da chegada dos alunos.</p>
        <p class="corpo" style="margin-bottom:3mm;">Janeiro é o momento de preparar a escola, organizar processos, alinhar a equipe e revisar tudo aquilo que precisa funcionar quando as aulas começarem.</p>
        <p class="corpo-medium" style="color:var(--framboesa);">Não espere os problemas aparecerem para decidir como resolvê-los. Antecipe situações, distribua responsabilidades e estabeleça prioridades.</p>
      </div>
      <div style="flex:1; background:var(--rosa-cha); border-radius:2.5mm; padding:4mm 3.6mm; display:flex; align-items:center;">
        <p class="corpo-medium" style="color:var(--framboesa); font-size:4mm; text-align:center;">Uma escola organizada não é aquela que nunca enfrenta imprevistos, mas aquela que possui estrutura para lidar com eles.</p>
      </div>
    </div>
    <p class="corpo-medium" style="color:var(--framboesa); margin-bottom:3.5mm; flex:none;">Neste mês, concentre sua energia em construir uma base sólida para o ano que está começando.</p>
    <div style="display:flex; gap:7mm; flex:1; min-height:0; margin-bottom:3mm;">
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="min-height:11.5mm; margin-bottom:1.2mm;">O que preciso antecipar neste mês?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="min-height:11.5mm; margin-bottom:1.2mm;">O que não precisa depender exclusivamente de mim?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
    </div>
    <p style="background:var(--pessego); color:var(--framboesa); border-radius:2.5mm; padding:4.5mm 5mm; font-family:'Montserrat',sans-serif; font-weight:700; font-size:5mm; text-align:center; flex:none;">E lembre-se: você não precisa fazer tudo sozinha.</p>
  </div>
`, "pagina com-chrome", 0, "gestao"));

add("ferramenta-janeiro", "Minha escola está preparada?", pag("ferramenta-janeiro", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="margin-bottom:1.4mm; flex:none;">minha escola está preparada?</div>
    <p class="corpo" style="margin-bottom:2mm; font-size:3.4mm; flex:none;">Utilize este checklist para acompanhar a preparação da escola para o início do ano letivo.</p>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0 6mm; flex:1; min-height:0;">
      <div>
        ${quadroChecklist("var(--rosa-cha)", "Gestão administrativa", ["Conferir contratos e documentos dos alunos.", "Atualizar cadastros e autorizações.", "Revisar regulamentos e procedimentos internos.", "Organizar horários e funcionamento da escola."])}
        ${quadroChecklist("var(--pessego)", "Gestão financeira", ["Atualizar a previsão de receitas e despesas.", "Conferir os pagamentos de matrículas.", "Organizar o fluxo de cobrança.", "Revisar o orçamento para o início do ano."])}
        ${quadroChecklist("var(--areia)", "Gestão de pessoas", ["Definir a distribuição da equipe.", "Organizar a formação inicial.", "Alinhar funções e responsabilidades.", "Apresentar os procedimentos internos."])}
        ${quadroChecklist("var(--branco)", "Gestão pedagógica", ["Revisar o planejamento pedagógico.", "Organizar o período de adaptação.", "Conferir os materiais das turmas.", "Alinhar as rotinas com a coordenação."])}
      </div>
      <div style="display:flex; flex-direction:column;">
        ${quadroChecklist("var(--rosa-cha)", "Estrutura física", ["Revisar os ambientes da escola.", "Conferir materiais e equipamentos.", "Organizar a limpeza e a manutenção.", "Verificar as condições de segurança."])}
        ${quadroChecklist("var(--pessego)", "Comunicação e relacionamento", ["Enviar as orientações de início do ano às famílias.", "Atualizar os canais de comunicação.", "Organizar a reunião inicial com os responsáveis.", "Alinhar as informações que serão repassadas pela equipe."])}
        ${quadroChecklist("var(--areia)", "Marketing e captação", ["Atualizar a disponibilidade de vagas.", "Revisar os materiais de divulgação.", "Retomar o contato com famílias interessadas.", "Organizar as ações de captação do mês."])}
        <div style="flex:1; min-height:0; display:flex; flex-direction:column;">
          <p class="corpo-medium" style="margin-bottom:1mm;">O que ainda preciso resolver?</p>
          <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1].map(() => campo("display:block; width:100%;")).join("")}</div>
        </div>
      </div>
    </div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Uma escola preparada não depende de improvisos.</p>
  </div>
`, "pagina com-chrome", 0, "gestao"));

add("calendario-janeiro", "Calendário de janeiro", pag("calendario-janeiro", calendarioMes(ANO, 0), "pagina com-chrome", 0, "gestao"));

add("meus-numeros-janeiro", "Meus números, minhas decisões", painelMensal("Janeiro"));

// 01–03/jan — semana parcial (fora da primeira segunda-feira)
(function () {
  const r = semanaParcial([new Date(2027, 0, 1), new Date(2027, 0, 2), new Date(2027, 0, 3)], "O que você está fazendo que já deveria ter delegado?", 0, null, "semana-2027-01-04-esq");
  add(r.ids[0], r.titulo, r.html);
})();
// quatro semanas completas de janeiro
const SEMANAS_JANEIRO = [4, 11, 18, 25];
SEMANAS_JANEIRO.forEach((dia, i) => {
  const provocacoes = ["Você está gerenciando sua escola ou apenas resolvendo problemas?", "Sua equipe sabe exatamente o que você espera dela?", "O que você fez nesta semana pelo crescimento da sua escola?", "O que você fez nesta semana por você?"];
  const idAnterior = i === 0 ? "semana-2027-01-01" : `semana-${ymd(new Date(2027, 0, SEMANAS_JANEIRO[i - 1]))}-esq`;
  const idProximo = i === SEMANAS_JANEIRO.length - 1 ? "semana-2027-02-01-esq" : `semana-${ymd(new Date(2027, 0, SEMANAS_JANEIRO[i + 1]))}-esq`;
  const r = semanalAltA(new Date(2027, 0, dia), provocacoes[i], 0, idAnterior, idProximo);
  addDupla(r.ids, [r.titulo + " (1/2)", r.titulo + " (2/2)"], r.html);
});

add("fechamento-janeiro-a", "Fechamento de janeiro (1/2)", fechamentoMesA("Janeiro", 0));
add("fechamento-janeiro-b", "Fechamento de janeiro (2/2)", fechamentoMesB("Fevereiro", 0));
add("preparacao-fevereiro", "Preparação de fevereiro", preparacaoProximoMes("Fevereiro", 0));

// ============================================================
// PARTE 4 — FEVEREIRO (completo)
// ============================================================

add("capa-fevereiro", "Capa de fevereiro", capaMes("Fevereiro", "tempo de acolher", "A segurança de uma criança começa no acolhimento de quem a recebe — e o mesmo vale para você.", 1));

add("conversa-fevereiro", "Na Sala da Diretora · Fevereiro", pag("conversa-fevereiro", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="flex:none;">Na Sala da Diretora · Fevereiro</div>
    <div class="h1" style="font-size:8mm; margin-bottom:4.5mm; flex:none;">o começo que acolhe</div>
    <div style="display:flex; gap:6mm; flex:none; margin-bottom:3.5mm;">
      <div style="flex:1.35;">
        <p class="corpo" style="margin-bottom:3mm;">Diretora, se janeiro foi sobre preparar, fevereiro é sobre acolher.</p>
        <p class="corpo" style="margin-bottom:3mm;">As crianças chegam — muitas pela primeira vez — trazendo famílias inteiras cheias de expectativas, dúvidas e, às vezes, medo. O período de adaptação não é só delas: também é seu, e da sua equipe.</p>
        <p class="corpo-medium" style="color:var(--framboesa);">Cada choro, cada estranhamento, cada pequena conquista faz parte de um processo que não pode ser apressado.</p>
      </div>
      <div style="flex:1; background:var(--pessego); border-radius:2.5mm; padding:4mm 3.6mm; display:flex; align-items:center;">
        <p class="corpo-medium" style="color:var(--framboesa); font-size:4mm; text-align:center;">Uma adaptação bem conduzida não elimina o choro. Ela constrói confiança.</p>
      </div>
    </div>
    <p class="corpo-medium" style="color:var(--framboesa); margin-bottom:3.5mm; flex:none;">Neste mês, acolher é tão importante quanto organizar.</p>
    <div style="display:flex; gap:7mm; flex:1; min-height:0; margin-bottom:3mm;">
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="min-height:11.5mm; margin-bottom:1.2mm;">O que preciso observar com mais atenção nesta fase de adaptação?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="min-height:11.5mm; margin-bottom:1.2mm;">Como posso apoiar minha equipe nos momentos mais sensíveis deste mês?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
    </div>
    <p style="background:var(--rosa-cha); color:var(--framboesa); border-radius:2.5mm; padding:4.5mm 5mm; font-family:'Montserrat',sans-serif; font-weight:700; font-size:5mm; text-align:center; flex:none;">Toda criança — e toda família — tem o seu próprio tempo de confiança.</p>
  </div>
`, "pagina com-chrome", 1, "gestao"));

add("ferramenta-fevereiro", "Checklist do período de adaptação", pag("ferramenta-fevereiro", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="margin-bottom:1.4mm; flex:none;">checklist do período de adaptação</div>
    <p class="corpo" style="margin-bottom:2mm; font-size:3.4mm; flex:none;">Utilize este checklist para acompanhar a adaptação das crianças, das famílias e da equipe em fevereiro.</p>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0 6mm; flex:1; min-height:0;">
      <div>
        ${quadroChecklist("var(--rosa-cha)", "Acolhimento das famílias", ["Realizar a reunião de acolhimento com as famílias novas.", "Apresentar a rotina e os combinados da escola.", "Esclarecer dúvidas sobre o processo de adaptação.", "Compartilhar os canais de comunicação com os responsáveis."])}
        ${quadroChecklist("var(--pessego)", "Rotina das crianças", ["Observar o comportamento de cada criança nos primeiros dias.", "Ajustar horários de sono e alimentação conforme necessário.", "Registrar observações individuais de adaptação.", "Criar rituais de acolhimento na chegada e na saída."])}
        ${quadroChecklist("var(--areia)", "Comunicação com as famílias", ["Enviar relatos diários da adaptação.", "Agendar conversas individuais quando necessário.", "Orientar sobre os sinais normais da fase de adaptação.", "Reforçar a parceria entre escola e família."])}
        ${quadroChecklist("var(--branco)", "Apoio à equipe", ["Garantir suporte emocional para os educadores.", "Organizar escalas que evitem sobrecarga.", "Alinhar o discurso da equipe com as famílias.", "Celebrar os pequenos avanços de cada turma."])}
      </div>
      <div style="display:flex; flex-direction:column;">
        ${quadroChecklist("var(--rosa-cha)", "Observação pedagógica", ["Registrar o desenvolvimento de cada criança.", "Identificar necessidades específicas de apoio.", "Planejar atividades que facilitem o vínculo.", "Avaliar a adequação dos espaços às turmas."])}
        <div style="flex:1; min-height:0; display:flex; flex-direction:column;">
          <p class="corpo-medium" style="margin-bottom:1mm;">O que ainda precisa de atenção?</p>
          <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1, 2, 3].map(() => campo("display:block; width:100%;")).join("")}</div>
        </div>
      </div>
    </div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Uma escola preparada acolhe não apenas os alunos, mas também as famílias e a equipe.</p>
  </div>
`, "pagina com-chrome", 1, "gestao"));

add("calendario-fevereiro", "Calendário de fevereiro", pag("calendario-fevereiro", calendarioMes(ANO, 1), "pagina com-chrome", 1, "gestao"));

add("meus-numeros-fevereiro", "Meus números, minhas decisões", painelMensal("Fevereiro"));

// quatro semanas completas de fevereiro (Carnaval na semana de 08 a 14)
const SEMANAS_FEVEREIRO = [1, 8, 15, 22];
SEMANAS_FEVEREIRO.forEach((dia, i) => {
  const provocacoes = ["Como está sendo a adaptação das crianças novas na sua escola?", "O recesso de Carnaval também pode ser um descanso para você?", "Sua equipe está dando conta emocionalmente deste início de ano?", "O que já mudou na rotina da escola desde o primeiro dia de aula?"];
  const idAnterior = i === 0 ? "semana-2027-01-25-esq" : `semana-${ymd(new Date(2027, 1, SEMANAS_FEVEREIRO[i - 1]))}-esq`;
  const idProximo = i === SEMANAS_FEVEREIRO.length - 1 ? "semana-2027-03-01-esq" : `semana-${ymd(new Date(2027, 1, SEMANAS_FEVEREIRO[i + 1]))}-esq`;
  const r = semanalAltA(new Date(2027, 1, dia), provocacoes[i], 1, idAnterior, idProximo);
  addDupla(r.ids, [r.titulo + " (1/2)", r.titulo + " (2/2)"], r.html);
});

add("fechamento-fevereiro-a", "Fechamento de fevereiro (1/2)", fechamentoMesA("Fevereiro", 1));
add("fechamento-fevereiro-b", "Fechamento de fevereiro (2/2)", fechamentoMesB("Março", 1));
add("preparacao-marco", "Preparação de março", preparacaoProximoMes("Março", 1));

// ============================================================
// PARTE 5 — MARÇO (completo)
// ============================================================

add("capa-marco", "Capa de março", capaMes("Março", "tempo de consolidar", "Depois do acolhimento, vem a rotina — e é nela que a confiança se constrói todos os dias.", 2));

add("conversa-marco", "Na Sala da Diretora · Março", pag("conversa-marco", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="flex:none;">Na Sala da Diretora · Março</div>
    <div class="h1" style="font-size:8mm; margin-bottom:4.5mm; flex:none;">da adaptação à rotina</div>
    <div style="display:flex; gap:6mm; flex:none; margin-bottom:3.5mm;">
      <div style="flex:1.35;">
        <p class="corpo" style="margin-bottom:3mm;">Diretora, se fevereiro foi sobre acolher, março é sobre sustentar.</p>
        <p class="corpo" style="margin-bottom:3mm;">As famílias já conhecem a escola. As crianças já têm uma rotina. Agora é hora de observar com mais profundidade o que está funcionando — e o que ainda precisa de ajuste.</p>
        <p class="corpo-medium" style="color:var(--framboesa);">Março também é o mês da primeira reunião de pais do ano, um momento importante para fortalecer a parceria com as famílias.</p>
      </div>
      <div style="flex:1; background:var(--areia); border-radius:2.5mm; padding:4mm 3.6mm; display:flex; align-items:center;">
        <p class="corpo-medium" style="color:var(--framboesa); font-size:4mm; text-align:center;">Rotina não é repetição vazia. É o que dá segurança para crescer.</p>
      </div>
    </div>
    <p class="corpo-medium" style="color:var(--framboesa); margin-bottom:3.5mm; flex:none;">Neste mês, observe, ajuste e comunique com clareza.</p>
    <div style="display:flex; gap:7mm; flex:1; min-height:0; margin-bottom:3mm;">
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="min-height:11.5mm; margin-bottom:1.2mm;">O que já está funcionando bem na rotina da escola?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="min-height:11.5mm; margin-bottom:1.2mm;">O que ainda precisa de ajuste?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
    </div>
    <p style="background:var(--rosa-cha); color:var(--framboesa); border-radius:2.5mm; padding:4.5mm 5mm; font-family:'Montserrat',sans-serif; font-weight:700; font-size:5mm; text-align:center; flex:none;">E neste mês, não esqueça: você também merece ser celebrada.</p>
  </div>
`, "pagina com-chrome", 2, "gestao"));

add("ferramenta-marco", "Checklist da primeira reunião de pais", pag("ferramenta-marco", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="margin-bottom:1.4mm; flex:none;">checklist da primeira reunião de pais</div>
    <p class="corpo" style="margin-bottom:2mm; font-size:3.4mm; flex:none;">Utilize este checklist para organizar a primeira reunião de pais e consolidar a rotina do primeiro trimestre.</p>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0 6mm; flex:1; min-height:0;">
      <div>
        ${quadroChecklist("var(--rosa-cha)", "Preparação da reunião", ["Definir pauta e objetivos da reunião.", "Preparar relatório de desenvolvimento das turmas.", "Organizar a logística (data, local, materiais).", "Convidar e confirmar presença das famílias."])}
        ${quadroChecklist("var(--pessego)", "Observação do desenvolvimento", ["Registrar avanços individuais de cada criança.", "Identificar pontos de atenção a comunicar às famílias.", "Atualizar portfólios ou registros pedagógicos.", "Alinhar observações com a equipe pedagógica."])}
        ${quadroChecklist("var(--areia)", "Comunicação com as famílias", ["Preparar materiais de apoio para a reunião.", "Definir como acolher dúvidas e sugestões.", "Planejar os próximos passos após a reunião.", "Reforçar os canais de comunicação contínua."])}
      </div>
      <div style="display:flex; flex-direction:column;">
        ${quadroChecklist("var(--branco)", "Gestão de equipe", ["Alinhar o discurso da equipe para a reunião.", "Reconhecer o esforço da equipe neste trimestre.", "Ajustar escalas considerando a Semana Santa.", "Planejar a formação continuada do próximo bimestre."])}
        ${quadroChecklist("var(--rosa-cha)", "Estrutura e manutenção", ["Revisar manutenções pendentes da estrutura física.", "Conferir materiais pedagógicos para o próximo bimestre.", "Avaliar necessidades de compra ou reposição.", "Organizar o espaço para a reunião de pais."])}
        <div style="flex:1; min-height:0; display:flex; flex-direction:column;">
          <p class="corpo-medium" style="margin-bottom:1mm;">O que ainda precisa de atenção?</p>
          <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1].map(() => campo("display:block; width:100%;")).join("")}</div>
        </div>
      </div>
    </div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Consolidar uma rotina é um trabalho silencioso — mas é o que sustenta tudo o que vem depois.</p>
  </div>
`, "pagina com-chrome", 2, "gestao"));

add("calendario-marco", "Calendário de março", pag("calendario-marco", calendarioMes(ANO, 2), "pagina com-chrome", 2, "gestao"));

add("meus-numeros-marco", "Meus números, minhas decisões", painelMensal("Março"));

// cinco semanas completas de março (a última cruza para abril; Semana Santa na semana de 22 a 28)
const SEMANAS_MARCO = [1, 8, 15, 22, 29];
SEMANAS_MARCO.forEach((dia, i) => {
  const provocacoes = ["O que já está funcionando bem na rotina da escola?", "Como você tem se preparado para a primeira reunião de pais do ano?", "O que as famílias têm comunicado sobre a adaptação dos filhos?", "Nesta Semana Santa, o que você quer celebrar antes de descansar?", "O que você aprendeu sobre sua liderança neste primeiro trimestre?"];
  const idAnterior = i === 0 ? "semana-2027-02-22-esq" : `semana-${ymd(new Date(2027, 2, SEMANAS_MARCO[i - 1]))}-esq`;
  const idProximo = i === SEMANAS_MARCO.length - 1 ? "semana-2027-04-05-esq" : `semana-${ymd(new Date(2027, 2, SEMANAS_MARCO[i + 1]))}-esq`;
  const r = semanalAltA(new Date(2027, 2, dia), provocacoes[i], 2, idAnterior, idProximo);
  addDupla(r.ids, [r.titulo + " (1/2)", r.titulo + " (2/2)"], r.html);
});

add("fechamento-marco-a", "Fechamento de março (1/2)", fechamentoMesA("Março", 2));
add("fechamento-marco-b", "Fechamento de março (2/2)", fechamentoMesB("Abril", 2));
add("preparacao-abril", "Preparação de abril", preparacaoProximoMes("Abril", 2));

// ============================================================
// PARTE 6 — ABRIL (completo)
// ============================================================

add("capa-abril", "Capa de abril", capaMes("Abril", "tempo de observar", "Observar com atenção é a forma mais honesta de cuidar.", 3));

add("conversa-abril", "Na Sala da Diretora · Abril", pag("conversa-abril", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="flex:none;">Na Sala da Diretora · Abril</div>
    <div class="h1" style="font-size:8mm; margin-bottom:4.5mm; flex:none;">olhar que transforma</div>
    <div style="display:flex; gap:6mm; flex:none; margin-bottom:3.5mm;">
      <div style="flex:1.35;">
        <p class="corpo" style="margin-bottom:3mm;">Diretora, depois de acolher e consolidar a rotina, abril convida a um olhar mais profundo.</p>
        <p class="corpo" style="margin-bottom:3mm;">É tempo de observar com atenção o desenvolvimento de cada criança, perceber o que a rotina já revelou e ajustar o que for preciso antes do fechamento do primeiro bimestre.</p>
        <p class="corpo-medium" style="color:var(--framboesa);">Pequenos ajustes, feitos a tempo, evitam grandes problemas mais à frente.</p>
      </div>
      <div style="flex:1; background:var(--pessego); border-radius:2.5mm; padding:4mm 3.6mm; display:flex; align-items:center;">
        <p class="corpo-medium" style="color:var(--framboesa); font-size:4mm; text-align:center;">Observar não é vigiar. É enxergar o que cada criança está pronta para mostrar.</p>
      </div>
    </div>
    <p class="corpo-medium" style="color:var(--framboesa); margin-bottom:3.5mm; flex:none;">Neste mês, o detalhe importa mais do que o volume de tarefas.</p>
    <div style="display:flex; gap:7mm; flex:1; min-height:0; margin-bottom:3mm;">
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="min-height:11.5mm; margin-bottom:1.2mm;">O que a observação deste bimestre revelou sobre minha escola?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="min-height:11.5mm; margin-bottom:1.2mm;">Que ajuste pedagógico preciso priorizar agora?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
    </div>
    <p style="background:var(--rosa-cha); color:var(--framboesa); border-radius:2.5mm; padding:4.5mm 5mm; font-family:'Montserrat',sans-serif; font-weight:700; font-size:5mm; text-align:center; flex:none;">Pequenos ajustes, feitos a tempo, evitam grandes problemas mais à frente.</p>
  </div>
`, "pagina com-chrome", 3, "gestao"));

add("ferramenta-abril", "Checklist do fechamento do bimestre", pag("ferramenta-abril", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="margin-bottom:1.4mm; flex:none;">checklist do fechamento do bimestre</div>
    <p class="corpo" style="margin-bottom:2mm; font-size:3.4mm; flex:none;">Utilize este checklist para organizar o fechamento do primeiro bimestre e o planejamento do próximo.</p>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0 6mm; flex:1; min-height:0;">
      <div>
        ${quadroChecklist("var(--rosa-cha)", "Registro pedagógico", ["Atualizar os registros de desenvolvimento de cada criança.", "Organizar os portfólios do bimestre.", "Revisar os planejamentos semanais aplicados.", "Identificar lacunas a trabalhar no próximo bimestre."])}
        ${quadroChecklist("var(--pessego)", "Avaliação da equipe", ["Conversar individualmente com cada educadora.", "Reconhecer avanços e desafios da equipe.", "Alinhar expectativas para o segundo bimestre.", "Planejar formação sobre os pontos identificados."])}
        ${quadroChecklist("var(--areia)", "Comunicação com as famílias", ["Preparar o retorno pedagógico do bimestre.", "Agendar conversas individuais quando necessário.", "Compartilhar conquistas e desafios com transparência.", "Reforçar os combinados para o próximo período."])}
      </div>
      <div style="display:flex; flex-direction:column;">
        ${quadroChecklist("var(--branco)", "Estrutura e materiais", ["Avaliar o desgaste de materiais e brinquedos.", "Planejar reposições para o próximo bimestre.", "Revisar a adequação dos espaços às turmas.", "Conferir a manutenção preventiva agendada."])}
        ${quadroChecklist("var(--rosa-cha)", "Planejamento do próximo bimestre", ["Definir os objetivos pedagógicos do 2º bimestre.", "Revisar o calendário de eventos e datas comemorativas.", "Alinhar o projeto pedagógico com a coordenação.", "Preparar a comunicação sobre o que vem a seguir."])}
        <div style="flex:1; min-height:0; display:flex; flex-direction:column;">
          <p class="corpo-medium" style="margin-bottom:1mm;">O que ainda precisa de atenção?</p>
          <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1].map(() => campo("display:block; width:100%;")).join("")}</div>
        </div>
      </div>
    </div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Observar com cuidado é o primeiro passo para ajustar com acerto.</p>
  </div>
`, "pagina com-chrome", 3, "gestao"));

add("calendario-abril", "Calendário de abril", pag("calendario-abril", calendarioMes(ANO, 3), "pagina com-chrome", 3, "gestao"));

add("meus-numeros-abril", "Meus números, minhas decisões", painelMensal("Abril"));

// quatro semanas completas de abril (Tiradentes na semana de 19 a 25; a última cruza para maio)
const SEMANAS_ABRIL = [5, 12, 19, 26];
SEMANAS_ABRIL.forEach((dia, i) => {
  const provocacoes = ["O que a rotina das últimas semanas revelou sobre cada criança?", "Você tem reservado tempo para observar, não só para resolver?", "O que precisa de ajuste antes do fechamento do bimestre?", "O que você quer celebrar neste fechamento de bimestre?"];
  const idAnterior = i === 0 ? "semana-2027-03-29-esq" : `semana-${ymd(new Date(2027, 3, SEMANAS_ABRIL[i - 1]))}-esq`;
  const idProximo = i === SEMANAS_ABRIL.length - 1 ? "semana-2027-05-03-esq" : `semana-${ymd(new Date(2027, 3, SEMANAS_ABRIL[i + 1]))}-esq`;
  const r = semanalAltA(new Date(2027, 3, dia), provocacoes[i], 3, idAnterior, idProximo);
  addDupla(r.ids, [r.titulo + " (1/2)", r.titulo + " (2/2)"], r.html);
});

add("fechamento-abril-a", "Fechamento de abril (1/2)", fechamentoMesA("Abril", 3));
add("fechamento-abril-b", "Fechamento de abril (2/2)", fechamentoMesB("Maio", 3));
add("preparacao-maio", "Preparação de maio", preparacaoProximoMes("Maio", 3));

// ============================================================
// PARTE 7 — MAIO (completo)
// ============================================================

add("capa-maio", "Capa de maio", capaMes("Maio", "tempo de celebrar", "O amor que atravessa gerações também passa pela escola.", 4));

add("conversa-maio", "Na Sala da Diretora · Maio", pag("conversa-maio", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="flex:none;">Na Sala da Diretora · Maio</div>
    <div class="h1" style="font-size:8mm; margin-bottom:4.5mm; flex:none;">o mês que celebra</div>
    <div style="display:flex; gap:6mm; flex:none; margin-bottom:3.5mm;">
      <div style="flex:1.35;">
        <p class="corpo" style="margin-bottom:3mm;">Diretora, maio é um dos meses mais emocionantes do calendário escolar — e um dos mais exigentes.</p>
        <p class="corpo" style="margin-bottom:3mm;">A festa das mães mobiliza a escola inteira: ensaios, lembrancinhas, decoração, logística... e, no meio de tudo isso, é fácil esquecer de também se incluir na celebração.</p>
        <p class="corpo-medium" style="color:var(--framboesa);">Você também é mãe, filha, ou alguém que ama — não se esqueça de se incluir nesta celebração.</p>
      </div>
      <div style="flex:1; background:var(--areia); border-radius:2.5mm; padding:4mm 3.6mm; display:flex; align-items:center;">
        <p class="corpo-medium" style="color:var(--framboesa); font-size:4mm; text-align:center;">Celebrar o vínculo entre família e escola é também celebrar o seu trabalho.</p>
      </div>
    </div>
    <p class="corpo-medium" style="color:var(--framboesa); margin-bottom:3.5mm; flex:none;">Neste mês, organize a celebração sem se perder dela.</p>
    <div style="display:flex; gap:7mm; flex:1; min-height:0; margin-bottom:3mm;">
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="min-height:11.5mm; margin-bottom:1.2mm;">Como você está se sentindo neste mês de tantas emoções?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="min-height:11.5mm; margin-bottom:1.2mm;">O que a festa das mães representa para a cultura da sua escola?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
    </div>
    <p style="background:var(--rosa-cha); color:var(--framboesa); border-radius:2.5mm; padding:4.5mm 5mm; font-family:'Montserrat',sans-serif; font-weight:700; font-size:5mm; text-align:center; flex:none;">Celebrar o vínculo entre família e escola é também celebrar o seu trabalho.</p>
  </div>
`, "pagina com-chrome", 4, "gestao"));

add("ferramenta-maio", "Checklist da festa das mães", pag("ferramenta-maio", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="margin-bottom:1.4mm; flex:none;">checklist da festa das mães</div>
    <p class="corpo" style="margin-bottom:2mm; font-size:3.4mm; flex:none;">Utilize este checklist para organizar a celebração do Dia das Mães com leveza e cuidado.</p>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0 6mm; flex:1; min-height:0;">
      <div>
        ${quadroChecklist("var(--rosa-cha)", "Planejamento do evento", ["Definir data, horário e formato da celebração.", "Reservar ou organizar o espaço do evento.", "Definir o tema e a estética da decoração.", "Elaborar o cronograma do dia."])}
        ${quadroChecklist("var(--pessego)", "Produção pedagógica", ["Planejar a atividade ou apresentação das turmas.", "Preparar as lembrancinhas com as crianças.", "Ensaiar com tempo e sem pressão.", "Envolver as famílias que não puderem comparecer."])}
        ${quadroChecklist("var(--areia)", "Comunicação com as famílias", ["Enviar o convite com antecedência.", "Confirmar presença das famílias.", "Orientar sobre horários e logística de chegada.", "Agradecer a presença após o evento."])}
      </div>
      <div style="display:flex; flex-direction:column;">
        ${quadroChecklist("var(--branco)", "Logística e estrutura", ["Organizar a decoração do espaço.", "Providenciar materiais e lembrancinhas.", "Planejar o cafezinho ou lanche de confraternização.", "Definir responsáveis por cada etapa do evento."])}
        ${quadroChecklist("var(--rosa-cha)", "Depois da festa", ["Agradecer à equipe pelo empenho.", "Registrar fotos e momentos especiais.", "Coletar feedback das famílias.", "Celebrar o resultado com a equipe."])}
        <div style="flex:1; min-height:0; display:flex; flex-direction:column;">
          <p class="corpo-medium" style="margin-bottom:1mm;">O que ainda precisa de atenção?</p>
          <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1].map(() => campo("display:block; width:100%;")).join("")}</div>
        </div>
      </div>
    </div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Uma festa bem planejada não sobrecarrega. Ela aproxima.</p>
  </div>
`, "pagina com-chrome", 4, "gestao"));

add("calendario-maio", "Calendário de maio", pag("calendario-maio", calendarioMes(ANO, 4), "pagina com-chrome", 4, "gestao"));

add("meus-numeros-maio", "Meus números, minhas decisões", painelMensal("Maio"));

// cinco semanas completas de maio (Dia das Mães em 09/05; Corpus Christi em 27/05; a última cruza para junho)
const SEMANAS_MAIO = [3, 10, 17, 24, 31];
SEMANAS_MAIO.forEach((dia, i) => {
  const provocacoes = ["Como você está se preparando, emocionalmente, para este mês?", "O que a festa das mães revelou sobre a cultura da sua escola?", "Você tem comemorado também as suas próprias conquistas?", "Um feriado no meio da semana — o que você fez com esse tempo?", "O que você quer levar deste mês para o próximo?"];
  const idAnterior = i === 0 ? "semana-2027-04-26-esq" : `semana-${ymd(new Date(2027, 4, SEMANAS_MAIO[i - 1]))}-esq`;
  const idProximo = i === SEMANAS_MAIO.length - 1 ? "semana-2027-06-07-esq" : `semana-${ymd(new Date(2027, 4, SEMANAS_MAIO[i + 1]))}-esq`;
  const r = semanalAltA(new Date(2027, 4, dia), provocacoes[i], 4, idAnterior, idProximo);
  addDupla(r.ids, [r.titulo + " (1/2)", r.titulo + " (2/2)"], r.html);
});

add("fechamento-maio-a", "Fechamento de maio (1/2)", fechamentoMesA("Maio", 4));
add("fechamento-maio-b", "Fechamento de maio (2/2)", fechamentoMesB("Junho", 4));
add("preparacao-junho", "Preparação de junho", preparacaoProximoMes("Junho", 4));

// ============================================================
// PARTE 8 — JUNHO (completo)
// ============================================================

add("capa-junho", "Capa de junho", capaMes("Junho", "tempo de festejar", "A alegria também educa — e uma festa bem planejada ensina sobre cultura, comunidade e pertencimento.", 5));

add("conversa-junho", "Na Sala da Diretora · Junho", pag("conversa-junho", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="flex:none;">Na Sala da Diretora · Junho</div>
    <div class="h1" style="font-size:8mm; margin-bottom:4.5mm; flex:none;">a festa que une</div>
    <div style="display:flex; gap:6mm; flex:none; margin-bottom:3.5mm;">
      <div style="flex:1.35;">
        <p class="corpo" style="margin-bottom:3mm;">Diretora, junho traz uma das tradições mais queridas da escola brasileira: a festa junina.</p>
        <p class="corpo" style="margin-bottom:3mm;">Quadrilhas, comidas típicas, decoração caprichada — tudo isso exige organização, mas também é uma oportunidade enorme de fortalecer o senso de comunidade entre famílias, equipe e crianças.</p>
        <p class="corpo-medium" style="color:var(--framboesa);">Festejar também é uma forma de cuidar da cultura da sua escola.</p>
      </div>
      <div style="flex:1; background:var(--pessego); border-radius:2.5mm; padding:4mm 3.6mm; display:flex; align-items:center;">
        <p class="corpo-medium" style="color:var(--framboesa); font-size:4mm; text-align:center;">Uma festa bem planejada não sobrecarrega — ela aproxima.</p>
      </div>
    </div>
    <p class="corpo-medium" style="color:var(--framboesa); margin-bottom:3.5mm; flex:none;">Neste mês, celebre sem perder o controle da logística.</p>
    <div style="display:flex; gap:7mm; flex:1; min-height:0; margin-bottom:3mm;">
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="min-height:11.5mm; margin-bottom:1.2mm;">O que esta festa pode ensinar às crianças sobre cultura e comunidade?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="min-height:11.5mm; margin-bottom:1.2mm;">Como posso dividir melhor as responsabilidades da organização?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
    </div>
    <p style="background:var(--rosa-cha); color:var(--framboesa); border-radius:2.5mm; padding:4.5mm 5mm; font-family:'Montserrat',sans-serif; font-weight:700; font-size:5mm; text-align:center; flex:none;">Festejar também é uma forma de cuidar da cultura da sua escola.</p>
  </div>
`, "pagina com-chrome", 5, "gestao"));

add("ferramenta-junho", "Checklist da festa junina", pag("ferramenta-junho", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="margin-bottom:1.4mm; flex:none;">checklist da festa junina</div>
    <p class="corpo" style="margin-bottom:2mm; font-size:3.4mm; flex:none;">Utilize este checklist para planejar uma festa junina alegre, segura e bem organizada.</p>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0 6mm; flex:1; min-height:0;">
      <div>
        ${quadroChecklist("var(--rosa-cha)", "Planejamento geral", ["Definir data, tema e formato da festa.", "Montar o cronograma de preparação.", "Definir orçamento e fontes de arrecadação.", "Formar uma comissão organizadora."])}
        ${quadroChecklist("var(--pessego)", "Produção pedagógica", ["Planejar atividades culturais com as turmas.", "Ensaiar apresentações ou quadrilha infantil.", "Trabalhar o tema junino em sala de forma lúdica.", "Envolver as crianças na decoração."])}
        ${quadroChecklist("var(--areia)", "Comunicação com as famílias", ["Enviar o convite e as orientações do evento.", "Organizar a lista de contribuições (comidas, materiais).", "Confirmar presença e ajudas voluntárias.", "Agradecer o envolvimento das famílias."])}
      </div>
      <div style="display:flex; flex-direction:column;">
        ${quadroChecklist("var(--branco)", "Logística e estrutura", ["Organizar decoração e ambientação.", "Planejar a praça de alimentação.", "Providenciar materiais e brindes.", "Definir escalas de apoio da equipe no dia."])}
        ${quadroChecklist("var(--rosa-cha)", "Segurança e organização do dia", ["Definir fluxo de entrada e saída.", "Organizar sinalização e acessibilidade.", "Alinhar protocolos de segurança com a equipe.", "Preparar um plano B para imprevistos (chuva, etc.)."])}
        <div style="flex:1; min-height:0; display:flex; flex-direction:column;">
          <p class="corpo-medium" style="margin-bottom:1mm;">O que ainda precisa de atenção?</p>
          <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1].map(() => campo("display:block; width:100%;")).join("")}</div>
        </div>
      </div>
    </div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Uma festa que celebra a cultura também fortalece o pertencimento.</p>
  </div>
`, "pagina com-chrome", 5, "gestao"));

add("calendario-junho", "Calendário de junho", pag("calendario-junho", calendarioMes(ANO, 5), "pagina com-chrome", 5, "gestao"));

add("meus-numeros-junho", "Meus números, minhas decisões", painelMensal("Junho"));

// quatro semanas completas de junho (a última cruza para julho)
const SEMANAS_JUNHO = [7, 14, 21, 28];
SEMANAS_JUNHO.forEach((dia, i) => {
  const provocacoes = ["O que você quer que as crianças sintam nesta festa?", "Como está a divisão de tarefas da organização?", "Você reservou um momento para aproveitar a festa, e não só organizá-la?", "O que fica de aprendizado desta festa para o próximo ano?"];
  const idAnterior = i === 0 ? "semana-2027-05-31-esq" : `semana-${ymd(new Date(2027, 5, SEMANAS_JUNHO[i - 1]))}-esq`;
  const idProximo = i === SEMANAS_JUNHO.length - 1 ? "semana-2027-07-05-esq" : `semana-${ymd(new Date(2027, 5, SEMANAS_JUNHO[i + 1]))}-esq`;
  const r = semanalAltA(new Date(2027, 5, dia), provocacoes[i], 5, idAnterior, idProximo);
  addDupla(r.ids, [r.titulo + " (1/2)", r.titulo + " (2/2)"], r.html);
});

add("fechamento-junho-a", "Fechamento de junho (1/2)", fechamentoMesA("Junho", 5));
add("fechamento-junho-b", "Fechamento de junho (2/2)", fechamentoMesB("Julho", 5));
add("preparacao-julho", "Preparação de julho", preparacaoProximoMes("Julho", 5));

// ============================================================
// PARTE 9 — JULHO (completo)
// ============================================================

add("capa-julho", "Capa de julho", capaMes("Julho", "tempo de pausar", "Parar não é desistir. É reunir forças para a segunda metade do caminho.", 6));

add("conversa-julho", "Na Sala da Diretora · Julho", pag("conversa-julho", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="flex:none;">Na Sala da Diretora · Julho</div>
    <div class="h1" style="font-size:8mm; margin-bottom:4.5mm; flex:none;">a pausa que prepara</div>
    <div style="display:flex; gap:6mm; flex:none; margin-bottom:3.5mm;">
      <div style="flex:1.35;">
        <p class="corpo" style="margin-bottom:3mm;">Diretora, julho marca o meio do ano — e, para muitas escolas, o recesso escolar.</p>
        <p class="corpo" style="margin-bottom:3mm;">É tempo de olhar para trás com honestidade: o que funcionou no primeiro semestre, o que não funcionou, e o que precisa mudar na volta.</p>
        <p class="corpo-medium" style="color:var(--framboesa);">Um bom segundo semestre começa com um bom encerramento do primeiro.</p>
      </div>
      <div style="flex:1; background:var(--areia); border-radius:2.5mm; padding:4mm 3.6mm; display:flex; align-items:center;">
        <p class="corpo-medium" style="color:var(--framboesa); font-size:4mm; text-align:center;">O descanso da equipe também faz parte do planejamento do ano.</p>
      </div>
    </div>
    <p class="corpo-medium" style="color:var(--framboesa); margin-bottom:3.5mm; flex:none;">Neste mês, use a pausa para pensar — não apenas para descansar (embora isso também importe).</p>
    <div style="display:flex; gap:7mm; flex:1; min-height:0; margin-bottom:3mm;">
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="min-height:11.5mm; margin-bottom:1.2mm;">O que o primeiro semestre me ensinou sobre minha gestão?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="min-height:11.5mm; margin-bottom:1.2mm;">O que preciso fazer diferente no segundo semestre?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
    </div>
    <p style="background:var(--rosa-cha); color:var(--framboesa); border-radius:2.5mm; padding:4.5mm 5mm; font-family:'Montserrat',sans-serif; font-weight:700; font-size:5mm; text-align:center; flex:none;">Um bom segundo semestre começa com um bom encerramento do primeiro.</p>
  </div>
`, "pagina com-chrome", 6, "gestao"));

add("ferramenta-julho", "Checklist de fechamento do primeiro semestre", pag("ferramenta-julho", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="margin-bottom:1.4mm; flex:none;">checklist de fechamento do primeiro semestre</div>
    <p class="corpo" style="margin-bottom:2mm; font-size:3.4mm; flex:none;">Utilize este checklist para avaliar o semestre que termina e preparar o que vem a seguir.</p>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0 6mm; flex:1; min-height:0;">
      <div>
        ${quadroChecklist("var(--rosa-cha)", "Avaliação pedagógica", ["Consolidar os registros de desenvolvimento do semestre.", "Avaliar o cumprimento do planejamento pedagógico.", "Identificar os principais avanços das turmas.", "Definir prioridades pedagógicas para o 2º semestre."])}
        ${quadroChecklist("var(--pessego)", "Avaliação financeira", ["Fechar o balanço financeiro do semestre.", "Revisar a taxa de inadimplência acumulada.", "Avaliar o cumprimento das metas de matrícula.", "Ajustar a previsão orçamentária do 2º semestre."])}
        ${quadroChecklist("var(--areia)", "Gestão de pessoas", ["Avaliar o desempenho e o bem-estar da equipe.", "Planejar a formação de férias.", "Organizar escalas e folgas do recesso.", "Reconhecer publicamente o esforço do semestre."])}
      </div>
      <div style="display:flex; flex-direction:column;">
        ${quadroChecklist("var(--branco)", "Estrutura física", ["Planejar manutenções que exigem a escola vazia.", "Avaliar necessidades de reforma ou pintura.", "Organizar a limpeza profunda dos ambientes.", "Revisar o inventário de materiais e equipamentos."])}
        ${quadroChecklist("var(--rosa-cha)", "Planejamento do 2º semestre", ["Revisar o calendário escolar do semestre.", "Definir as prioridades de gestão até dezembro.", "Planejar as ações de marketing e captação.", "Reservar tempo para o seu próprio descanso."])}
        <div style="flex:1; min-height:0; display:flex; flex-direction:column;">
          <p class="corpo-medium" style="margin-bottom:1mm;">O que ainda precisa de atenção?</p>
          <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1].map(() => campo("display:block; width:100%;")).join("")}</div>
        </div>
      </div>
    </div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Encerrar bem um ciclo é também uma forma de liderar.</p>
  </div>
`, "pagina com-chrome", 6, "gestao"));

add("calendario-julho", "Calendário de julho", pag("calendario-julho", calendarioMes(ANO, 6), "pagina com-chrome", 6, "gestao"));

add("meus-numeros-julho", "Meus números, minhas decisões", painelMensal("Julho"));

// quatro semanas completas de julho (a última cruza para agosto)
const SEMANAS_JULHO = [5, 12, 19, 26];
SEMANAS_JULHO.forEach((dia, i) => {
  const provocacoes = ["O que você faria diferente se pudesse recomeçar o semestre?", "Durante o recesso, o que você está priorizando: descanso ou produtividade?", "O que você quer deixar para trás ao entrar no segundo semestre?", "Qual é a sua intenção para os próximos seis meses?"];
  const idAnterior = i === 0 ? "semana-2027-06-28-esq" : `semana-${ymd(new Date(2027, 6, SEMANAS_JULHO[i - 1]))}-esq`;
  const idProximo = i === SEMANAS_JULHO.length - 1 ? "semana-2027-08-02-esq" : `semana-${ymd(new Date(2027, 6, SEMANAS_JULHO[i + 1]))}-esq`;
  const r = semanalAltA(new Date(2027, 6, dia), provocacoes[i], 6, idAnterior, idProximo);
  addDupla(r.ids, [r.titulo + " (1/2)", r.titulo + " (2/2)"], r.html);
});

add("fechamento-julho-a", "Fechamento de julho (1/2)", fechamentoMesA("Julho", 6));
add("fechamento-julho-b", "Fechamento de julho (2/2)", fechamentoMesB("Agosto", 6));
add("preparacao-agosto", "Preparação de agosto", preparacaoProximoMes("Agosto", 6));

// ============================================================
// PARTE 10 — AGOSTO (completo)
// ============================================================

add("capa-agosto", "Capa de agosto", capaMes("Agosto", "tempo de retomar", "Retomar com leveza é mais eficiente do que recomeçar com pressa.", 7));

add("conversa-agosto", "Na Sala da Diretora · Agosto", pag("conversa-agosto", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="flex:none;">Na Sala da Diretora · Agosto</div>
    <div class="h1" style="font-size:8mm; margin-bottom:4.5mm; flex:none;">retomar com leveza</div>
    <div style="display:flex; gap:6mm; flex:none; margin-bottom:3.5mm;">
      <div style="flex:1.35;">
        <p class="corpo" style="margin-bottom:3mm;">Diretora, depois do recesso, agosto pede um reinício suave.</p>
        <p class="corpo" style="margin-bottom:3mm;">As crianças (e a equipe) precisam de alguns dias para se readaptar à rotina — e isso é normal, mesmo depois de poucas semanas de pausa.</p>
        <p class="corpo-medium" style="color:var(--framboesa);">Agosto também traz o Dia dos Pais, uma nova oportunidade de fortalecer os vínculos entre família e escola.</p>
      </div>
      <div style="flex:1; background:var(--pessego); border-radius:2.5mm; padding:4mm 3.6mm; display:flex; align-items:center;">
        <p class="corpo-medium" style="color:var(--framboesa); font-size:4mm; text-align:center;">Retomar não precisa ser abrupto. Pode ser, aos poucos, com acolhimento.</p>
      </div>
    </div>
    <p class="corpo-medium" style="color:var(--framboesa); margin-bottom:3.5mm; flex:none;">Neste mês, equilibre a retomada da rotina com a celebração dos pais.</p>
    <div style="display:flex; gap:7mm; flex:1; min-height:0; margin-bottom:3mm;">
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="min-height:11.5mm; margin-bottom:1.2mm;">Como a equipe está retomando o ritmo depois do recesso?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="min-height:11.5mm; margin-bottom:1.2mm;">O que aprendi no recesso que quero aplicar agora?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
    </div>
    <p style="background:var(--rosa-cha); color:var(--framboesa); border-radius:2.5mm; padding:4.5mm 5mm; font-family:'Montserrat',sans-serif; font-weight:700; font-size:5mm; text-align:center; flex:none;">Cada reinício é também uma oportunidade de fazer diferente.</p>
  </div>
`, "pagina com-chrome", 7, "gestao"));

add("ferramenta-agosto", "Checklist da retomada e do Dia dos Pais", pag("ferramenta-agosto", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="margin-bottom:1.4mm; flex:none;">checklist da retomada e do dia dos pais</div>
    <p class="corpo" style="margin-bottom:2mm; font-size:3.4mm; flex:none;">Utilize este checklist para organizar a retomada da rotina e a celebração do Dia dos Pais.</p>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0 6mm; flex:1; min-height:0;">
      <div>
        ${quadroChecklist("var(--rosa-cha)", "Retomada da rotina", ["Reacolher as crianças após o recesso.", "Retomar os combinados e rotinas com a equipe.", "Observar sinais de dificuldade na retomada.", "Revisar o planejamento do segundo semestre."])}
        ${quadroChecklist("var(--pessego)", "Celebração do Dia dos Pais", ["Definir o formato da celebração.", "Planejar a atividade com as turmas.", "Preparar lembrancinhas ou cartões.", "Envolver os pais que não puderem comparecer."])}
        ${quadroChecklist("var(--areia)", "Comunicação com as famílias", ["Enviar o convite e as orientações.", "Confirmar presença das famílias.", "Compartilhar as novidades do segundo semestre.", "Agradecer o envolvimento de todos."])}
      </div>
      <div style="display:flex; flex-direction:column;">
        ${quadroChecklist("var(--branco)", "Gestão de equipe", ["Reorganizar escalas pós-recesso.", "Alinhar expectativas para o segundo semestre.", "Retomar formações ou capacitações planejadas.", "Reconhecer o esforço da equipe na retomada."])}
        ${quadroChecklist("var(--rosa-cha)", "Estrutura e materiais", ["Conferir manutenções feitas durante o recesso.", "Revisar materiais e reposições necessárias.", "Organizar os ambientes para o retorno.", "Avaliar a necessidade de ajustes de espaço."])}
        <div style="flex:1; min-height:0; display:flex; flex-direction:column;">
          <p class="corpo-medium" style="margin-bottom:1mm;">O que ainda precisa de atenção?</p>
          <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1].map(() => campo("display:block; width:100%;")).join("")}</div>
        </div>
      </div>
    </div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Retomar bem o ritmo é o primeiro passo de um segundo semestre sólido.</p>
  </div>
`, "pagina com-chrome", 7, "gestao"));

add("calendario-agosto", "Calendário de agosto", pag("calendario-agosto", calendarioMes(ANO, 7), "pagina com-chrome", 7, "gestao"));

add("meus-numeros-agosto", "Meus números, minhas decisões", painelMensal("Agosto"));

// cinco semanas completas de agosto (Dia dos Pais em 08/08; a última cruza para setembro)
const SEMANAS_AGOSTO = [2, 9, 16, 23, 30];
SEMANAS_AGOSTO.forEach((dia, i) => {
  const provocacoes = ["Como está sendo a retomada da rotina depois do recesso?", "O que a celebração do Dia dos Pais revelou sobre os vínculos da sua escola?", "Você aplicou algo que aprendeu durante a pausa?", "Como está o ritmo da equipe neste retorno?", "O que ainda precisa de atenção antes de virarmos a página para setembro?"];
  const idAnterior = i === 0 ? "semana-2027-07-26-esq" : `semana-${ymd(new Date(2027, 7, SEMANAS_AGOSTO[i - 1]))}-esq`;
  const idProximo = i === SEMANAS_AGOSTO.length - 1 ? "semana-2027-09-06-esq" : `semana-${ymd(new Date(2027, 7, SEMANAS_AGOSTO[i + 1]))}-esq`;
  const r = semanalAltA(new Date(2027, 7, dia), provocacoes[i], 7, idAnterior, idProximo);
  addDupla(r.ids, [r.titulo + " (1/2)", r.titulo + " (2/2)"], r.html);
});

add("fechamento-agosto-a", "Fechamento de agosto (1/2)", fechamentoMesA("Agosto", 7));
add("fechamento-agosto-b", "Fechamento de agosto (2/2)", fechamentoMesB("Setembro", 7));
add("preparacao-setembro", "Preparação de setembro", preparacaoProximoMes("Setembro", 7));

// ============================================================
// PARTE 11 — SETEMBRO (completo)
// ============================================================

add("capa-setembro", "Capa de setembro", capaMes("Setembro", "tempo de florescer", "Assim como a primavera, o crescimento de uma escola também pede tempo, luz e cuidado constante.", 8));

add("conversa-setembro", "Na Sala da Diretora · Setembro", pag("conversa-setembro", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="flex:none;">Na Sala da Diretora · Setembro</div>
    <div class="h1" style="font-size:8mm; margin-bottom:4.5mm; flex:none;">o que floresce com cuidado</div>
    <div style="display:flex; gap:6mm; flex:none; margin-bottom:3.5mm;">
      <div style="flex:1.35;">
        <p class="corpo" style="margin-bottom:3mm;">Diretora, setembro chega com a primavera e com a Semana da Pátria.</p>
        <p class="corpo" style="margin-bottom:3mm;">É um mês simbólico: tempo de celebrar a identidade brasileira com as crianças, e também de observar o que floresceu na sua escola ao longo do ano.</p>
        <p class="corpo-medium" style="color:var(--framboesa);">O que cresce com cuidado tende a florescer com força.</p>
      </div>
      <div style="flex:1; background:var(--areia); border-radius:2.5mm; padding:4mm 3.6mm; display:flex; align-items:center;">
        <p class="corpo-medium" style="color:var(--framboesa); font-size:4mm; text-align:center;">Toda primavera começa com o que foi plantado em silêncio.</p>
      </div>
    </div>
    <p class="corpo-medium" style="color:var(--framboesa); margin-bottom:3.5mm; flex:none;">Neste mês, celebre a identidade e observe o crescimento.</p>
    <div style="display:flex; gap:7mm; flex:1; min-height:0; margin-bottom:3mm;">
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="min-height:11.5mm; margin-bottom:1.2mm;">O que já floresceu na sua escola desde janeiro?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="min-height:11.5mm; margin-bottom:1.2mm;">Como você quer trabalhar identidade e pertencimento com as crianças?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
    </div>
    <p style="background:var(--rosa-cha); color:var(--framboesa); border-radius:2.5mm; padding:4.5mm 5mm; font-family:'Montserrat',sans-serif; font-weight:700; font-size:5mm; text-align:center; flex:none;">Toda primavera começa com o que foi plantado em silêncio.</p>
  </div>
`, "pagina com-chrome", 8, "gestao"));

add("ferramenta-setembro", "Checklist da Semana da Pátria", pag("ferramenta-setembro", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="margin-bottom:1.4mm; flex:none;">checklist da semana da pátria</div>
    <p class="corpo" style="margin-bottom:2mm; font-size:3.4mm; flex:none;">Utilize este checklist para celebrar a Semana da Pátria e observar o crescimento do bimestre.</p>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0 6mm; flex:1; min-height:0;">
      <div>
        ${quadroChecklist("var(--rosa-cha)", "Planejamento cívico-pedagógico", ["Definir as atividades sobre a Semana da Pátria.", "Planejar uma atividade lúdica sobre identidade brasileira.", "Envolver as turmas de forma adequada à idade.", "Preparar materiais e decoração temática."])}
        ${quadroChecklist("var(--pessego)", "Observação do desenvolvimento", ["Avaliar o crescimento das turmas desde o início do ano.", "Atualizar registros pedagógicos do terceiro bimestre.", "Identificar pontos fortes a celebrar com as famílias.", "Planejar ajustes para o bimestre final."])}
        ${quadroChecklist("var(--areia)", "Comunicação com as famílias", ["Compartilhar os avanços do terceiro bimestre.", "Enviar informações sobre as atividades cívicas.", "Agendar conversas individuais quando necessário.", "Reforçar os combinados para o fim do ano."])}
      </div>
      <div style="display:flex; flex-direction:column;">
        ${quadroChecklist("var(--branco)", "Estrutura e ambientes", ["Renovar a decoração de primavera nos ambientes.", "Avaliar a necessidade de reposição de plantas ou jardim.", "Revisar a manutenção dos espaços externos.", "Planejar atividades ao ar livre."])}
        ${quadroChecklist("var(--rosa-cha)", "Planejamento do bimestre final", ["Revisar as metas pedagógicas até dezembro.", "Planejar os eventos de encerramento do ano.", "Alinhar o calendário com a coordenação.", "Reservar tempo para o planejamento financeiro de fim de ano."])}
        <div style="flex:1; min-height:0; display:flex; flex-direction:column;">
          <p class="corpo-medium" style="margin-bottom:1mm;">O que ainda precisa de atenção?</p>
          <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1].map(() => campo("display:block; width:100%;")).join("")}</div>
        </div>
      </div>
    </div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Celebrar a identidade também é celebrar a trajetória construída até aqui.</p>
  </div>
`, "pagina com-chrome", 8, "gestao"));

add("calendario-setembro", "Calendário de setembro", pag("calendario-setembro", calendarioMes(ANO, 8), "pagina com-chrome", 8, "gestao"));

add("meus-numeros-setembro", "Meus números, minhas decisões", painelMensal("Setembro"));

// quatro semanas completas de setembro (Independência em 07/09; a última cruza para outubro)
const SEMANAS_SETEMBRO = [6, 13, 20, 27];
SEMANAS_SETEMBRO.forEach((dia, i) => {
  const provocacoes = ["O que a identidade da sua escola representa para as famílias?", "O que já floresceu neste ano que você não esperava?", "Como está o equilíbrio entre rotina e leveza neste momento do ano?", "O que você quer priorizar no bimestre final?"];
  const idAnterior = i === 0 ? "semana-2027-08-30-esq" : `semana-${ymd(new Date(2027, 8, SEMANAS_SETEMBRO[i - 1]))}-esq`;
  const idProximo = i === SEMANAS_SETEMBRO.length - 1 ? "semana-2027-10-04-esq" : `semana-${ymd(new Date(2027, 8, SEMANAS_SETEMBRO[i + 1]))}-esq`;
  const r = semanalAltA(new Date(2027, 8, dia), provocacoes[i], 8, idAnterior, idProximo);
  addDupla(r.ids, [r.titulo + " (1/2)", r.titulo + " (2/2)"], r.html);
});

add("fechamento-setembro-a", "Fechamento de setembro (1/2)", fechamentoMesA("Setembro", 8));
add("fechamento-setembro-b", "Fechamento de setembro (2/2)", fechamentoMesB("Outubro", 8));
add("preparacao-outubro", "Preparação de outubro", preparacaoProximoMes("Outubro", 8));

// ============================================================
// PARTE 12 — OUTUBRO (completo)
// ============================================================

add("capa-outubro", "Capa de outubro", capaMes("Outubro", "tempo de brincar", "Quem valoriza o brincar entende que ali também se aprende e se cresce.", 9));

add("conversa-outubro", "Na Sala da Diretora · Outubro", pag("conversa-outubro", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="flex:none;">Na Sala da Diretora · Outubro</div>
    <div class="h1" style="font-size:8mm; margin-bottom:4.5mm; flex:none;">o mês das crianças</div>
    <div style="display:flex; gap:6mm; flex:none; margin-bottom:3.5mm;">
      <div style="flex:1.35;">
        <p class="corpo" style="margin-bottom:3mm;">Diretora, outubro é, talvez, o mês mais aguardado do calendário infantil: o Dia das Crianças.</p>
        <p class="corpo" style="margin-bottom:3mm;">Mas é também o mês do Dia do Professor — e nenhuma festa das crianças acontece sem uma equipe dedicada por trás dela.</p>
        <p class="corpo-medium" style="color:var(--framboesa);">Uma escola que celebra o brincar também celebra a infância.</p>
      </div>
      <div style="flex:1; background:var(--pessego); border-radius:2.5mm; padding:4mm 3.6mm; display:flex; align-items:center;">
        <p class="corpo-medium" style="color:var(--framboesa); font-size:4mm; text-align:center;">Brincar é a forma mais séria de uma criança aprender sobre o mundo.</p>
      </div>
    </div>
    <p class="corpo-medium" style="color:var(--framboesa); margin-bottom:3.5mm; flex:none;">Neste mês, celebre as crianças sem esquecer de celebrar quem cuida delas.</p>
    <div style="display:flex; gap:7mm; flex:1; min-height:0; margin-bottom:3mm;">
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="min-height:11.5mm; margin-bottom:1.2mm;">O que você quer que as crianças sintam no Dia delas?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="min-height:11.5mm; margin-bottom:1.2mm;">Como você pode valorizar sua equipe no Dia do Professor?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
    </div>
    <p style="background:var(--rosa-cha); color:var(--framboesa); border-radius:2.5mm; padding:4.5mm 5mm; font-family:'Montserrat',sans-serif; font-weight:700; font-size:5mm; text-align:center; flex:none;">Uma escola que celebra o brincar também celebra a infância.</p>
  </div>
`, "pagina com-chrome", 9, "gestao"));

add("ferramenta-outubro", "Checklist do Dia das Crianças e do Professor", pag("ferramenta-outubro", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="margin-bottom:1.4mm; flex:none;">checklist do dia das crianças e do professor</div>
    <p class="corpo" style="margin-bottom:2mm; font-size:3.4mm; flex:none;">Utilize este checklist para celebrar as crianças e valorizar quem cuida delas todos os dias.</p>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0 6mm; flex:1; min-height:0;">
      <div>
        ${quadroChecklist("var(--rosa-cha)", "Celebração do Dia das Crianças", ["Definir o tema e o formato da celebração.", "Planejar brincadeiras e atividades lúdicas.", "Providenciar lembrancinhas ou guloseimas.", "Organizar a decoração e ambientação do dia."])}
        ${quadroChecklist("var(--pessego)", "Valorização da equipe (Dia do Professor)", ["Planejar um gesto de reconhecimento para a equipe.", "Organizar um momento de confraternização.", "Preparar mensagens ou lembrancinhas individuais.", "Reservar um tempo para agradecer pessoalmente."])}
        ${quadroChecklist("var(--areia)", "Comunicação com as famílias", ["Enviar o convite e as orientações do evento.", "Organizar contribuições, se houver.", "Compartilhar fotos e registros do dia.", "Agradecer o envolvimento das famílias."])}
      </div>
      <div style="display:flex; flex-direction:column;">
        ${quadroChecklist("var(--branco)", "Logística e estrutura", ["Organizar brinquedos e materiais necessários.", "Planejar o espaço para as brincadeiras.", "Definir escalas de apoio da equipe no dia.", "Preparar um plano B para imprevistos."])}
        ${quadroChecklist("var(--rosa-cha)", "Segurança", ["Revisar a segurança dos brinquedos e espaços.", "Organizar o fluxo de entrada e saída, se houver famílias.", "Alinhar protocolos com a equipe.", "Conferir a sinalização dos ambientes."])}
        <div style="flex:1; min-height:0; display:flex; flex-direction:column;">
          <p class="corpo-medium" style="margin-bottom:1mm;">O que ainda precisa de atenção?</p>
          <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1].map(() => campo("display:block; width:100%;")).join("")}</div>
        </div>
      </div>
    </div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Celebrar a infância é lembrar por que escolhemos esta profissão.</p>
  </div>
`, "pagina com-chrome", 9, "gestao"));

add("calendario-outubro", "Calendário de outubro", pag("calendario-outubro", calendarioMes(ANO, 9), "pagina com-chrome", 9, "gestao"));

add("meus-numeros-outubro", "Meus números, minhas decisões", painelMensal("Outubro"));

// quatro semanas completas de outubro (N. Sra. Aparecida/Crianças em 12/10; Professor em 15/10; nenhuma cruza para novembro)
const SEMANAS_OUTUBRO = [4, 11, 18, 25];
SEMANAS_OUTUBRO.forEach((dia, i) => {
  const provocacoes = ["O que a infância te ensina todos os dias, mesmo sendo você a adulta no comando?", "Como foi celebrar as crianças — e ser celebrada como educadora?", "O que você observou nas crianças depois da festa?", "O que você quer consolidar neste bimestre final?"];
  const idAnterior = i === 0 ? "semana-2027-09-27-esq" : `semana-${ymd(new Date(2027, 9, SEMANAS_OUTUBRO[i - 1]))}-esq`;
  const idProximo = i === SEMANAS_OUTUBRO.length - 1 ? "semana-2027-11-01-esq" : `semana-${ymd(new Date(2027, 9, SEMANAS_OUTUBRO[i + 1]))}-esq`;
  const r = semanalAltA(new Date(2027, 9, dia), provocacoes[i], 9, idAnterior, idProximo);
  addDupla(r.ids, [r.titulo + " (1/2)", r.titulo + " (2/2)"], r.html);
});

add("fechamento-outubro-a", "Fechamento de outubro (1/2)", fechamentoMesA("Outubro", 9));
add("fechamento-outubro-b", "Fechamento de outubro (2/2)", fechamentoMesB("Novembro", 9));
add("preparacao-novembro", "Preparação de novembro", preparacaoProximoMes("Novembro", 9));

// ============================================================
// PARTE 13 — NOVEMBRO (completo)
// ============================================================

add("capa-novembro", "Capa de novembro", capaMes("Novembro", "tempo de respeitar", "Uma escola que ensina a respeitar as diferenças forma crianças que constroem um mundo mais justo.", 10));

add("conversa-novembro", "Na Sala da Diretora · Novembro", pag("conversa-novembro", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="flex:none;">Na Sala da Diretora · Novembro</div>
    <div class="h1" style="font-size:8mm; margin-bottom:4.5mm; flex:none;">educar para o respeito</div>
    <div style="display:flex; gap:6mm; flex:none; margin-bottom:3.5mm;">
      <div style="flex:1.35;">
        <p class="corpo" style="margin-bottom:3mm;">Diretora, novembro traz o Dia da Consciência Negra, uma data que convida à reflexão sobre representatividade, diversidade e antirracismo na educação infantil.</p>
        <p class="corpo" style="margin-bottom:3mm;">É também o mês em que começamos a planejar o encerramento do ano letivo — com tudo o que isso envolve, emocional e logisticamente.</p>
        <p class="corpo-medium" style="color:var(--framboesa);">Respeitar as diferenças é um dos ensinamentos mais importantes que uma escola pode oferecer.</p>
      </div>
      <div style="flex:1; background:var(--areia); border-radius:2.5mm; padding:4mm 3.6mm; display:flex; align-items:center;">
        <p class="corpo-medium" style="color:var(--framboesa); font-size:4mm; text-align:center;">Ensinar sobre diversidade desde cedo é construir, agora, o mundo que queremos para amanhã.</p>
      </div>
    </div>
    <p class="corpo-medium" style="color:var(--framboesa); margin-bottom:3.5mm; flex:none;">Neste mês, una a reflexão sobre diversidade aos preparativos do fim de ano.</p>
    <div style="display:flex; gap:7mm; flex:1; min-height:0; margin-bottom:3mm;">
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="min-height:11.5mm; margin-bottom:1.2mm;">Como minha escola trabalha a diversidade no dia a dia?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="min-height:11.5mm; margin-bottom:1.2mm;">O que preciso planejar agora para o encerramento do ano letivo?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
    </div>
    <p style="background:var(--rosa-cha); color:var(--framboesa); border-radius:2.5mm; padding:4.5mm 5mm; font-family:'Montserrat',sans-serif; font-weight:700; font-size:5mm; text-align:center; flex:none;">Respeitar as diferenças é um dos ensinamentos mais importantes que uma escola pode oferecer.</p>
  </div>
`, "pagina com-chrome", 10, "gestao"));

add("ferramenta-novembro", "Checklist da Consciência Negra e do encerramento", pag("ferramenta-novembro", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="margin-bottom:1.4mm; flex:none;">checklist da consciência negra e do encerramento</div>
    <p class="corpo" style="margin-bottom:2mm; font-size:3.4mm; flex:none;">Utilize este checklist para trabalhar a diversidade e começar a planejar o fim do ano.</p>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0 6mm; flex:1; min-height:0;">
      <div>
        ${quadroChecklist("var(--rosa-cha)", "Educação para a diversidade", ["Planejar atividades sobre a Consciência Negra adequadas à idade.", "Revisar a representatividade nos materiais e livros usados.", "Conversar com a equipe sobre práticas antirracistas.", "Envolver as famílias na reflexão, se apropriado."])}
        ${quadroChecklist("var(--pessego)", "Planejamento do encerramento", ["Definir a data e o formato da festa de encerramento.", "Organizar a comissão responsável pelo evento.", "Planejar apresentações ou atividades das turmas.", "Definir o orçamento do evento."])}
        ${quadroChecklist("var(--areia)", "Comunicação com as famílias", ["Enviar um aviso antecipado sobre o encerramento.", "Compartilhar as reflexões trabalhadas sobre diversidade.", "Organizar a logística de convites e confirmações.", "Preparar a comunicação de fim de ano."])}
      </div>
      <div style="display:flex; flex-direction:column;">
        ${quadroChecklist("var(--branco)", "Avaliação pedagógica", ["Consolidar os registros do quarto bimestre.", "Avaliar o desenvolvimento anual de cada criança.", "Preparar os relatórios finais.", "Planejar as conversas de encerramento com as famílias."])}
        ${quadroChecklist("var(--rosa-cha)", "Gestão de pessoas", ["Avaliar o desempenho da equipe no ano.", "Planejar o reconhecimento de fim de ano.", "Organizar escalas para o período de festas.", "Iniciar o planejamento de contratações para o próximo ano, se necessário."])}
        <div style="flex:1; min-height:0; display:flex; flex-direction:column;">
          <p class="corpo-medium" style="margin-bottom:1mm;">O que ainda precisa de atenção?</p>
          <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1].map(() => campo("display:block; width:100%;")).join("")}</div>
        </div>
      </div>
    </div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Encerrar bem um ano começa com planejamento — e com respeito.</p>
  </div>
`, "pagina com-chrome", 10, "gestao"));

add("calendario-novembro", "Calendário de novembro", pag("calendario-novembro", calendarioMes(ANO, 10), "pagina com-chrome", 10, "gestao"));

add("meus-numeros-novembro", "Meus números, minhas decisões", painelMensal("Novembro"));

// cinco semanas completas de novembro (Finados em 02/11; Proclamação em 15/11; Consciência Negra em 20/11; a última cruza para dezembro)
const SEMANAS_NOVEMBRO = [1, 8, 15, 22, 29];
SEMANAS_NOVEMBRO.forEach((dia, i) => {
  const provocacoes = ["Como sua escola trabalha o tema da diversidade no dia a dia?", "O que você já planejou para o encerramento do ano?", "O que esta semana te fez refletir sobre representatividade e respeito?", "O que ainda falta para o encerramento do ano estar pronto?", "Como você está se sentindo com a proximidade do fim do ano?"];
  const idAnterior = i === 0 ? "semana-2027-10-25-esq" : `semana-${ymd(new Date(2027, 10, SEMANAS_NOVEMBRO[i - 1]))}-esq`;
  const idProximo = i === SEMANAS_NOVEMBRO.length - 1 ? "semana-2027-12-06-esq" : `semana-${ymd(new Date(2027, 10, SEMANAS_NOVEMBRO[i + 1]))}-esq`;
  const r = semanalAltA(new Date(2027, 10, dia), provocacoes[i], 10, idAnterior, idProximo);
  addDupla(r.ids, [r.titulo + " (1/2)", r.titulo + " (2/2)"], r.html);
});

add("fechamento-novembro-a", "Fechamento de novembro (1/2)", fechamentoMesA("Novembro", 10));
add("fechamento-novembro-b", "Fechamento de novembro (2/2)", fechamentoMesB("Dezembro", 10));
add("preparacao-dezembro", "Preparação de dezembro", preparacaoProximoMes("Dezembro", 10));

// ============================================================
// PARTE 14 — DEZEMBRO (completo, encerramento da jornada)
// ============================================================

add("capa-dezembro", "Capa de dezembro", capaMes("Dezembro", "tempo de encerrar com gratidão", "Fechar um ciclo com gratidão é o primeiro passo para abrir o próximo com leveza.", 11));

add("conversa-dezembro", "Na Sala da Diretora · Dezembro", pag("conversa-dezembro", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="flex:none;">Na Sala da Diretora · Dezembro</div>
    <div class="h1" style="font-size:8mm; margin-bottom:4.5mm; flex:none;">fechar com gratidão</div>
    <div style="display:flex; gap:6mm; flex:none; margin-bottom:3.5mm;">
      <div style="flex:1.35;">
        <p class="corpo" style="margin-bottom:3mm;">Diretora, chegamos a dezembro — o mês da festa de encerramento, do Natal, e do fechamento de um ciclo inteiro de gestão.</p>
        <p class="corpo" style="margin-bottom:3mm;">É tempo de celebrar tudo o que foi construído, agradecer a cada pessoa que caminhou com você, e também descansar.</p>
        <p class="corpo-medium" style="color:var(--framboesa);">Um ano não se mede apenas pelo que foi alcançado, mas por tudo o que foi vivido no caminho.</p>
      </div>
      <div style="flex:1; background:var(--pessego); border-radius:2.5mm; padding:4mm 3.6mm; display:flex; align-items:center;">
        <p class="corpo-medium" style="color:var(--framboesa); font-size:4mm; text-align:center;">Que a festa de encerramento seja também uma celebração de quem você se tornou como líder.</p>
      </div>
    </div>
    <p class="corpo-medium" style="color:var(--framboesa); margin-bottom:3.5mm; flex:none;">Neste mês, celebre com presença — e permita-se também descansar.</p>
    <div style="display:flex; gap:7mm; flex:1; min-height:0; margin-bottom:3mm;">
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="min-height:11.5mm; margin-bottom:1.2mm;">O que você mais quer celebrar neste encerramento de ano?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
      <div style="flex:1; display:flex; flex-direction:column;"><p class="corpo-medium" style="min-height:11.5mm; margin-bottom:1.2mm;">Como você quer se despedir de 2027 e abrir espaço para 2028?</p>${campo("display:block; width:100%; margin-bottom:1.4mm;")}${campo("display:block; width:100%;")}</div>
    </div>
    <p style="background:var(--rosa-cha); color:var(--framboesa); border-radius:2.5mm; padding:4.5mm 5mm; font-family:'Montserrat',sans-serif; font-weight:700; font-size:5mm; text-align:center; flex:none;">Que a festa de encerramento seja também uma celebração de quem você se tornou como líder.</p>
  </div>
`, "pagina com-chrome", 11, "gestao"));

add("ferramenta-dezembro", "Checklist da festa de encerramento e do Natal", pag("ferramenta-dezembro", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="margin-bottom:1.4mm; flex:none;">checklist da festa de encerramento e do natal</div>
    <p class="corpo" style="margin-bottom:2mm; font-size:3.4mm; flex:none;">Utilize este checklist para fechar o ano com organização, leveza e gratidão.</p>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0 6mm; flex:1; min-height:0;">
      <div>
        ${quadroChecklist("var(--rosa-cha)", "Planejamento do evento", ["Definir data, tema e formato da festa de encerramento.", "Organizar a comissão responsável.", "Planejar apresentações das turmas.", "Definir o orçamento e a logística geral."])}
        ${quadroChecklist("var(--pessego)", "Comunicação com as famílias", ["Enviar o convite com antecedência.", "Confirmar presença e contribuições, se houver.", "Compartilhar os destaques do ano com as famílias.", "Agradecer formalmente o ano de parceria."])}
        ${quadroChecklist("var(--areia)", "Fechamento pedagógico", ["Entregar os relatórios finais de desenvolvimento.", "Organizar os materiais e trabalhos das crianças.", "Planejar as conversas de despedida com as turmas que mudam de fase.", "Arquivar os registros pedagógicos do ano."])}
      </div>
      <div style="display:flex; flex-direction:column;">
        ${quadroChecklist("var(--branco)", "Estrutura e logística", ["Organizar a decoração natalina e de encerramento.", "Planejar o lanche ou confraternização.", "Providenciar lembrancinhas de fim de ano.", "Definir escalas da equipe para o período."])}
        ${quadroChecklist("var(--rosa-cha)", "Fechamento de gestão", ["Consolidar o balanço financeiro do ano.", "Avaliar o cumprimento das metas anuais.", "Reconhecer publicamente a equipe pelo ano.", "Planejar o seu próprio descanso de fim de ano."])}
        <div style="flex:1; min-height:0; display:flex; flex-direction:column;">
          <p class="corpo-medium" style="margin-bottom:1mm;">O que ainda precisa de atenção?</p>
          <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1].map(() => campo("display:block; width:100%;")).join("")}</div>
        </div>
      </div>
    </div>
    <p class="epigrafe" style="margin-top:2mm; flex:none;">Fechar bem um ciclo é um presente que você dá a si mesma.</p>
  </div>
`, "pagina com-chrome", 11, "gestao"));

add("calendario-dezembro", "Calendário de dezembro", pag("calendario-dezembro", calendarioMes(ANO, 11), "pagina com-chrome", 11, "gestao"));

add("meus-numeros-dezembro", "Meus números, minhas decisões", painelMensal("Dezembro"));

// três semanas completas + 1 semana parcial final (27 a 31/12, 5 dias — não cabem mais 7 dias dentro do ano)
const SEMANAS_DEZEMBRO = [6, 13, 20];
SEMANAS_DEZEMBRO.forEach((dia, i) => {
  const provocacoes = ["O que você mais quer celebrar neste fechamento de ano?", "Como está a preparação da festa de encerramento?", "O que o Natal representa para você neste ano específico?"];
  const idAnterior = i === 0 ? "semana-2027-11-29-esq" : `semana-${ymd(new Date(2027, 11, SEMANAS_DEZEMBRO[i - 1]))}-esq`;
  const idProximo = `semana-${ymd(new Date(2027, 11, i === SEMANAS_DEZEMBRO.length - 1 ? 27 : SEMANAS_DEZEMBRO[i + 1]))}-esq`;
  const r = semanalAltA(new Date(2027, 11, dia), provocacoes[i], 11, idAnterior, idProximo);
  addDupla(r.ids, [r.titulo + " (1/2)", r.titulo + " (2/2)"], r.html);
});
(function () {
  const r = semanaParcialFinal(
    [new Date(2027, 11, 27), new Date(2027, 11, 28), new Date(2027, 11, 29), new Date(2027, 11, 30), new Date(2027, 11, 31)],
    "O que você quer deixar para trás, e o que quer levar para 2028?",
    11, "semana-2027-12-20-esq"
  );
  addDupla(r.ids, [r.titulo + " (1/2)", r.titulo + " (2/2)"], r.html);
})();

add("fechamento-dezembro-a", "Fechamento de dezembro (1/2)", fechamentoMesA("Dezembro", 11));
add("fechamento-dezembro-b", "Fechamento de dezembro (2/2)", fechamentoMesB("2028", 11));

// última página — à mulher que chega a 2028 (substitui a "preparação do mês seguinte";
// não há mês seguinte neste planner, é o encerramento da jornada, não da gestão)
add("carta-2028", "À mulher que chega a 2028", pag("carta-2028", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="flex:none;">Antes de um novo ciclo</div>
    <div class="titulo-secao" style="margin-bottom:3.5mm; flex:none;">à mulher que chega a 2028</div>
    <p class="corpo" style="margin-bottom:2.2mm; flex:none;">Querida eu do futuro,</p>
    <p class="corpo" style="margin-bottom:2.2mm; flex:none;">Ao longo deste ano, você planejou, tomou decisões, enfrentou desafios, liderou pessoas e construiu novas possibilidades.</p>
    <p class="corpo" style="margin-bottom:2.6mm; flex:none;">Talvez nem tudo tenha acontecido como você imaginou. Talvez alguns sonhos tenham mudado de direção. Mas, certamente, você já não é exatamente a mesma mulher que começou a preencher estas páginas.</p>
    <p style="background:var(--rosa-cha); color:var(--framboesa); border-radius:2.5mm; padding:3.2mm 4mm; font-family:'Montserrat',sans-serif; font-weight:700; font-size:3.8mm; line-height:1.4; margin-bottom:2.6mm; flex:none;">Antes de iniciar um novo ciclo, escreva uma carta para a mulher que você será em 2028.</p>
    <p class="corpo" style="margin-bottom:1.6mm; flex:none;">Conte sobre suas conquistas, seus aprendizados, seus sonhos e tudo aquilo que deseja levar consigo.</p>
    <p class="corpo-medium" style="color:var(--framboesa); margin-bottom:2.6mm; flex:none;">Não escreva apenas sobre a escola que você construiu. Escreva sobre a mulher que você se tornou.</p>
    <div style="flex:1; min-height:0; margin-bottom:2.6mm;">${campoArea("display:block; width:100%; height:100%; border:.2mm solid var(--linha); border-radius:2mm; background:transparent; padding:3mm;")}</div>
    <div style="display:flex; justify-content:space-between; align-items:baseline; flex:none;">
      <span class="corpo-medium" style="color:var(--framboesa);">Data: ${campo("width:30mm; height:auto; display:inline-block;", "__/__/2027")}</span>
      <span class="epigrafe" style="font-size:3.6mm;">Com carinho, de mim para mim.</span>
    </div>
  </div>
`, "pagina com-chrome", 11, "vida"));

// ============================================================
// montagem final
// ============================================================
// linkifica os números do calendário mensal → página da semana correspondente
// (passo único, no fim: as semanas só ficam registradas em MAPA_SEMANA_POR_DIA
// depois de construídas, independentemente da ordem em que o calendário do mês
// foi gerado no script)
function linkificarCalendarios(html) {
  return html.replace(/<div class="numero-data" data-dia="(\d{4}-\d{2}-\d{2})"([^>]*)>(\d+)<\/div>/g, (match, dia, resto, numero) => {
    const destino = MAPA_SEMANA_POR_DIA[dia];
    if (!destino) return `<div class="numero-data"${resto}>${numero}</div>`;
    return `<a class="numero-data numero-data-link" href="#${destino}"${resto}>${numero}</a>`;
  });
}
const corpo = linkificarCalendarios(paginas.join("\n"));
const totalPaginasFisicas = INDICE.length;

const printHtml = `<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8"><title>Planner da Diretora 2027 · vertical</title>
<link rel="stylesheet" href="styles/tokens.css">
<link rel="stylesheet" href="styles/print.css">
<link rel="stylesheet" href="styles/nav-vertical.css">
</head>
<body>${corpo}</body>
</html>`;
fs.writeFileSync(path.join(__dirname, "..", "planner.html"), printHtml, "utf8");

const siteHtml = `<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8"><title>Planner da Diretora 2027 · vertical</title>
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
      <div><div id="sidebar-title">Planner da Diretora<br>2027 · vertical</div><div id="sidebar-sub">${totalPaginasFisicas} páginas · lote 1</div></div>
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
fs.writeFileSync(path.join(__dirname, "..", "index.html"), siteHtml, "utf8");

console.log(`OK — ${paginas.length} itens (${INDICE.length} páginas físicas no índice).`);
