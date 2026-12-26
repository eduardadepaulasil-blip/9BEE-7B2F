// Gera amostra.html — as 9 páginas de amostra pedidas no brief de refinamento
// visual (papelaria premium, paleta rosa/framboesa/areia/pêssego, tipografia
// mais leve, navegação discreta, financeiro redesenhado). Para aprovação da
// Eduarda antes de replicar a reformulação para o planner inteiro.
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

// cartão de meta discreto: fundo clarinho, valor sublinhado, sem caixa forte
function cartaoMeta(label, bg, placeholder = "") {
  return `<div style="background:${bg}; border-radius:2mm; padding:3mm 3.2mm; display:flex; flex-direction:column; align-items:center; text-align:center;">
    <div class="legenda" style="margin-bottom:1.6mm;">${label}</div>
    ${campo("display:block; width:100%; height:5mm; text-align:center; font-family:'Montserrat',sans-serif; font-size:3.8mm; font-weight:700; color:var(--framboesa); border:none; border-bottom:.3mm solid var(--rosa-antigo);", placeholder)}
  </div>`;
}

// régua de evolução delicada 0–100%, sem segmentos grossos
function reguaEvolucao(label) {
  const segmentos = [...Array(20)].map(() => { fieldSeq++; return `<input type="checkbox" class="campo-check segmento" data-field="a${fieldSeq}">`; }).join("");
  return `<div style="margin-bottom:4mm;">
    <div style="display:flex; align-items:baseline; justify-content:space-between; margin-bottom:1.4mm;">
      <span class="corpo-medium" style="font-size:3.4mm;">${label}</span>
      <output class="legenda" style="opacity:.5;">—</output>
    </div>
    <div style="display:flex; width:100%; border-radius:2mm; overflow:hidden;">${segmentos}</div>
    <div style="display:flex; justify-content:space-between; margin-top:.8mm;"><span class="legenda" style="font-size:2.1mm;">0%</span><span class="legenda" style="font-size:2.1mm;">50%</span><span class="legenda" style="font-size:2.1mm;">100%</span></div>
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
// 1 — CAPA PRINCIPAL — imagem enviada pela Eduarda, usada integralmente,
// sem recriar textos, cores, proporções ou elementos.
// ============================================================
paginas.push(pag("capa-principal", `
  <img src="assets/capa-aprovada-vertical.png" alt="Capa — Planner da Diretora 2027" style="position:absolute; inset:0; width:100%; height:100%; object-fit:cover;">
`, "pagina sem-chrome"));

// ============================================================
// 2 — ABERTURA DE JANEIRO — composição mais expressiva que as páginas de
// escrita, com um único paisley completo (não espalhado), nome do mês em
// Montserrat ExtraBold minúsculo e cores suaves da paleta interna.
// ============================================================
paginas.push(pag("capa-janeiro", `
  ${ornamento("canto_inferior_direito.png", "bottom:4mm; right:4mm; width:72mm; z-index:1; opacity:.92;")}
  <div style="position:relative; z-index:2; display:flex; flex-direction:column; align-items:center; justify-content:center; height:100%; text-align:center;">
    <div class="titulo-mes" style="font-size:22mm;">janeiro.</div>
    <div style="font-family:'Montserrat',sans-serif; font-weight:600; font-size:3.8mm; letter-spacing:.3mm; text-transform:uppercase; color:var(--rosa-antigo); margin:6mm 0 5mm;">o ano começa com você</div>
    <p class="frase-capa" style="max-width:118mm; opacity:.85;">Ano novo, página em branco e uma diretora pronta para escrever a sua melhor versão — dentro e fora da escola.</p>
  </div>
`, "pagina com-chrome", 0, "", "background:var(--areia);"));

// ============================================================
// 3 — CALENDÁRIO MENSAL — bordas finas e claras, datas pequenas sem círculo,
// quadrantes brancos amplos, cabeçalho discreto, feriados com destaque sutil.
// ============================================================
function construirCalendarioJaneiroInner() {
  const ano = ANO, mes = 0;
  const primeiro = new Date(ano, mes, 1), ultimo = new Date(ano, mes + 1, 0);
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
        const foraDoMes = d.getMonth() !== mes;
        const feriado = FERIADOS[ymd(d)];
        return `<div style="flex:1; min-width:0; background:#fff; border:.2mm solid var(--linha); display:flex; flex-direction:column; padding:1.6mm 1.8mm; overflow:hidden;">
          <div class="numero-data" style="${foraDoMes ? "opacity:.25;" : ""}">${d.getDate()}</div>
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
        <div><div class="eyebrow" style="margin-bottom:0;">Calendário de</div><div class="h1" style="font-size:7mm;">janeiro</div></div>
        <div class="legenda">segunda a domingo</div>
      </div>
      ${header}
      <div style="flex:1; min-height:0; display:flex; flex-direction:column; gap:.4mm;">${linhasHtml}</div>
      ${notas}
    </div>`;
}
paginas.push(pag("calendario-janeiro", construirCalendarioJaneiroInner(), "pagina com-chrome", 0, "gestao"));

// ============================================================
// 4 — PLANEJAMENTO SEMANAL (2 páginas) — linhas e cabeçalhos suavizados,
// cor só nos títulos e pequenos detalhes.
// ============================================================
(function () {
  const segunda = new Date(ANO, 0, 4);
  const datas = []; for (let i = 0; i < 7; i++) datas.push(addDias(segunda, i));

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

  const esquerda = pag("semana-04jan-esq", `
    <div style="display:flex; flex-direction:column; height:100%;">
      <div class="h2" style="font-style:italic; margin-bottom:2.6mm; flex:none;">semana de 04 a 10 de janeiro</div>
      <div style="flex:1; min-height:0; display:flex; flex-direction:column;">${datas.slice(0, 4).map(faixaDia).join("")}</div>
    </div>
  `, "pagina com-chrome", 0, "gestao");

  const organizacaoSemana = `<div style="flex:1; min-height:0; display:flex; flex-direction:column; margin-top:3mm;">
    <div class="h2" style="font-style:italic; margin-bottom:3mm; flex:none;">organização da semana</div>
    <div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">
      <div style="flex:1; min-height:0; display:flex; flex-direction:column;"><div class="legenda" style="margin-bottom:1.4mm; flex:none;">Prioridades</div><div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1, 2, 3].map(() => campo("display:block; width:100%; height:auto; flex:1;")).join("")}</div></div>
      <div style="flex:1; min-height:0; display:flex; flex-direction:column; margin-top:3mm;"><div class="legenda" style="margin-bottom:1.4mm; flex:none;">Delegações</div><div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1, 2, 3].map(() => campo("display:block; width:100%; height:auto; flex:1;")).join("")}</div></div>
      <div style="flex:1; min-height:0; display:flex; flex-direction:column; margin-top:3mm;"><div class="legenda" style="margin-bottom:1.4mm; flex:none;">Pendências</div><div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[0, 1, 2, 3].map(() => campo("display:block; width:100%; height:auto; flex:1;")).join("")}</div></div>
    </div>
    <p class="epigrafe" style="font-size:3.1mm; opacity:.75; margin-top:3mm; flex:none;">A primeira semana de um novo ciclo não precisa ser perfeita — precisa ser real.</p>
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
// 5 — MEUS NÚMEROS, MINHAS DECISÕES — redesenho completo: editorial, sem
// círculos grandes, indicadores gigantes, barras grossas ou caixas escuras.
// ============================================================
(function () {
  const campoValor = (w = "26mm") => { fieldSeq++; return `<input type="text" class="campo campo-input" data-field="a${fieldSeq}" style="width:${w}; height:auto; text-align:right;" placeholder="R$">`; };
  const campoNum = (w = "16mm") => { fieldSeq++; return `<input type="text" class="campo campo-input" data-field="a${fieldSeq}" style="width:${w}; height:auto; text-align:right;">`; };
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
    <div style="display:flex; border-bottom:.3mm solid var(--grafite); opacity:1; padding-bottom:1.2mm; margin-bottom:1.6mm;">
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
    <div style="display:flex; justify-content:space-between; align-items:baseline;"><span class="corpo-medium" style="font-size:3.5mm;">Taxa de ocupação</span><output class="legenda" style="opacity:.5;">—</output></div>
  </div>`;

  const minhaEvolucao = `<div style="flex:none; margin:5mm 0 4mm;">
    <div class="legenda" style="margin-bottom:2mm;">Minha evolução</div>
    ${reguaEvolucao("Alcance da meta de faturamento")}
    ${reguaEvolucao("Ocupação das vagas")}
  </div>`;

  const minhasDecisoes = `<div style="flex:1; min-height:0; background:var(--areia); border-radius:2mm; padding:4mm 4.5mm; display:flex; flex-direction:column; justify-content:space-between;">
    <div class="legenda" style="margin-bottom:0;">Minhas decisões</div>
    ${[
      "Minha principal prioridade financeira neste mês.",
      "Uma oportunidade de crescimento que identifiquei.",
      "Uma ação para melhorar meus resultados."
    ].map(t => `<div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:flex-end;"><p class="corpo-medium" style="font-size:3.4mm; margin-bottom:1.2mm;">${t}</p>${campo("display:block; width:100%; background:transparent;")}</div>`).join("")}
  </div>`;

  paginas.push(pag("meus-numeros", `
    <div style="display:flex; flex-direction:column; height:100%;">
      <div class="titulo-secao" style="font-size:6.6mm; margin-bottom:1.6mm; flex:none;">meus números,<br>minhas decisões</div>
      <p class="corpo" style="margin-bottom:3.6mm; font-size:3.5mm; flex:none;">Acompanhamento financeiro e de matrículas de janeiro.</p>
      ${resumoMes}
      ${tabelaPlanejadoRealizado}
      <div style="display:flex; gap:6mm; flex:none; margin-bottom:0;">${acompanhamentoFinanceiro}${acompanhamentoMatriculas}</div>
      ${minhaEvolucao}
      ${minhasDecisoes}
    </div>
  `, "pagina com-chrome", 0, "financeiro"));
})();

// ============================================================
// 6 — PLANEJAMENTO FINANCEIRO ANUAL — mesma linguagem visual: cartões de
// metas com fundos suaves, tabela minimalista, linhas delicadas.
// ============================================================
(function () {
  const campoFin = (placeholder) => { fieldSeq++; return `<input type="text" class="campo campo-input" data-field="a${fieldSeq}" style="display:block; width:100%; height:3.6mm; text-align:center; font-size:2.6mm; border-bottom-color:var(--linha);" placeholder="${placeholder || "R$"}">`; };
  const cores = ["var(--rosa-cha)", "var(--pessego)", "var(--areia)"];
  const linhasFin = MESES.map((m, i) => `<tr style="background:${i % 2 ? "var(--rosa-cha)" : "transparent"};">
      <td class="corpo-medium" style="padding:1mm 1.6mm; border-bottom:.2mm solid var(--linha); font-size:2.7mm;">${m}</td>
      <td style="padding:.6mm 1mm; border-bottom:.2mm solid var(--linha);">${campoFin()}</td>
      <td style="padding:.6mm 1mm; border-bottom:.2mm solid var(--linha);">${campoFin()}</td>
      <td style="padding:.6mm 1mm; border-bottom:.2mm solid var(--linha);">${campoFin()}</td>
      <td style="padding:.6mm 1mm; border-bottom:.2mm solid var(--linha); text-align:center; font-size:2.7mm; font-weight:700; color:var(--framboesa);">—</td>
    </tr>`).join("");

  paginas.push(pag("financeiro-anual", `
    <div style="display:flex; flex-direction:column; height:100%;">
      <div class="titulo-secao" style="font-size:6.6mm; margin-bottom:1.6mm; flex:none;">planejamento<br>financeiro anual</div>
      <p class="corpo" style="margin-bottom:3mm; font-size:3.5mm; flex:none;">Planejar as finanças da escola ao longo do ano é o que permite investir, crescer e oferecer melhores condições de trabalho e atendimento.</p>
      <div class="legenda" style="margin-bottom:1.4mm; flex:none;">Meus objetivos financeiros</div>
      <div style="display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:2mm; margin-bottom:4mm; flex:none;">
        ${cartaoMeta("Meta de faturamento mensal", cores[0])}
        ${cartaoMeta("Meta de faturamento anual", cores[1])}
        ${cartaoMeta("Limite de despesas mensais", cores[2])}
        ${cartaoMeta("Meta de reserva financeira", cores[0])}
        ${cartaoMeta("Meta de inadimplência", cores[1], "%")}
        ${cartaoMeta("Margem de resultado desejada", cores[2], "%")}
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
  `, "pagina com-chrome", 0, "financeiro"));
})();

// ============================================================
// 7 — QUEM SOU E QUEM DESEJO SER — composição afetiva e editorial.
// ============================================================
paginas.push(pag("quem-sou", `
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
`, "pagina com-chrome", 0, "vida"));

// ============================================================
// 8 — MINHA PALAVRA PARA 2027 — mesmo texto original, composição mais
// afetiva e editorial.
// ============================================================
paginas.push(pag("minha-palavra", `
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
`, "pagina com-chrome", 0, "vida"));

// ============================================================
// 9 — FECHAMENTO MENSAL (2 páginas) — caixas pastel alternadas, sem
// preencher a página toda de cor.
// ============================================================
(function () {
  const cores = ["var(--rosa-cha)", "var(--pessego)", "var(--areia)", "var(--branco)"];
  const quadro = (bg, titulo, nLinhas) => `<div style="flex:1; background:${bg}; border-radius:2.5mm; padding:3.4mm 3.8mm; display:flex; flex-direction:column;${bg === "var(--branco)" ? " border:.2mm solid var(--linha);" : ""}"><p class="corpo-medium" style="color:var(--framboesa); margin-bottom:2mm; font-size:3.6mm; flex:none;">${titulo}</p><div style="flex:1; min-height:0; display:flex; flex-direction:column; justify-content:space-between;">${[...Array(nLinhas)].map(() => campo("display:block; width:100%; height:6mm; background:transparent;")).join("")}</div></div>`;

  const pA = pag("fechamento-jan-a", `
    <div style="display:flex; flex-direction:column; height:100%;">
      <div class="eyebrow" style="flex:none;">Antes de seguir, reconheça o caminho</div>
      <div class="h1" style="font-style:italic; margin-bottom:3mm; flex:none;">fechamento de janeiro</div>
      <div class="legenda" style="margin-bottom:1.6mm; flex:none;">Gestão escolar</div>
      <div style="display:grid; grid-template-columns:1fr 1fr; grid-template-rows:minmax(0,1fr) minmax(0,1fr); gap:3.4mm; flex:1; min-height:0; margin-bottom:4mm;">
        ${quadro(cores[0], "Metas alcançadas", 3)}
        ${quadro(cores[1], "Metas não alcançadas", 3)}
        ${quadro(cores[2], "Principais resultados", 3)}
        ${quadro(cores[3], "Dificuldades enfrentadas", 3)}
      </div>
      <div style="background:var(--areia); border-radius:2.5mm; padding:3.4mm 4mm; flex:none;">
        <p class="corpo-medium" style="color:var(--framboesa); margin-bottom:2mm;">Pendências</p>
        ${[0, 1, 2].map(() => campo("display:block; width:100%; margin-bottom:2mm; background:transparent;")).join("")}
      </div>
    </div>
  `, "pagina com-chrome", 0, "gestao");

  const pB = pag("fechamento-jan-b", `
    <div style="display:flex; flex-direction:column; height:100%;">
      <div class="legenda" style="margin-bottom:2.6mm; flex:none;">Minha vida</div>
      <div style="display:grid; grid-template-columns:1fr 1fr; grid-template-rows:minmax(0,1fr) minmax(0,1fr); gap:3.4mm; flex:1; min-height:0; margin-bottom:4mm;">
        ${quadro(cores[1], "Uma conquista da qual me orgulho", 3)}
        ${quadro(cores[0], "Um momento especial fora da escola", 3)}
        ${quadro(cores[3], "O que consegui fazer por mim", 3)}
        ${quadro(cores[2], "O que não quero carregar adiante", 3)}
      </div>
      <div style="background:var(--rosa-cha); border-radius:2.5mm; padding:3.4mm 4mm; flex:none; margin-bottom:3mm;">
        <p class="corpo-medium" style="color:var(--framboesa); margin-bottom:2mm;">Prioridades para fevereiro</p>
        ${[0, 1, 2].map(() => campo("display:block; width:100%; margin-bottom:2mm; background:transparent;")).join("")}
      </div>
      <p class="epigrafe" style="flex:none;">Nem todo progresso pode ser medido em números. Reconheça também aquilo que mudou em você.</p>
    </div>
  `, "pagina com-chrome", 0, "vida");

  paginas.push(`<div class="dupla">${pA}${pB}</div>`);
})();

// ============================================================
// índice mínimo (amostra) + montagem final
// ============================================================
const INDICE = [
  { id: "capa-principal", titulo: "Capa principal" },
  { id: "capa-janeiro", titulo: "Abertura de janeiro" },
  { id: "calendario-janeiro", titulo: "Calendário de janeiro" },
  { id: "semana-04jan-esq", titulo: "Semana 04–10 jan. (1/2)" },
  { id: "semana-04jan-dir", titulo: "Semana 04–10 jan. (2/2)" },
  { id: "meus-numeros", titulo: "Meus números, minhas decisões" },
  { id: "financeiro-anual", titulo: "Planejamento financeiro anual" },
  { id: "quem-sou", titulo: "Quem sou e quem desejo ser" },
  { id: "minha-palavra", titulo: "Minha palavra para 2027" },
  { id: "fechamento-jan-a", titulo: "Fechamento de janeiro (1/2)" },
  { id: "fechamento-jan-b", titulo: "Fechamento de janeiro (2/2)" },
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
      <div><div id="sidebar-title">Planner da Diretora<br>2027 · vertical</div><div id="sidebar-sub">amostra — refinamento visual</div></div>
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
