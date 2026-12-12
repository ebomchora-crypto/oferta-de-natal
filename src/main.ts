import "./style.css";

export {};

declare global {
  interface Window {
    fbq?: (command: "track" | "trackCustom" | "init", event: string, params?: Record<string, unknown>) => void;
  }
}

const track = (event: string, params?: Record<string, unknown>): void => {
  window.fbq?.("track", event, params);
};

// ---------- config ----------
const CHECKOUT_URL = "https://pay.cakto.com.br/38ud4zh_1418937";

type Category = { emoji: string; title: string; text: string };
type StackItem = { emoji: string; title: string; value: string };
type Flake = { x: number; y: number; r: number; s: number; d: number };

const TICKER: readonly string[] = [
  "🎄 OFERTA RELÂMPAGO DE NATAL",
  "🎁 519 RECEITAS + 3 BÔNUS",
  "🔥 90% OFF HOJE",
  "💸 SÓ R$ 9,90",
  "✅ GARANTIA DE 7 DIAS",
  "⏳ ACABA NO NATAL",
];

const CATEGORIES: readonly Category[] = [
  { emoji: "🍗", title: "Pratos principais", text: "Peru, chester, tender, lombo, bacalhau e muito mais." },
  { emoji: "🥗", title: "Entradas e saladas", text: "Opções leves e coloridas para começar a ceia." },
  { emoji: "🍚", title: "Acompanhamentos", text: "Arroz natalino, farofas, purês e assados." },
  { emoji: "🍰", title: "Sobremesas", text: "Tortas, pavês, mousses e bolos para fechar com chave de ouro." },
  { emoji: "🍪", title: "Biscoitos e doces", text: "Panetones, rabanadas, cookies e docinhos." },
  { emoji: "🍹", title: "Bebidas e drinks", text: "Ponches, drinks e bebidas quentinhas para brindar." },
  { emoji: "🎁", title: "Lembrancinhas", text: "Receitas em pote e presentes comestíveis." },
  { emoji: "🥘", title: "Ceia econômica", text: "Receitas que rendem muito gastando pouco." },
];

const STACK: readonly StackItem[] = [
  { emoji: "📖", title: "519 receitas de Natal completas", value: "R$ 97,00" },
  { emoji: "📋", title: "Bônus: Planejador de Ceia", value: "R$ 27,00" },
  { emoji: "🛒", title: "Bônus: Lista de compras", value: "R$ 19,00" },
  { emoji: "⏱️", title: "Bônus: Cronograma do dia", value: "R$ 17,00" },
];

// ---------- helpers ----------
function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Elemento #${id} não encontrado`);
  return el as T;
}

// ---------- links de checkout ----------
document.querySelectorAll<HTMLAnchorElement>("a[data-checkout]").forEach((a) => {
  a.href = CHECKOUT_URL;
  a.addEventListener("click", () => track("InitiateCheckout", { value: 9.9, currency: "BRL" }));
});

// ViewContent: quando a pessoa chega na oferta
const offerSection = document.getElementById("oferta");
if (offerSection) {
  const offerObserver = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        track("ViewContent", { content_name: "519 Receitas de Natal", value: 9.9, currency: "BRL" });
        offerObserver.disconnect();
      }
    },
    { threshold: 0.3 },
  );
  offerObserver.observe(offerSection);
}

// ---------- ticker ----------
const tickerHtml = TICKER.map((t) => `<span class="px-8">${t}</span>`).join("");
byId("ticker").innerHTML = tickerHtml.repeat(4);

// ---------- categorias ----------
byId("cats").innerHTML = CATEGORIES.map(
  (c, i) => `
  <div class="reveal card-hover bg-white rounded-2xl p-6 shadow-md shadow-xred-dark/5 border-t-4 border-gold" style="transition-delay:${(i % 4) * 90}ms">
    <div class="text-4xl wiggle inline-block" style="animation-delay:${i * 0.25}s">${c.emoji}</div>
    <h3 class="font-serif font-bold text-xl mt-2 mb-1">${c.title}</h3>
    <p class="text-sm text-muted">${c.text}</p>
  </div>`,
).join("");

// ---------- pilha de valor ----------
byId("stack").innerHTML = STACK.map(
  (s) => `
  <li class="flex items-center justify-between gap-3 py-2.5 text-left">
    <span>${s.emoji} ${s.title}</span>
    <s class="text-muted text-sm whitespace-nowrap">${s.value}</s>
  </li>`,
).join("");

// ---------- reveal ao rolar ----------
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        revealObserver.unobserve(e.target);
      }
    });
  },
  { threshold: 0.15 },
);
document.querySelectorAll<HTMLElement>(".reveal:not(.in)").forEach((el) => revealObserver.observe(el));

// ---------- contadores ----------
const countObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      countObserver.unobserve(e.target);
      const el = e.target as HTMLElement;
      const end = Number(el.dataset.count ?? 0);
      const t0 = performance.now();
      const dur = 1400;
      const step = (t: number): void => {
        const p = Math.min(1, (t - t0) / dur);
        el.textContent = String(Math.round(end * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  },
  { threshold: 0.6 },
);
document.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => countObserver.observe(el));

// ---------- contagem regressiva real até o Natal ----------
const prev: Record<string, string> = {};
const pad = (n: number): string => String(n).padStart(2, "0");

function setTimer(id: string, value: string): void {
  if (prev[id] === value) return;
  const el = byId(id);
  el.textContent = value;
  el.classList.remove("flip");
  void el.offsetWidth; // reinicia a animação
  el.classList.add("flip");
  prev[id] = value;
}

function nextChristmas(now: Date): Date {
  const xmas = new Date(now.getFullYear(), 11, 25, 0, 0, 0);
  return now > xmas ? new Date(now.getFullYear() + 1, 11, 25, 0, 0, 0) : xmas;
}

function tick(): void {
  const now = new Date();
  const diff = Math.max(0, nextChristmas(now).getTime() - now.getTime());
  setTimer("d", pad(Math.floor(diff / 864e5)));
  setTimer("h", pad(Math.floor((diff % 864e5) / 36e5)));
  setTimer("m", pad(Math.floor((diff % 36e5) / 6e4)));
  setTimer("s", pad(Math.floor((diff % 6e4) / 1e3)));
}
tick();
setInterval(tick, 1000);

// ---------- neve ----------
function startSnow(): void {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = byId<HTMLCanvasElement>("snow");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let w = 0;
  let h = 0;
  const resize = (): void => {
    w = canvas.width = innerWidth;
    h = canvas.height = innerHeight;
  };
  resize();
  addEventListener("resize", resize);

  const count = innerWidth < 640 ? 35 : 70;
  const flakes: Flake[] = Array.from({ length: count }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: Math.random() * 2.6 + 0.8,
    s: Math.random() * 0.9 + 0.35,
    d: Math.random() * Math.PI * 2,
  }));

  const draw = (): void => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "rgba(255,255,255,.85)";
    ctx.beginPath();
    for (const f of flakes) {
      f.y += f.s;
      f.d += 0.012;
      f.x += Math.sin(f.d) * 0.5;
      if (f.y > h + 5) {
        f.y = -5;
        f.x = Math.random() * w;
      }
      ctx.moveTo(f.x, f.y);
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    }
    ctx.fill();
    requestAnimationFrame(draw);
  };
  draw();
}
startSnow();
