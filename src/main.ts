import "./style.css";

declare global {
  interface Window {
    fbq?: (command: "track", event: string, params?: Record<string, unknown>) => void;
  }
}

const CHECKOUT_URL = "https://pay.cakto.com.br/38ud4zh_1418937";

const track = (event: string, params?: Record<string, unknown>): void => {
  window.fbq?.("track", event, params);
};

// ---------- links de checkout + InitiateCheckout ----------
document.querySelectorAll<HTMLAnchorElement>("a[data-checkout]").forEach((a) => {
  a.href = CHECKOUT_URL;
  a.addEventListener("click", () => track("InitiateCheckout", { value: 9.9, currency: "BRL" }));
});

// ---------- ViewContent ao chegar na oferta ----------
const offer = document.getElementById("oferta");
if (offer) {
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        track("ViewContent", { content_name: "519 Receitas de Natal", value: 9.9, currency: "BRL" });
        io.disconnect();
      }
    },
    { threshold: 0.3 },
  );
  io.observe(offer);
}

// ---------- contagem regressiva até o Natal ----------
const pad = (n: number): string => String(n).padStart(2, "0");
const slots = ["d", "h", "m", "s"].map((id) => document.getElementById(id));

function tick(): void {
  const now = new Date();
  let xmas = new Date(now.getFullYear(), 11, 25);
  if (now > xmas) xmas = new Date(now.getFullYear() + 1, 11, 25);
  const diff = Math.max(0, xmas.getTime() - now.getTime());
  const values = [
    Math.floor(diff / 864e5),
    Math.floor((diff % 864e5) / 36e5),
    Math.floor((diff % 36e5) / 6e4),
    Math.floor((diff % 6e4) / 1e3),
  ];
  slots.forEach((el, i) => {
    if (el) el.textContent = pad(values[i]);
  });
}
tick();
setInterval(tick, 1000);

// ---------- neve (só no hero, leve) ----------
type Flake = { x: number; y: number; r: number; s: number; d: number };

function startSnow(): void {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = document.getElementById("snow") as HTMLCanvasElement | null;
  const hero = canvas?.parentElement;
  const ctx = canvas?.getContext("2d");
  if (!canvas || !hero || !ctx) return;

  let w = 0;
  let h = 0;
  let flakes: Flake[] = [];
  let running = false;
  let raf = 0;

  const make = (): Flake => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: Math.random() * 2.2 + 1,
    s: Math.random() * 0.7 + 0.3,
    d: Math.random() * Math.PI * 2,
  });

  const resize = (): void => {
    w = canvas.width = hero.clientWidth;
    h = canvas.height = hero.clientHeight;
    flakes = Array.from({ length: w < 640 ? 34 : 60 }, make);
  };

  const draw = (): void => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "rgba(255,255,255,.8)";
    ctx.beginPath();
    for (const f of flakes) {
      f.y += f.s;
      f.d += 0.01;
      f.x += Math.sin(f.d) * 0.4;
      if (f.y > h + 4) {
        f.y = -4;
        f.x = Math.random() * w;
      }
      ctx.moveTo(f.x + f.r, f.y);
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    }
    ctx.fill();
    raf = requestAnimationFrame(draw);
  };

  resize();
  addEventListener("resize", resize);

  // só anima enquanto o hero está visível
  new IntersectionObserver((entries) => {
    const visible = entries.some((e) => e.isIntersecting);
    if (visible && !running) {
      running = true;
      raf = requestAnimationFrame(draw);
    } else if (!visible && running) {
      running = false;
      cancelAnimationFrame(raf);
    }
  }).observe(hero);
}
startSnow();
