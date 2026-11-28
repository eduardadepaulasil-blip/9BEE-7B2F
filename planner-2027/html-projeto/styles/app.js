(function () {
  "use strict";
  var PREFIX = "planner2027:";
  var indiceData = JSON.parse(document.getElementById("indice-data").textContent);
  var stageInner = document.getElementById("stage-inner");
  var nodes = Array.prototype.slice.call(stageInner.children); // 1 <section.pagina> ou <div.dupla> por item do índice
  var current = 0;
  var mode = "single"; // "single" | "spread"
  var zoom = 0.42;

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

  // ---------- navegação ----------
  function isPar(node) { return node.classList && node.classList.contains("par"); }
  function isImpar(node) { return node.classList && node.classList.contains("impar"); }
  function isDupla(node) { return node.classList && node.classList.contains("dupla"); }

  function render() {
    nodes.forEach(function (n) { n.style.display = "none"; });
    var toShow = [current];
    if (mode === "spread" && !isDupla(nodes[current])) {
      var n = nodes[current];
      if (isPar(n) && nodes[current + 1]) toShow = [current, current + 1];
      else if (isImpar(n) && nodes[current - 1] !== undefined && nodes[current - 1]) toShow = [current - 1, current];
    }
    toShow.forEach(function (i) { if (nodes[i]) nodes[i].style.display = ""; });

    itemEls.forEach(function (el, i) { el.classList.toggle("is-current", i === current); });
    var entry = indiceData[current];
    document.getElementById("toolbar-label").textContent = (current + 1) + " / " + indiceData.length + " — " + entry.titulo;
    document.getElementById("btn-single").classList.toggle("is-active", mode === "single");
    document.getElementById("btn-spread").classList.toggle("is-active", mode === "spread");
    document.getElementById("zoom-label").textContent = Math.round(zoom * 100) + "%";
    stageInner.style.transform = "scale(" + zoom + ")";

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
  document.getElementById("btn-zoom-in").addEventListener("click", function () { zoom = Math.min(1, Math.round((zoom + 0.05) * 100) / 100); render(); });
  document.getElementById("btn-zoom-out").addEventListener("click", function () { zoom = Math.max(0.2, Math.round((zoom - 0.05) * 100) / 100); render(); });
  document.addEventListener("keydown", function (e) {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    if (e.key === "ArrowRight") go(current + 1);
    if (e.key === "ArrowLeft") go(current - 1);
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

  restoreFields();
  render();
})();
