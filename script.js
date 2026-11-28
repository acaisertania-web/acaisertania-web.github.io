/* ==========================================================
   Gera Lanches e Açaiteria – Lógica do site
   ========================================================== */
"use strict";

/* ---------- CONFIGURAÇÃO (edite aqui) ---------- */
const WHATSAPP = "5587991935030"; // DDI + DDD + número

/* Produtos DE EXEMPLO. Troque nomes, descrições e preços pelos reais.
   Para usar foto real: coloque o arquivo em /img e informe em "img". */
const PRODUCTS = [
  { id: 1,  cat: "Açaí",        emoji: "🥣", bg: "#e8d4ff", name: "Açaí 300 ml",        desc: "Açaí cremoso com acompanhamentos à escolha.", price: 12.0, img: "img/acai-300.jpg" },
  { id: 2,  cat: "Açaí",        emoji: "🍇", bg: "#d9bcff", name: "Açaí 500 ml",        desc: "Tamanho médio com acompanhamentos à escolha.", price: 18.0, img: "img/acai-500.jpg" },
  { id: 3,  cat: "Açaí",        emoji: "🍓", bg: "#ffd1e6", name: "Açaí com frutas",    desc: "Açaí com frutas frescas e granola.",          price: 22.0, img: "img/acai-frutas.jpg" },
  { id: 4,  cat: "Hambúrgueres",emoji: "🍔", bg: "#ffe9a8", name: "Hambúrguer Simples", desc: "Pão, hambúrguer, queijo e salada.",           price: 15.0, img: "img/hamburguer-simples.jpg" },
  { id: 5,  cat: "Hambúrgueres",emoji: "🥓", bg: "#ffd9a8", name: "Hambúrguer Bacon",   desc: "Hambúrguer, bacon, queijo e molho especial.", price: 22.0, img: "img/hamburguer-bacon.jpg" },
  { id: 6,  cat: "Hambúrgueres",emoji: "🍟", bg: "#fff0b8", name: "Combo com Batata",   desc: "Hambúrguer com porção de batata frita.",      price: 28.0, img: "img/combo.jpg" },
  { id: 7,  cat: "Salgados",    emoji: "🥟", bg: "#ffe3c2", name: "Coxinha",            desc: "Coxinha de frango, crocante.",                price: 6.0,  img: "img/coxinha.jpg" },
  { id: 8,  cat: "Salgados",    emoji: "🥐", bg: "#fff0c9", name: "Pastel",             desc: "Pastel frito na hora, sabores variados.",     price: 7.0,  img: "img/pastel.jpg" },
  { id: 9,  cat: "Sobremesas",  emoji: "🍨", bg: "#ffd1e6", name: "Milkshake",          desc: "Milkshake cremoso, sabores variados.",        price: 14.0, img: "img/milkshake.jpg" },
  { id: 10, cat: "Sobremesas",  emoji: "🍰", bg: "#f6d9ff", name: "Fatia de bolo",      desc: "Fatia de bolo do dia.",                       price: 8.0,  img: "img/bolo.jpg" },
  { id: 11, cat: "Bebidas",     emoji: "🥤", bg: "#d4f1ff", name: "Refrigerante lata",  desc: "Lata 350 ml gelada.",                         price: 6.0,  img: "img/refri.jpg" },
  { id: 12, cat: "Bebidas",     emoji: "🧃", bg: "#d6ffd9", name: "Suco natural",       desc: "Suco de fruta natural, 400 ml.",              price: 8.0,  img: "img/suco.jpg" }
];
const CATEGORIES = ["Açaí", "Hambúrgueres", "Salgados", "Sobremesas", "Bebidas"];

/* ---------- UTILIDADES ---------- */
const $ = (s) => document.querySelector(s);
const brl = (n) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/* Cria o bloco visual: emoji de fundo + foto real por cima, se existir */
function photo(p) {
  const img = p.img ? `<img src="${p.img}" alt="${p.name}" loading="lazy" onerror="this.remove()">` : "";
  return `<div class="ph" style="background:${p.bg}"><span aria-hidden="true">${p.emoji}</span>${img}</div>`;
}

