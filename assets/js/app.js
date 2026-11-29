/*
 * Edelherz — loja de trajes típicos.
 * Aplicação de página única: rotas por #hash, sacola e pedidos guardados no navegador.
 */
(function () {
  "use strict";

  const S = window.STORE;
  const P = window.PRODUCTS;
  const C = window.CATEGORIES;
  const byId = Object.fromEntries(P.map((p) => [p.id, p]));
  const catById = Object.fromEntries(C.map((c) => [c.id, c]));

  /* ================= Utilidades ================= */
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));
  const fmt = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const money = (v) => fmt.format(Math.round(v * 100) / 100);
  const round = (v) => Math.round(v * 100) / 100;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const digits = (s) => String(s || "").replace(/\D/g, "");

  const storage = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem("eh_" + key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem("eh_" + key, JSON.stringify(value));
      } catch (e) { /* armazenamento indisponível: segue sem salvar */ }
    }
  };

  /* ================= Ícones ================= */
  const svg = (d, extra = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
  const ICON = {
    search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    heart: svg('<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z"/>'),
    bag: svg('<path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 8Z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/>'),
    menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    minus: svg('<path d="M5 12h14"/>'),
    truck: svg('<path d="M3 6.5h11v9H3zM14 9.5h3.6l3.4 3.4v2.6h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>'),
    swap: svg('<path d="M4 9h13l-3.5-3.5M20 15H7l3.5 3.5"/>'),
    card: svg('<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>'),
    pix: svg('<path d="m12 3 9 9-9 9-9-9 9-9Z"/><path d="m8.5 12 3.5-3.5 3.5 3.5-3.5 3.5z"/>'),
    chat: svg('<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12Z"/><path d="M9 11h6M9 14h4"/>'),
    check: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
    ruler: svg('<path d="M3 15.5 15.5 3 21 8.5 8.5 21z"/><path d="m7 12 2 2M10 9l2 2M13 6l2 2"/>'),
    store: svg('<path d="M4 9.5 5.5 4h13L20 9.5M4 9.5h16M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0M5.5 12v8h13v-8M10 20v-5h4v5"/>'),
    filter: svg('<path d="M4 6h16M7 12h10M10 18h4"/>'),
    info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
    box: svg('<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>'),
    shield: svg('<path d="M12 3 5 6v5.5c0 4.2 3 7.8 7 9.5 4-1.7 7-5.3 7-9.5V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>')
  };

  function logoMark() {
    let petals = "";
    for (let i = 0; i < 8; i++) petals += `<ellipse cx="0" cy="-10.5" rx="4.2" ry="9.5" transform="rotate(${i * 45})"/>`;
    return `<svg class="logo-mark" viewBox="-21 -21 42 42" aria-hidden="true"><g fill="currentColor">${petals}</g><circle r="5.2" style="fill:var(--logo-center, var(--gold))"/></svg>`;
  }

  /* ================= Estado ================= */
  const state = {
    cart: storage.get("cart", []).filter((i) => byId[i.id]),
    favs: storage.get("favs", []).filter((id) => byId[id]),
    orders: storage.get("orders", []),
    coupon: storage.get("coupon", null),
    newsletter: storage.get("newsletter", null),
    draft: storage.get("checkout", {}),
    shop: { key: null, query: "", genders: [], sizes: [], price: "", sale: false, sort: "relevancia" },
    pdp: null,
    bow: "left",
    checkout: { ship: null, pay: "pix", installments: 1, quote: null, couponError: "" },
    freshText: null,
    timer: null
  };

  const saveCart = () => { storage.set("cart", state.cart); updateCounts(); };
  const saveFavs = () => { storage.set("favs", state.favs); updateCounts(); };

  /* ================= Preços ================= */
  const pixPrice = (v) => round(v * (1 - S.pix.discount));
  function installmentsFor(v) {
    const n = Math.max(1, Math.min(S.installments.max, Math.floor(v / S.installments.minValue)));
    return { n, value: round(v / n) };
  }
  const installmentText = (v) => {
    const { n, value } = installmentsFor(v);
    return n > 1 ? `${n}x de ${money(value)} sem juros` : "à vista no cartão";
  };
  const discountPct = (p) => (p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0);

  function cartSubtotal() {
    return round(state.cart.reduce((s, i) => s + byId[i.id].price * i.qty, 0));
  }
  const cartCount = () => state.cart.reduce((s, i) => s + i.qty, 0);

  function couponInfo(subtotal) {
    const code = state.coupon;
    const c = code && S.coupons[code];
    if (!c) return { code: null, discount: 0, freeShipping: false, note: "" };
    if (c.type === "percent") return { code, discount: round((subtotal * c.value) / 100), freeShipping: false, note: c.label };
    if (c.type === "fixed") {
      if (subtotal < (c.min || 0)) return { code, discount: 0, freeShipping: false, note: `Vale para compras acima de ${money(c.min)}` };
      return { code, discount: Math.min(c.value, subtotal), freeShipping: false, note: c.label };
    }
    if (c.type === "shipping") return { code, discount: 0, freeShipping: true, note: c.label };
    return { code: null, discount: 0, freeShipping: false, note: "" };
  }

  function computeTotals() {
    const subtotal = cartSubtotal();
    const cp = couponInfo(subtotal);
    const base = round(subtotal - cp.discount);
    const pixDiscount = state.checkout.pay === "pix" ? round(base * S.pix.discount) : 0;
    const ship = currentShipping();
    const shipping = ship ? ship.price : 0;
    const total = round(base - pixDiscount + shipping);
    return { subtotal, coupon: cp, couponDiscount: cp.discount, pixDiscount, shipping, ship, total };
  }

  /* ================= Frete ================= */
  const CEP_RANGES = [
    [1000, 19999, "SP"], [20000, 28999, "RJ"], [29000, 29999, "ES"], [30000, 39999, "MG"], [40000, 48999, "BA"],
    [49000, 49999, "SE"], [50000, 56999, "PE"], [57000, 57999, "AL"], [58000, 58999, "PB"], [59000, 59999, "RN"],
    [60000, 63999, "CE"], [64000, 64999, "PI"], [65000, 65999, "MA"], [66000, 68899, "PA"], [68900, 68999, "AP"],
    [69000, 69299, "AM"], [69300, 69399, "RR"], [69400, 69899, "AM"], [69900, 69999, "AC"], [70000, 72799, "DF"],
    [72800, 72999, "GO"], [73000, 73699, "DF"], [73700, 76799, "GO"], [76800, 76999, "RO"], [77000, 77999, "TO"],
    [78000, 78899, "MT"], [79000, 79999, "MS"], [80000, 87999, "PR"], [88000, 89999, "SC"], [90000, 99999, "RS"]
  ];
  const REGION = {
    SC: "SUL_SC", PR: "SUL", RS: "SUL", SP: "SUDESTE", RJ: "SUDESTE", ES: "SUDESTE", MG: "SUDESTE",
    DF: "CENTRO_OESTE", GO: "CENTRO_OESTE", MT: "CENTRO_OESTE", MS: "CENTRO_OESTE",
    BA: "NORDESTE", SE: "NORDESTE", PE: "NORDESTE", AL: "NORDESTE", PB: "NORDESTE", RN: "NORDESTE", CE: "NORDESTE", PI: "NORDESTE", MA: "NORDESTE",
    PA: "NORTE", AP: "NORTE", AM: "NORTE", RR: "NORTE", AC: "NORTE", RO: "NORTE", TO: "NORTE"
  };
  const UFS = ["AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO"];

  function ufFromCep(cep) {
    const d = digits(cep);
    if (d.length !== 8) return null;
    const n = parseInt(d.slice(0, 5), 10);
    const hit = CEP_RANGES.find(([a, b]) => n >= a && n <= b);
    return hit ? hit[2] : null;
  }

  function shippingQuote(cep, subtotal) {
    const uf = ufFromCep(cep);
    if (!uf) return null;
    const r = S.shipping.regions[REGION[uf]];
    const freePac = subtotal >= S.shipping.freeAbove || couponInfo(subtotal).freeShipping;
    return {
      uf, region: r.name,
      options: [
        { id: "pac", label: "PAC", price: freePac ? 0 : r.pac[0], days: r.pac[1], free: freePac },
        { id: "sedex", label: "SEDEX", price: r.sedex[0], days: r.sedex[1] }
      ]
    };
  }

  const pickupOption = () => ({ id: "pickup", label: S.shipping.pickup.label, price: 0, days: S.shipping.pickup.detail });

  function currentShipping() {
    const id = state.checkout.ship;
    if (!id) return null;
    if (id === "pickup") return pickupOption();
    const q = state.checkout.quote ? shippingQuote(state.checkout.quote.cep, cartSubtotal()) : null;
    return q ? q.options.find((o) => o.id === id) || null : null;
  }

  /* ================= Imagens ================= */
  function productImage(p, ci = 0, opts = {}) {
    if (p.images && p.images[ci] && !opts.zoom) return `<img src="${esc(p.images[ci])}" alt="${esc(p.name)}" loading="lazy">`;
    return window.productArt(p, ci, opts);
  }

  /* ================= Componentes ================= */
  const BADGE_LABEL = { novo: "Novo", "mais-vendido": "Mais vendido", kit: "Kit" };
  function badges(p) {
    const out = [];
    if (p.oldPrice) out.push(`<span class="badge badge-oferta">-${discountPct(p)}%</span>`);
    p.badges.filter((b) => b !== "oferta").forEach((b) => out.push(`<span class="badge badge-${b}">${BADGE_LABEL[b] || b}</span>`));
    return out.join("");
  }

  function productCard(p) {
    const fav = state.favs.includes(p.id);
    const sw = p.colors.length > 1
      ? `<div class="swatches" role="group" aria-label="Cores">${p.colors.map((c, i) => `<button class="swatch" style="background:${c.a}" data-action="card-color" data-id="${p.id}" data-ci="${i}" aria-pressed="${i === 0}" aria-label="${esc(c.n)}" title="${esc(c.n)}"></button>`).join("")}</div>`
      : "";
    return `<article class="card" data-pid="${p.id}">
      <a class="card-media" href="#produto-${p.id}" tabindex="-1" aria-hidden="true"><span class="card-badges">${badges(p)}</span>${productImage(p, 0)}</a>
      <button class="fav-btn" data-action="fav" data-id="${p.id}" aria-pressed="${fav}" aria-label="${fav ? "Remover dos favoritos" : "Salvar nos favoritos"}: ${esc(p.name)}">${ICON.heart}</button>
      <div class="card-info">
        <span class="card-cat">${esc(catById[p.category].name)}</span>
        <a class="card-title" href="#produto-${p.id}">${esc(p.name)}</a>
        <div class="price-row">${p.oldPrice ? `<span class="price-old">${money(p.oldPrice)}</span>` : ""}<span class="price">${money(p.price)}</span></div>
        <span class="price-pix"><b>${money(pixPrice(p.price))}</b> no Pix · ${installmentText(p.price)}</span>
        ${sw}
      </div>
    </article>`;
  }

  const grid = (list, cls = "") => `<div class="product-grid ${cls}">${list.map(productCard).join("")}</div>`;

  function crumbs(items) {
    return `<nav class="crumbs" aria-label="Caminho">${items.map((it, i) => (i < items.length - 1 ? `<a href="#${it[1]}">${esc(it[0])}</a><span aria-hidden="true">/</span>` : `<span aria-current="page">${esc(it[0])}</span>`)).join("")}</nav>`;
  }

  function emptyState(title, text, cta) {
    return `<div class="empty">${ICON.bag}<h2>${title}</h2><p>${text}</p>${cta || ""}</div>`;
  }

  function waLink(text) {
    return `https://wa.me/${S.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
  }

  /* ================= Cabeçalho, rodapé, aviso ================= */
  const NAV = [
    ["Dirndl", "loja-dirndl"], ["Lederhosen", "loja-lederhosen"], ["Camisas", "loja-camisas"],
    ["Chapéus", "loja-chapeus"], ["Acessórios", "loja-acessorios"], ["Infantil", "loja-infantil"], ["Ofertas", "loja-ofertas", "sale"]
  ];

  function searchForm(id) {
    return `<form class="header-search" role="search" data-form="search">
      ${ICON.search}<label class="visually-hidden" for="${id}">Buscar produtos</label>
      <input id="${id}" class="input" type="search" name="q" placeholder="Buscar Dirndl, chapéu, meias…" autocomplete="off" enterkeyhint="search">
    </form>`;
  }

  function renderChrome() {
    $("#announce").innerHTML = `<div class="wrap">
      <span>Frete grátis acima de <strong>${money(S.shipping.freeAbove).replace(",00", "")}</strong></span><span class="sep" aria-hidden="true">·</span>
      <span><strong>${Math.round(S.pix.discount * 100)}% off</strong> no Pix</span><span class="sep extra" aria-hidden="true">·</span>
      <span class="extra">Até <strong>${S.installments.max}x</strong> sem juros</span><span class="sep extra" aria-hidden="true">·</span>
      <span class="extra">Troca grátis em 30 dias</span>
    </div>`;

    $("#site-header").innerHTML = `<div class="wrap">
      <div class="header-row">
        <button class="icon-btn menu-toggle" data-action="open-menu" aria-label="Abrir menu">${ICON.menu}</button>
        <a class="logo" href="#inicio" aria-label="${esc(S.name)}, página inicial">${logoMark()}<span><span class="logo-name">${esc(S.name)}</span><span class="logo-sub">${esc(S.tagline)}</span></span></a>
        <nav class="main-nav" aria-label="Categorias">${NAV.map(([l, h, c]) => `<a href="#${h}" class="${c || ""}">${l}</a>`).join("")}</nav>
        ${searchForm("busca-topo")}
        <div class="header-actions">
          <a class="icon-btn" href="#favoritos" aria-label="Favoritos">${ICON.heart}<span class="count-bubble" data-fav-count hidden></span></a>
          <button class="icon-btn" data-action="open-cart" aria-label="Abrir sacola">${ICON.bag}<span class="count-bubble" data-cart-count hidden></span></button>
        </div>
      </div>
      <div class="mobile-search">${searchForm("busca-mobile")}</div>
    </div>`;

    $("#menu-drawer").innerHTML = `<div class="drawer-head"><a class="logo" href="#inicio">${logoMark()}<span class="logo-name">${esc(S.name)}</span></a><button class="icon-btn" data-action="close-drawers" aria-label="Fechar menu">${ICON.close}</button></div>
      <div class="drawer-body">
        <nav class="menu-links" aria-label="Menu">
          ${C.map((c) => `<a href="#loja-${c.id}">${esc(c.name)} <small>${P.filter((p) => p.category === c.id).length}</small></a>`).join("")}
          <a href="#loja-ofertas" style="color:var(--red)">Ofertas <small>${P.filter((p) => p.oldPrice).length}</small></a>
        </nav>
        <p class="eyebrow menu-group-title">Ajuda</p>
        <nav class="menu-links" aria-label="Ajuda">
          <a href="#tamanhos">Guia de tamanhos</a><a href="#ajuda">Perguntas frequentes</a><a href="#pedidos">Meus pedidos</a><a href="#contato">Fale conosco</a><a href="#sobre">Sobre a loja</a>
        </nav>
      </div>`;

    const year = new Date().getFullYear();
    $("#site-footer").innerHTML = `<div class="wrap footer-grid">
        <div class="footer-brand" style="--logo-center: var(--band)">
          <a class="logo" href="#inicio">${logoMark()}<span><span class="logo-name">${esc(S.name)}</span><span class="logo-sub">${esc(S.tagline)}</span></span></a>
          <p>Dirndl, Lederhosen e acessórios para Oktoberfest e festas típicas, com loja em ${esc(S.city)}/${esc(S.state)} e envio para todo o Brasil.</p>
          <div class="pay-chips" aria-label="Formas de pagamento"><span>Pix</span><span>Visa</span><span>Mastercard</span><span>Elo</span><span>Amex</span><span>Hipercard</span></div>
        </div>
        <div><h3>Loja</h3><ul>${C.map((c) => `<li><a href="#loja-${c.id}">${esc(c.name)}</a></li>`).join("")}</ul></div>
        <div><h3>Ajuda</h3><ul>
          <li><a href="#tamanhos">Guia de tamanhos</a></li><li><a href="#ajuda">Perguntas frequentes</a></li>
          <li><a href="#ajuda">Trocas e devoluções</a></li><li><a href="#pedidos">Meus pedidos</a></li>
          <li><a href="#sobre">Sobre a loja</a></li><li><a href="#privacidade">Privacidade</a></li></ul></div>
        <div><h3>Atendimento</h3><ul>
          <li class="copy-line">WhatsApp ${esc(S.whatsappDisplay)} <button class="copy-btn" data-action="copy" data-text="${esc(S.whatsappDisplay)}">copiar</button></li>
          <li class="copy-line">${esc(S.email)} <button class="copy-btn" data-action="copy" data-text="${esc(S.email)}">copiar</button></li>
          <li>${esc(S.address)}</li><li>${esc(S.hours)}</li>
          <li><a href="https://instagram.com/${esc(S.instagram)}" target="_blank" rel="noopener">Instagram @${esc(S.instagram)}</a></li>
        </ul></div>
      </div>
      <div class="footer-bottom"><div class="wrap"><span>© ${year} ${esc(S.name)} ${esc(S.tagline)} · CNPJ ${esc(S.cnpj)}</span><span>Preços válidos para compras no site.</span></div></div>`;

    const wf = $("#whats-float");
    wf.href = waLink(`Olá! Vim pelo site da ${S.name} e queria tirar uma dúvida.`);
    wf.innerHTML = `${ICON.chat}<span>Fale no WhatsApp</span>`;
    wf.setAttribute("aria-label", "Conversar no WhatsApp");
    updateCounts();
  }

  function updateCounts() {
    const n = cartCount();
    $$("[data-cart-count]").forEach((el) => { el.textContent = n; el.hidden = n === 0; });
    const f = state.favs.length;
    $$("[data-fav-count]").forEach((el) => { el.textContent = f; el.hidden = f === 0; });
  }

  function markNav(hash) {
    $$(".main-nav a").forEach((a) => {
      if (a.getAttribute("href") === "#" + hash) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  /* ================= Página inicial ================= */
  const BOW = {
    left: ["Lado esquerdo", "Solteira", "Laço amarrado do lado esquerdo de quem veste: a pessoa está solteira."],
    right: ["Lado direito", "Comprometida", "Do lado direito de quem veste: casada, noiva ou namorando."],
    center: ["Na frente, ao centro", "Criança", "Tradicionalmente usado por meninas. Em adultas, é lido como “ainda não decidi”."],
    back: ["Atrás", "Viúva ou a trabalho", "Laço nas costas indica viúva, ou quem está servindo na festa e não quer o laço atrapalhando."]
  };

  function heroArt() {
    const dirndlCol = { a: "#B4232C", b: "#F3E6CF", c: "#1F4A36" };
    const lederCol = { a: "#7A5236", b: "#EADBB8", c: "#2F5D46" };
    const hatCol = { a: "#3A3633", b: "#B4232C", c: "#E3B04B" };
    return `<svg viewBox="0 0 440 320" role="img" aria-label="Dirndl vermelho e Lederhosen de couro pendurados em uma arara de madeira, com um chapéu tirolês">
      <rect x="6" y="24" width="428" height="8" rx="4" fill="#B98552"/>
      <rect x="6" y="24" width="428" height="3" rx="1.5" fill="#D2A06C"/>
      <circle cx="10" cy="28" r="7" fill="#8E6238"/><circle cx="430" cy="28" r="7" fill="#8E6238"/>
      <g transform="translate(-6 4.5) scale(1.2)">${window.drawArt("dirndl", dirndlCol, { length: "midi", bow: "left" })}</g>
      <g transform="translate(196 23) scale(1.12)">${window.drawArt("lederhosen", lederCol, {})}</g>
      <g transform="translate(300 192) scale(.62)">${window.drawArt("chapeu", hatCol, {})}</g>
    </svg>`;
  }

  function bowSvg() {
    return `<svg viewBox="40 30 120 200" role="img" aria-label="Dirndl com o laço do avental na posição: ${BOW[state.bow][0]}">${window.drawArt("dirndl", { a: "#2F5D46", b: "#E9D3B8", c: "#B4232C" }, { length: "midi", bow: state.bow })}</svg>`;
  }

  function bowAnswer() {
    const [where, means, text] = BOW[state.bow];
    return `<span class="eyebrow">${where}</span><strong>${means}</strong><p>${text}</p>`;
  }

  function renderHome() {
    const best = P.filter((p) => p.badges.includes("mais-vendido")).slice(0, 4);
    const fresh = [...P].filter((p) => p.category !== "kits").sort((a, b) => b.added.localeCompare(a.added)).slice(0, 4);
    const kits = P.filter((p) => p.category === "kits");
    const tiles = [
      ["dirndl", "dirndl-edelweiss-midi"], ["lederhosen", "lederhosen-couro-curta"], ["camisas", "camisa-trachten-xadrez"], ["blusas", "blusa-dirndl-renda"],
      ["chapeus", "chapeu-tiroles-pena"], ["acessorios", "meias-trachten-joelho"], ["infantil", "dirndl-infantil-heidi"], ["kits", "kit-lederhosen-completo"]
    ];
    const minSize = "2", maxSize = "56";

    return `
    <section class="hero">
      <div class="wrap">
        <div class="hero-copy">
          <span class="eyebrow">Loja de trajes típicos · ${esc(S.city)}/${esc(S.state)}</span>
          <h1>Trajes típicos para a sua <em>Oktoberfest</em></h1>
          <p class="lead">Dirndl, Lederhosen, camisas xadrez, chapéus e todos os acessórios. Enviamos para todo o Brasil, com troca grátis em 30 dias.</p>
          <div class="hero-ctas">
            <a class="btn btn-gold" href="#loja-dirndl">Ver Dirndl</a>
            <a class="btn btn-outline" href="#loja-lederhosen">Ver Lederhosen</a>
          </div>
          <div class="hero-facts">
            <span><b class="num">${P.length}</b>modelos na loja</span>
            <span><b class="num">${minSize} ao ${maxSize}</b>do infantil ao plus size</span>
            <span><b class="num">${Math.round(S.pix.discount * 100)}%</b>de desconto no Pix</span>
          </div>
        </div>
        <div class="hero-art">${heroArt()}</div>
      </div>
    </section>

    <section class="section-tight"><div class="wrap benefits">
      <div class="benefit"><span class="ico">${ICON.truck}</span><div><b>Frete grátis acima de ${money(S.shipping.freeAbove).replace(",00", "")}</b><span>No PAC, para todo o Brasil</span></div></div>
      <div class="benefit"><span class="ico">${ICON.swap}</span><div><b>Troca grátis em 30 dias</b><span>A primeira troca é por nossa conta</span></div></div>
      <div class="benefit"><span class="ico">${ICON.card}</span><div><b>Até ${S.installments.max}x sem juros</b><span>Parcela mínima de ${money(S.installments.minValue)}</span></div></div>
      <div class="benefit"><span class="ico">${ICON.pix}</span><div><b>${Math.round(S.pix.discount * 100)}% de desconto no Pix</b><span>QR Code na hora do pedido</span></div></div>
    </div></section>

    <section class="section"><div class="wrap">
      <div class="section-head"><div><span class="eyebrow">Categorias</span><h2>Monte o seu traje</h2></div><a class="link" href="#loja">Ver todos os produtos</a></div>
      <div class="cat-grid">${tiles.map(([cid, pid]) => {
        const c = catById[cid], p = byId[pid];
        const n = P.filter((x) => x.category === cid).length;
        return `<a class="cat-tile" href="#loja-${cid}"><span class="art">${productImage(p, 0)}</span><span class="txt"><h3>${esc(c.name)}</h3><p>${esc(c.short)} · ${n} ${n === 1 ? "modelo" : "modelos"}</p></span></a>`;
      }).join("")}</div>
    </div></section>

    <section class="section" style="padding-top:0"><div class="wrap">
      <div class="section-head"><div><span class="eyebrow">Os preferidos</span><h2>Mais vendidos</h2></div><a class="link" href="#loja">Ver catálogo</a></div>
      ${grid(best)}
    </div></section>

    <section class="section bow-section"><div class="wrap bow-grid">
      <div class="bow-art" id="bow-art">${bowSvg()}</div>
      <div class="bow-copy">
        <span class="eyebrow">Tradição do Dirndl</span>
        <h2>Onde amarrar o laço do avental?</h2>
        <p>Na Baviera, a posição do laço diz algo sobre quem veste o Dirndl. Escolha um lado e veja o que ele significa antes de ir para a festa.</p>
        <div class="seg" role="group" aria-label="Posição do laço">
          ${Object.entries(BOW).map(([k, v]) => `<button class="chip" data-action="bow" data-pos="${k}" aria-pressed="${state.bow === k}">${v[0]}</button>`).join("")}
        </div>
        <div class="bow-answer" id="bow-answer" aria-live="polite">${bowAnswer()}</div>
      </div>
    </div></section>

    <section class="section"><div class="wrap">
      <div class="section-head"><div><span class="eyebrow">Economize</span><h2>Kits com o traje completo</h2></div><p>Peças combinadas para vestir da cabeça aos pés, mais baratas do que compradas separadas.</p></div>
      <div class="kit-grid">${kits.map((k) => `<a class="kit-card" href="#produto-${k.id}">
        <span class="art">${productImage(k, 0)}</span>
        <span><h3>${esc(k.name)}</h3><ul>${k.details.map((d) => `<li>${esc(d)}</li>`).join("")}</ul>
        <span class="price-row"><span class="price-old">${money(k.oldPrice)}</span><span class="price">${money(k.price)}</span></span>
        <span class="kit-save">Economia de ${money(k.oldPrice - k.price)}</span></span>
      </a>`).join("")}</div>
    </div></section>

    <section class="section" style="padding-top:0"><div class="wrap">
      <div class="section-head"><div><span class="eyebrow">Acabaram de chegar</span><h2>Novidades</h2></div><a class="link" href="#loja-novidades">Ver novidades</a></div>
      ${grid(fresh)}
    </div></section>

    <section class="section" style="padding-top:0"><div class="wrap">${newsletterBlock()}</div></section>`;
  }

  function newsletterBlock() {
    const done = state.newsletter;
    return `<div class="newsletter" id="newsletter">
      <div><h2>Ganhe 10% na primeira compra</h2><p>Cadastre seu e-mail para receber o cupom e saber quando chegarem modelos novos.</p></div>
      ${done
        ? `<div class="coupon-reveal">Seu cupom: <span class="coupon-code">${esc(S.newsletterCoupon)}</span><button class="btn btn-primary btn-sm" data-action="copy" data-text="${esc(S.newsletterCoupon)}">Copiar cupom</button></div>`
        : `<form data-form="newsletter" novalidate>
            <label class="visually-hidden" for="nl-email">Seu e-mail</label>
            <input id="nl-email" class="input" type="email" name="email" placeholder="seuemail@exemplo.com" autocomplete="email" required>
            <button class="btn btn-primary" type="submit">Quero o cupom</button>
            <p class="error-msg" id="nl-error" hidden>Digite um e-mail válido, como nome@exemplo.com.</p>
          </form>`}
    </div>`;
  }

  /* ================= Catálogo ================= */
  const SPECIAL = {
    ofertas: { title: "Ofertas", desc: "Peças com preço reduzido enquanto durarem os estoques.", filter: (p) => !!p.oldPrice },
    novidades: { title: "Novidades", desc: "Os modelos que chegaram por último na loja.", filter: () => true },
    feminino: { title: "Feminino", desc: "Dirndl, blusas, aventais e acessórios femininos.", filter: (p) => p.gender === "feminino" },
    masculino: { title: "Masculino", desc: "Lederhosen, camisas, coletes, chapéus e acessórios.", filter: (p) => p.gender === "masculino" || p.gender === "unissex" }
  };
  const SIZE_ORDER = ["PP", "P", "M", "G", "GG", "XG"];
  function sizeSort(a, b) {
    const rank = (s) => {
      if (s === "Único") return [3, 0];
      const li = SIZE_ORDER.indexOf(s);
      if (li >= 0) return [1, li];
      return [2, parseInt(s, 10)];
    };
    const ra = rank(a), rb = rank(b);
    return ra[0] - rb[0] || ra[1] - rb[1];
  }
  const PRICE_BANDS = { "": [0, Infinity, "Qualquer preço"], ate150: [0, 150, "Até R$ 150"], "150a400": [150, 400, "R$ 150 a R$ 400"], "400a700": [400, 700, "R$ 400 a R$ 700"], acima700: [700, Infinity, "Acima de R$ 700"] };
  const GENDERS = [["feminino", "Feminino"], ["masculino", "Masculino"], ["unissex", "Unissex"], ["infantil", "Infantil"]];

  function shopBase(key) {
    if (!key) return { title: "Todos os produtos", desc: "Trajes típicos e acessórios para Oktoberfest e festas alemãs.", list: P.slice(), crumb: "Loja" };
    if (catById[key]) return { title: catById[key].name, desc: catById[key].short + ".", list: P.filter((p) => p.category === key), crumb: catById[key].name };
    if (SPECIAL[key]) {
      let list = P.filter(SPECIAL[key].filter);
      if (key === "novidades") list = list.sort((a, b) => b.added.localeCompare(a.added)).slice(0, 8);
      return { title: SPECIAL[key].title, desc: SPECIAL[key].desc, list, crumb: SPECIAL[key].title };
    }
    return null;
  }

  function renderShop(key) {
    const base = shopBase(key || "");
    if (!base) return renderNotFound();
    if (state.shop.key !== (key || "")) {
      Object.assign(state.shop, { key: key || "", genders: [], sizes: [], price: "", sale: false });
      if (key === "novidades") state.shop.sort = "novidades";
      else if (state.shop.sort === "novidades") state.shop.sort = "relevancia";
    }
    const sizes = Array.from(new Set(base.list.flatMap((p) => p.sizes))).sort(sizeSort);
    const genders = GENDERS.filter(([g]) => base.list.some((p) => p.gender === g));
    const sh = state.shop;
    return `<div class="wrap">
      <div class="page-head">${crumbs([["Início", "inicio"], [base.crumb, "loja"]])}<h1>${esc(base.title)}</h1><p>${esc(base.desc)}</p></div>
      <div class="cat-pills" role="navigation" aria-label="Categorias">
        <a class="chip ${!key ? "active" : ""}" href="#loja">Todos</a>
        ${C.map((c) => `<a class="chip ${key === c.id ? "active" : ""}" href="#loja-${c.id}">${esc(c.name)}</a>`).join("")}
        <a class="chip ${key === "ofertas" ? "active" : ""}" href="#loja-ofertas">Ofertas</a>
      </div>
      <div class="shop">
        <aside class="filters" id="filters" aria-label="Filtros">
          ${genders.length > 1 ? `<div class="filter-group"><h3>Para quem</h3>${genders.map(([g, l]) => `<label class="check"><input type="checkbox" data-filter="gender" value="${g}" ${sh.genders.includes(g) ? "checked" : ""}> ${l}</label>`).join("")}</div>` : ""}
          <div class="filter-group"><h3>Tamanho</h3><div class="size-chips">${sizes.map((s) => `<button class="chip" data-action="filter-size" data-size="${esc(s)}" aria-pressed="${sh.sizes.includes(s)}">${esc(s)}</button>`).join("")}</div></div>
          <div class="filter-group"><h3>Preço</h3>${Object.entries(PRICE_BANDS).map(([k, v]) => `<label class="check"><input type="radio" name="price" data-filter="price" value="${k}" ${sh.price === k ? "checked" : ""}> ${v[2]}</label>`).join("")}</div>
          <div class="filter-group"><h3>Promoções</h3><label class="check"><input type="checkbox" data-filter="sale" ${sh.sale ? "checked" : ""}> Só peças em oferta</label></div>
          <button class="btn btn-outline btn-sm" data-action="clear-filters">Limpar filtros</button>
        </aside>
        <div>
          <div class="shop-bar">
            <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
              <button class="btn btn-outline btn-sm filters-toggle" data-action="toggle-filters" aria-controls="filters" aria-expanded="false">${ICON.filter} Filtros</button>
              <span class="count" id="shop-count"></span>
              <span id="shop-query"></span>
            </div>
            <label class="visually-hidden" for="sort">Ordenar por</label>
            <select id="sort" class="select" data-filter="sort">
              ${[["relevancia", "Mais relevantes"], ["menor-preco", "Menor preço"], ["maior-preco", "Maior preço"], ["novidades", "Novidades"], ["nome", "Nome (A–Z)"]].map(([v, l]) => `<option value="${v}" ${sh.sort === v ? "selected" : ""}>${l}</option>`).join("")}
            </select>
          </div>
          <div id="shop-results"></div>
        </div>
      </div>
    </div>`;
  }

  function updateShopResults() {
    const base = shopBase(state.shop.key);
    if (!base) return;
    const sh = state.shop;
    const q = norm(sh.query.trim());
    let list = base.list.filter((p) => {
      if (q) {
        const hay = norm(`${p.name} ${catById[p.category].name} ${p.description} ${p.colors.map((c) => c.n).join(" ")}`);
        if (!q.split(/\s+/).every((w) => hay.includes(w))) return false;
      }
      if (sh.genders.length && !sh.genders.includes(p.gender)) return false;
      if (sh.sizes.length && !p.sizes.some((s) => sh.sizes.includes(s))) return false;
      const band = PRICE_BANDS[sh.price];
      if (band && (p.price < band[0] || p.price >= band[1])) return false;
      if (sh.sale && !p.oldPrice) return false;
      return true;
    });
    const sorters = {
      relevancia: (a, b) => (b.badges.includes("mais-vendido") - a.badges.includes("mais-vendido")) || (!!b.oldPrice - !!a.oldPrice),
      "menor-preco": (a, b) => a.price - b.price,
      "maior-preco": (a, b) => b.price - a.price,
      novidades: (a, b) => b.added.localeCompare(a.added),
      nome: (a, b) => a.name.localeCompare(b.name, "pt-BR")
    };
    list = list.slice().sort(sorters[sh.sort] || sorters.relevancia);
    const count = $("#shop-count"), res = $("#shop-results"), qEl = $("#shop-query");
    if (!res) return;
    count.textContent = `${list.length} ${list.length === 1 ? "produto" : "produtos"}`;
    qEl.innerHTML = sh.query ? `<span class="active-query">“${esc(sh.query)}” <button class="icon-btn" style="width:28px;height:28px" data-action="clear-query" aria-label="Limpar busca">${ICON.close}</button></span>` : "";
    res.innerHTML = list.length
      ? grid(list, "cols-3")
      : emptyState("Nenhum produto encontrado", "Tente outro termo de busca ou remova alguns filtros.", `<button class="btn btn-primary" data-action="clear-filters">Limpar filtros e busca</button>`);
  }

  /* ================= Produto ================= */
  function complements(p) {
    const fem = p.gender === "feminino" || (p.gender === "infantil" && p.art === "dirndl");
    const order = fem ? ["blusas", "acessorios", "dirndl", "chapeus", "kits"] : p.gender === "infantil" ? ["infantil", "chapeus", "acessorios"] : ["camisas", "chapeus", "acessorios", "lederhosen", "kits"];
    const okGender = (x) => (fem ? x.gender === "feminino" || x.gender === "unissex" : x.gender !== "feminino");
    const pools = order.filter((c) => c !== p.category || c === "infantil" || c === "acessorios").map((c) => P.filter((x) => x.category === c && x.id !== p.id && okGender(x)));
    const out = [];
    let i = 0;
    while (out.length < 4 && pools.some((pl) => pl.length)) {
      const pl = pools[i % pools.length];
      if (pl.length) out.push(pl.shift());
      i++;
    }
    return out;
  }

  const LENGTH_LABEL = { dirndl: "Comprimento", lederhosen: "Comprimento", blusas: "Modelagem", camisas: "Modelagem", kits: "O kit inclui", infantil: "Comprimento" };

  function renderProduct(id) {
    const p = byId[id];
    if (!p) return renderNotFound();
    if (!state.pdp || state.pdp.id !== id) state.pdp = { id, ci: 0, size: p.sizes.length === 1 ? p.sizes[0] : null, qty: 1, zoom: false };
    const st = state.pdp;
    const idx = P.indexOf(p) + 1;
    const fav = state.favs.includes(p.id);
    const sameCat = P.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
    const comp = complements(p);
    const c = catById[p.category];
    return `<div class="wrap">
      <div class="page-head" style="padding-bottom:0">${crumbs([["Início", "inicio"], [c.name, "loja-" + c.id], [p.name, ""]])}</div>
      <div class="pdp">
        <div class="gallery">
          <div class="gallery-main" id="pdp-main">${productImage(p, st.ci, { zoom: st.zoom })}</div>
          <div class="thumbs" id="pdp-thumbs">${pdpThumbs(p)}</div>
        </div>
        <div class="pdp-info">
          <div style="display:flex;gap:6px;flex-wrap:wrap">${badges(p)}</div>
          <div><h1>${esc(p.name)}</h1><p class="pdp-ref">Ref. EH-${String(idx).padStart(4, "0")} · ${esc(c.name)}</p></div>
          <div class="pdp-price">
            ${p.oldPrice ? `<span class="price-old">De ${money(p.oldPrice)}</span>` : ""}
            <span class="price">${money(p.price)}</span>
            <span class="pix-line"><span class="badge badge-pix">${ICON.pix.replace("<svg", '<svg style="width:14px;height:14px;margin-right:4px"')}Pix</span><span><b>${money(pixPrice(p.price))}</b> à vista no Pix (${Math.round(S.pix.discount * 100)}% off)</span></span>
            <span class="price-pix">ou ${installmentText(p.price)} no cartão</span>
          </div>
          <div>
            <div class="opt-label">Cor <span id="pdp-color-name">${esc(p.colors[st.ci].n)}</span></div>
            <div class="color-opts" role="group" aria-label="Cor">${p.colors.map((col, i) => `<button class="color-opt" style="background:${col.a}" data-action="pdp-color" data-ci="${i}" aria-pressed="${i === st.ci}" aria-label="${esc(col.n)}" title="${esc(col.n)}"></button>`).join("")}</div>
          </div>
          <div>
            <div class="opt-label">Tamanho <button class="link" data-action="size-guide" data-cat="${p.category}" data-art="${p.art}">${ICON.ruler.replace("<svg", '<svg style="width:16px;height:16px;vertical-align:-3px;margin-right:4px"')}Guia de tamanhos</button></div>
            <div class="size-opts" id="pdp-sizes" role="group" aria-label="Tamanho">${p.sizes.map((s) => `<button class="chip" data-action="pdp-size" data-size="${esc(s)}" aria-pressed="${st.size === s}">${esc(s)}</button>`).join("")}</div>
            <p class="error-msg" id="size-error" hidden>Escolha um tamanho para continuar.</p>
          </div>
          ${p.length ? `<p><b>${LENGTH_LABEL[p.category] || "Medidas"}:</b> ${esc(p.length)}</p>` : ""}
          <div class="buy-row">
            <div class="qty" role="group" aria-label="Quantidade">
              <button data-action="pdp-qty" data-d="-1" aria-label="Diminuir quantidade">${ICON.minus}</button>
              <output id="pdp-qty" aria-live="polite">${st.qty}</output>
              <button data-action="pdp-qty" data-d="1" aria-label="Aumentar quantidade">${ICON.plus}</button>
            </div>
            <button class="btn btn-primary" data-action="pdp-add">${ICON.bag} Adicionar à sacola</button>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <button class="btn btn-gold" style="flex:1" data-action="pdp-buy">Comprar agora</button>
            <button class="btn btn-outline" data-action="fav" data-id="${p.id}" aria-pressed="${fav}">${ICON.heart} <span>${fav ? "Salvo" : "Salvar"}</span></button>
          </div>
          ${p.stock <= 3 ? `<p class="stock-low">Restam só ${p.stock} ${p.stock === 1 ? "unidade" : "unidades"}.</p>` : ""}
          <div class="ship-calc">
            <span class="opt-label" style="margin:0">Calcular frete e prazo</span>
            <form data-form="ship-calc" novalidate>
              <label class="visually-hidden" for="pdp-cep">CEP</label>
              <input id="pdp-cep" class="input num" name="cep" inputmode="numeric" data-mask="cep" placeholder="00000-000" value="${esc(state.draft.cep || "")}">
              <button class="btn btn-outline btn-sm" type="submit">Calcular</button>
            </form>
            <div id="pdp-ship"></div>
          </div>
          <div class="pdp-perks">
            <div class="perk">${ICON.swap}<span>Troca grátis em até 30 dias</span></div>
            <div class="perk">${ICON.box}<span>Postagem em até 2 dias úteis após a confirmação do pagamento</span></div>
            <div class="perk">${ICON.store}<span>Retire grátis na loja em ${esc(S.city)}/${esc(S.state)}</span></div>
          </div>
          <div class="pdp-sections">
            <details open><summary>Descrição</summary><div class="content"><p>${esc(p.description)}</p></div></details>
            <details><summary>Detalhes</summary><div class="content"><ul>${p.details.map((d) => `<li>${esc(d)}</li>`).join("")}</ul></div></details>
            <details><summary>Cuidados</summary><div class="content"><p>${esc(p.care)}</p></div></details>
          </div>
          ${p.art === "dirndl" ? `<div class="tip">${ICON.info}<span>Laço do avental à esquerda de quem veste indica solteira; à direita, comprometida. <a class="link" href="#tamanhos">Veja o guia completo</a>.</span></div>` : ""}
        </div>
      </div>
      ${comp.length ? `<section class="section" style="padding-top:16px"><div class="section-head"><h2>Complete o traje</h2></div>${grid(comp)}</section>` : ""}
      ${sameCat.length ? `<section class="section" style="padding-top:0"><div class="section-head"><h2>Mais em ${esc(c.name)}</h2><a class="link" href="#loja-${c.id}">Ver todos</a></div>${grid(sameCat)}</section>` : ""}
    </div>`;
  }

  function pdpThumbs(p) {
    const st = state.pdp;
    const items = [[st.ci, false, "Frente"], [st.ci, true, "Detalhe"]];
    p.colors.forEach((c, i) => { if (i !== st.ci) items.push([i, false, c.n]); });
    return items.map(([ci, zoom, label]) => `<button class="thumb" data-action="pdp-thumb" data-ci="${ci}" data-zoom="${zoom}" aria-pressed="${ci === st.ci && zoom === st.zoom}" aria-label="Ver ${esc(label)}">${productImage(p, ci, { zoom })}</button>`).join("");
  }

  function refreshPdpMedia() {
    const p = byId[state.pdp.id];
    $("#pdp-main").innerHTML = productImage(p, state.pdp.ci, { zoom: state.pdp.zoom });
    $("#pdp-thumbs").innerHTML = pdpThumbs(p);
    $("#pdp-color-name").textContent = p.colors[state.pdp.ci].n;
    $$(".color-opt").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.ci === state.pdp.ci)));
  }

  function shipResultHtml(cep, subtotal) {
    const q = shippingQuote(cep, subtotal);
    if (!q) return `<p class="error-msg" style="display:block">CEP inválido. Digite os 8 números, como 89010-000.</p>`;
    const items = [pickupOption(), ...q.options].map((o) => `<div class="ship-item"><span><b>${esc(o.label)}</b> <small>${esc(o.days)}</small></span><b class="num">${o.price === 0 ? "Grátis" : money(o.price)}</b></div>`).join("");
    const freeNote = subtotal < S.shipping.freeAbove ? `<p class="notice">PAC grátis em compras acima de ${money(S.shipping.freeAbove)}. Destino: ${esc(q.region)} (${q.uf}).</p>` : `<p class="notice">Destino: ${esc(q.region)} (${q.uf}).</p>`;
    return `<div class="ship-list">${items}</div>${freeNote}`;
  }

  /* ================= Sacola ================= */
  function addToCart(id, ci, size, qty) {
    const p = byId[id];
    const item = state.cart.find((i) => i.id === id && i.ci === ci && i.size === size);
    const inCart = state.cart.filter((i) => i.id === id).reduce((s, i) => s + i.qty, 0);
    const allowed = Math.max(0, p.stock - inCart);
    const add = Math.min(qty, allowed);
    if (add <= 0) { toast(`Você já tem todo o estoque de ${p.name} na sacola.`); return false; }
    if (item) item.qty += add;
    else state.cart.push({ id, ci, size, qty: add });
    saveCart();
    if (add < qty) toast(`Só havia ${add} ${add === 1 ? "unidade disponível" : "unidades disponíveis"}.`);
    return true;
  }

  function renderCart() {
    const el = $("#cart-drawer");
    const sub = cartSubtotal();
    const n = cartCount();
    const remaining = round(S.shipping.freeAbove - sub);
    const pct = Math.min(100, Math.round((sub / S.shipping.freeAbove) * 100));
    const items = state.cart.map((i, k) => {
      const p = byId[i.id];
      return `<div class="cart-item">
        <a class="thumb-sm" href="#produto-${p.id}" data-action="close-drawers" aria-hidden="true" tabindex="-1">${productImage(p, i.ci)}</a>
        <div>
          <h3><a href="#produto-${p.id}" data-action="close-drawers">${esc(p.name)}</a></h3>
          <p class="meta">${esc(p.colors[i.ci].n)} · Tam. ${esc(i.size)}</p>
          <div class="row">
            <div class="qty small" role="group" aria-label="Quantidade de ${esc(p.name)}">
              <button data-action="cart-qty" data-k="${k}" data-d="-1" aria-label="Diminuir">${ICON.minus}</button>
              <span>${i.qty}</span>
              <button data-action="cart-qty" data-k="${k}" data-d="1" aria-label="Aumentar">${ICON.plus}</button>
            </div>
            <b class="num">${money(p.price * i.qty)}</b>
          </div>
          <button class="remove-btn" data-action="cart-remove" data-k="${k}">Remover</button>
        </div>
      </div>`;
    }).join("");
    el.innerHTML = `<div class="drawer-head"><h2 id="cart-title">Sua sacola <span class="num" style="font-family:var(--font-body);font-size:18px;color:var(--muted)">(${n})</span></h2><button class="icon-btn" data-action="close-drawers" aria-label="Fechar sacola">${ICON.close}</button></div>
      <div class="drawer-body">
        ${n ? `<div class="ship-progress">${remaining > 0 ? `<span>Faltam <b>${money(remaining)}</b> para o frete grátis</span>` : `<span><b>Você ganhou frete grátis</b> no PAC.</span>`}<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="Progresso até o frete grátis"><i style="width:${pct}%"></i></div></div>${items}`
          : emptyState("Sua sacola está vazia", "Escolha um traje e ele aparece aqui.", `<a class="btn btn-primary" href="#loja" data-action="close-drawers">Ver produtos</a>`)}
      </div>
      ${n ? `<div class="drawer-foot">
        <div class="sum-line"><span>Subtotal</span><b>${money(sub)}</b></div>
        <div class="sum-line"><small>No Pix</small><small class="num">${money(pixPrice(sub))}</small></div>
        <a class="btn btn-primary btn-block" href="#checkout" data-action="close-drawers">Finalizar compra</a>
        <a class="btn btn-outline btn-block" href="${waLink(cartWhatsText())}" target="_blank" rel="noopener">${ICON.chat} Pedir pelo WhatsApp</a>
      </div>` : ""}`;
  }

  function cartWhatsText() {
    const lines = state.cart.map((i) => {
      const p = byId[i.id];
      return `• ${i.qty}x ${p.name} (${p.colors[i.ci].n}, tam. ${i.size}) — ${money(p.price * i.qty)}`;
    });
    return `Olá! Quero fazer este pedido na ${S.name}:\n${lines.join("\n")}\n\nSubtotal: ${money(cartSubtotal())}\nPode me passar o frete e as formas de pagamento?`;
  }

  /* ================= Gavetas, modal, toast ================= */
  let lastFocus = null;
  function openDrawer(which) {
    closeDrawers(true);
    lastFocus = document.activeElement;
    if (which === "cart") renderCart();
    const el = $(which === "cart" ? "#cart-drawer" : "#menu-drawer");
    el.hidden = false;
    $("#drawer-backdrop").hidden = false;
    document.body.style.overflow = "hidden";
    const btn = $("[data-action='close-drawers']", el);
    if (btn) btn.focus();
  }
  function closeDrawers(silent) {
    ["#cart-drawer", "#menu-drawer", "#modal"].forEach((s) => { $(s).hidden = true; });
    $("#drawer-backdrop").hidden = true;
    document.body.style.overflow = "";
    if (!silent && lastFocus && document.contains(lastFocus)) lastFocus.focus();
  }
  function openModal(title, html) {
    lastFocus = document.activeElement;
    const m = $("#modal");
    m.innerHTML = `<div class="modal-card"><div class="modal-head"><h2 id="modal-title">${esc(title)}</h2><button class="icon-btn" data-action="close-drawers" aria-label="Fechar">${ICON.close}</button></div>${html}</div>`;
    m.setAttribute("aria-labelledby", "modal-title");
    m.hidden = false;
    document.body.style.overflow = "hidden";
    $("[data-action='close-drawers']", m).focus();
  }

  function toast(msg, action) {
    const t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = `<span>${esc(msg)}</span>${action || ""}`;
    $("#toasts").appendChild(t);
    setTimeout(() => t.remove(), 4200);
  }

  async function copyText(text, btn) {
    try {
      await navigator.clipboard.writeText(text);
      toast("Copiado.");
    } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
      ta.remove();
      toast(ok ? "Copiado." : "Selecione o texto e copie manualmente.");
    }
    if (btn) {
      const old = btn.textContent;
      btn.textContent = "Copiado";
      setTimeout(() => { btn.textContent = old; }, 1600);
    }
  }

  /* ================= Guia de tamanhos ================= */
  const SIZE_TABLES = {
    dirndl: {
      title: "Dirndl (medidas do corpo, em cm)", head: ["Tamanho", "Busto", "Cintura", "Quadril"],
      rows: [["36", "82–85", "64–67", "88–91"], ["38", "86–89", "68–71", "92–95"], ["40", "90–93", "72–75", "96–99"], ["42", "94–97", "76–79", "100–103"], ["44", "98–101", "80–83", "104–107"], ["46", "102–106", "84–88", "108–112"], ["48", "107–111", "89–93", "113–117"], ["50", "112–116", "94–98", "118–122"], ["52", "117–121", "99–103", "123–127"], ["54", "122–126", "104–108", "128–132"], ["56", "127–131", "109–113", "133–137"]]
    },
    blusas: { title: "Blusas de Dirndl (cm)", head: ["Tamanho", "Busto"], rows: [["PP", "78–82"], ["P", "83–87"], ["M", "88–93"], ["G", "94–100"], ["GG", "101–107"]] },
    lederhosen: {
      title: "Lederhosen (medidas do corpo, em cm)", head: ["Tamanho", "Cintura", "Quadril"],
      rows: [["38", "74–77", "90–93"], ["40", "78–81", "94–97"], ["42", "82–85", "98–101"], ["44", "86–89", "102–105"], ["46", "90–93", "106–109"], ["48", "94–97", "110–113"], ["50", "98–101", "114–117"], ["52", "102–105", "118–121"], ["54", "106–110", "122–126"], ["56", "111–115", "127–131"]]
    },
    camisas: { title: "Camisas e coletes (cm)", head: ["Tamanho", "Tórax", "Kit Lederhosen equivale a"], rows: [["P", "92–97", "Lederhosen 38–40"], ["M", "98–103", "Lederhosen 42–44"], ["G", "104–110", "Lederhosen 46–48"], ["GG", "111–117", "Lederhosen 50–52"], ["XG", "118–124", "—"]] },
    chapeus: { title: "Chapéus", head: ["Tamanho", "Circunferência da cabeça"], rows: [["P", "54–55 cm"], ["M", "56–57 cm"], ["G", "58–59 cm"], ["GG", "60–61 cm"]] },
    infantil: { title: "Infantil", head: ["Tamanho", "Altura da criança", "Idade aproximada"], rows: [["2", "86–92 cm", "1 a 2 anos"], ["4", "98–104 cm", "3 a 4 anos"], ["6", "110–116 cm", "5 a 6 anos"], ["8", "122–128 cm", "7 a 8 anos"], ["10", "134–140 cm", "9 a 10 anos"], ["12", "146–152 cm", "11 a 12 anos"]] },
    calcados: { title: "Sapatos e meias", head: ["Tamanho", "Comprimento do pé"], rows: [["37", "24,5 cm"], ["38", "25,2 cm"], ["39", "25,9 cm"], ["40", "26,6 cm"], ["41", "27,3 cm"], ["42", "28,0 cm"], ["43", "28,7 cm"], ["44", "29,4 cm"], ["45", "30,1 cm"], ["Meias 35–38", "até 25 cm"], ["Meias 39–42", "25 a 27,5 cm"], ["Meias 43–46", "27,5 a 30 cm"]] }
  };

  function sizeTable(key) {
    const t = SIZE_TABLES[key];
    return `<h3 style="margin:18px 0 8px;font-size:18px">${esc(t.title)}</h3><div class="table-wrap"><table><thead><tr>${t.head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((c, i) => (i === 0 ? `<th scope="row" style="background:none;font-size:15px;color:var(--ink);letter-spacing:0">${esc(c)}</th>` : `<td>${esc(c)}</td>`)).join("")}</tr>`).join("")}</tbody></table></div>`;
  }

  function tableKeyFor(cat, art) {
    if (cat === "kits") return art === "kit-f" ? "dirndl" : "camisas";
    if (cat === "acessorios") return art === "sapato" || art === "meias" ? "calcados" : null;
    return SIZE_TABLES[cat] ? cat : null;
  }

  const HOW_TO_MEASURE = `<ul class="prose" style="padding-left:20px;margin:0">
    <li><b>Busto:</b> passe a fita na parte mais cheia do busto, sem apertar.</li>
    <li><b>Cintura:</b> meça a parte mais fina do tronco, acima do umbigo.</li>
    <li><b>Quadril:</b> meça a parte mais larga, com os pés juntos.</li>
    <li>Ficou entre dois tamanhos? No Dirndl, escolha o maior: o corpete tem ajuste. Na Lederhosen de couro, escolha o menor: o couro cede com o uso.</li></ul>`;

  function renderSizes() {
    return `<div class="wrap">
      <div class="page-head">${crumbs([["Início", "inicio"], ["Guia de tamanhos", ""]])}<h1>Guia de tamanhos</h1><p>Todas as medidas são do corpo, em centímetros. Use uma fita métrica e vista roupas finas na hora de medir.</p></div>
      <div class="two-col" style="padding-block:16px 40px">
        <div class="prose">
          <h2 style="margin-top:0">Como medir</h2>${HOW_TO_MEASURE}
          <h2>Comprimento do Dirndl</h2>
          <p>Medido da cintura até a barra da saia.</p>
          <div class="length-bars">
            <div class="length-bar">Mini <i style="width:55%"></i><span>50–60 cm</span></div>
            <div class="length-bar">Midi <i style="width:72%"></i><span>65–75 cm</span></div>
            <div class="length-bar">Longo <i style="width:100%"></i><span>90–100 cm</span></div>
          </div>
          <h2>O laço do avental</h2>
          <ul>${Object.values(BOW).map((b) => `<li><b>${b[0]}:</b> ${b[1].toLowerCase()}. ${b[2]}</li>`).join("")}</ul>
        </div>
        <div>${Object.keys(SIZE_TABLES).map(sizeTable).join("")}</div>
      </div>
    </div>`;
  }

  /* ================= Checkout ================= */
  function field(id, label, opts = {}) {
    const { type = "text", span = 6, value = "", attrs = "", hint = "", error = "Preencha este campo." } = opts;
    return `<div class="field span-${span}" data-field="${id}">
      <label for="${id}">${label}</label>
      <input id="${id}" name="${id}" class="input" type="${type}" value="${esc(value)}" ${attrs} aria-describedby="${id}-err">
      ${hint ? `<span class="hint">${hint}</span>` : ""}
      <span class="error-msg" id="${id}-err">${error}</span>
    </div>`;
  }

  function renderCheckout() {
    if (!state.cart.length) {
      return `<div class="wrap"><div class="page-head">${crumbs([["Início", "inicio"], ["Finalizar compra", ""]])}<h1>Finalizar compra</h1></div>${emptyState("Sua sacola está vazia", "Adicione produtos para finalizar a compra.", `<a class="btn btn-primary" href="#loja">Ver produtos</a>`)}</div>`;
    }
    const d = state.draft;
    if (d.cep && !state.checkout.quote && ufFromCep(d.cep)) state.checkout.quote = { cep: d.cep };
    if (!state.checkout.ship && state.checkout.quote) state.checkout.ship = "pac";
    return `<div class="wrap">
      <div class="page-head">${crumbs([["Início", "inicio"], ["Sacola", "checkout"], ["Finalizar compra", ""]])}<h1>Finalizar compra</h1>
        <div class="steps" aria-hidden="true"><span class="on">Sacola</span>›<span class="on">Dados</span>›<span class="on">Entrega</span>›<span class="on">Pagamento</span>›<span>Confirmação</span></div>
      </div>
      <form class="checkout" data-form="checkout" novalidate>
        <div>
          <section class="co-block" aria-labelledby="co-h1">
            <h2 id="co-h1"><span class="n">1</span> Seus dados</h2>
            <div class="form-grid">
              ${field("co-name", "Nome completo", { value: d.name, attrs: 'autocomplete="name" required', error: "Digite seu nome e sobrenome." })}
              ${field("co-email", "E-mail", { type: "email", span: 3, value: d.email, attrs: 'autocomplete="email" required', error: "Digite um e-mail válido, como nome@exemplo.com." })}
              ${field("co-phone", "Celular com DDD (WhatsApp)", { type: "tel", span: 3, value: d.phone, attrs: 'autocomplete="tel" inputmode="numeric" data-mask="phone" placeholder="(47) 99999-0000" required', error: "Digite o celular com DDD, como (47) 99999-0000." })}
              ${field("co-cpf", "CPF", { span: 3, value: "", attrs: 'inputmode="numeric" data-mask="cpf" placeholder="000.000.000-00" required', hint: "Usado na nota fiscal e na etiqueta de envio.", error: "CPF inválido. Confira os 11 números." })}
            </div>
          </section>

          <section class="co-block" aria-labelledby="co-h2">
            <h2 id="co-h2"><span class="n">2</span> Entrega</h2>
            <div class="cep-row">
              ${field("co-cep", "CEP", { span: 6, value: d.cep, attrs: 'inputmode="numeric" autocomplete="postal-code" data-mask="cep" placeholder="00000-000"', error: "CEP inválido. Digite os 8 números." })}
              <button class="btn btn-outline" type="button" data-action="cep-lookup" style="margin-bottom:${0}px">Buscar</button>
            </div>
            <p class="notice" id="cep-status" aria-live="polite"></p>
            <div class="radio-cards" id="ship-options" role="radiogroup" aria-label="Forma de entrega">${shipOptionsHtml()}</div>
            <p class="error-msg" id="ship-err" hidden>Escolha uma forma de entrega.</p>
            <div class="form-grid" id="address-fields" ${state.checkout.ship === "pickup" ? "hidden" : ""}>
              ${field("co-street", "Endereço", { span: 4, value: d.street, attrs: 'autocomplete="address-line1"' })}
              ${field("co-number", "Número", { span: 2, value: d.number, attrs: 'inputmode="numeric"' })}
              ${field("co-comp", "Complemento (opcional)", { span: 3, value: d.comp, attrs: 'autocomplete="address-line2"' })}
              ${field("co-district", "Bairro", { span: 3, value: d.district })}
              ${field("co-city", "Cidade", { span: 4, value: d.city, attrs: 'autocomplete="address-level2"' })}
              <div class="field span-2" data-field="co-uf"><label for="co-uf">UF</label><select id="co-uf" name="co-uf" class="select" aria-describedby="co-uf-err"><option value="">--</option>${UFS.map((u) => `<option ${d.uf === u ? "selected" : ""}>${u}</option>`).join("")}</select><span class="error-msg" id="co-uf-err">Escolha o estado.</span></div>
            </div>
          </section>

          <section class="co-block" aria-labelledby="co-h3">
            <h2 id="co-h3"><span class="n">3</span> Pagamento</h2>
            <div class="radio-cards" role="radiogroup" aria-label="Forma de pagamento">
              <label class="radio-card"><input type="radio" name="pay" value="pix" ${state.checkout.pay === "pix" ? "checked" : ""}><span><b>Pix · ${Math.round(S.pix.discount * 100)}% de desconto</b><small>QR Code e código copia e cola gerados na hora. Aprovação imediata.</small></span><span class="rc-price">${ICON.pix.replace("<svg", '<svg style="width:22px;height:22px"')}</span></label>
              <label class="radio-card"><input type="radio" name="pay" value="card" ${state.checkout.pay === "card" ? "checked" : ""}><span><b>Cartão de crédito · até ${S.installments.max}x sem juros</b><small>Enviamos um link de pagamento seguro pelo WhatsApp.</small></span><span class="rc-price">${ICON.card.replace("<svg", '<svg style="width:22px;height:22px"')}</span></label>
            </div>
            <div class="field" id="inst-field" ${state.checkout.pay === "card" ? "" : "hidden"}><label for="co-inst">Parcelas</label><select id="co-inst" class="select" data-filter="inst"></select></div>
            <div class="field"><label for="co-notes">Observações (opcional)</label><textarea id="co-notes" class="textarea" style="min-height:80px" placeholder="Ex.: é presente, preciso receber até sexta">${esc(d.notes || "")}</textarea></div>
          </section>
        </div>
        <aside class="summary" id="summary" aria-label="Resumo do pedido">${summaryHtml()}</aside>
      </form>
    </div>`;
  }

  function shipOptionsHtml() {
    const sub = cartSubtotal();
    const q = state.checkout.quote ? shippingQuote(state.checkout.quote.cep, sub) : null;
    const opts = [pickupOption(), ...(q ? q.options : [])];
    const sel = state.checkout.ship;
    let html = opts.map((o) => `<label class="radio-card"><input type="radio" name="ship" value="${o.id}" ${sel === o.id ? "checked" : ""}><span><b>${esc(o.label)}</b><small>${esc(o.days)}${o.id === "pickup" ? ` · ${esc(S.address)}` : ""}</small></span><span class="rc-price">${o.price === 0 ? "Grátis" : money(o.price)}</span></label>`).join("");
    if (!q) html += `<p class="notice">Digite o CEP para ver PAC e SEDEX.</p>`;
    return html;
  }

  function instOptions() {
    const t = computeTotals();
    const { n } = installmentsFor(t.total);
    let html = "";
    for (let i = 1; i <= n; i++) html += `<option value="${i}" ${state.checkout.installments === i ? "selected" : ""}>${i}x de ${money(t.total / i)} sem juros</option>`;
    return html;
  }

  function summaryHtml() {
    const t = computeTotals();
    const items = state.cart.map((i) => {
      const p = byId[i.id];
      return `<div class="s-item"><span class="thumb-sm">${productImage(p, i.ci)}</span><span><b>${esc(p.name)}</b><small>${i.qty}x · ${esc(p.colors[i.ci].n)} · Tam. ${esc(i.size)}</small></span><b class="num">${money(p.price * i.qty)}</b></div>`;
    }).join("");
    const cp = t.coupon;
    return `<h2>Resumo</h2>
      <div class="summary-items">${items}</div>
      ${cp.code
        ? `<div class="coupon-applied"><span>Cupom ${esc(cp.code)} · ${esc(cp.note)}</span><button type="button" class="link" data-action="coupon-remove">Remover</button></div>`
        : `<div class="field"><label for="coupon">Cupom de desconto</label><div class="coupon-form"><input id="coupon" class="input" placeholder="Ex.: PROST10" autocomplete="off"><button type="button" class="btn btn-outline btn-sm" data-action="coupon-apply">Aplicar</button></div>${state.checkout.couponError ? `<span class="error-msg" style="display:block">${esc(state.checkout.couponError)}</span>` : ""}</div>`}
      <div class="sum-line"><span>Subtotal</span><span>${money(t.subtotal)}</span></div>
      ${t.couponDiscount ? `<div class="sum-line discount"><span>Cupom ${esc(cp.code)}</span><span>− ${money(t.couponDiscount)}</span></div>` : ""}
      ${t.pixDiscount ? `<div class="sum-line discount"><span>Desconto Pix (${Math.round(S.pix.discount * 100)}%)</span><span>− ${money(t.pixDiscount)}</span></div>` : ""}
      <div class="sum-line"><span>Frete${t.ship ? ` <small>(${esc(t.ship.label)})</small>` : ""}</span><span>${t.ship ? (t.shipping === 0 ? "Grátis" : money(t.shipping)) : "—"}</span></div>
      <div class="sum-line total"><span>Total</span><span>${money(t.total)}</span></div>
      ${state.checkout.pay === "card" ? `<p class="notice">ou ${installmentText(t.total)} no cartão</p>` : ""}
      <button class="btn btn-gold btn-block" type="submit">Finalizar pedido</button>
      <p class="notice">${ICON.shield.replace("<svg", '<svg style="width:16px;height:16px;vertical-align:-3px;margin-right:4px"')}Seus dados são usados só para entregar o pedido. Ao finalizar, você concorda com as <a href="#ajuda">condições de troca</a>.</p>`;
  }

  function refreshCheckout(opts = {}) {
    const sum = $("#summary");
    if (!sum) return;
    sum.innerHTML = summaryHtml();
    if (opts.ship !== false) {
      $("#ship-options").innerHTML = shipOptionsHtml();
      $("#address-fields").hidden = state.checkout.ship === "pickup";
    }
    const instField = $("#inst-field");
    instField.hidden = state.checkout.pay !== "card";
    $("#co-inst").innerHTML = instOptions();
  }

  function syncCheckout() {
    if (currentHash !== "checkout") return;
    if (state.cart.length && $("#summary")) refreshCheckout();
    else $("#app").innerHTML = renderCheckout();
  }

  function validCPF(v) {
    const c = digits(v);
    if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return false;
    let s = 0;
    for (let i = 0; i < 9; i++) s += +c[i] * (10 - i);
    let dv = ((s * 10) % 11) % 10;
    if (dv !== +c[9]) return false;
    s = 0;
    for (let i = 0; i < 10; i++) s += +c[i] * (11 - i);
    dv = ((s * 10) % 11) % 10;
    return dv === +c[10];
  }

  function readDraft() {
    const v = (id) => ($("#" + id) ? $("#" + id).value.trim() : "");
    return { name: v("co-name"), email: v("co-email"), phone: v("co-phone"), cep: v("co-cep"), street: v("co-street"), number: v("co-number"), comp: v("co-comp"), district: v("co-district"), city: v("co-city"), uf: v("co-uf"), notes: v("co-notes") };
  }

  function submitCheckout() {
    const d = readDraft();
    const cpf = $("#co-cpf").value.trim();
    state.draft = d;
    storage.set("checkout", d);
    const pickup = state.checkout.ship === "pickup";
    const checks = [
      ["co-name", d.name.split(/\s+/).filter(Boolean).length >= 2],
      ["co-email", /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)],
      ["co-phone", digits(d.phone).length >= 10],
      ["co-cpf", validCPF(cpf)],
      ["co-cep", pickup ? !d.cep || !!ufFromCep(d.cep) : !!ufFromCep(d.cep)],
      ["co-street", pickup || d.street.length > 2],
      ["co-number", pickup || d.number.length > 0],
      ["co-district", pickup || d.district.length > 1],
      ["co-city", pickup || d.city.length > 1],
      ["co-uf", pickup || !!d.uf]
    ];
    let first = null;
    checks.forEach(([id, ok]) => {
      const f = $(`[data-field="${id}"]`);
      if (!f) return;
      f.classList.toggle("invalid", !ok);
      $("#" + id).setAttribute("aria-invalid", String(!ok));
      if (!ok && !first) first = $("#" + id);
    });
    const shipOk = !!currentShipping();
    $("#ship-err").hidden = shipOk;
    if (!shipOk && !first) first = $("#ship-options input");
    if (first) {
      first.focus();
      first.scrollIntoView({ block: "center", behavior: "smooth" });
      toast("Confira os campos destacados.");
      return;
    }

    const t = computeTotals();
    const code = "EH" + Date.now().toString(36).slice(-5).toUpperCase() + Math.random().toString(36).slice(2, 4).toUpperCase();
    const order = {
      code,
      createdAt: new Date().toISOString(),
      items: state.cart.map((i) => ({ id: i.id, name: byId[i.id].name, color: byId[i.id].colors[i.ci].n, ci: i.ci, size: i.size, qty: i.qty, price: byId[i.id].price })),
      customer: { name: d.name, email: d.email, phone: d.phone, cpf },
      address: pickup ? null : { cep: d.cep, street: d.street, number: d.number, comp: d.comp, district: d.district, city: d.city, uf: d.uf },
      shipping: { id: t.ship.id, label: t.ship.label, price: t.shipping, days: t.ship.days },
      payment: { method: state.checkout.pay, installments: state.checkout.pay === "card" ? +($("#co-inst").value || 1) : 1 },
      totals: { subtotal: t.subtotal, coupon: t.coupon.code, couponDiscount: t.couponDiscount, pixDiscount: t.pixDiscount, shipping: t.shipping, total: t.total },
      notes: d.notes,
      status: "Aguardando pagamento"
    };
    if (order.payment.method === "pix") {
      order.pix = {
        payload: window.pixPayload({ key: S.pix.key, name: S.pix.merchantName, city: S.pix.merchantCity, amount: t.total, txid: code }),
        expiresAt: Date.now() + S.pix.expiresMinutes * 60000
      };
    }

    if (S.orderEndpoint) {
      fetch(S.orderEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(order) }).catch(() => {});
    }

    // A mensagem completa (com CPF) fica só na memória; o histórico salvo guarda o CPF mascarado.
    state.freshText = { code, text: orderWhatsText(order) };
    const stored = JSON.parse(JSON.stringify(order));
    stored.customer.cpf = cpf.replace(/^(\d{3})\.\d{3}\.\d{3}/, "$1.***.***");
    stored.whatsText = orderWhatsText(stored);
    state.orders.unshift(stored);
    storage.set("orders", state.orders);
    state.cart = [];
    state.coupon = null;
    storage.set("coupon", null);
    saveCart();
    state.checkout = { ship: null, pay: "pix", installments: 1, quote: null, couponError: "" };
    location.hash = "#pedido-" + code.toLowerCase();
  }

  function orderWhatsText(o) {
    const lines = o.items.map((i) => `• ${i.qty}x ${i.name} (${i.color}, tam. ${i.size}) — ${money(i.price * i.qty)}`);
    const tt = o.totals;
    const addr = o.address ? `${o.address.street}, ${o.address.number}${o.address.comp ? " – " + o.address.comp : ""}, ${o.address.district}, ${o.address.city}/${o.address.uf}, CEP ${o.address.cep}` : `Retirada na loja (${S.city}/${S.state})`;
    return [
      `Olá! Acabei de fazer o pedido *${o.code}* no site da ${S.name}.`,
      "",
      ...lines,
      "",
      `Subtotal: ${money(tt.subtotal)}`,
      tt.couponDiscount ? `Cupom ${tt.coupon}: − ${money(tt.couponDiscount)}` : null,
      tt.pixDiscount ? `Desconto Pix: − ${money(tt.pixDiscount)}` : null,
      `Frete (${o.shipping.label}): ${tt.shipping ? money(tt.shipping) : "grátis"}`,
      `*Total: ${money(tt.total)}*`,
      "",
      `Pagamento: ${o.payment.method === "pix" ? "Pix" : `Cartão em ${o.payment.installments}x`}`,
      `Entrega: ${addr}`,
      `Nome: ${o.customer.name}`,
      `CPF: ${o.customer.cpf}`,
      `E-mail: ${o.customer.email}`,
      `Celular: ${o.customer.phone}`,
      o.notes ? `Obs.: ${o.notes}` : null,
      "",
      o.payment.method === "pix" ? "Vou enviar o comprovante do Pix aqui." : "Pode me enviar o link de pagamento?"
    ].filter((l) => l !== null).join("\n");
  }

  async function lookupCep(auto) {
    const input = $("#co-cep");
    const status = $("#cep-status");
    const cep = digits(input.value);
    if (auto && state.checkout.lastLookup === cep) return;
    state.checkout.lastLookup = cep;
    const f = $('[data-field="co-cep"]');
    if (cep.length !== 8 || !ufFromCep(cep)) { f.classList.add("invalid"); input.focus(); return; }
    f.classList.remove("invalid");
    state.checkout.quote = { cep };
    if (!state.checkout.ship || state.checkout.ship === "pickup") state.checkout.ship = "pac";
    state.draft.cep = input.value;
    storage.set("checkout", Object.assign({}, state.draft, readDraft()));
    refreshCheckout();
    status.textContent = "Buscando endereço…";
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 5000);
      const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`, { signal: ctrl.signal });
      clearTimeout(timer);
      const data = await res.json();
      if (!document.contains(input)) return;
      if (data.erro) throw new Error("not found");
      const set = (id, v) => { const el = $("#" + id); if (el && v && !el.value) el.value = v; };
      set("co-street", data.logradouro);
      set("co-district", data.bairro);
      set("co-city", data.localidade);
      if (data.uf) $("#co-uf").value = data.uf;
      status.textContent = `Endereço encontrado: ${data.localidade}/${data.uf}. Confira e informe o número.`;
      const num = $("#co-number");
      if (num && !num.value) num.focus();
    } catch (e) {
      if (!document.contains(input)) return;
      status.textContent = `Frete calculado para ${shippingQuote(cep, cartSubtotal()).region}. Preencha o endereço abaixo.`;
      const uf = ufFromCep(cep);
      if (uf && !$("#co-uf").value) $("#co-uf").value = uf;
    }
  }

  /* ================= Pedido ================= */
  function findOrder(code) {
    return state.orders.find((o) => o.code.toLowerCase() === String(code).toLowerCase());
  }

  function renderOrder(code) {
    const o = findOrder(code);
    if (!o) {
      return `<div class="wrap"><div class="page-head"><h1>Pedido não encontrado</h1></div>${emptyState("Não achamos esse pedido neste aparelho", "Os pedidos ficam salvos no navegador em que foram feitos. Se precisar de ajuda, fale com a gente pelo WhatsApp.", `<a class="btn btn-primary" href="#pedidos">Ver meus pedidos</a>`)}</div>`;
    }
    const tt = o.totals;
    const isPix = o.payment.method === "pix";
    const waText = state.freshText && state.freshText.code === o.code ? state.freshText.text : o.whatsText;
    const qr = isPix ? window.pixQrSvg(o.pix.payload) : "";
    const payBlock = isPix
      ? `<div class="pix-box">
          <div class="qr" aria-label="QR Code Pix">${qr || `<span class="notice" style="padding:12px;text-align:center">Use o código copia e cola ao lado.</span>`}</div>
          <div style="display:grid;gap:12px;min-width:0">
            <div><span class="eyebrow">Pague com Pix</span><p style="font-size:28px;font-weight:800" class="num">${money(tt.total)}</p><p class="notice" data-timer="${o.pix.expiresAt}"></p></div>
            <div class="pix-code" id="pix-code">${esc(o.pix.payload)}</div>
            <button class="btn btn-primary" data-action="copy" data-text="${esc(o.pix.payload)}">Copiar código Pix</button>
            <p class="notice">Recebedor: ${esc(S.pix.merchantName)} · Chave ${esc(S.pix.key)}</p>
          </div>
        </div>`
      : `<div class="co-block"><h2>${ICON.card.replace("<svg", '<svg style="width:24px;height:24px"')} Cartão de crédito em ${o.payment.installments}x de ${money(tt.total / o.payment.installments)}</h2><p class="notice" style="font-size:16px">Mande o pedido pelo WhatsApp e responderemos com o link de pagamento seguro. Assim que o pagamento for aprovado, separamos as peças.</p></div>`;
    const steps = isPix
      ? ["Abra o app do seu banco e escolha Pix › Ler QR Code, ou cole o código copia e cola.", "Confira o valor e o recebedor e confirme o pagamento.", "Envie o pedido e o comprovante pelo WhatsApp para a loja separar as peças."]
      : ["Envie o pedido pelo WhatsApp.", "Pague pelo link seguro que vamos responder.", "Receba o código de rastreio assim que o pedido for postado."];
    return `<div class="wrap">
      <div class="confirm">
        <div style="display:grid;gap:24px;min-width:0">
          <div class="confirm-hero">
            <span class="ok-ico">${ICON.check}</span>
            <span class="eyebrow">Pedido ${esc(o.code)}</span>
            <h1>Pedido criado. Falta pouco!</h1>
            <span class="status-pill">${esc(o.status)}</span>
          </div>
          ${payBlock}
          <div class="co-block">
            <h2>Próximos passos</h2>
            <ol class="next-steps">${steps.map((s) => `<li><span>${s}</span></li>`).join("")}</ol>
            <a class="btn btn-gold" href="${waLink(waText)}" target="_blank" rel="noopener">${ICON.chat} Enviar pedido pelo WhatsApp</a>
            <p class="notice">WhatsApp da loja: <b>${esc(S.whatsappDisplay)}</b> <button class="copy-btn" data-action="copy" data-text="${esc(S.whatsappDisplay)}">copiar</button></p>
          </div>
        </div>
        <aside class="summary">
          <h2>Resumo</h2>
          <div class="summary-items">${o.items.map((i) => {
            const p = byId[i.id];
            return `<div class="s-item"><span class="thumb-sm">${p ? productImage(p, i.ci || 0) : ""}</span><span><b>${esc(i.name)}</b><small>${i.qty}x · ${esc(i.color)} · Tam. ${esc(i.size)}</small></span><b class="num">${money(i.price * i.qty)}</b></div>`;
          }).join("")}</div>
          <div class="sum-line"><span>Subtotal</span><span>${money(tt.subtotal)}</span></div>
          ${tt.couponDiscount ? `<div class="sum-line discount"><span>Cupom ${esc(tt.coupon)}</span><span>− ${money(tt.couponDiscount)}</span></div>` : ""}
          ${tt.pixDiscount ? `<div class="sum-line discount"><span>Desconto Pix</span><span>− ${money(tt.pixDiscount)}</span></div>` : ""}
          <div class="sum-line"><span>Frete <small>(${esc(o.shipping.label)})</small></span><span>${tt.shipping ? money(tt.shipping) : "Grátis"}</span></div>
          <div class="sum-line total"><span>Total</span><span>${money(tt.total)}</span></div>
          <div style="border-top:1px solid var(--line);padding-top:12px;display:grid;gap:4px">
            <b>Entrega</b>
            <span class="notice" style="font-size:15px">${o.address ? `${esc(o.address.street)}, ${esc(o.address.number)}${o.address.comp ? " – " + esc(o.address.comp) : ""}<br>${esc(o.address.district)} · ${esc(o.address.city)}/${esc(o.address.uf)} · CEP ${esc(o.address.cep)}` : `Retirada na loja<br>${esc(S.address)}`}</span>
            <span class="notice" style="font-size:15px">${esc(o.shipping.days)}</span>
          </div>
          <div style="display:grid;gap:4px"><b>Cliente</b><span class="notice" style="font-size:15px">${esc(o.customer.name)}<br>${esc(o.customer.email)} · ${esc(o.customer.phone)}</span></div>
          <a class="link" href="#pedidos">Ver todos os meus pedidos</a>
        </aside>
      </div>
    </div>`;
  }

  function startTimers() {
    clearInterval(state.timer);
    const els = $$("[data-timer]");
    if (!els.length) return;
    const tick = () => {
      els.forEach((el) => {
        const left = +el.dataset.timer - Date.now();
        if (left <= 0) {
          el.innerHTML = `O código expirou. <button class="link" data-action="pix-renew">Gerar novo código</button>`;
        } else {
          const m = Math.floor(left / 60000), s = Math.floor((left % 60000) / 1000);
          el.innerHTML = `Código válido por <span class="timer">${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}</span>`;
        }
      });
    };
    tick();
    state.timer = setInterval(tick, 1000);
  }

  function renderOrders() {
    const list = state.orders;
    return `<div class="wrap">
      <div class="page-head">${crumbs([["Início", "inicio"], ["Meus pedidos", ""]])}<h1>Meus pedidos</h1><p>Pedidos feitos neste navegador. Para acompanhar a entrega, use o código de rastreio que enviamos pelo WhatsApp.</p></div>
      <div style="padding-block:16px 40px">${list.length
        ? `<div class="orders">${list.map((o) => `<a class="order-row" href="#pedido-${o.code.toLowerCase()}"><span><b>${esc(o.code)}</b><small>${new Date(o.createdAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })} · ${o.items.reduce((s, i) => s + i.qty, 0)} itens · ${o.payment.method === "pix" ? "Pix" : "Cartão"}</small></span><span class="status-pill">${esc(o.status)}</span><b class="num">${money(o.totals.total)}</b></a>`).join("")}</div>`
        : emptyState("Você ainda não fez pedidos", "Quando finalizar uma compra, ela aparece aqui.", `<a class="btn btn-primary" href="#loja">Começar a comprar</a>`)}</div>
    </div>`;
  }

  /* ================= Outras páginas ================= */
  function renderFavs() {
    const list = state.favs.map((id) => byId[id]).filter(Boolean);
    return `<div class="wrap">
      <div class="page-head">${crumbs([["Início", "inicio"], ["Favoritos", ""]])}<h1>Favoritos</h1><p>As peças que você salvou ficam guardadas neste navegador.</p></div>
      <div style="padding-block:16px 40px">${list.length ? grid(list) : `<div class="empty">${ICON.heart}<h2>Nenhum favorito ainda</h2><p>Toque no coração de um produto para salvá-lo aqui.</p><a class="btn btn-primary" href="#loja">Ver produtos</a></div>`}</div>
    </div>`;
  }

  function renderAbout() {
    return `<div class="wrap">
      <div class="page-head">${crumbs([["Início", "inicio"], ["Sobre a loja", ""]])}<h1>Sobre a ${esc(S.name)}</h1></div>
      <div class="two-col" style="padding-block:16px 40px">
        <div class="prose">
          <p>A ${esc(S.name)} é uma loja de trajes típicos alemães em ${esc(S.city)}/${esc(S.state)}. Vendemos Dirndl, Lederhosen, camisas, chapéus e acessórios para quem vai à Oktoberfest, a festas de colonização, casamentos temáticos ou apresentações de grupos folclóricos.</p>
          <p>O nome junta duas palavras alemãs: <i>edel</i>, nobre, e <i>Herz</i>, coração. É a forma como gostamos de tratar cada traje: com cuidado nos detalhes, do bordado do peitilho à fita da barra.</p>
          <h2>Como trabalhamos</h2>
          <ul>
            <li>Todas as peças têm tabela de medidas do corpo, para você comprar o tamanho certo de primeira.</li>
            <li>Postamos em até 2 dias úteis depois da confirmação do pagamento.</li>
            <li>A primeira troca é grátis em até 30 dias.</li>
            <li>Atendimento por gente de verdade no WhatsApp, em horário comercial.</li>
          </ul>
        </div>
        <div class="info-cards" style="grid-template-columns:1fr">
          <div class="info-card"><h3>${ICON.store.replace("<svg", '<svg style="width:20px;height:20px;vertical-align:-4px;margin-right:6px"')}Loja física</h3><p>${esc(S.address)}</p><p>${esc(S.hours)}</p></div>
          <div class="info-card"><h3>${ICON.chat.replace("<svg", '<svg style="width:20px;height:20px;vertical-align:-4px;margin-right:6px"')}Atendimento</h3><p>WhatsApp ${esc(S.whatsappDisplay)}<br>${esc(S.email)}</p></div>
          <div class="info-card"><h3>${ICON.truck.replace("<svg", '<svg style="width:20px;height:20px;vertical-align:-4px;margin-right:6px"')}Envio</h3><p>Para todo o Brasil por PAC e SEDEX, ou retirada grátis na loja.</p></div>
        </div>
      </div>
    </div>`;
  }

  const FAQ = [
    ["Pedidos e pagamento", [
      ["Quais formas de pagamento vocês aceitam?", `Pix, com ${Math.round(S.pix.discount * 100)}% de desconto, e cartão de crédito em até ${S.installments.max}x sem juros (parcela mínima de ${money(S.installments.minValue)}). No cartão, enviamos um link de pagamento seguro pelo WhatsApp.`],
      ["Como meu pedido é confirmado?", "Depois de finalizar a compra, toque em “Enviar pedido pelo WhatsApp”. Conferimos o pagamento, confirmamos por lá e separamos as peças."],
      ["Posso usar mais de um cupom?", "Não. É um cupom por pedido. O desconto do Pix vale junto com o cupom."]
    ]],
    ["Entrega", [
      ["Qual é o prazo de entrega?", "Postamos em até 2 dias úteis depois da confirmação do pagamento. O prazo do transporte depende da região e da modalidade (PAC ou SEDEX) e aparece no checkout quando você digita o CEP."],
      ["Quando o frete é grátis?", `Em compras a partir de ${money(S.shipping.freeAbove)}, o PAC é grátis para todo o Brasil.`],
      ["Posso retirar na loja?", `Sim, sem custo. O pedido fica pronto em 1 dia útil em ${S.address}.`]
    ]],
    ["Trocas e devoluções", [
      ["Como funciona a troca?", "Você tem 30 dias a partir do recebimento para trocar. A peça deve estar sem uso, com etiqueta. A primeira troca é por nossa conta."],
      ["E se eu me arrepender da compra?", "Pelo Código de Defesa do Consumidor, você pode desistir em até 7 dias após o recebimento e receber o valor de volta, incluindo o frete."]
    ]],
    ["Tamanhos e cuidados", [
      ["Como escolher o tamanho do Dirndl?", "Meça busto e cintura e compare com o guia de tamanhos. O corpete deve ficar justo. Se ficar entre dois tamanhos, escolha o maior."],
      ["A Lederhosen de couro laceia?", "Sim. O couro legítimo cede um pouco com o uso, principalmente na cintura. Se ficar entre dois tamanhos, escolha o menor."],
      ["Como limpar a Lederhosen de couro?", "Não lave. Tire manchas com pano úmido, deixe secar à sombra e hidrate o couro uma vez por ano."]
    ]]
  ];

  function renderHelp() {
    return `<div class="wrap">
      <div class="page-head">${crumbs([["Início", "inicio"], ["Perguntas frequentes", ""]])}<h1>Perguntas frequentes</h1><p>Não achou sua dúvida? <a class="link" href="#contato">Fale com a gente</a>.</p></div>
      <div class="faq" style="padding-block:8px 40px;max-width:820px">${FAQ.map(([g, qs]) => `<h2>${esc(g)}</h2>${qs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}`).join("")}</div>
    </div>`;
  }

  function renderContact() {
    return `<div class="wrap">
      <div class="page-head">${crumbs([["Início", "inicio"], ["Fale conosco", ""]])}<h1>Fale conosco</h1><p>Respondemos pelo WhatsApp em horário comercial: ${esc(S.hours)}.</p></div>
      <div class="two-col" style="padding-block:16px 40px">
        <form class="co-block" data-form="contact" novalidate>
          <div class="form-grid">
            ${field("ct-name", "Nome", { span: 6, attrs: 'autocomplete="name" required', error: "Digite seu nome." })}
            <div class="field span-6"><label for="ct-subject">Assunto</label><select id="ct-subject" class="select"><option>Dúvida sobre tamanho</option><option>Pedido feito</option><option>Troca ou devolução</option><option>Outro assunto</option></select></div>
            <div class="field span-6" data-field="ct-msg"><label for="ct-msg">Mensagem</label><textarea id="ct-msg" class="textarea" required aria-describedby="ct-msg-err"></textarea><span class="error-msg" id="ct-msg-err">Escreva sua mensagem.</span></div>
          </div>
          <button class="btn btn-primary" type="submit">${ICON.chat} Continuar no WhatsApp</button>
          <div id="ct-result"></div>
        </form>
        <div class="contact-card">
          <div class="contact-line"><small>WhatsApp</small><span class="copy-line"><b>${esc(S.whatsappDisplay)}</b><button class="copy-btn" data-action="copy" data-text="${esc(S.whatsappDisplay)}">copiar</button></span></div>
          <div class="contact-line"><small>E-mail</small><span class="copy-line"><b>${esc(S.email)}</b><button class="copy-btn" data-action="copy" data-text="${esc(S.email)}">copiar</button></span></div>
          <div class="contact-line"><small>Loja</small><span>${esc(S.address)}</span></div>
          <div class="contact-line"><small>Horário</small><span>${esc(S.hours)}</span></div>
          <div class="contact-line"><small>Instagram</small><a class="link" href="https://instagram.com/${esc(S.instagram)}" target="_blank" rel="noopener">@${esc(S.instagram)}</a></div>
        </div>
      </div>
    </div>`;
  }

  function renderPrivacy() {
    return `<div class="wrap">
      <div class="page-head">${crumbs([["Início", "inicio"], ["Privacidade", ""]])}<h1>Política de privacidade</h1></div>
      <div class="prose" style="padding-block:8px 40px">
        <p>Esta política explica como a ${esc(S.name)} trata os seus dados, conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018).</p>
        <h3>Quais dados usamos</h3>
        <p>Nome, e-mail, celular, CPF e endereço informados no checkout. Usamos esses dados só para emitir a nota fiscal, entregar o pedido e falar com você sobre ele.</p>
        <h3>Onde ficam guardados</h3>
        <p>A sacola, os favoritos e o histórico de pedidos ficam salvos no seu navegador. O pedido chega à loja quando você o envia pelo WhatsApp. Não vendemos nem compartilhamos seus dados com terceiros, exceto a transportadora, que precisa do endereço para entregar.</p>
        <h3>Seus direitos</h3>
        <p>Você pode pedir a qualquer momento acesso, correção ou exclusão dos seus dados pelo e-mail ${esc(S.email)}.</p>
      </div>
    </div>`;
  }

  function renderNotFound() {
    return `<div class="wrap">${emptyState("Página não encontrada", "O endereço pode ter mudado. Que tal voltar para a vitrine?", `<a class="btn btn-primary" href="#inicio">Ir para o início</a>`)}</div>`;
  }

  /* ================= Rotas ================= */
  const ROUTES = [
    [/^(inicio)?$/, () => renderHome(), "Trajes típicos para Oktoberfest"],
    [/^loja(?:-([a-z-]+))?$/, (m) => renderShop(m[1]), "Loja"],
    [/^produto-([a-z0-9-]+)$/, (m) => renderProduct(m[1]), null],
    [/^checkout$/, () => renderCheckout(), "Finalizar compra"],
    [/^pedido-([a-z0-9]+)$/, (m) => renderOrder(m[1]), "Pedido"],
    [/^pedidos$/, () => renderOrders(), "Meus pedidos"],
    [/^favoritos$/, () => renderFavs(), "Favoritos"],
    [/^tamanhos$/, () => renderSizes(), "Guia de tamanhos"],
    [/^sobre$/, () => renderAbout(), "Sobre a loja"],
    [/^ajuda$/, () => renderHelp(), "Perguntas frequentes"],
    [/^contato$/, () => renderContact(), "Fale conosco"],
    [/^privacidade$/, () => renderPrivacy(), "Privacidade"]
  ];

  let currentHash = null;
  function router() {
    const hash = decodeURIComponent(location.hash.replace(/^#/, ""));
    const app = $("#app");
    let html = null, title = null;
    for (const [re, fn, t] of ROUTES) {
      const m = hash.match(re);
      if (m) {
        html = fn(m);
        title = t;
        if (re.source.startsWith("^produto") && byId[m[1]]) title = byId[m[1]].name;
        break;
      }
    }
    if (html === null) html = renderNotFound();
    clearInterval(state.timer);
    app.innerHTML = html;
    document.title = `${title || "Página não encontrada"} · ${S.name} ${S.tagline}`;
    closeDrawers(true);
    markNav(hash);
    if (hash.startsWith("loja")) updateShopResults();
    if (hash === "checkout" && state.cart.length) $("#co-inst").innerHTML = instOptions();
    if (hash.startsWith("pedido-")) startTimers();
    if (hash.startsWith("produto-") && state.draft.cep && ufFromCep(state.draft.cep)) $("#pdp-ship").innerHTML = shipResultHtml(state.draft.cep, byId[state.pdp.id].price);
    if (currentHash !== hash) window.scrollTo({ top: 0, behavior: "instant" });
    currentHash = hash;
  }

  /* ================= Máscaras ================= */
  const MASKS = {
    cep: (d) => d.slice(0, 8).replace(/^(\d{5})(\d)/, "$1-$2"),
    cpf: (d) => d.slice(0, 11).replace(/^(\d{3})(\d)/, "$1.$2").replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3").replace(/\.(\d{3})(\d)/, ".$1-$2"),
    phone: (d) => {
      d = d.slice(0, 11);
      if (d.length <= 2) return d.length ? `(${d}` : "";
      if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
      if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
      return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    }
  };

  /* ================= Eventos ================= */
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-action]");
    if (!el) {
      if (e.target.id === "drawer-backdrop" || e.target.id === "modal") closeDrawers();
      return;
    }
    const a = el.dataset.action;
    const pdp = state.pdp;
    switch (a) {
      case "open-cart": openDrawer("cart"); break;
      case "open-menu": openDrawer("menu"); break;
      case "close-drawers": closeDrawers(el.tagName === "A"); break;
      case "fav": {
        e.preventDefault();
        const id = el.dataset.id;
        const on = !state.favs.includes(id);
        state.favs = on ? [...state.favs, id] : state.favs.filter((x) => x !== id);
        saveFavs();
        $$(`[data-action="fav"][data-id="${id}"]`).forEach((b) => {
          b.setAttribute("aria-pressed", String(on));
          const label = b.querySelector("span");
          if (label) label.textContent = on ? "Salvo" : "Salvar";
          if (b.classList.contains("fav-btn")) b.setAttribute("aria-label", `${on ? "Remover dos favoritos" : "Salvar nos favoritos"}: ${byId[id].name}`);
        });
        toast(on ? "Salvo nos favoritos." : "Removido dos favoritos.");
        if (!on && currentHash === "favoritos") router();
        break;
      }
      case "card-color": {
        const card = el.closest(".card");
        const p = byId[el.dataset.id];
        const ci = +el.dataset.ci;
        const media = $(".card-media", card);
        const badgesHtml = $(".card-badges", media).outerHTML;
        media.innerHTML = badgesHtml + productImage(p, ci);
        media.href = `#produto-${p.id}`;
        $$(".swatch", card).forEach((s) => s.setAttribute("aria-pressed", String(s === el)));
        media.dataset.ci = ci;
        break;
      }
      case "bow":
        state.bow = el.dataset.pos;
        $("#bow-art").innerHTML = bowSvg();
        $("#bow-answer").innerHTML = bowAnswer();
        $$('[data-action="bow"]').forEach((b) => b.setAttribute("aria-pressed", String(b === el)));
        break;
      case "filter-size": {
        const s = el.dataset.size;
        state.shop.sizes = state.shop.sizes.includes(s) ? state.shop.sizes.filter((x) => x !== s) : [...state.shop.sizes, s];
        el.setAttribute("aria-pressed", String(state.shop.sizes.includes(s)));
        updateShopResults();
        break;
      }
      case "clear-filters":
        Object.assign(state.shop, { genders: [], sizes: [], price: "", sale: false, query: "" });
        router();
        break;
      case "clear-query":
        state.shop.query = "";
        $$(".header-search input").forEach((i) => { i.value = ""; });
        updateShopResults();
        break;
      case "toggle-filters": {
        const f = $("#filters");
        const open = !f.classList.contains("open");
        f.classList.toggle("open", open);
        el.setAttribute("aria-expanded", String(open));
        break;
      }
      case "pdp-color":
        pdp.ci = +el.dataset.ci;
        pdp.zoom = false;
        refreshPdpMedia();
        break;
      case "pdp-thumb":
        pdp.ci = +el.dataset.ci;
        pdp.zoom = el.dataset.zoom === "true";
        refreshPdpMedia();
        break;
      case "pdp-size":
        pdp.size = el.dataset.size;
        $$("#pdp-sizes .chip").forEach((b) => b.setAttribute("aria-pressed", String(b === el)));
        $("#pdp-sizes").classList.remove("invalid");
        $("#size-error").hidden = true;
        break;
      case "pdp-qty": {
        const p = byId[pdp.id];
        pdp.qty = Math.max(1, Math.min(p.stock, pdp.qty + +el.dataset.d));
        $("#pdp-qty").textContent = pdp.qty;
        break;
      }
      case "pdp-add":
      case "pdp-buy": {
        const p = byId[pdp.id];
        if (!pdp.size) {
          $("#pdp-sizes").classList.add("invalid");
          $("#size-error").hidden = false;
          $("#pdp-sizes .chip").focus();
          return;
        }
        if (!addToCart(p.id, pdp.ci, pdp.size, pdp.qty)) return;
        if (a === "pdp-buy") location.hash = "#checkout";
        else toast(`${p.name} na sacola.`, `<button data-action="open-cart">Ver sacola</button>`);
        break;
      }
      case "size-guide": {
        const key = tableKeyFor(el.dataset.cat, el.dataset.art);
        openModal("Guia de tamanhos", `${key ? sizeTable(key) : `<p class="notice">Esta peça tem tamanho único e ajuste regulável.</p>`}<h3 style="margin:20px 0 8px;font-size:18px">Como medir</h3>${HOW_TO_MEASURE}<p style="margin-top:16px"><a class="link" href="#tamanhos" data-action="close-drawers">Ver o guia completo</a></p>`);
        break;
      }
      case "cart-qty": {
        const item = state.cart[+el.dataset.k];
        if (!item) break;
        const p = byId[item.id];
        const others = state.cart.filter((i) => i !== item && i.id === item.id).reduce((s, i) => s + i.qty, 0);
        const next = item.qty + +el.dataset.d;
        if (next < 1) state.cart.splice(+el.dataset.k, 1);
        else if (next + others > p.stock) toast(`Temos só ${p.stock} ${p.stock === 1 ? "unidade" : "unidades"} desse produto.`);
        else item.qty = next;
        saveCart();
        renderCart();
        syncCheckout();
        break;
      }
      case "cart-remove":
        state.cart.splice(+el.dataset.k, 1);
        saveCart();
        renderCart();
        syncCheckout();
        break;
      case "copy":
        copyText(el.dataset.text, el.classList.contains("copy-btn") ? el : null);
        break;
      case "coupon-apply": {
        const input = $("#coupon");
        const code = input.value.trim().toUpperCase();
        const c = S.coupons[code];
        const sub = cartSubtotal();
        if (!code) state.checkout.couponError = "Digite o código do cupom.";
        else if (!c) state.checkout.couponError = "Cupom não encontrado. Confira se digitou certo.";
        else if (c.min && sub < c.min) state.checkout.couponError = `Este cupom vale para compras acima de ${money(c.min)}.`;
        else {
          state.coupon = code;
          state.checkout.couponError = "";
          storage.set("coupon", code);
          toast(`Cupom ${code} aplicado.`);
        }
        refreshCheckout();
        break;
      }
      case "coupon-remove":
        state.coupon = null;
        storage.set("coupon", null);
        refreshCheckout();
        break;
      case "cep-lookup":
        lookupCep();
        break;
      case "pix-renew": {
        const o = findOrder(currentHash.replace("pedido-", ""));
        if (o && o.pix) {
          o.pix.expiresAt = Date.now() + S.pix.expiresMinutes * 60000;
          storage.set("orders", state.orders);
          router();
        }
        break;
      }
    }
  });

  document.addEventListener("submit", (e) => {
    const form = e.target.closest("[data-form]");
    if (!form) return;
    e.preventDefault();
    const kind = form.dataset.form;
    if (kind === "search") {
      const q = form.q.value.trim();
      state.shop.query = q;
      $$(".header-search input").forEach((i) => { i.value = q; });
      if (currentHash && currentHash.startsWith("loja")) updateShopResults();
      else location.hash = "#loja";
      form.q.blur();
    } else if (kind === "newsletter") {
      const email = form.email.value.trim();
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
      $("#nl-error").hidden = ok;
      if (!ok) { form.email.focus(); return; }
      state.newsletter = email;
      storage.set("newsletter", email);
      if (S.orderEndpoint) fetch(S.orderEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ type: "newsletter", email }) }).catch(() => {});
      $("#newsletter").outerHTML = newsletterBlock();
    } else if (kind === "ship-calc") {
      const cep = form.cep.value;
      state.draft.cep = cep;
      storage.set("checkout", state.draft);
      $("#pdp-ship").innerHTML = shipResultHtml(cep, byId[state.pdp.id].price * state.pdp.qty);
    } else if (kind === "checkout") {
      submitCheckout();
    } else if (kind === "contact") {
      const name = $("#ct-name").value.trim(), msg = $("#ct-msg").value.trim();
      $('[data-field="ct-name"]').classList.toggle("invalid", !name);
      $('[data-field="ct-msg"]').classList.toggle("invalid", !msg);
      if (!name || !msg) return;
      const text = `Olá! Sou ${name}.\nAssunto: ${$("#ct-subject").value}\n\n${msg}`;
      $("#ct-result").innerHTML = `<div class="tip">${ICON.chat}<span>Sua mensagem está pronta. <a class="link" href="${waLink(text)}" target="_blank" rel="noopener">Abrir conversa no WhatsApp</a> para enviar. Se preferir, escreva para ${esc(S.email)}.</span></div>`;
    }
  });

  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.dataset && t.dataset.mask) {
      const masked = MASKS[t.dataset.mask](digits(t.value));
      if (masked !== t.value) t.value = masked;
      const f = t.closest(".field");
      if (f) f.classList.remove("invalid");
      if (t.id === "co-cep" && digits(t.value).length === 8) lookupCep(true);
      return;
    }
    const f = t.closest && t.closest(".field.invalid");
    if (f) f.classList.remove("invalid");
  });

  document.addEventListener("change", (e) => {
    const t = e.target;
    const kind = t.dataset ? t.dataset.filter : null;
    if (kind === "gender") {
      state.shop.genders = $$('[data-filter="gender"]:checked').map((i) => i.value);
      updateShopResults();
    } else if (kind === "price") {
      state.shop.price = t.value;
      updateShopResults();
    } else if (kind === "sale") {
      state.shop.sale = t.checked;
      updateShopResults();
    } else if (kind === "sort") {
      state.shop.sort = t.value;
      updateShopResults();
    } else if (kind === "inst") {
      state.checkout.installments = +t.value;
    } else if (t.name === "ship") {
      state.checkout.ship = t.value;
      $("#ship-err").hidden = true;
      refreshCheckout({ ship: false });
      $("#address-fields").hidden = t.value === "pickup";
    } else if (t.name === "pay") {
      state.checkout.pay = t.value;
      refreshCheckout({ ship: false });
    }
    if (t.closest && t.closest('[data-form="checkout"]') && t.classList.contains("input")) {
      state.draft = Object.assign({}, state.draft, readDraft());
      storage.set("checkout", state.draft);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeDrawers();
    if (e.key === "Enter" && e.target.id === "coupon") {
      e.preventDefault();
      $('[data-action="coupon-apply"]').click();
    }
    if (e.key === "Enter" && e.target.id === "co-cep") {
      e.preventDefault();
      lookupCep();
    }
  });

  window.addEventListener("hashchange", router);

  renderChrome();
  router();
})();
