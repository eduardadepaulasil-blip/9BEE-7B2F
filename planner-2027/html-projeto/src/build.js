// Gera planner.html (estático, sem JS no runtime) a partir dos dados do calendário
// e dos templates de página. Node puro, sem dependências externas.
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
[9, 12, "Nossa Senhora Aparecida"], [10, 2, "Finados"], [10, 15, "Proclamação da República"], [11, 25, "Natal"]
].forEach(([m, d, nome]) => { FERIADOS[ymd(new Date(ANO, m, d))] = nome; });
FERIADOS[ymd(addDias(PASCOA, -47))] = "Carnaval";
FERIADOS[ymd(addDias(PASCOA, -2))] = "Sexta-feira Santa";
FERIADOS[ymd(PASCOA)] = "Páscoa";

const DIAS_SEMANA = ["SEGUNDA", "TERÇA", "QUARTA", "QUINTA", "SEXTA", "SÁBADO", "DOMINGO"];

// ---------- roda da vida (SVG estático, 10 setores) ----------
const SETORES_RODA = ["Saúde física", "Saúde emocional", "Família", "Relacionamentos e amizades", "Espiritualidade e propósito", "Desenvolvimento pessoal", "Finanças pessoais", "Lazer e descanso", "Trabalho e realização profissional", "Qualidade de vida"];
const CICLO_CORES = ["#246B64", "#D33683", "#ED8749"];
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
  return `<svg width="420" height="400" viewBox="0 0 420 400" style="width:72mm; height:68.5mm; display:block;"><g transform="translate(60,55)">${g}</g></svg>`;
}
function rodaLista() {
  return SETORES_RODA.map((s, i) => `<div style="display:flex; align-items:baseline; gap:1.6mm; margin-bottom:2.2mm;"><span class="corpo-medium">${i + 1}. ${s}:</span><span class="campo" style="flex:1; height:auto;"></span></div>`).join("\n");
}

// ---------- tabela de pilares ----------
function pilaresRows() {
  const pilares = ["Pedagógica", "Administrativa", "Financeira", "Pessoas", "Estrutura física", "Comunicação", "Marketing e captação", "Relacionamento com famílias"];
  return pilares.map(p => `<tr>
      <td class="corpo-medium" style="padding:1.6mm 2mm 1.6mm 0; border-bottom:.35mm solid var(--linha);">${p}</td>
      <td style="padding:1.6mm; border-bottom:.35mm solid var(--linha); text-align:center;"><span class="campo" style="display:inline-block; width:7mm; height:auto; border-bottom:.35mm solid var(--linha);">&nbsp;</span></td>
      <td style="padding:1.6mm; border-bottom:.35mm solid var(--linha); text-align:center;"><span class="campo" style="display:inline-block; width:7mm; height:auto; border-bottom:.35mm solid var(--linha);">&nbsp;</span></td>
      <td style="padding:1.6mm; border-bottom:.35mm solid var(--linha); text-align:center;"><span class="campo" style="display:inline-block; width:7mm; height:auto; border-bottom:.35mm solid var(--linha);">&nbsp;</span></td>
      <td style="padding:1.6mm; border-bottom:.35mm solid var(--linha);"><span class="campo" style="display:block; height:auto; border-bottom:.35mm solid var(--linha);">&nbsp;</span></td>
    </tr>`).join("\n");
}

