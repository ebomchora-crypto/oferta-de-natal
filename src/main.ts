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
const timer = document.getElementById("timer");
const pad = (n: number): string => String(n).padStart(2, "0");

function tick(): void {
  if (!timer) return;
  const now = new Date();
  let xmas = new Date(now.getFullYear(), 11, 25);
  if (now > xmas) xmas = new Date(now.getFullYear() + 1, 11, 25);
  const diff = Math.max(0, xmas.getTime() - now.getTime());
  const d = Math.floor(diff / 864e5);
  const h = Math.floor((diff % 864e5) / 36e5);
  const m = Math.floor((diff % 36e5) / 6e4);
  const s = Math.floor((diff % 6e4) / 1e3);
  timer.textContent = `${d}d ${pad(h)}h ${pad(m)}m ${pad(s)}s`;
}
tick();
setInterval(tick, 1000);