/* ---------- CARDÁPIO ---------- */
let currentCat = CATEGORIES[0];

function renderTabs() {
  $("#tabs").innerHTML = CATEGORIES.map(
    (c) => `<button class="tab" role="tab" aria-selected="${c === currentCat}" data-cat="${c}">${c}</button>`
  ).join("");
}

function renderGrid() {
  $("#grid").innerHTML = PRODUCTS.filter((p) => p.cat === currentCat).map((p) => `
    <article class="card">
      ${photo(p)}
      <div class="card-body">
        <span class="ex">Exemplo ilustrativo</span>
        <h3>${p.name}</h3>
        <p>${p.desc}</p>
        <div class="price-row">
          <label class="ex" for="pr${p.id}">Preço (R$)</label>
          <input class="price-edit" id="pr${p.id}" type="number" min="0" step="0.5" value="${p.price.toFixed(2)}" data-id="${p.id}" aria-label="Editar preço de ${p.name}">
        </div>
        <button class="btn btn-wa" data-add="${p.id}">Pedir pelo WhatsApp</button>
      </div>
    </article>`).join("");
}

$("#tabs").addEventListener("click", (e) => {
  const b = e.target.closest("[data-cat]");
  if (!b) return;
  currentCat = b.dataset.cat;
  renderTabs(); renderGrid();
});

/* Edição de preço: altera o produto e o carrinho */
$("#grid").addEventListener("input", (e) => {
  const el = e.target.closest("[data-id]");
  if (!el) return;
  const p = PRODUCTS.find((x) => x.id === +el.dataset.id);
  p.price = Math.max(0, parseFloat(el.value) || 0);
  renderCart();
});

$("#grid").addEventListener("click", (e) => {
  const b = e.target.closest("[data-add]");
  if (!b) return;
  addItem(+b.dataset.add);
  openCart();
});

/* ---------- CARRINHO ---------- */
const cart = {}; // { idProduto: quantidade }

function addItem(id) { cart[id] = (cart[id] || 0) + 1; renderCart(); }
function changeQty(id, d) {
  cart[id] = (cart[id] || 0) + d;
  if (cart[id] <= 0) delete cart[id];
  renderCart();
}
const entries = () => Object.keys(cart).map((id) => ({ p: PRODUCTS.find((x) => x.id === +id), q: cart[id] }));
const subtotal = () => entries().reduce((s, { p, q }) => s + p.price * q, 0);

function renderCart() {
  const list = entries();
  $("#cartItems").innerHTML = list.length
    ? list.map(({ p, q }) => `
      <li><span>${p.name}<br><small>${brl(p.price)}</small></span>
        <span class="qty">
          <button data-dec="${p.id}" aria-label="Remover um ${p.name}">−</button>
          <b>${q}</b>
          <button data-inc="${p.id}" aria-label="Adicionar um ${p.name}">+</button>
        </span></li>`).join("")
    : '<li class="empty">Seu pedido está vazio.</li>';
  $("#subtotal").textContent = brl(subtotal());
  $("#cartCount").textContent = list.reduce((s, x) => s + x.q, 0);
}

$("#cartItems").addEventListener("click", (e) => {
  const inc = e.target.closest("[data-inc]"), dec = e.target.closest("[data-dec]");
  if (inc) changeQty(+inc.dataset.inc, 1);
  if (dec) changeQty(+dec.dataset.dec, -1);
});
$("#clear").addEventListener("click", () => { Object.keys(cart).forEach((k) => delete cart[k]); renderCart(); });