// ---------- calendário mensal ----------
function calendarioMes(ano, mes) {
  const primeiro = new Date(ano, mes, 1), ultimo = new Date(ano, mes + 1, 0);
  let inicio = new Date(primeiro); inicio.setDate(inicio.getDate() - ((inicio.getDay() + 6) % 7));
  let fim = new Date(ultimo); fim.setDate(fim.getDate() + ((7 - ((fim.getDay() + 6) % 7 + 1)) % 7));
  const dias = []; for (let d = new Date(inicio); d <= fim; d.setDate(d.getDate() + 1)) dias.push(new Date(d));
  let html = '<div style="display:grid; grid-template-columns:repeat(7,1fr); gap:.3mm; background:var(--linha); border:.3mm solid var(--linha);">';
  DIAS_SEMANA.forEach(d => { html += `<div class="legenda" style="background:var(--creme); padding:1.4mm 2mm;">${d}</div>`; });
  dias.forEach(d => {
    const foraDoMes = d.getMonth() !== mes;
    const feriado = FERIADOS[ymd(d)];
    html += `<div style="background:var(--creme); min-height:15mm; padding:1mm 1.8mm; opacity:${foraDoMes ? ".35" : "1"};">`
      + `<div class="numero-data">${d.getDate()}</div>`
      + (feriado ? `<div class="legenda" style="color:var(--vinho); opacity:1;">${feriado}</div>` : "")
      + `</div>`;
  });
  html += "</div>";
  return html;
}

// ---------- página dupla semanal — Alternativa A ----------
function semanaDatas(segunda) { const out = []; for (let i = 0; i < 7; i++) out.push(addDias(segunda, i)); return out; }
function cabecalhoDia(d, i) {
  const feriado = FERIADOS[ymd(d)];
  return `<div style="display:flex; align-items:baseline; justify-content:space-between; border-bottom:.35mm solid var(--tinta); padding-bottom:.8mm; margin-bottom:1.6mm;">`
    + `<span class="legenda">${DIAS_SEMANA[i]}</span><span class="numero-data">${String(d.getDate()).padStart(2, "0")}</span></div>`
    + (feriado ? `<div class="legenda" style="color:var(--vinho); margin:-1mm 0 1.6mm;">${feriado}</div>` : "");
}
function semanalAltA(segunda) {
  const datasSemana = semanaDatas(segunda);
  const periodos = ["MANHÃ", "TARDE", "NOITE"];
  function coluna(d, i) {
    let h = `<div style="flex:1; min-width:0; padding:0 1.2mm; border-right:.3mm solid var(--linha);">${cabecalhoDia(d, i)}`;
    periodos.forEach(p => {
      h += `<div class="legenda" style="opacity:.55; margin:1.8mm 0 .6mm;">${p}</div>`
        + `<div class="campo" style="margin-bottom:.8mm;"></div><div class="campo" style="margin-bottom:.8mm;"></div><div class="campo" style="margin-bottom:.8mm;"></div><div class="campo" style="margin-bottom:.8mm;"></div><div class="campo" style="margin-bottom:.8mm;"></div>`;
    });
    return h + "</div>";
  }
  let esquerda = '<section class="pagina par">';
  for (let i = 0; i < 4; i++) esquerda += `<div style="display:flex; height:100%;">` + [0, 1, 2, 3].map(j => coluna(datasSemana[j], j)).join("") + `</div>`;
  esquerda = `<section class="pagina par"><div style="display:flex; height:100%;">${[0, 1, 2, 3].map(j => coluna(datasSemana[j], j)).join("")}</div></section>`;
  let direita = `<section class="pagina impar"><div style="display:flex; height:100%;">`
    + [4, 5, 6].map(j => coluna(datasSemana[j], j)).join("")
    + `<div style="width:26mm; padding-left:2.4mm;">`
    + `<div class="h2" style="margin-bottom:2mm;">Esta semana</div>`
    + `<div class="legenda" style="margin-bottom:.8mm;">Prioridades</div><div class="campo" style="margin-bottom:.8mm;"></div><div class="campo" style="margin-bottom:2.4mm;"></div>`
    + `<div class="legenda" style="margin-bottom:.8mm;">Delegações</div><div class="campo" style="margin-bottom:.8mm;"></div><div class="campo" style="margin-bottom:2.4mm;"></div>`
    + `<div class="legenda" style="margin-bottom:.8mm;">Pendências</div><div class="campo" style="margin-bottom:.8mm;"></div><div class="campo"></div>`
    + `</div></div></section>`;
  return `<div class="dupla">${esquerda}${direita}</div>`;
}

