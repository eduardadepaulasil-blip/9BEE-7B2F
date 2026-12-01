(function () {
  "use strict";
  var PREFIX = "planner2027:";
  var indiceData = JSON.parse(document.getElementById("indice-data").textContent);
  var appEl = document.getElementById("app");
  var stage = document.getElementById("stage");
  var stageInner = document.getElementById("stage-inner");
  var nodes = Array.prototype.slice.call(stageInner.children); // 1 <section.pagina> ou <div.dupla> por item do índice
  var current = 0;
  var mode = "single"; // "single" | "spread"
  var zoom = 0.42;
  var fit = true; // true = recalcula o zoom a cada render/resize para caber na tela

  // ---------- barra lateral ----------
  var indiceEl = document.getElementById("indice");
  var itemEls = [];
  (function buildIndice() {
    var lastParte = undefined;
    indiceData.forEach(function (entry, i) {
      if (entry.parte !== lastParte) {
        var h = document.createElement("div");
        h.className = "indice-parte";
        h.textContent = entry.parte || "Abertura";
        indiceEl.appendChild(h);
        lastParte = entry.parte;
      }
      var b = document.createElement("button");
      b.type = "button";
      b.className = "indice-item";
      b.textContent = entry.titulo;
      b.addEventListener("click", function () { go(i); });
      indiceEl.appendChild(b);
      itemEls.push(b);
    });
  })();

  document.getElementById("btn-collapse").addEventListener("click", function () { appEl.classList.add("collapsed"); setTimeout(computeFitIfNeeded, 200); });
  document.getElementById("btn-expand").addEventListener("click", function () { appEl.classList.remove("collapsed"); setTimeout(computeFitIfNeeded, 200); });

  // ---------- navegação ----------
  function isPar(node) { return node.classList && node.classList.contains("par"); }
  function isImpar(node) { return node.classList && node.classList.contains("impar"); }
  function isDupla(node) { return node.classList && node.classList.contains("dupla"); }

  function paginasVisiveis() {
    var toShow = [current];
    if (mode === "spread" && !isDupla(nodes[current])) {
      var n = nodes[current];
      // só junta duas páginas únicas num par — um nó ".dupla" já é, sozinho,
      // uma dupla página pronta (ex.: a primeira semana cheia de um mês logo
      // após o painel financeiro), então nunca deve ser somado a outra página.
      if (isPar(n) && nodes[current + 1] && !isDupla(nodes[current + 1])) toShow = [current, current + 1];
      else if (isImpar(n) && nodes[current - 1] !== undefined && nodes[current - 1] && !isDupla(nodes[current - 1])) toShow = [current - 1, current];
    }
    return toShow;
  }

  function computeFitScale(visibleIdx) {
    var totalW = 0, maxH = 0;
    visibleIdx.forEach(function (i) {
      var n = nodes[i];
      if (!n) return;
      totalW += n.offsetWidth;
      maxH = Math.max(maxH, n.offsetHeight);
    });
    totalW += Math.max(0, visibleIdx.length - 1) * 6;
    if (!totalW || !maxH) return zoom;
    var pad = 64;
    var availW = stage.clientWidth - pad;
    var availH = stage.clientHeight - pad;
    var s = Math.min(availW / totalW, availH / maxH);
    return Math.max(0.1, Math.min(1.5, Math.round(s * 100) / 100));
  }

  function computeFitIfNeeded() {
    if (!fit) return;
    zoom = computeFitScale(paginasVisiveis());
    applyZoomOnly();
  }

  function applyZoomOnly() {
    document.getElementById("zoom-label").textContent = Math.round(zoom * 100) + "%";
    stageInner.style.transform = "scale(" + zoom + ")";
    document.getElementById("btn-fit").classList.toggle("is-active", fit);
  }

  function render() {
    nodes.forEach(function (n) { n.style.display = "none"; });
    var toShow = paginasVisiveis();
    toShow.forEach(function (i) { if (nodes[i]) nodes[i].style.display = ""; });

    itemEls.forEach(function (el, i) { el.classList.toggle("is-current", i === current); });
    var entry = indiceData[current];
    document.getElementById("toolbar-label").textContent = (current + 1) + " / " + indiceData.length + " — " + entry.titulo;
    document.getElementById("btn-single").classList.toggle("is-active", mode === "single");
    document.getElementById("btn-spread").classList.toggle("is-active", mode === "spread");

    if (fit) zoom = computeFitScale(toShow);
    applyZoomOnly();

    var active = itemEls[current];
    if (active) active.scrollIntoView({ block: "nearest" });
  }

  function go(i) {
    current = Math.max(0, Math.min(indiceData.length - 1, i));
    render();
  }

  document.getElementById("btn-prev").addEventListener("click", function () { go(current - 1); });
  document.getElementById("btn-next").addEventListener("click", function () { go(current + 1); });
  document.getElementById("btn-single").addEventListener("click", function () { mode = "single"; render(); });
  document.getElementById("btn-spread").addEventListener("click", function () { mode = "spread"; render(); });
  document.getElementById("btn-fit").addEventListener("click", function () { fit = true; render(); });
  document.getElementById("btn-zoom-in").addEventListener("click", function () { fit = false; zoom = Math.min(1.5, Math.round((zoom + 0.05) * 100) / 100); applyZoomOnly(); });
  document.getElementById("btn-zoom-out").addEventListener("click", function () { fit = false; zoom = Math.max(0.1, Math.round((zoom - 0.05) * 100) / 100); applyZoomOnly(); });
  document.addEventListener("keydown", function (e) {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    if (e.key === "ArrowRight") go(current + 1);
    if (e.key === "ArrowLeft") go(current - 1);
  });
  var resizeTimer = null;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(computeFitIfNeeded, 120);
  });

  // ---------- campos digitáveis: autosalvamento no navegador ----------
  function restoreFields() {
    stageInner.querySelectorAll("[data-field]").forEach(function (el) {
      var v = localStorage.getItem(PREFIX + el.dataset.field);
      if (v === null) return;
      if (el.type === "checkbox") el.checked = v === "1";
      else el.value = v;
    });
  }
  stageInner.addEventListener("input", function (e) {
    var el = e.target;
    if (!el.dataset || !el.dataset.field) return;
    var v = el.type === "checkbox" ? (el.checked ? "1" : "0") : el.value;
    localStorage.setItem(PREFIX + el.dataset.field, v);
  });
  stageInner.addEventListener("change", function (e) {
    var el = e.target;
    if (el.type === "checkbox" && el.dataset && el.dataset.field) {
      localStorage.setItem(PREFIX + el.dataset.field, el.checked ? "1" : "0");
    }
  });

  // ---------- exportar / importar preenchimento ----------
  document.getElementById("btn-export").addEventListener("click", function () {
    var data = {};
    Object.keys(localStorage).forEach(function (k) {
      if (k.indexOf(PREFIX) === 0) data[k.slice(PREFIX.length)] = localStorage.getItem(k);
    });
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = "planner-2027-preenchimento.json";
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });
  document.getElementById("input-import").addEventListener("change", function (e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var data = JSON.parse(reader.result);
        Object.keys(data).forEach(function (k) { localStorage.setItem(PREFIX + k, data[k]); });
        restoreFields();
        window.alert("Preenchimento importado.");
      } catch (err) {
        window.alert("Não consegui ler esse arquivo. Confirme que é um .json exportado daqui.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  });

  // ---------- exportar / imprimir PDF ----------
  document.getElementById("btn-print").addEventListener("click", function () {
    if (typeof window.print === "function") window.print();
  });

  // ---------- planejamento financeiro: resultado e totais calculados automaticamente ----------
  function fmtReais(n) {
    return "R$ " + n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function parseReais(str) {
    if (!str) return 0;
    var v = parseFloat(String(str).replace(/[^\d,.-]/g, "").replace(",", "."));
    return isNaN(v) ? 0 : v;
  }
  function financeiroRecalc() {
    var totals = { prevista: 0, realizada: 0, despesa: 0 };
    document.querySelectorAll(".fin-row").forEach(function (row) {
      var get = function (tipo) { var el = row.querySelector('[data-fin="' + tipo + '"]'); return el ? parseReais(el.value) : 0; };
      var prevista = get("prevista"), realizada = get("realizada"), despesa = get("despesa");
      var out = row.querySelector(".fin-resultado");
      if (out) out.textContent = fmtReais(realizada - despesa);
      totals.prevista += prevista; totals.realizada += realizada; totals.despesa += despesa;
    });
    var totalRow = document.querySelector(".fin-total-row");
    if (totalRow) {
      totalRow.querySelectorAll(".fin-total").forEach(function (el) { el.textContent = fmtReais(totals[el.dataset.fin] || 0); });
      var outTotal = totalRow.querySelector(".fin-resultado-total");
      if (outTotal) outTotal.textContent = fmtReais(totals.realizada - totals.despesa);
    }
  }
  stageInner.addEventListener("input", function (e) {
    if (e.target.classList && e.target.classList.contains("fin-input")) financeiroRecalc();
  });

  // ---------- painel mensal (financeiro + matrículas + régua) ----------
  function valorDe(cls) {
    var el = document.querySelector("." + cls);
    return el ? parseReais(el.value) : 0;
  }
  function fmtPct(n) {
    if (!isFinite(n)) return "—";
    return Math.round(n) + "%";
  }
  // janeiro: campos jf-..., ja-..., outputs regua-ocupacao-jan / regua-faturamento-jan
  function janeiroRecalc() {
    var saldoInicial = valorDe("jf-saldo-inicial");
    var receitaPrevista = valorDe("jf-receita-prevista");
    var receitaRealizada = valorDe("jf-receita-realizada");
    var despesasRealizadas = valorDe("jf-despesas-realizadas");
    var resultado = receitaRealizada - despesasRealizadas;
    var saldoFinal = saldoInicial + resultado;
    var outResultado = document.querySelector(".jf-resultado");
    var outSaldoFinal = document.querySelector(".jf-saldo-final");
    if (outResultado) outResultado.textContent = fmtReais(resultado);
    if (outSaldoFinal) outSaldoFinal.textContent = fmtReais(saldoFinal);

    var alunosFinal = valorDe("ja-final");
    var vagas = valorDe("ja-vagas");
    var ocupacao = (alunosFinal + vagas) > 0 ? (alunosFinal / (alunosFinal + vagas)) * 100 : NaN;
    var outOcupacao = document.querySelector(".ja-ocupacao");
    if (outOcupacao) outOcupacao.textContent = fmtPct(ocupacao);
    var outReguaOcupacao = document.querySelector(".regua-ocupacao-jan");
    if (outReguaOcupacao) outReguaOcupacao.textContent = fmtPct(ocupacao);

    var alcance = receitaPrevista > 0 ? (receitaRealizada / receitaPrevista) * 100 : NaN;
    var outReguaFaturamento = document.querySelector(".regua-faturamento-jan");
    if (outReguaFaturamento) outReguaFaturamento.textContent = fmtPct(alcance);
  }
  stageInner.addEventListener("input", function (e) {
    var el = e.target;
    if (!el.dataset || !el.dataset.field) return;
    if (Array.prototype.some.call(el.classList, function (c) { return /^j[fa]-/.test(c); })) janeiroRecalc();
  });

  // painel mensal genérico (fevereiro em diante): campos fin-.../aluno-... e outputs
  // painel-resultado / painel-saldo-final / painel-ocupacao / painel-regua-ocupacao /
  // painel-regua-faturamento, todos escopados dentro de ".painel-mensal[data-mes]" —
  // uma função só serve qualquer quantidade de meses, sem precisar de um recalc por mês.
  function painelRecalc(wrapper) {
    function valorDoPainel(cls) {
      var el = wrapper.querySelector("." + cls);
      return el ? parseReais(el.value) : 0;
    }
    var saldoInicial = valorDoPainel("fin-saldo-inicial");
    var receitaPrevista = valorDoPainel("fin-receita-prevista");
    var receitaRealizada = valorDoPainel("fin-receita-realizada");
    var despesasRealizadas = valorDoPainel("fin-despesas-realizadas");
    var resultado = receitaRealizada - despesasRealizadas;
    var saldoFinal = saldoInicial + resultado;
    var outResultado = wrapper.querySelector(".painel-resultado");
    var outSaldoFinal = wrapper.querySelector(".painel-saldo-final");
    if (outResultado) outResultado.textContent = fmtReais(resultado);
    if (outSaldoFinal) outSaldoFinal.textContent = fmtReais(saldoFinal);

    var alunosFinal = valorDoPainel("aluno-final");
    var vagas = valorDoPainel("aluno-vagas");
    var ocupacao = (alunosFinal + vagas) > 0 ? (alunosFinal / (alunosFinal + vagas)) * 100 : NaN;
    var outOcupacao = wrapper.querySelector(".painel-ocupacao");
    if (outOcupacao) outOcupacao.textContent = fmtPct(ocupacao);
    var outReguaOcupacao = wrapper.querySelector(".painel-regua-ocupacao");
    if (outReguaOcupacao) outReguaOcupacao.textContent = fmtPct(ocupacao);

    var alcance = receitaPrevista > 0 ? (receitaRealizada / receitaPrevista) * 100 : NaN;
    var outReguaFaturamento = wrapper.querySelector(".painel-regua-faturamento");
    if (outReguaFaturamento) outReguaFaturamento.textContent = fmtPct(alcance);
  }
  function recalcAllPaineis() {
    stageInner.querySelectorAll(".painel-mensal").forEach(painelRecalc);
  }
  stageInner.addEventListener("input", function (e) {
    var el = e.target;
    var wrapper = el.closest && el.closest(".painel-mensal");
    if (wrapper) painelRecalc(wrapper);
  });

  restoreFields();
  financeiroRecalc();
  janeiroRecalc();
  recalcAllPaineis();
  render();
})();
