/* main.js — funciona em todas as páginas: menu de telemóvel, animações no scroll, ampliar fotos e abertura com vídeo */

const btn = document.querySelector(".menu-btn"),
  nav = document.getElementById("nav");
if (btn && nav) {
  btn.addEventListener("click", () => {
    const o = nav.classList.toggle("open");
    btn.setAttribute("aria-expanded", o);
  });
}
const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    }),
  { threshold: 0.12 },
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// 3. AMPLIAR FOTO AO CLICAR (Esc fecha)
function openLb(f) {
  const lb = document.createElement("div");
  lb.id = "lb";
  lb.setAttribute("role", "dialog");
  lb.setAttribute("aria-label", "Fotografia ampliada");
  lb.appendChild(f.cloneNode(true));
  const close = () => {
    lb.remove();
    document.removeEventListener("keydown", k);
  };
  const k = (e) => e.key === "Escape" && close();
  lb.onclick = close;
  document.addEventListener("keydown", k);
  document.body.appendChild(lb);
}
document.querySelectorAll("[data-lightbox]").forEach((f) => {
  const go = (e) => {
    if (f.closest("a")) return;
    openLb(f);
  };
  f.addEventListener("click", go);
  f.addEventListener("keydown", (e) => e.key === "Enter" && go());
});

/* Abertura com o vídeo do logótipo (só na página inicial, uma vez por sessão) */
const intro = document.getElementById("intro");
if (intro) {
  const v = intro.querySelector("video");
  let seen = false;
  try {
    seen = sessionStorage.getItem("intro");
  } catch {}
  const end = () => {
    intro.classList.add("done");
    try {
      sessionStorage.setItem("intro", "1");
    } catch {}
    setTimeout(() => intro.remove(), 1000);
  };
  if (seen) intro.remove();
  else {
    v.addEventListener("ended", end);
    v.addEventListener("error", end);
    v.play?.().catch(() => setTimeout(end, 1500));
    setTimeout(end, 8000);
    document.getElementById("skip").onclick = end;
  }
}