// ---------- montagem das páginas ----------
function pag(cls, inner) { return `<section class="pagina ${cls}">${inner}</section>`; }

const paginas = [];

paginas.push(pag("unica", `
  <img src="assets/paisley/paisley-frente.png" alt="" style="position:absolute; inset:0; width:100%; height:100%; object-fit:cover;">
  <div style="position:absolute; top:16mm; left:0; right:0; text-align:center; font-family:'Montserrat',sans-serif; font-size:4.4mm; font-weight:600; letter-spacing:1.2mm; color:var(--vinho);">2027</div>
  <div class="frase-capa" style="position:absolute; top:43%; left:20mm; right:20mm; text-align:center;">É justo que muito custe<br>o que muito vale.</div>
  <div class="assinatura" style="position:absolute; bottom:18mm; left:0; right:0; text-align:center;">@nasaladadiretora</div>
`).replace('class="pagina unica"', 'class="pagina unica" style="padding:0;"'));

paginas.push(pag("impar", `
  <div class="corner" style="right:-3mm; bottom:-3mm; width:70mm; opacity:.9;"><img src="assets/paisley/paisley-verso.png" style="transform: scaleX(-1) scaleY(-1);"></div>
  <div class="eyebrow">Planner da Diretora · 2027</div>
  <div class="titulo-secao" style="margin-bottom:6mm;">Este planner pertence a</div>
  <div class="campo" style="width:110mm; margin-bottom:9mm;"></div>
  <div style="display:grid; grid-template-columns:1fr 1fr; gap:5mm 9mm; max-width:125mm;">
    <div><div class="legenda">Escola</div><div class="campo"></div></div>
    <div><div class="legenda">Ano letivo</div><div class="campo"></div></div>
    <div><div class="legenda">Telefone</div><div class="campo"></div></div>
    <div><div class="legenda">E-mail</div><div class="campo"></div></div>
    <div style="grid-column:1/3;"><div class="legenda">Em caso de emergência, contatar</div><div class="campo"></div></div>
  </div>
`));

paginas.push(pag("par", `
  <div class="rascunho">rascunho</div>
  <div class="eyebrow">Uma carta para você</div>
  <div class="titulo-secao" style="margin-bottom:5mm;">Antes de começarmos</div>
  <div class="epigrafe" style="margin-bottom:4.5mm; max-width:135mm;">Diagnóstico → Metas → Planejamento → Execução → Avaliação → Replanejamento.</div>
  <p class="corpo" style="max-width:135mm; margin-bottom:3.5mm;">Diretora,</p>
  <p class="corpo" style="max-width:135mm; margin-bottom:3.5mm;">Esse planner nasceu de uma constatação simples: você não vive duas vidas. É a mesma mulher que fecha a folha de pagamento da escola e que também precisa lembrar da consulta médica, do aniversário da equipe e do seu próprio descanso. Por isso ele não separa o profissional do pessoal — ele junta.</p>
  <p class="corpo" style="max-width:135mm; margin-bottom:3.5mm;">Nas próximas páginas você vai planejar sua escola e vai planejar você. Use-o com a mesma seriedade que usa para tomar as decisões mais importantes do seu ano.</p>
  <p class="corpo">Com carinho,<br>Eduarda de Paula</p>
`));

