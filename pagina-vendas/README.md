# Página de vendas — Planner da Diretora 2027

Projeto independente, só HTML/CSS/JS puro. Não depende do site do planner nem da plataforma digital — pode ser hospedado em qualquer lugar (Wix, Netlify, Hostgator, etc.), inclusive como página avulsa dentro do seu domínio atual.

## Antes de publicar — 2 coisas para configurar

Abra `script.js` e edite o topo do arquivo:

```js
const CONFIG = {
  checkoutUrl: "https://pay.hub.la/SUBSTITUA-PELO-LINK-DO-CHECKOUT", // ← cole aqui o link de checkout da Hubla
  precoDe: "147",
  preco: "97",
};
```

- **`checkoutUrl`**: todo botão de compra da página já aponta pra cá automaticamente.
- **`precoDe` / `preco`**: já preenchidos com os valores que você passou (de R$147 por R$97). Mude aqui se o valor mudar.

## Estrutura

```
pagina-vendas/
├── index.html      → a página inteira (12 seções)
├── styles.css      → toda a identidade visual
├── script.js       → carrossel, blocos expansíveis, FAQ, zoom de fotos (CONFIG aqui)
├── fonts/          → Montserrat (incorporada, sem depender de link externo)
└── images/         → todas as fotos/mockups que você enviou, já otimizadas pra web
```

## Como publicar

**Wix**: o Wix não hospeda arquivos HTML soltos nativamente. O caminho mais simples é subir esses arquivos num serviço gratuito (Netlify, por exemplo, arrastando a pasta) e depois criar um redirecionamento ou botão no seu site do Wix apontando pra essa URL.

**Netlify** (mesma conta que já usamos pra plataforma): dá pra arrastar a pasta `pagina-vendas` direto em app.netlify.com/drop, ou eu publico por aqui se você quiser.

## O que ainda falta (depende de você)

1. Confirmar o link de checkout da Hubla (campo `checkoutUrl` acima).
2. Revisar o texto "Sobre a criadora" — usei a mesma foto lifestyle (a única foto sua que veio nos anexos) tanto no banner quanto nessa seção. Se você tiver uma foto pessoal mais "retrato", sem o texto de campanha por cima, me manda que eu troco só ali.
3. Decidir onde publicar (Wix, Netlify, outro).

Nada foi inventado: preço, depoimentos, bônus e condições são só os que você me passou.