/* Monta a mensagem e abre o WhatsApp */
$("#send").addEventListener("click", () => {
  const list = entries();
  if (!list.length) { alert("Adicione ao menos um item ao pedido."); return; }
  let msg = "Olá! Gostaria de fazer um pedido:\n\n";
  list.forEach(({ p, q }) => { msg += `• ${q}x ${p.name} – ${brl(p.price * q)}\n`; });
  msg += `\n*Subtotal: ${brl(subtotal())}*`;
  const obs = $("#obs").value.trim();
  if (obs) msg += `\n\nObservações: ${obs}`;
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
});

/* Abrir/fechar gaveta do carrinho */
function openCart() { $("#cart").classList.add("open"); $("#cart").setAttribute("aria-hidden", "false"); $("#overlay").hidden = false; }
function closeCart() { $("#cart").classList.remove("open"); $("#cart").setAttribute("aria-hidden", "true"); $("#overlay").hidden = true; }
$("#openCart").addEventListener("click", openCart);
$("#closeCart").addEventListener("click", closeCart);
$("#overlay").addEventListener("click", closeCart);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeCart(); });

/* ---------- MENU MOBILE ---------- */
const burger = $("#burger"), nav = $("#nav");
burger.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  burger.setAttribute("aria-expanded", open);
});
nav.addEventListener("click", (e) => { if (e.target.tagName === "A") nav.classList.remove("open"); });

/* ---------- GALERIA (imagens ilustrativas; use img/galeria-1.jpg etc.) ---------- */
const GALLERY = [
  { emoji: "🍇", bg: "#e8d4ff", name: "Açaí", img: "img/galeria-1.jpg" },
  { emoji: "🍔", bg: "#ffe9a8", name: "Hambúrguer", img: "img/galeria-2.jpg" },
  { emoji: "🥟", bg: "#ffe3c2", name: "Salgados", img: "img/galeria-3.jpg" },
  { emoji: "🍨", bg: "#ffd1e6", name: "Sobremesas", img: "img/galeria-4.jpg" }
];
$("#gallery").innerHTML = GALLERY.map((g) => `<div class="reveal">${photo(g)}</div>`).join("");

/* Foto do banner (opcional): img/banner.jpg */
const hp = document.querySelector("[data-img]");
const bi = new Image();
bi.onload = () => { hp.innerHTML = ""; hp.style.background = `url(${bi.src}) center/cover`; };
bi.src = hp.dataset.img;

/* ---------- ANIMAÇÃO AO ROLAR ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("show"); io.unobserve(en.target); } });
}, { threshold: 0.15 });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

/* ---------- INICIALIZAÇÃO ---------- */
$("#year").textContent = new Date().getFullYear();
renderTabs(); renderGrid(); renderCart();


/* ===== Refinamento profissional ===== */
/* Aviso rápido (toast) ao adicionar item */
let toastTimer;
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}
$("#grid").addEventListener("click", (e) => {
  const b = e.target.closest("[data-add]");
  if (b) toast("✔ " + PRODUCTS.find((x) => x.id === +b.dataset.add).name + " adicionado");
});

/* Sombra do cabeçalho ao rolar + link ativo no menu */
const header = document.querySelector(".header");
window.addEventListener("scroll", () => header.classList.toggle("scrolled", scrollY > 10), { passive: true });
const links = [...document.querySelectorAll(".nav a[href^='#']")];
const spy = new IntersectionObserver((es) => {
  es.forEach((en) => {
    if (en.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
links.forEach((a) => { const s = document.querySelector(a.getAttribute("href")); if (s) spy.observe(s); });

/* Mantém o pedido salvo ao recarregar a página */
const _render = renderCart;
renderCart = function () {
  _render();
  try { localStorage.setItem("gera_cart", JSON.stringify(cart)); } catch (e) {}
};
try {
  const saved = JSON.parse(localStorage.getItem("gera_cart") || "{}");
  Object.keys(saved).forEach((id) => { if (PRODUCTS.some((p) => p.id === +id) && saved[id] > 0) cart[id] = saved[id]; });
} catch (e) {}
renderCart();