paginas.push(pag("impar", `
  <div class="rascunho">rascunho</div>
  <div class="corner" style="right:-2mm; top:-2mm; width:46mm; opacity:.85;"><img src="assets/paisley/paisley-frente.png"></div>
  <div class="eyebrow">Parte 1 — Eu, além da direção</div>
  <div class="titulo-secao" style="margin-bottom:6mm;">Antes de planejar,<br>olhe para você</div>
  <div style="max-width:132mm;">
    <p class="corpo-medium" style="margin-bottom:2mm;">O que mudou em mim desde o último ano letivo?</p>
    <div class="campo" style="margin-bottom:1.5mm;"></div><div class="campo" style="margin-bottom:1.5mm;"></div><div class="campo" style="margin-bottom:5.5mm;"></div>
    <p class="corpo-medium" style="margin-bottom:2mm;">O que eu preciso deixar de lado para 2027 ser mais leve?</p>
    <div class="campo" style="margin-bottom:1.5mm;"></div><div class="campo" style="margin-bottom:1.5mm;"></div><div class="campo" style="margin-bottom:5.5mm;"></div>
    <p class="corpo-medium" style="margin-bottom:2mm;">O que eu quero sentir, com mais frequência, no dia a dia da escola?</p>
    <div class="campo" style="margin-bottom:1.5mm;"></div><div class="campo" style="margin-bottom:1.5mm;"></div><div class="campo"></div>
  </div>
`));

paginas.push(pag("par", `
  <div class="corner" style="right:-2mm; top:-2mm; width:40mm; opacity:.9;"><img src="assets/paisley/paisley-verso.png"></div>
  <div class="titulo-secao" style="margin-bottom:2.5mm;">Minha roda da vida</div>
  <p class="corpo" style="max-width:150mm; margin-bottom:2.5mm;">A vida é feita de diferentes áreas que, juntas, influenciam nosso bem-estar. Nem todas estarão em equilíbrio o tempo inteiro, e tudo bem. O importante é reconhecer quais precisam de mais cuidado neste momento.</p>
  <p class="corpo-medium" style="color:var(--vinho); margin-bottom:3mm;">Avalie de 0 a 10 o quanto você está satisfeita com cada área da sua vida.</p>
  <div style="display:flex; gap:6mm; align-items:flex-start;">
    <div style="flex:none;">${rodaSVG()}</div>
    <div style="flex:1; padding-top:4mm;">${rodaLista()}</div>
  </div>
  <p class="corpo-medium" style="color:var(--vinho); margin:3mm 0 1.6mm;">Depois de preencher sua roda, reflita:</p>
  <p class="corpo-medium" style="margin-bottom:1mm;">Qual área está pedindo mais atenção?</p>
  <div class="campo" style="margin-bottom:1mm;"></div>
  <p class="corpo-medium" style="margin:2.2mm 0 1mm;">Qual pequena atitude posso tomar para melhorá-la?</p>
  <div class="campo"></div>
`));

paginas.push(pag("impar", `
  <div class="corner" style="left:-2mm; top:-2mm; width:17mm; opacity:.9;"><img src="assets/paisley/paisley-frente.png"></div>
  <div class="corner" style="right:-3mm; bottom:-3mm; width:40mm; opacity:.9;"><img src="assets/paisley/paisley-verso.png"></div>
  <div class="titulo-secao" style="margin:13mm 0 3.5mm;">Meus sonhos<br>e inspirações</div>
  <p class="corpo" style="max-width:155mm; margin-bottom:1.5mm;">Nem tudo precisa ser uma meta com prazo e resultado. Algumas coisas começam como uma vontade, uma ideia, uma viagem que desejamos fazer, um lugar que queremos conhecer ou uma experiência que sonhamos viver.</p>
  <p class="corpo" style="max-width:155mm; margin-bottom:4.5mm;">Esta página é um espaço para imaginar sem precisar resolver como tudo vai acontecer.</p>
  <p class="corpo-medium" style="color:var(--vinho); margin-bottom:1.6mm;">O que eu desejo viver, conhecer, aprender ou conquistar?</p>
  <p class="corpo" style="margin-bottom:5mm;">Cole imagens, escreva palavras, faça desenhos e registre tudo aquilo que representa a vida que você deseja construir.</p>
  <p class="epigrafe" style="position:absolute; left:13mm; bottom:14mm;">Permita-se sonhar com coisas que não tenham nenhuma relação com a sua escola.</p>
`));

