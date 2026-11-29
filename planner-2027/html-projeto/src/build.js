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
function rodaSVG() {
  const setores = SETORES_RODA;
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
  return `<svg width="420" height="400" viewBox="0 0 420 400" style="width:62mm; height:59mm; display:block;"><g transform="translate(60,55)">${g}</g></svg>`;
}
function rodaLista() {
  return SETORES_RODA.map((s, i) => `<div style="display:flex; align-items:baseline; gap:1.6mm; margin-bottom:2.2mm;"><span class="corpo-medium" style="flex:none;">${i + 1}. ${s}:</span>${campo("flex:1; height:auto;")}</div>`).join("\n");
}

// ---------- tabela de pilares ----------
function pilaresRows() {
  const pilares = ["Pedagógica", "Administrativa", "Financeira", "Pessoas", "Estrutura física", "Comunicação", "Marketing e captação", "Relacionamento com famílias"];
  const notaH = "height:5.4mm; width:9mm; text-align:center;";
  const acaoH = "display:block; width:100%; height:5.4mm; margin-bottom:1mm;";
  return pilares.map((p, i) => `<tr>
      <td class="corpo-medium" style="padding:2mm 2mm 2mm 0; border-bottom:.35mm solid var(--linha); color:${CICLO_CORES[i % 3]};">${p}</td>
      <td style="padding:2mm 1.8mm; border-bottom:.35mm solid var(--linha); text-align:center;">${campo(notaH)}</td>
      <td style="padding:2mm 1.8mm; border-bottom:.35mm solid var(--linha); text-align:center;">${campo(notaH)}</td>
      <td style="padding:2mm 1.8mm; border-bottom:.35mm solid var(--linha); text-align:center;">${campo(notaH)}</td>
      <td style="padding:2mm 1.8mm; border-bottom:.35mm solid var(--linha);">${campo(acaoH)}${campo("display:block; width:100%; height:5.4mm;")}</td>
    </tr>`).join("\n");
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
    + [1, 2, 3].map(() => `<div class="campo" style="margin-bottom:2.2mm;"></div>`).join("") + `</div>`;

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
function cabecalhoDia(d, i) {
  const feriado = FERIADOS[ymd(d)];
  return `<div style="display:flex; align-items:baseline; justify-content:space-between; border-bottom:.35mm solid var(--tinta); padding-bottom:.8mm; margin-bottom:1.8mm;">`
    + `<span class="legenda" style="color:var(--verde);">${DIAS_SEMANA[i]}</span><span class="numero-data">${String(d.getDate()).padStart(2, "0")}</span></div>`
    + (feriado ? `<div class="feriado-label" style="margin:-1mm 0 1.6mm;">${feriado}</div>` : "");
}
function semanalAltA(segunda) {
  const datasSemana = semanaDatas(segunda);
  const periodos = ["MANHÃ", "TARDE", "NOITE"];
  function coluna(d, i) {
    let h = `<div style="flex:0 0 ${SEMANA_COL_W}; min-width:0; padding:0 1.6mm; border-right:.3mm solid var(--cinza-claro); display:flex; flex-direction:column;">${cabecalhoDia(d, i)}`;
    periodos.forEach((p, pi) => {
      h += `<div class="legenda" style="opacity:.55; margin:${pi === 0 ? "0" : "1.8mm"} 0 .9mm;">${p}</div>`
        + `<div style="flex:1; display:flex; flex-direction:column; justify-content:space-between; min-height:0;">`
        + [0, 1, 2, 3, 4].map(() => campoSemana("display:block; width:100%;")).join("")
        + `</div>`;
    });
    return h + "</div>";
  }
  const esquerda = `<section class="pagina par semanal"><div style="display:flex; height:100%;">${[0, 1, 2, 3].map(j => coluna(datasSemana[j], j)).join("")}</div></section>`;
  const direita = `<section class="pagina impar semanal"><div style="display:flex; height:100%;">`
    + [4, 5, 6].map(j => coluna(datasSemana[j], j)).join("")
    + `<div style="flex:1; min-width:0; padding-left:3mm; display:flex; flex-direction:column;">`
    + `<div class="h2" style="color:var(--vinho); margin-bottom:3mm;">Esta semana</div>`
    + `<div class="legenda" style="color:var(--vinho); margin-bottom:1mm;">Prioridades</div>${[0, 1, 2, 3].map(() => campoSemana("display:block; margin-bottom:1.4mm;")).join("")}`
    + `<div class="legenda" style="color:var(--vinho); margin:2.4mm 0 1mm;">Delegações</div>${[0, 1, 2, 3].map(() => campoSemana("display:block; margin-bottom:1.4mm;")).join("")}`
    + `<div class="legenda" style="color:var(--vinho); margin:2.4mm 0 1mm;">Pendências</div>`
    + `<div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1, 2, 3, 4].map(() => campoSemana("display:block;")).join("")}</div>`
    + `</div></div></section>`;
  return `<div class="dupla">${esquerda}${direita}</div>`;
}

// ---------- ornamentos paisley: pack oficial, PNG com canal alfa real ----------
// aplicados individualmente, pequenos, nascendo da borda — nunca como estampa
// inteira, nunca sobre título/texto/campo de preenchimento.
function ornamento(src, style) { return `<img class="orn" src="assets/ornamentos/${src}" style="${style}">`; }

// ---------- montagem das páginas ----------
function pag(cls, inner) { return `<section class="pagina ${cls}">${inner}</section>`; }

const paginas = [];

// 1 — CAPA: imagem aprovada, usada tal como enviada (sem recriar tipografia nem reposicionar elementos)
paginas.push(`<section class="pagina unica" style="padding:0;"><img src="assets/capa-aprovada.png" alt="Capa — Planner da Diretora 2027" style="position:absolute; inset:0; width:100%; height:100%; object-fit:cover;"></section>`);

// 2 — ESTE PLANNER PERTENCE A
paginas.push(pag("impar", `
  ${ornamento("canto_superior_direito.png", "top:-3mm; right:-3mm; width:40mm;")}
  <div class="eyebrow">Planner da Diretora · 2027</div>
  <div class="titulo-secao" style="margin-bottom:5mm;">Este planner pertence a</div>
  <div style="display:flex; flex-direction:column; height:calc(100% - 19mm); justify-content:space-between;">
    <div><div class="legenda" style="margin-bottom:1mm;">Nome</div>${campo("display:block; width:100%;")}</div>
    <div><div class="legenda" style="margin-bottom:1mm;">Escola</div>${campo("display:block; width:100%;")}</div>
    <div><div class="legenda" style="margin-bottom:1mm;">Ano letivo</div>${campo("display:block; width:100%;")}</div>
    <div><div class="legenda" style="margin-bottom:1mm;">Telefone</div>${campo("display:block; width:100%;")}</div>
    <div><div class="legenda" style="margin-bottom:1mm;">E-mail</div>${campo("display:block; width:100%;")}</div>
    <div><div class="legenda" style="margin-bottom:1mm;">Em caso de emergência, contatar</div>${campo("display:block; width:100%;")}</div>
  </div>
`));

// 3 — CARTA DE BOAS-VINDAS
paginas.push(pag("par", `
  <div class="rascunho">rascunho</div>
  ${ornamento("canto_superior_esquerdo.png", "top:-3mm; left:-3mm; width:36mm;")}
  ${ornamento("ramo_horizontal_2.png", "bottom:-1mm; right:4mm; width:46mm;")}
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="eyebrow" style="margin-top:9mm;">Uma carta para você</div>
    <div class="titulo-secao" style="margin-bottom:6mm;">Antes de começarmos</div>
    <div class="epigrafe" style="margin-bottom:6mm; max-width:175mm;">Diagnóstico → Metas → Planejamento → Execução → Avaliação → Replanejamento.</div>
    <p class="corpo" style="max-width:175mm; margin-bottom:4.5mm;">Diretora,</p>
    <p class="corpo" style="max-width:175mm; margin-bottom:4.5mm;">Esse planner nasceu de uma constatação simples: você não vive duas vidas. É a mesma mulher que fecha a folha de pagamento da escola e que também precisa lembrar da consulta médica, do aniversário da equipe e do seu próprio descanso. Por isso ele não separa o profissional do pessoal — ele junta.</p>
    <p class="corpo" style="max-width:175mm; margin-bottom:4.5mm;">Nas próximas páginas você vai planejar sua escola e vai planejar você. Use-o com a mesma seriedade que usa para tomar as decisões mais importantes do seu ano.</p>
    <p class="corpo" style="margin-top:auto;">Com carinho,<br>Eduarda de Paula</p>
  </div>
`));

// 4 — ANTES DE PLANEJAR, OLHE PARA VOCÊ
paginas.push(pag("impar", `
  <div class="rascunho">rascunho</div>
  ${ornamento("canto_superior_direito.png", "top:-2mm; right:-2mm; width:30mm;")}
  <div class="eyebrow">Parte 1 — Eu, além da direção</div>
  <div class="titulo-secao" style="margin-bottom:7mm;">Antes de planejar,<br>olhe para você</div>
  <div style="display:flex; flex-direction:column; height:calc(100% - 28mm); justify-content:space-between; max-width:178mm;">
    <div><p class="corpo-medium" style="margin-bottom:2.2mm;">O que mudou em mim desde o último ano letivo?</p>
    ${campo("display:block; margin-bottom:2.4mm; width:100%;")}${campo("display:block; margin-bottom:2.4mm; width:100%;")}${campo("display:block; width:100%;")}</div>
    <div><p class="corpo-medium" style="margin-bottom:2.2mm;">O que eu preciso deixar de lado para 2027 ser mais leve?</p>
    ${campo("display:block; margin-bottom:2.4mm; width:100%;")}${campo("display:block; margin-bottom:2.4mm; width:100%;")}${campo("display:block; width:100%;")}</div>
    <div><p class="corpo-medium" style="margin-bottom:2.2mm;">O que eu quero sentir, com mais frequência, no dia a dia da escola?</p>
    ${campo("display:block; margin-bottom:2.4mm; width:100%;")}${campo("display:block; margin-bottom:2.4mm; width:100%;")}${campo("display:block; width:100%;")}</div>
  </div>
`));

// 5 — MINHA RODA DA VIDA
paginas.push(pag("par", `
  ${ornamento("canto_superior_direito.png", "top:-2mm; right:-2mm; width:32mm;")}
  <div class="titulo-secao" style="margin-bottom:1.8mm;">Minha roda da vida</div>
  <p class="corpo" style="max-width:165mm; margin-bottom:1.8mm;">A vida é feita de diferentes áreas que, juntas, influenciam nosso bem-estar. Nem todas estarão em equilíbrio o tempo inteiro, e tudo bem. O importante é reconhecer quais precisam de mais cuidado neste momento.</p>
  <p class="corpo-medium" style="color:var(--vinho); margin-bottom:2mm;">Avalie de 0 a 10 o quanto você está satisfeita com cada área da sua vida.</p>
  <div style="display:flex; gap:7mm; align-items:flex-start;">
    <div style="flex:none;">${rodaSVG()}</div>
    <div style="flex:1;">${rodaLista()}</div>
  </div>
  <p class="corpo-medium" style="color:var(--vinho); margin:1.4mm 0 .7mm;">Depois de preencher sua roda, reflita:</p>
  <p class="corpo-medium" style="margin-bottom:.6mm;">Qual área está pedindo mais atenção?</p>
  ${campo("display:block; margin-bottom:.6mm; width:100%;")}
  <p class="corpo-medium" style="margin:1.1mm 0 .6mm;">Qual pequena atitude posso tomar para melhorá-la?</p>
  ${campo("display:block; width:100%; margin-bottom:1.1mm;")}
  <p class="epigrafe" style="margin-bottom:.8mm;">Equilíbrio não significa dedicar o mesmo tempo a tudo, mas não abandonar o que também importa.</p>
  <div class="assinatura" style="text-align:right;">@nasaladadiretora</div>
`));

// 6 — MEUS SONHOS E INSPIRAÇÕES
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
  ${ornamento("canto_inferior_esquerdo.png", "bottom:-3mm; left:-3mm; width:30mm;")}
  <div class="titulo-secao" style="margin-bottom:2mm; font-size:6.6mm;">Minhas metas<br>pessoais para 2027</div>
  <p class="corpo" style="margin-bottom:.8mm;">Sonhos nos inspiram. Metas nos ajudam a transformar desejos em realidade. Mas não precisamos transformar cada área da vida em uma lista interminável de obrigações.</p>
  <p class="corpo-medium" style="color:var(--vinho); margin-bottom:2mm;">Escolha até três metas pessoais que realmente façam sentido para você neste momento.</p>
  ${[1, 2, 3].map(n => `
  <div style="border-left:1mm solid ${CICLO_CORES[(n - 1) % 3]}; padding-left:3.5mm; margin-bottom:8.5mm;">
    <div class="h1" style="color:${CICLO_CORES[(n - 1) % 3]}; margin-bottom:2.4mm; font-size:5.6mm;">META ${n}</div>
    <div style="display:flex; gap:2.5mm; margin-bottom:3mm;"><span class="corpo-medium" style="flex:none;">O que desejo conquistar?</span>${campo("flex:1; height:auto;")}</div>
    <div style="display:flex; gap:2.5mm; margin-bottom:3mm;"><span class="corpo-medium" style="flex:none;">Por que isso é importante?</span>${campo("flex:1; height:auto;")}</div>
    <div style="display:flex; gap:2.5mm;">
      <span class="corpo-medium" style="flex:none;">Primeiro passo</span>${campo("flex:1; height:auto;")}
      <span class="corpo-medium" style="color:var(--vinho); flex:none;">Prazo</span>${campo("width:24mm; height:auto;", "__/__/__")}
    </div>
  </div>`).join("")}
  <p class="epigrafe" style="text-align:center; margin-top:3mm;">Não é sobre fazer tudo. É sobre avançar na direção do que realmente importa.</p>
  <div class="assinatura" style="text-align:center; margin-top:1mm;">@nasaladadiretora</div>
`));

// 8 — EU TAMBÉM PRECISO DE CUIDADO
paginas.push(pag("impar", `
  ${ornamento("canto_superior_direito.png", "top:-2mm; right:-2mm; width:38mm;")}
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="margin-bottom:1.8mm; flex:none;"><span class="acento">Eu também</span><br>preciso de cuidado</div>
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
  ${ornamento("canto_superior_esquerdo.png", "top:-3mm; left:-3mm; width:32mm;")}
  <div class="titulo-secao" style="margin:14mm 0 2.5mm;">Pequenos hábitos,<br><span class="acento">grandes mudanças</span></div>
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
  ${ornamento("ramo_esquerdo.png", "top:2mm; left:-1mm; width:20mm;")}
  ${ornamento("canto_inferior_direito.png", "bottom:-3mm; right:-3mm; width:34mm;")}
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="titulo-secao" style="margin-bottom:3mm; flex:none;">Meu compromisso<br>comigo mesma</div>
    <p class="corpo" style="max-width:165mm; margin-bottom:1mm; flex:none;">Antes de começar a planejar a escola, quero que você faça um último exercício. Pense em tudo o que escreveu até aqui: seus sonhos, suas necessidades, seus limites, suas metas e a mulher que deseja ser.</p>
    <p class="corpo-medium" style="margin-bottom:4mm; flex:none;">Agora, transforme essas reflexões em um compromisso pessoal.</p>
    <p class="h1" style="color:var(--vinho); margin-bottom:3.5mm; flex:none;">Em 2027, eu me comprometo a…</p>
    <div style="flex:none;">${["Cuidar mais de:", "Dedicar tempo para:", "Respeitar:", "Ter coragem de:", "Não deixar para depois:"].map(l => `<div style="display:flex; gap:2mm; margin-bottom:4mm;"><span class="corpo-medium" style="color:var(--verde); flex:none;">${l}</span>${campo("flex:1; height:auto;")}</div>`).join("")}</div>
    <p class="h2" style="margin:3mm 0 2.5mm; flex:none;">Uma promessa que faço a mim mesma:</p>
    <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between; margin-bottom:3mm;">
      ${campo("display:block; width:100%;")}${campo("display:block; width:100%;")}${campo("display:block; width:100%;")}${campo("display:block; width:100%;")}
    </div>
    <p class="epigrafe" style="margin-bottom:2mm; flex:none;">Que, ao final deste ano, eu possa olhar para trás e reconhecer não apenas tudo o que construí, mas também o quanto vivi.</p>
    <p class="corpo-medium" style="color:var(--vinho); margin-bottom:4mm; flex:none;">Agora, vamos construir a escola que você deseja liderar.</p>
    <div style="display:flex; gap:12mm; max-width:160mm; align-items:baseline; flex:none;">
      <span class="corpo-medium" style="flex:none;">Data:</span>${campo("width:28mm; height:auto;", "___/___/2027")}
      <span class="corpo-medium" style="flex:none;">Assinatura:</span>${campo("flex:1; height:auto;")}
    </div>
  </div>
`));

// 11 — OS PILARES DA MINHA GESTÃO
paginas.push(pag("impar", `
  ${ornamento("ramo_direito.png", "bottom:-2mm; right:2mm; width:24mm;")}
  <div class="eyebrow">Parte 2 — A escola que eu quero construir</div>
  <div class="titulo-secao" style="margin-bottom:3mm;">Os pilares da minha gestão</div>
  <p class="corpo" style="margin-bottom:4mm;">Dê uma nota de 1 a 10 para cada pilar, três vezes ao longo do ano, e anote uma ação concreta para evoluir.</p>
  <table style="width:100%; border-collapse:collapse;">
    <thead><tr style="background:var(--verde);">
      <td class="legenda" style="color:#fff; padding:2.2mm 1.6mm 2.2mm 0;">Pilar</td>
      <td class="legenda" style="color:#fff; padding:2.2mm; text-align:center;">Início</td>
      <td class="legenda" style="color:#fff; padding:2.2mm; text-align:center;">Meio</td>
      <td class="legenda" style="color:#fff; padding:2.2mm; text-align:center;">Fim</td>
      <td class="legenda" style="color:#fff; padding:2.2mm;">Uma ação para evoluir</td>
    </tr></thead>
    <tbody>${pilaresRows()}</tbody>
  </table>
`));

// 11b — CALENDÁRIO ANUAL 2027
paginas.push(pag("par", `
  ${ornamento("ramo_horizontal_2.png", "top:-1mm; left:-2mm; width:34mm;")}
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

// 11c — CALENDÁRIO ESCOLAR (cole o seu)
paginas.push(pag("impar", `
  ${ornamento("canto_superior_direito.png", "top:-2mm; right:-2mm; width:30mm;")}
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

// 12 — ABERTURA MENSAL (exemplo: janeiro)
paginas.push(pag("par", `
  ${ornamento("canto_superior_esquerdo.png", "top:-4mm; left:-4mm; width:58mm;")}
  ${ornamento("canto_inferior_direito.png", "bottom:-4mm; right:-4mm; width:58mm;")}
  <div style="display:flex; flex-direction:column; justify-content:center; height:100%; text-align:center;">
    <div class="titulo-mes" style="margin-bottom:3mm;">Janeiro</div>
    <div class="eyebrow">Foco do mês</div>
    <div class="h1" style="margin-bottom:3mm;">Planejar e preparar.</div>
    <p class="corpo" style="max-width:130mm; margin:0 auto;">Antes de a correria do ano letivo começar, decida o que vai guiar os próximos doze meses — para a escola e para você.</p>
  </div>
`));

// 13 — CALENDÁRIO MENSAL
paginas.push(pag("impar", `
  ${ornamento("ramo_horizontal_1.png", "top:1mm; right:-2mm; width:30mm;")}
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="h1" style="color:var(--verde); text-transform:uppercase; margin-bottom:3mm; flex:none;">Calendário de janeiro</div>
    <div style="flex:1; min-height:0;">${calendarioMes(ANO, 0)}</div>
  </div>
`));

// 14/15 — DUPLA SEMANAL
paginas.push(semanalAltA(new Date(2027, 0, 4)));

// 16 — FECHAMENTO MENSAL
(function () {
  const linhaH = "display:block; width:100%; height:5.4mm; margin-bottom:1.2mm;";
  const tituloRow = (cor, texto) => `<div class="h2" style="color:${cor}; margin-bottom:1.3mm;">${texto}</div>`;
  const caixa = (cor, corClara, texto, n) => `<div style="background:${corClara}; border-radius:3mm; padding:2.6mm 3mm 1.8mm;">${tituloRow(cor, texto)}${[...Array(n)].map(() => campo(linhaH)).join("")}</div>`;
  paginas.push(pag("par", `
  <div style="display:flex; flex-direction:column; height:100%;">
    <div class="h1" style="color:var(--verde); margin-bottom:2.2mm; flex:none;">Fechamento de janeiro</div>
    <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:3mm 6mm; flex:none;">
        ${caixa("var(--vinho)", "#F4E6EE", "Metas alcançadas", 4)}
        ${caixa("var(--laranja)", "#FDEDDF", "Metas não alcançadas", 4)}
      </div>
      <div style="flex:none;">${tituloRow("var(--verde)", "Resultados da escola e conquistas pessoais")}${[0, 1, 2].map(() => campo(linhaH)).join("")}</div>
      <div style="flex:none;">${tituloRow("var(--rosa)", "Dificuldades enfrentadas e ajustes necessários")}${[0, 1, 2].map(() => campo(linhaH)).join("")}</div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:3mm 6mm; flex:none;">
        ${caixa("var(--vinho)", "#F4E6EE", "Pendências para fevereiro", 4)}
        ${caixa("var(--laranja)", "#FDEDDF", "Prioridades de fevereiro", 4)}
      </div>
    </div>
  </div>
`));
})();

// ---------- índice lógico (para a barra lateral do site) ----------
const INDICE = [
  { titulo: "Capa", parte: null, paginas: 1 },
  { titulo: "Este planner pertence a", parte: "Parte 1 — Eu, além da direção", paginas: 1 },
  { titulo: "Carta de boas-vindas", parte: "Parte 1 — Eu, além da direção", paginas: 1 },
  { titulo: "Antes de planejar, olhe para você", parte: "Parte 1 — Eu, além da direção", paginas: 1 },
  { titulo: "Minha roda da vida", parte: "Parte 1 — Eu, além da direção", paginas: 1 },
  { titulo: "Meus sonhos e inspirações", parte: "Parte 1 — Eu, além da direção", paginas: 1 },
  { titulo: "Minhas metas pessoais", parte: "Parte 1 — Eu, além da direção", paginas: 1 },
  { titulo: "Eu também preciso de cuidado", parte: "Parte 1 — Eu, além da direção", paginas: 1 },
  { titulo: "Pequenos hábitos, grandes mudanças", parte: "Parte 1 — Eu, além da direção", paginas: 1 },
  { titulo: "Meu compromisso comigo mesma", parte: "Parte 1 — Eu, além da direção", paginas: 1 },
  { titulo: "Os pilares da minha gestão", parte: "Parte 2 — A escola que eu quero construir", paginas: 1 },
  { titulo: "Calendário anual 2027", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Calendário escolar", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Abertura de janeiro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Calendário de janeiro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
  { titulo: "Semana de 04 a 10 de janeiro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 2 },
  { titulo: "Fechamento de janeiro", parte: "Parte 3 — Meus 12 meses de 2027", paginas: 1 },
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
      <button id="btn-export" type="button">Exportar preenchimento (.json)</button>
      <label id="btn-import">Importar preenchimento (.json)<input type="file" id="input-import" accept="application/json"></label>
      <button id="btn-print" type="button">Exportar / imprimir PDF</button>
    </div>
  </nav>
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
