/* ==========================================================================
   PAAVAN YATRA — HOMEPAGE SLIDER & PACKAGE RENDERING
   ========================================================================== */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  // ── 1. ANIMATED 8-DESTINATION HERO SLIDER ──
  const slidesContainer = document.getElementById('heroSlides');
  const dotsContainer = document.getElementById('heroDots');
  const panelLabel = document.getElementById('heroDestTag');
  const panelTitle = document.getElementById('heroDestName');
  const panelSub = document.getElementById('heroDestSub');
  const panelPrice = document.getElementById('heroDestPrice');
  const panelLink = document.getElementById('heroDestLink');
  const prevBtn = document.getElementById('heroPrev');
  const nextBtn = document.getElementById('heroNext');

  const dests = window.PY_DESTINATIONS || [];
  let current = 0;
  let timer = null;

  if (slidesContainer && dests.length) {
    slidesContainer.innerHTML = dests.map((d, i) => `
      <div class="hero-slide ${i === 0 ? 'active' : ''}" data-index="${i}">
        <img src="${window.PY.esc(d.image)}" alt="${window.PY.esc(d.name)} travel destination" class="hero-slide__img" loading="${i === 0 ? 'eager' : 'lazy'}">
      </div>
    `).join('');

    dotsContainer.innerHTML = dests.map((d, i) => `
      <button type="button" class="hero-dot ${i === 0 ? 'active' : ''}" aria-label="Show ${window.PY.esc(d.name)}" data-slide="${i}"></button>
    `).join('');

    const slides = slidesContainer.querySelectorAll('.hero-slide');
    const dots = dotsContainer.querySelectorAll('.hero-dot');

    function goToSlide(idx) {
      slides[current].classList.remove('active');
      dots[current].classList.remove('active');
      current = (idx + dests.length) % dests.length;
      slides[current].classList.add('active');
      dots[current].classList.add('active');

      const d = dests[current];
      if (panelLabel) panelLabel.textContent = d.tag;
      if (panelTitle) panelTitle.textContent = d.name;
      if (panelSub) panelSub.textContent = d.subtitle;
      if (panelPrice) panelPrice.textContent = 'Starting ' + d.startingPrice;
      if (panelLink) panelLink.href = d.url;
    }

    function startAuto() {
      stopAuto();
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      timer = setInterval(() => goToSlide(current + 1), 2800);
    }

    function stopAuto() {
      if (timer) clearInterval(timer);
    }

    dots.forEach(dot => {
      dot.addEventListener('click', () => {
        goToSlide(Number(dot.dataset.slide));
        startAuto();
      });
    });

    if (prevBtn) prevBtn.addEventListener('click', () => { goToSlide(current - 1); startAuto(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { goToSlide(current + 1); startAuto(); });

    const heroEl = document.getElementById('home');
    if (heroEl) {
      heroEl.addEventListener('mouseenter', stopAuto);
      heroEl.addEventListener('mouseleave', startAuto);
    }

    goToSlide(0);
    startAuto();
  }

  // ── 2. POPULAR DESTINATIONS GRID ──
  const destGrid = document.getElementById('destGrid');
  if (destGrid && dests.length) {
    destGrid.innerHTML = dests.map(d => `
      <a href="${window.PY.esc(d.url)}" class="dest-card">
        <img src="${window.PY.esc(d.image)}" alt="${window.PY.esc(d.name)} holiday packages" class="dest-card__img" loading="lazy">
        <div class="dest-card__overlay">
          <span class="dest-card__tag">${window.PY.esc(d.tag)}</span>
          <h3 class="dest-card__name">${window.PY.esc(d.name)}</h3>
          <div class="dest-card__meta">Packages from ${window.PY.esc(d.startingPrice)} →</div>
        </div>
      </a>
    `).join('');
  }

  // ── 3. PACKAGE CARD HELPER ──
  function renderPkgCard(pkg) {
    const waMsg = `Hello Paavan Yatra Tours and Travels! I would like to enquire about the ${pkg.name} (${pkg.duration}) package.`;
    return `
      <article class="pkg-card">
        <div class="pkg-card__media">
          <img src="${window.PY.esc(pkg.image)}" alt="${window.PY.esc(pkg.name)}" loading="lazy">
          <div class="pkg-card__badges">
            <span class="pill pill--blue">${window.PY.esc(pkg.categoryLabel)}</span>
            <span class="pill pill--dark">${window.PY.esc(pkg.duration)}</span>
          </div>
        </div>
        <div class="pkg-card__body">
          <span class="pkg-card__cat">${window.PY.esc(pkg.departure)}</span>
          <h3 class="pkg-card__title">${window.PY.esc(pkg.name)}</h3>
          <p class="pkg-card__desc">${window.PY.esc(pkg.shortDesc)}</p>
          <div class="pkg-card__chips">
            ${pkg.highlights.map(h => `<span class="pkg-chip">${window.PY.esc(h)}</span>`).join('')}
          </div>
          <div class="pkg-card__foot">
            <div>
              <span class="pkg-price__label">Starting from</span>
              <span class="pkg-price__val">${window.PY.esc(pkg.priceDisplay)}</span>
              <span class="pkg-price__unit">${window.PY.esc(pkg.priceUnit)}</span>
            </div>
            <div class="pkg-card__actions">
              <a href="${window.PY.esc(pkg.url)}" class="btn btn--primary btn--sm">Calculate &amp; View</a>
              <a href="${window.PY.waUrl(waMsg)}" target="_blank" rel="noopener noreferrer" class="btn btn--wa btn--sm">WhatsApp</a>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  // Filterable main packages grid
  const pkgGrid = document.getElementById('explorePkgGrid');
  const pkgs = window.PY_PACKAGES || [];

  function drawPackages(filter) {
    if (!pkgGrid) return;
    const list = filter === 'all' ? pkgs : pkgs.filter(p => p.category.includes(filter));
    pkgGrid.innerHTML = list.map(renderPkgCard).join('');
  }

  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      drawPackages(btn.dataset.filter);
    });
  });
  drawPackages('all');

  // Dedicated curated rows
  const fillGrid = (elId, cat, limit = 3) => {
    const el = document.getElementById(elId);
    if (!el) return;
    el.innerHTML = pkgs.filter(p => p.category.includes(cat)).slice(0, limit).map(renderPkgCard).join('');
  };
  fillGrid('bestsellingGrid', 'bestseller', 3);
  fillGrid('weekendGrid', 'weekend', 3);
  fillGrid('familyGrid', 'family', 3);
  fillGrid('groupGrid', 'group', 3);
});