paginas.push(pag("par", `
  <div class="corner" style="left:-3mm; top:-3mm; width:14mm; opacity:.9;"><img src="assets/paisley/paisley-frente.png"></div>
  <div class="titulo-secao" style="margin:11mm 0 2mm; font-size:8mm;">Minhas metas<br>pessoais para 2027</div>
  <p class="corpo" style="max-width:150mm; margin-bottom:.8mm;">Sonhos nos inspiram. Metas nos ajudam a transformar desejos em realidade. Mas não precisamos transformar cada área da vida em uma lista interminável de obrigações.</p>
  <p class="corpo-medium" style="color:var(--vinho); margin-bottom:2mm;">Escolha até três metas pessoais que realmente façam sentido para você neste momento.</p>
  ${[1, 2, 3].map(n => `
  <div style="border-left:1mm solid ${CICLO_CORES[(n - 1) % 3]}; padding-left:3mm; margin-bottom:2mm;">
    <div class="h1" style="color:${CICLO_CORES[(n - 1) % 3]}; margin-bottom:1mm; font-size:5.8mm;">META ${n}</div>
    <div style="display:flex; gap:2mm; margin-bottom:1mm;"><span class="corpo-medium" style="flex:none;">O que desejo conquistar?</span><span class="campo" style="flex:1; height:auto;"></span></div>
    <div style="display:flex; gap:2mm; margin-bottom:1mm;"><span class="corpo-medium" style="flex:none;">Por que isso é importante para mim?</span><span class="campo" style="flex:1; height:auto;"></span></div>
    <div style="display:flex; gap:2mm;"><span class="corpo-medium" style="flex:none;">Qual será meu primeiro passo?</span><span class="campo" style="flex:1; height:auto;"></span></div>
    <div style="display:flex; gap:2mm; margin-top:1mm;"><span class="corpo-medium" style="color:var(--vinho); flex:none;">Prazo: ___/___/___</span></div>
  </div>`).join("")}
  <p class="epigrafe" style="text-align:center;">Não é sobre fazer tudo. É sobre avançar na direção do que realmente importa.</p>
`));

paginas.push(pag("impar", `
  <div class="corner" style="right:-2mm; top:-2mm; width:50mm; opacity:.9;"><img src="assets/paisley/paisley-verso.png"></div>
  <div class="titulo-secao" style="margin-bottom:3mm;"><span class="acento">Eu também</span><br>preciso de cuidado</div>
  <p class="corpo" style="max-width:150mm; margin-bottom:1mm;">Cuidar de uma escola exige presença, responsabilidade e dedicação. Mas nenhuma dessas responsabilidades elimina a necessidade de cuidar de si mesma. Seu descanso não precisa ser conquistado depois de terminar todas as tarefas. Sua saúde não pode ser sempre o último compromisso da agenda.</p>
  <p class="corpo-medium" style="color:var(--verde); margin-bottom:4mm;">Cuidar de você também faz parte do seu planejamento.</p>
  ${[
    "O que me faz bem e quero fazer com mais frequência?",
    "Quais sinais mostram que estou ultrapassando meus limites?",
    "O que preciso aprender a dizer não?",
    "Quais cuidados comigo quero priorizar em 2027?",
    "Um compromisso que assumo com meu bem-estar:"
  ].map(q => `<div style="display:flex; gap:2mm; margin-bottom:3mm;"><span style="flex:none; width:1mm; background:var(--coral);">&nbsp;</span><div style="flex:1;"><p class="corpo-medium" style="margin-bottom:1mm;">${q}</p><div class="campo"></div></div></div>`).join("")}
`));

