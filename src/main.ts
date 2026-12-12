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
