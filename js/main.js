const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ===== Remove transition-blocking preload class after first paint =====
window.addEventListener("load", () => {
  requestAnimationFrame(() => document.body.classList.remove("preload"));
});
// Fallback in case load stalls (e.g. a slow image)
setTimeout(() => document.body.classList.remove("preload"), 1500);

// ===== Scroll progress bar =====
const progress = document.getElementById("progress");
const updateProgress = () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
};

// ===== Sticky nav + back-to-top =====
const nav = document.getElementById("nav");
const toTop = document.getElementById("toTop");
const onScroll = () => {
  nav.classList.toggle("scrolled", window.scrollY > 30);
  toTop.classList.toggle("show", window.scrollY > 700);
  updateProgress();
};
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", updateProgress, { passive: true });
onScroll();

toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" }));

// ===== Mobile menu =====
const burger = document.getElementById("burger");
const links = document.getElementById("navLinks");
burger.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  burger.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", open);
  document.body.style.overflow = open ? "hidden" : "";
});
links.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    links.classList.remove("open");
    burger.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  })
);

// ===== Full service menu (all services from the salon's official list) =====
const SERVICES = [
  "Hair colouring", "Hairstyling", "Balayage", "Blow dry", "Body waxing",
  "Box braids", "Braiding", "Bridal hair", "Bridal services", "Children's cuts",
  "Curly hair", "Dreadlocks", "Haircut", "Hair extensions", "Hair highlighting",
  "Hair regrowth", "Hair straightening", "Hair treatments", "Keratin treatments",
  "Make-up services", "Mobile hair salon", "Ombre hair colour", "Shampoo & conditioning",
  "Shaving", "Manicure", "Pedicure", "Tanning", "Acne treatments", "Eyebrow threading",
  "Waxing", "Acrylic nails", "Eyelash extensions", "Eyebrow beautification",
  "Eyebrow shaping", "Eyelashes", "Facials", "Hair threading", "Lash lift",
  "Lash perms", "Make-up", "Massage", "Permanent hair removal", "Permanent makeup",
  "Skin care", "Wedding & event preparation", "Wig shop"
];
const menuGrid = document.getElementById("menuGrid");
if (menuGrid) {
  const frag = document.createDocumentFragment();
  SERVICES.forEach((name, i) => {
    const item = document.createElement("div");
    item.className = "mitem reveal";
    item.style.setProperty("--d", `${(i % 12) * 0.04}s`);
    item.innerHTML = `<span class="mitem__num">${String(i + 1).padStart(2, "0")}.</span><span class="mitem__name">${name}</span>`;
    frag.appendChild(item);
  });
  menuGrid.appendChild(frag);
}

// ===== Reveal on scroll =====
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// ===== Animated counters =====
const animateCount = (el) => {
  const target = parseFloat(el.dataset.count);
  const decimals = parseInt(el.dataset.decimal || "0", 10);
  const dur = 1400;
  const start = performance.now();
  const tick = (now) => {
    const p = Math.min((now - start) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = (target * eased).toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};
const cio = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        animateCount(e.target);
        cio.unobserve(e.target);
      }
    });
  },
  { threshold: 0.6 }
);
document.querySelectorAll("[data-count]").forEach((el) => cio.observe(el));

// ===== Hero parallax (mouse) =====
const parallaxEl = document.querySelector("[data-parallax]");
const finePointer = window.matchMedia("(pointer: fine)").matches;
if (parallaxEl && finePointer && !reducedMotion) {
  const hero = document.querySelector(".hero");
  hero.addEventListener("mousemove", (e) => {
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    parallaxEl.style.transform = `translate(${x * 14}px, ${y * 10}px)`;
  });
  hero.addEventListener("mouseleave", () => {
    parallaxEl.style.transform = "";
  });
}

// ===== Card tilt =====
if (finePointer && !reducedMotion) {
  document.querySelectorAll("[data-tilt]").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg) translateY(-4px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

// ===== Open / closed status (9am – 11pm IST daily) =====
(() => {
  const el = document.getElementById("openStatus");
  const text = document.getElementById("openText");
  if (!el || !text) return;
  const ist = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  const h = ist.getHours();
  if (h >= 9 && h < 23) {
    text.textContent = "Open now · closes 11 pm";
  } else {
    el.classList.add("closed");
    text.textContent = "Closed now · opens 9 am";
  }
})();

// ===== Footer year =====
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();