paginas.push(pag("par", `
  <div class="corner" style="left:-3mm; top:-3mm; width:14mm; opacity:.9;"><img src="assets/paisley/paisley-frente.png"></div>
  <div class="titulo-secao" style="margin:11mm 0 2.5mm;">Pequenos hábitos,<br><span class="acento">grandes mudanças</span></div>
  <p class="corpo" style="max-width:150mm; margin-bottom:1mm;">Nem sempre são as grandes decisões que transformam nossa vida. Muitas vezes, são as pequenas atitudes que conseguimos repetir, mesmo nos dias comuns, que nos aproximam de quem desejamos ser.</p>
  <p class="corpo" style="max-width:150mm; margin-bottom:4mm;">Pense em hábitos simples, possíveis e alinhados à sua realidade.</p>
  <div style="display:flex; gap:9mm;">
    <div style="flex:1;">
      <p class="h2" style="color:var(--verde); margin-bottom:3mm;">Três hábitos que quero<br>cultivar em 2027</p>
      ${[1, 2, 3].map(n => `<div style="margin-bottom:4mm;"><div style="display:flex; align-items:baseline; gap:2mm;"><span class="h1" style="color:${CICLO_CORES[(n - 1) % 3]};">0${n}.</span><span class="campo" style="flex:1; height:auto;"></span></div><p class="legenda" style="opacity:.6; margin:1.5mm 0 .6mm;">Por que quero cultivá-lo?</p><div class="campo"></div></div>`).join("")}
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
        <tbody>${[1, 2, 3].map(n => `<tr><td class="corpo-medium" style="padding:1.6mm 2mm; border-bottom:.3mm solid var(--linha);">0${n}</td>${meses.map(() => `<td style="padding:1.6mm; border-bottom:.3mm solid var(--linha); text-align:center;"><span style="display:inline-block; width:3mm; height:3mm; border:.3mm solid var(--linha);"></span></td>`).join("")}</tr>`).join("")}</tbody>
      </table>`).join("")}
    </div>
  </div>
  <p class="epigrafe" style="text-align:center;">Constância não é fazer perfeitamente. É continuar, mesmo quando precisamos recomeçar.</p>
`));

paginas.push(pag("impar", `
  <div class="corner" style="left:-2mm; top:-2mm; width:17mm; opacity:.9;"><img src="assets/paisley/paisley-frente.png"></div>
  <div class="corner" style="right:-3mm; bottom:-3mm; width:30mm; opacity:.9;"><img src="assets/paisley/paisley-verso.png"></div>
  <div class="titulo-secao" style="margin:13mm 0 3mm;">Meu compromisso<br>comigo mesma</div>
  <p class="corpo" style="max-width:150mm; margin-bottom:1mm;">Antes de começar a planejar a escola, quero que você faça um último exercício. Pense em tudo o que escreveu até aqui: seus sonhos, suas necessidades, seus limites, suas metas e a mulher que deseja ser.</p>
  <p class="corpo-medium" style="margin-bottom:4mm;">Agora, transforme essas reflexões em um compromisso pessoal.</p>
  <p class="h1" style="color:var(--vinho); margin-bottom:2.5mm;">Em 2027, eu me comprometo a…</p>
  ${["Cuidar mais de:", "Dedicar tempo para:", "Respeitar:", "Ter coragem de:", "Não deixar para depois:"].map(l => `<div style="display:flex; gap:2mm; margin-bottom:2mm;"><span class="corpo-medium" style="color:var(--verde); flex:none;">${l}</span><span class="campo" style="flex:1; height:auto;"></span></div>`).join("")}
  <p class="h2" style="margin:4mm 0 2mm;">Uma promessa que faço a mim mesma:</p>
  <div class="campo" style="margin-bottom:1.5mm;"></div><div class="campo" style="margin-bottom:1.5mm;"></div><div class="campo" style="margin-bottom:4mm;"></div>
  <div style="display:flex; gap:12mm; max-width:140mm;">
    <span class="corpo-medium">Data: ___/___/2027</span>
    <span class="corpo-medium">Assinatura: ______________</span>
  </div>
