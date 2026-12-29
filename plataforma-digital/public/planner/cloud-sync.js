/*
 * Camada de sincronização com a nuvem (Supabase), carregada ANTES do app.js original.
 * O app.js não foi alterado: ele continua lendo/gravando no localStorage exatamente como
 * sempre fez. Este arquivo apenas (1) busca os dados salvos na nuvem e os grava no
 * localStorage antes do app.js iniciar, e (2) intercepta cada gravação no localStorage
 * para também enviá-la ao servidor, de forma debounced.
 */
(function () {
  "use strict";
  var PREFIX = "planner2027:";
  var PUSH_DEBOUNCE_MS = 1500;
  var pending = {};
  var pushTimer = null;

  function flush() {
    var toSend = pending;
    pending = {};
    pushTimer = null;
    if (!Object.keys(toSend).length) return;
    fetch("/api/planner-data", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ campos: toSend }),
      credentials: "same-origin",
    }).catch(function () {
      // falha de rede: o valor já está salvo no localStorage; tenta de novo na próxima mudança
    });
  }

  function schedulePush(field, value) {
    pending[field] = value;
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(flush, PUSH_DEBOUNCE_MS);
  }

  var originalSetItem = Storage.prototype.setItem;
  Storage.prototype.setItem = function (key, value) {
    originalSetItem.call(this, key, value);
    if (key.indexOf(PREFIX) === 0) schedulePush(key.slice(PREFIX.length), value);
  };

  window.addEventListener("beforeunload", function () {
    if (pushTimer) { clearTimeout(pushTimer); flush(); }
  });

  function loadAppJs() {
    var s = document.createElement("script");
    s.src = "styles/app.js";
    document.body.appendChild(s);
  }

  fetch("/api/planner-data", { credentials: "same-origin" })
    .then(function (r) { return r.ok ? r.json() : { campos: {} }; })
    .then(function (data) {
      var campos = (data && data.campos) || {};
      Object.keys(campos).forEach(function (field) {
        originalSetItem.call(localStorage, PREFIX + field, campos[field]);
      });
    })
    .catch(function () {
      // sem conexão com a nuvem agora: segue com o que já estiver salvo localmente
    })
    .then(function () {
      // avisa outros scripts (ex.: adesivos) que o localStorage já reflete a nuvem
      window.dispatchEvent(new Event("planner2027:pronto"));
    })
    .then(loadAppJs);
})();
