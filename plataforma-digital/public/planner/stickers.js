/*
 * "Meus adesivos" — camada de decoração do planner online.
 * Não altera app.js nem o conteúdo/diagramação de nenhuma página: só injeta
 * elementos sobre as páginas (filhas absolutamente posicionadas de cada
 * .pagina, que já é position:relative). Usa o MESMO mecanismo de
 * salvamento em nuvem do restante do planner (cloud-sync.js intercepta
 * qualquer chave "planner2027:*" gravada no localStorage), guardando tudo
 * numa única chave "planner2027:stickers" — por isso não precisa de
 * nenhuma rota de API nova.
 */
(function () {
  "use strict";

  var CHAVE = "planner2027:stickers";
  var manifesto = [];
  var estado = {}; // { "<indicePagina>": [ {id, slug, src, x, y, w, h, rot}, ... ] }
  var selecionado = null; // { pageIndex, item, el }
  var painelAberto = false;
  var categoriaAtiva = null;

  function carregarEstado() {
    try {
      estado = JSON.parse(localStorage.getItem(CHAVE) || "{}");
    } catch (e) {
      estado = {};
    }
  }

  function salvarEstado() {
    localStorage.setItem(CHAVE, JSON.stringify(estado));
  }

  function paginaDoIndice(i) {
    return document.querySelectorAll(".pagina")[i] || null;
  }

  function indiceDaPagina(el) {
    return Array.prototype.indexOf.call(document.querySelectorAll(".pagina"), el);
  }

  // ---------- encontra a página mais visível dentro da área de leitura ----------
  function paginaAtual() {
    var stage = document.getElementById("stage");
    if (!stage) return paginaDoIndice(0);
    var areaVisivel = stage.getBoundingClientRect();
    var paginas = document.querySelectorAll(".pagina");
    var melhor = null, melhorArea = -1;
    paginas.forEach(function (p) {
      var r = p.getBoundingClientRect();
      var interX = Math.max(0, Math.min(r.right, areaVisivel.right) - Math.max(r.left, areaVisivel.left));
      var interY = Math.max(0, Math.min(r.bottom, areaVisivel.bottom) - Math.max(r.top, areaVisivel.top));
      var area = interX * interY;
      if (area > melhorArea) { melhorArea = area; melhor = p; }
    });
    return melhor;
  }

  // ---------- renderização ----------
  function limparSelecao() {
    if (selecionado) {
      selecionado.el.classList.remove("selecionado");
      selecionado = null;
    }
  }

  function renderAdesivo(pageIndex, item) {
    var pagina = paginaDoIndice(pageIndex);
    if (!pagina) return;
    var el = document.createElement("div");
    el.className = "adesivo-colocado";
    el.dataset.id = item.id;
    el.style.left = item.x + "%";
    el.style.top = item.y + "%";
    el.style.width = item.w + "%";
    el.style.height = item.h + "%";
    el.style.transform = "rotate(" + item.rot + "deg)";

    var img = document.createElement("img");
    img.src = item.src;
    img.alt = item.label || "";
    img.draggable = false;
    el.appendChild(img);

    ["duplicar", "excluir", "girar", "redimensionar"].forEach(function (tipo) {
      var alca = document.createElement("div");
      alca.className = "adesivo-alca " + tipo;
      alca.textContent = tipo === "duplicar" ? "+" : tipo === "excluir" ? "×" : tipo === "girar" ? "↻" : "";
      el.appendChild(alca);
    });

    pagina.appendChild(el);
    ligarInteracoes(el, pageIndex, item);
    return el;
  }

  function renderTudo() {
    document.querySelectorAll(".adesivo-colocado").forEach(function (n) { n.remove(); });
    Object.keys(estado).forEach(function (pageIndex) {
      estado[pageIndex].forEach(function (item) {
        renderAdesivo(Number(pageIndex), item);
      });
    });
  }

  // ---------- interações: arrastar, girar, redimensionar, duplicar, excluir ----------
  function ligarInteracoes(el, pageIndex, item) {
    el.addEventListener("pointerdown", function (e) {
      var alvo = e.target;
      limparSelecaoOutros(el);
      el.classList.add("selecionado");
      selecionado = { pageIndex: pageIndex, item: item, el: el };

      if (alvo.classList.contains("excluir")) {
        e.preventDefault();
        removerAdesivo(pageIndex, item, el);
        return;
      }
      if (alvo.classList.contains("duplicar")) {
        e.preventDefault();
        duplicarAdesivo(pageIndex, item);
        return;
      }

      var pagina = paginaDoIndice(pageIndex);
      var rectPagina = pagina.getBoundingClientRect();
      var startX = e.clientX, startY = e.clientY;
      var origX = item.x, origY = item.y, origW = item.w, origH = item.h;
      var origRot = item.rot;
      var centroX = rectPagina.left + (item.x + item.w / 2) / 100 * rectPagina.width;
      var centroY = rectPagina.top + (item.y + item.h / 2) / 100 * rectPagina.height;

      var modo = alvo.classList.contains("redimensionar") ? "redimensionar"
               : alvo.classList.contains("girar") ? "girar"
               : "mover";

      el.setPointerCapture(e.pointerId);
      e.preventDefault();

      function mover(ev) {
        if (modo === "mover") {
          var dxPct = (ev.clientX - startX) / rectPagina.width * 100;
          var dyPct = (ev.clientY - startY) / rectPagina.height * 100;
          item.x = origX + dxPct;
          item.y = origY + dyPct;
          el.style.left = item.x + "%";
          el.style.top = item.y + "%";
        } else if (modo === "redimensionar") {
          var dxPct = (ev.clientX - startX) / rectPagina.width * 100;
          var novaW = Math.max(3, origW + dxPct);
          var proporcao = origH / origW;
          item.w = novaW;
          item.h = novaW * proporcao;
          el.style.width = item.w + "%";
          el.style.height = item.h + "%";
        } else if (modo === "girar") {
          var ang = Math.atan2(ev.clientY - centroY, ev.clientX - centroX);
          var graus = ang * 180 / Math.PI + 90;
          item.rot = Math.round(graus);
          el.style.transform = "rotate(" + item.rot + "deg)";
        }
      }
      function soltar(ev) {
        el.releasePointerCapture(e.pointerId);
        document.removeEventListener("pointermove", mover);
        document.removeEventListener("pointerup", soltar);
        salvarEstado();
      }
      document.addEventListener("pointermove", mover);
      document.addEventListener("pointerup", soltar);
    });
  }

  function limparSelecaoOutros(elAtual) {
    document.querySelectorAll(".adesivo-colocado.selecionado").forEach(function (n) {
      if (n !== elAtual) n.classList.remove("selecionado");
    });
  }

  function removerAdesivo(pageIndex, item, el) {
    var lista = estado[pageIndex] || [];
    estado[pageIndex] = lista.filter(function (i) { return i.id !== item.id; });
    el.remove();
    salvarEstado();
    selecionado = null;
  }

  function duplicarAdesivo(pageIndex, item) {
    var novo = Object.assign({}, item, {
      id: "ad-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
      x: Math.min(95 - item.w, item.x + 4),
      y: Math.min(95 - item.h, item.y + 4),
    });
    estado[pageIndex] = estado[pageIndex] || [];
    estado[pageIndex].push(novo);
    renderAdesivo(pageIndex, novo);
    salvarEstado();
  }

  function adicionarAdesivo(itemManifesto) {
    var pagina = paginaAtual();
    if (!pagina) return;
    var pageIndex = indiceDaPagina(pagina);
    var novo = {
      id: "ad-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
      slug: itemManifesto.slug,
      label: itemManifesto.label,
      src: itemManifesto.src,
      x: 40, y: 40, w: 16, h: 16 * 0.8, rot: 0,
    };
    // ajusta proporção real da imagem assim que carregar, mantendo a largura
    var probe = new Image();
    probe.onload = function () {
      novo.h = novo.w * (probe.naturalHeight / probe.naturalWidth);
      estado[pageIndex] = estado[pageIndex] || [];
      estado[pageIndex].push(novo);
      renderAdesivo(pageIndex, novo);
      salvarEstado();
    };
    probe.src = itemManifesto.src;
  }

  // ---------- painel lateral ----------
  function construirPainel() {
    var botao = document.createElement("button");
    botao.id = "adesivos-botao";
    botao.type = "button";
    botao.innerHTML = "✦ Meus adesivos";
    document.body.appendChild(botao);

    var painel = document.createElement("div");
    painel.id = "adesivos-painel";
    painel.innerHTML =
      '<div id="adesivos-cabecalho"><h2>Meus adesivos</h2>' +
      '<button id="adesivos-fechar" type="button" aria-label="Fechar">×</button></div>' +
      '<div id="adesivos-abas"></div>' +
      '<div id="adesivos-grade"></div>';
    document.body.appendChild(painel);

    botao.addEventListener("click", function () {
      painelAberto = !painelAberto;
      painel.classList.toggle("aberto", painelAberto);
    });
    painel.querySelector("#adesivos-fechar").addEventListener("click", function () {
      painelAberto = false;
      painel.classList.remove("aberto");
    });

    document.addEventListener("pointerdown", function (e) {
      if (!e.target.closest(".adesivo-colocado") && !e.target.closest("#adesivos-painel") && !e.target.closest("#adesivos-botao")) {
        limparSelecao();
      }
    });
  }

  function renderAbas() {
    var abasEl = document.getElementById("adesivos-abas");
    var categorias = [];
    manifesto.forEach(function (m) {
      if (categorias.indexOf(m.categoriaLabel) === -1) categorias.push(m.categoriaLabel);
    });
    categoriaAtiva = categoriaAtiva || categorias[0];
    abasEl.innerHTML = "";
    categorias.forEach(function (cat) {
      var btn = document.createElement("button");
      btn.className = "adesivos-aba" + (cat === categoriaAtiva ? " ativa" : "");
      btn.type = "button";
      btn.textContent = cat;
      btn.addEventListener("click", function () {
        categoriaAtiva = cat;
        renderAbas();
        renderGrade();
      });
      abasEl.appendChild(btn);
    });
  }

  function renderGrade() {
    var grade = document.getElementById("adesivos-grade");
    grade.innerHTML = "";
    manifesto
      .filter(function (m) { return m.categoriaLabel === categoriaAtiva; })
      .forEach(function (m) {
        var item = document.createElement("div");
        item.className = "adesivo-item";
        item.title = m.label;
        var img = document.createElement("img");
        img.src = m.src;
        img.loading = "lazy";
        img.alt = m.label;
        item.appendChild(img);
        item.addEventListener("click", function () { adicionarAdesivo(m); });
        grade.appendChild(item);
      });
  }

  // ---------- início ----------
  function iniciar() {
    carregarEstado();
    construirPainel();
    fetch("stickers-manifest.json")
      .then(function (r) { return r.json(); })
      .then(function (data) {
        manifesto = data;
        renderAbas();
        renderGrade();
      })
      .catch(function () {});
    renderTudo();
  }

  window.addEventListener("planner2027:pronto", iniciar);
})();