`));

paginas.push(pag("impar", `
  <div class="eyebrow">Parte 2 — A escola que eu quero construir</div>
  <div class="titulo-secao" style="margin-bottom:3mm;">Os pilares da minha gestão</div>
  <p class="corpo" style="margin-bottom:3.5mm;">Dê uma nota de 1 a 10 para cada pilar, três vezes ao longo do ano, e anote uma ação concreta para evoluir.</p>
  <table style="width:100%; border-collapse:collapse;">
    <thead><tr>
      <td class="legenda" style="padding:1mm 1.6mm 1mm 0;">Pilar</td>
      <td class="legenda" style="padding:1mm; text-align:center;">Início</td>
      <td class="legenda" style="padding:1mm; text-align:center;">Meio</td>
      <td class="legenda" style="padding:1mm; text-align:center;">Fim</td>
      <td class="legenda" style="padding:1mm;">Uma ação para evoluir</td>
    </tr></thead>
    <tbody>${pilaresRows()}</tbody>
  </table>
`));

paginas.push(pag("par", `
  <div class="corner" style="left:-4mm; top:-4mm; width:95mm; opacity:.95;"><img src="assets/paisley/paisley-frente.png"></div>
  <div style="position:absolute; left:13mm; bottom:16mm; max-width:125mm;">
    <div class="titulo-mes" style="margin-bottom:2.5mm;">Janeiro</div>
    <div class="eyebrow">Foco do mês</div>
    <div class="h1" style="margin-bottom:3mm;">Planejar e preparar.</div>
    <p class="corpo">Antes de a correria do ano letivo começar, decida o que vai guiar os próximos doze meses — para a escola e para você.</p>
  </div>
`));

paginas.push(pag("impar", `
  <div class="h1" style="margin-bottom:3.5mm;">Calendário de janeiro</div>
  ${calendarioMes(ANO, 0)}
`));

paginas.push(semanalAltA(new Date(2027, 0, 4)));

paginas.push(pag("par", `
  <div class="h1" style="margin-bottom:3.5mm;">Fechamento de janeiro</div>
  <div style="display:grid; grid-template-columns:1fr 1fr; gap:3mm 9mm; margin-bottom:4mm;">
    <div><div class="legenda" style="margin-bottom:1mm;">Metas alcançadas</div><div class="campo"></div><div class="campo" style="margin-top:1.2mm;"></div></div>
    <div><div class="legenda" style="margin-bottom:1mm;">Metas não alcançadas</div><div class="campo"></div><div class="campo" style="margin-top:1.2mm;"></div></div>
  </div>
  <div class="legenda" style="margin-bottom:1mm;">Resultados da escola e conquistas pessoais</div>
  <div class="campo" style="margin-bottom:1.2mm;"></div><div class="campo" style="margin-bottom:4mm;"></div>
  <div class="legenda" style="margin-bottom:1mm;">Dificuldades enfrentadas e ajustes necessários</div>
  <div class="campo" style="margin-bottom:1.2mm;"></div><div class="campo" style="margin-bottom:4mm;"></div>
  <div style="display:grid; grid-template-columns:1fr 1fr; gap:3mm 9mm;">
    <div><div class="legenda" style="margin-bottom:1mm;">Pendências para fevereiro</div><div class="campo"></div></div>
    <div><div class="legenda" style="margin-bottom:1mm;">Prioridades de fevereiro</div><div class="campo"></div></div>
  </div>
`));

const corpo = paginas.join("\n");

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>Planner da Diretora 2027 — protótipos</title>
<link rel="stylesheet" href="styles/tokens.css">
<link rel="stylesheet" href="styles/print.css">
</head>
<body>
${corpo}
</body>
</html>
`;

const out = path.join(__dirname, "..", "planner.html");
fs.writeFileSync(out, html, "utf8");
console.log("Gerado:", out, "—", paginas.length, "itens (" + (html.match(/class="pagina/g) || []).length + " páginas físicas)");
