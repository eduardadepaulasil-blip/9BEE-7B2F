// ========== CONFIGURAÇÃO (edite aqui) ==========
const CONFIG = {
  checkoutUrl: "https://pay.hubla.com.br/Fyhcktpr9ZH6qK1DZdxP",
  precoDe: "147",
  preco: "97",
};
// =================================================

document.addEventListener("DOMContentLoaded", () => {
  // aplica checkout + preço em todos os botões/valores marcados
  document.querySelectorAll(".cta-principal").forEach((el) => {
    el.setAttribute("href", CONFIG.checkoutUrl);
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener");
  });
  const precoEl = document.getElementById("preco-valor");
  if (precoEl) precoEl.textContent = CONFIG.preco;
  const precoDeEl = document.getElementById("preco-de-valor");
  if (precoDeEl) precoDeEl.textContent = CONFIG.precoDe;

  initHeroCarrossel();
  initBlocos();
  initRecursos();
  initFaq();
  initLightbox();
  initAvisoDeAltura();
});

// ---------- Avisa a página que está embutindo (ex.: Wix) da altura real ----------
// Isso evita precisar de uma altura fixa no código do iframe — cada tela/
// dispositivo recebe a altura exata do conteúdo, sem cortar nem sobrar espaço.
function initAvisoDeAltura() {
  if (window.parent === window) return; // não está dentro de um iframe

  function enviarAltura() {
    const altura = document.documentElement.scrollHeight;
    window.parent.postMessage({ tipo: "planner-vendas-altura", altura }, "*");
  }

  enviarAltura();
  window.addEventListener("load", enviarAltura);
  window.addEventListener("resize", enviarAltura);

  // reenvia sempre que algo que muda a altura é clicado (blocos, faq, recursos)
  document.addEventListener("click", () => setTimeout(enviarAltura, 400));

  if ("ResizeObserver" in window) {
    new ResizeObserver(enviarAltura).observe(document.body);
  }
}

// ---------- Hero carrossel ----------
function initHeroCarrossel() {
  const stage = document.getElementById("hero-carrossel");
  if (!stage) return;
  const slides = Array.from(stage.querySelectorAll(".hero-slide"));
  const dotsWrap = stage.querySelector(".hero-dots");
  const prevBtn = stage.querySelector(".hero-nav.prev");
  const nextBtn = stage.querySelector(".hero-nav.next");
  let index = 0;
  let timer = null;
  const INTERVALO = 4000;

  slides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.setAttribute("aria-label", `Ir para foto ${i + 1}`);
    dot.addEventListener("click", () => {
      goTo(i);
      restart();
    });
    dotsWrap.appendChild(dot);
  });
  const dots = Array.from(dotsWrap.children);

  function render() {
    slides.forEach((s, i) => s.classList.toggle("active", i === index));
    dots.forEach((d, i) => d.classList.toggle("active", i === index));
  }
  function goTo(i) {
    index = (i + slides.length) % slides.length;
    render();
  }
  function next() { goTo(index + 1); }
  function prev() { goTo(index - 1); }
  function start() { timer = setInterval(next, INTERVALO); }
  function stop() { if (timer) clearInterval(timer); }
  function restart() { stop(); start(); }

  nextBtn.addEventListener("click", () => { next(); restart(); });
  prevBtn.addEventListener("click", () => { prev(); restart(); });

  // pausa ao interagir (hover / touch)
  stage.addEventListener("mouseenter", stop);
  stage.addEventListener("mouseleave", start);

  // swipe no celular
  let touchStartX = null;
  stage.addEventListener("touchstart", (e) => {
    touchStartX = e.touches[0].clientX;
    stop();
  }, { passive: true });
  stage.addEventListener("touchend", (e) => {
    if (touchStartX === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 40) {
      dx < 0 ? next() : prev();
    }
    touchStartX = null;
    start();
  });

  render();
  start();
}

// ---------- Blocos "conheça por dentro" ----------
function initBlocos() {
  document.querySelectorAll("[data-bloco]").forEach((bloco) => {
    const cabecalho = bloco.querySelector(".bloco-cabecalho");
    const corpo = bloco.querySelector(".bloco-corpo");
    cabecalho.addEventListener("click", () => {
      const estaAberto = bloco.classList.contains("aberto");
      if (estaAberto) {
        bloco.classList.remove("aberto");
        corpo.style.maxHeight = "0px";
      } else {
        bloco.classList.add("aberto");
        corpo.style.maxHeight = corpo.scrollHeight + "px";
      }
    });
  });
  // reajusta blocos abertos ao redimensionar
  window.addEventListener("resize", () => {
    document.querySelectorAll(".bloco.aberto").forEach((bloco) => {
      const corpo = bloco.querySelector(".bloco-corpo");
      corpo.style.maxHeight = corpo.scrollHeight + "px";
    });
  });
}

// ---------- "conhecer os recursos" das duas versões ----------
function initRecursos() {
  document.querySelectorAll(".recursos-toggle").forEach((btn) => {
    const corpo = btn.nextElementSibling;
    btn.addEventListener("click", () => {
      const aberto = corpo.style.maxHeight && corpo.style.maxHeight !== "0px";
      corpo.style.maxHeight = aberto ? "0px" : corpo.scrollHeight + "px";
      btn.querySelector("span").textContent = aberto ? "+" : "−";
    });
  });
}

// ---------- FAQ ----------
function initFaq() {
  document.querySelectorAll(".faq-item").forEach((item) => {
    const pergunta = item.querySelector(".faq-pergunta");
    const resposta = item.querySelector(".faq-resposta");
    pergunta.addEventListener("click", () => {
      const aberto = item.classList.contains("aberto");
      document.querySelectorAll(".faq-item.aberto").forEach((outro) => {
        if (outro !== item) {
          outro.classList.remove("aberto");
          outro.querySelector(".faq-resposta").style.maxHeight = "0px";
        }
      });
      if (aberto) {
        item.classList.remove("aberto");
        resposta.style.maxHeight = "0px";
      } else {
        item.classList.add("aberto");
        resposta.style.maxHeight = resposta.scrollHeight + "px";
      }
    });
  });
}

// ---------- Lightbox (ampliar fotos do planner) ----------
function initLightbox() {
  const lightbox = document.getElementById("lightbox");
  const imgEl = lightbox.querySelector("img");
  const fechar = lightbox.querySelector(".lightbox-fechar");

  document.querySelectorAll("[data-zoom]").forEach((img) => {
    img.addEventListener("click", () => {
      imgEl.src = img.src;
      imgEl.alt = img.alt;
      lightbox.classList.add("ativo");
    });
  });
  function fecharLightbox() {
    lightbox.classList.remove("ativo");
    imgEl.src = "";
  }
  fechar.addEventListener("click", fecharLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) fecharLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") fecharLightbox();
  });
}
