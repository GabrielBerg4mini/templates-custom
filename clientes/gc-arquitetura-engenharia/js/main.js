document.addEventListener('DOMContentLoaded', () => {
  initRevealOnScroll();
  initPortfolio();
  initScrollSpy();
  initHeaderScrollState();
});

// Bootstrap (navbar, collapse, etc.) já cuida de si mesmo via data-bs-*.
// Aqui só ficam: reveal-on-scroll, o estado do header ao rolar (v0 troca o
// fundo do header por um vidro translúcido após 24px de scroll) e o init
// do Swiper.

function initHeaderScrollState() {
  const header = document.querySelector('[data-header]');
  if (!header) return;

  const onScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };

  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

function initRevealOnScroll() {
  const items = document.querySelectorAll('[data-reveal]');
  if (!items.length) return;

  if (!('IntersectionObserver' in window)) {
    items.forEach((item) => item.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  items.forEach((item) => observer.observe(item));
}

// Carrossel do portfólio: slides que sangram à direita (peek),
// setas, contador e barra de arraste.
function initPortfolio() {
  const el = document.querySelector('[data-portfolio]');
  if (!el || typeof Swiper === 'undefined') return;

  const current = document.querySelector('[data-portfolio-current]');
  const total = document.querySelector('[data-portfolio-total]');
  const prevBtn = document.querySelector('[data-portfolio-prev]');
  const nextBtn = document.querySelector('[data-portfolio-next]');
  const pad = (n) => String(n).padStart(2, '0');

  // Contador por posições de parada (snap points): cada clique avança 1 e o
  // último valor coincide com o total, em qualquer largura de tela — também
  // reflete arraste, barra de rolagem e teclado.
  const sync = (sw) => {
    const n = Math.max(1, sw.snapGrid.length);
    const idx = Math.min(n, Math.max(1, Math.round(sw.progress * (n - 1)) + 1));
    if (current) current.textContent = pad(idx);
    if (total) total.textContent = pad(n);

    // Estado das setas calculado direto da posição (evita estado preso
    // quando o arraste termina fora do limite).
    const atStart = sw.progress <= 0.001;
    const atEnd = sw.progress >= 0.999;
    [[prevBtn, atStart], [nextBtn, atEnd]].forEach(([btn, off]) => {
      if (!btn) return;
      btn.classList.toggle('swiper-button-disabled', off);
      btn.disabled = off;
      btn.setAttribute('aria-disabled', String(off));
    });
  };

  new Swiper(el, {
    // Valores fracionários deixam a borda do próximo slide aparecendo (peek).
    slidesPerView: 1.15,
    spaceBetween: 16,
    breakpoints: {
      576: { slidesPerView: 1.8, spaceBetween: 20 },
      768: { slidesPerView: 2.5, spaceBetween: 20 },
      1024: { slidesPerView: 3.3, spaceBetween: 24 },
      1400: { slidesPerView: 4.3, spaceBetween: 24 },
    },
    slidesPerGroup: 1,
    slidesOffsetAfter: 48, // folga final = px-5 (3rem), alinha o último card à margem
    speed: 600,
    grabCursor: true,
    backfaceHidden: false,
    touchStartPreventDefault: false, // não bloqueia o scroll vertical da página no mobile
    threshold: 6, // ignora micro-movimentos (cliques) como arraste
    resistanceRatio: 0.6,
    keyboard: { enabled: true },
    scrollbar: { el: el.querySelector('.swiper-scrollbar'), draggable: true },
    navigation: {
      prevEl: '[data-portfolio-prev]',
      nextEl: '[data-portfolio-next]',
      disabledClass: 'swiper-button-disabled',
    },
    on: {
      init: sync,
      progress: sync,
      snapGridLengthChange: sync,
      breakpoint: sync,
      transitionEnd: sync,
    },
  });
}

// Marca no menu a seção visível (is-active).
function initScrollSpy() {
  const links = [...document.querySelectorAll('.site-header__nav a[href^="#"]')];
  if (!links.length || !('IntersectionObserver' in window)) return;

  const map = new Map();
  links.forEach((a) => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) map.set(target, a);
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((l) => l.classList.remove('is-active'));
        map.get(entry.target)?.classList.add('is-active');
      });
    },
    { rootMargin: '-40% 0px -55% 0px' }
  );

  map.forEach((_, section) => observer.observe(section));
}
