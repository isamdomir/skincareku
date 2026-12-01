/* ==========================================================================
   MAIN ENTRY POINT — ROUTING, HOME, KATALOG, KONSULTASI, MODAL & TOAST
   ========================================================================== */

import {
  BUNDLE_PRODUCTS,
  REVIEWS,
  formatRupiah,
  escapeHtml,
  getProductFallbackSvg,
} from './data.js';
import { store } from './store.js';
import { renderQuizView } from './quiz.js';
import {
  renderCartDrawer,
  renderCheckoutView,
  resetCheckoutConfirmation,
} from './cart-checkout.js';
import { renderAdminView } from './admin.js';

const mainEl = document.getElementById('main-content');
const cartDrawerEl = document.getElementById('cart-drawer');
const cartBackdropEl = document.getElementById('cart-backdrop');
const productModalWrapEl = document.getElementById('product-modal-wrap');
const productModalDialogEl = document.getElementById('product-modal-dialog');
const productModalBackdropEl = document.getElementById('product-modal-backdrop');
const toastContainerEl = document.getElementById('toast-container');
const cartBadgeEl = document.getElementById('header-cart-badge');
const mobileNavPanelEl = document.getElementById('mobile-nav-panel');
const mobileMenuBtnEl = document.getElementById('mobile-menu-btn');

let homeCategoryFilter = 'all';
let countdownState = { hours: 4, minutes: 28, seconds: 51 };

/* ---------------- TOAST FEEDBACK ---------------- */
export const showToast = (message, variant = 'success') => {
  const toast = document.createElement('div');
  toast.className = `toast ${variant === 'error' ? 'toast--error' : 'toast--success'}`;
  toast.textContent = message;
  toastContainerEl.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3200);
};

/* ---------------- PRODUCT CARD COMPONENT ---------------- */
const createProductCardHtml = (product, { showFlashMeta = false } = {}) => {
  const fallback = getProductFallbackSvg(product.category, product.name);
  const imgSrc = product.image || fallback;
  const outOfStock = product.stock <= 0;

  return `
    <article class="product-card">
      <div>
        <div class="product-card__media">
          <img
            src="${escapeHtml(imgSrc)}"
            alt="${escapeHtml(product.name)}"
            class="product-card__img"
            loading="lazy"
            onerror="this.onerror=null;this.src='${fallback}';"
          />
          ${
            product.discountPercent
              ? `<span class="product-card__discount">-${product.discountPercent}%</span>`
              : ''
          }
        </div>

        <div class="meta-line" style="margin-top: 0.85rem;">
          <span>${escapeHtml(product.bpomNo)}</span>
          <span class="meta-sep">·</span>
          <span>Halal MUI</span>
          <span class="meta-sep">·</span>
          <span>★ ${product.rating}</span>
        </div>

        <h3 class="product-card__title">${escapeHtml(product.name)}</h3>
        <p class="product-card__benefit" style="margin-top: 0.35rem;">
          ${escapeHtml(product.benefitSummary)}
        </p>
      </div>

      <div>
        <div class="product-card__price-row" style="margin-bottom: ${showFlashMeta ? '0.6rem' : '0.35rem'};">
          <span class="product-price tabular-nums">${formatRupiah(product.price)}</span>
          ${
            product.originalPrice
              ? `<span class="product-price-old tabular-nums">${formatRupiah(product.originalPrice)}</span>`
              : ''
          }
        </div>

        ${
          showFlashMeta
            ? `
              <div style="margin-bottom: 0.75rem;">
                <div style="display: flex; justify-content: space-between; font-size: 0.7rem; color: var(--color-text-subtle); margin-bottom: 0.3rem;">
                  <span>Tersisa ${product.flashStockLeft || product.stock} item promo</span>
                  <span style="color: var(--color-primary); font-weight: 700;">Cepat Habis</span>
                </div>
                <div class="stock-bar-track">
                  <div class="stock-bar-fill" style="width: ${product.flashProgress || 80}%;"></div>
                </div>
              </div>
            `
            : `
              <p class="meta-line" style="margin-bottom: 0.65rem;">
                <span>${escapeHtml(product.size)}</span>
                <span class="meta-sep">·</span>
                <span>Stok: ${product.stock > 0 ? `${product.stock} pcs` : 'Habis'}</span>
              </p>
            `
        }

        <div class="product-card__actions">
          <button
            type="button"
            class="btn btn-primary btn-sm"
            data-add-cart="${escapeHtml(product.id)}"
            ${outOfStock ? 'disabled' : ''}
          >
            ${outOfStock ? 'Stok Habis' : 'Tambah ke Keranjang'}
          </button>
          <button
            type="button"
            class="btn btn-outline-neutral btn-sm"
            data-open-detail="${escapeHtml(product.id)}"
          >
            Detail
          </button>
        </div>
      </div>
    </article>
  `;
};

/* ---------------- HOME VIEW ---------------- */
const renderHomeView = () => {
  const { products } = store.state;
  const flashItems = products.filter((p) => p.isFlashSale).slice(0, 4);
  const filteredBestsellers = products
    .filter((p) => homeCategoryFilter === 'all' || p.category === homeCategoryFilter)
    .slice(0, 4);

  mainEl.innerHTML = `
    <!-- 1. Hero Section -->
    <section class="hero" aria-label="Pengenalan Skincareku">
      <div class="hero__veil"></div>
      <div class="container hero__content">
        <div class="hero-card">
          <span class="hero-badge">
            Platform E-Commerce &amp; Perawatan Kulit Personal Terintegrasi
          </span>

          <h1 class="hero-title">
            Solusi Modern Belanja Skincare <br />
            <em>&amp; Manajemen Bisnis Digital</em>
          </h1>

          <p class="hero-desc">
            Skincareku menghadirkan pengalaman belanja cerdas melalui fitur
            <strong>Cek Kebutuhan Kulitmu</strong> untuk rekomendasi produk personal yang tepat.
            Didukung formula botani klinis bersertifikasi <strong>BPOM &amp; Halal</strong>, praktis,
            terjangkau, dan dapat diakses kapan saja secara real-time.
          </p>

          <div class="hero-actions">
            <button type="button" class="btn btn-primary" data-nav="catalog">
              Jelajahi Katalog Produk &rarr;
            </button>
            <button type="button" class="btn btn-outline" data-nav="quiz">
              Cek Kebutuhan Kulitmu
            </button>
          </div>

          <div class="hero-metrics">
            <div>
              <p class="hero-metric__value tabular-nums">98.4%</p>
              <p class="hero-metric__label">Barrier Lebih Kuat</p>
            </div>
            <div>
              <p class="hero-metric__value tabular-nums">14 Hari</p>
              <p class="hero-metric__label">Kecerahan Nyata</p>
            </div>
            <div>
              <p class="hero-metric__value tabular-nums">BPOM &amp; Halal</p>
              <p class="hero-metric__label">Teruji Dermatologis</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. Trust Badges Strip -->
    <section class="trust-strip" aria-label="Jaminan kualitas produk">
      <div class="container">
        <div class="trust-grid">
          <div class="trust-item">
            <div class="trust-icon trust-icon--mint" aria-hidden="true">✓</div>
            <div>
              <p class="trust-title">BPOM Terverifikasi</p>
              <p class="trust-sub">Nomor registrasi resmi pada tiap SKU</p>
            </div>
          </div>
          <div class="trust-item">
            <div class="trust-icon trust-icon--sage" aria-hidden="true">✦</div>
            <div>
              <p class="trust-title">100% Halal MUI</p>
              <p class="trust-sub">Sertifikasi LPPOM Halal Indonesia</p>
            </div>
          </div>
          <div class="trust-item">
            <div class="trust-icon trust-icon--rose" aria-hidden="true">❀</div>
            <div>
              <p class="trust-title">Formula Botani Klinis</p>
              <p class="trust-sub">Lembut untuk kulit tropis sensitif</p>
            </div>
          </div>
          <div class="trust-item">
            <div class="trust-icon trust-icon--stone" aria-hidden="true">✚</div>
            <div>
              <p class="trust-title">Dermatologist Tested</p>
              <p class="trust-sub">Bebas merkuri, paraben &amp; hidrokuinon</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. Skin Concern Quick Finder -->
    <section class="section">
      <div class="container">
        <div class="section-header section-header--center">
          <span class="section-kicker">Solusi Tertarget</span>
          <h2 class="section-title">Temukan Solusi Berdasarkan Kondisi Kulitmu</h2>
          <p class="section-subtitle">
            Pilih fokus masalah kulit Anda untuk langsung menyaring rangkaian produk yang paling relevan.
          </p>
        </div>

        <div class="concerns-grid">
          <button type="button" class="concern-card" data-concern-jump="jerawat">
            <span class="concern-icon trust-icon--sage" aria-hidden="true">✚</span>
            <h3 class="concern-title">Kulit Berjerawat</h3>
            <p class="concern-sub">Acne Care &amp; Pori</p>
            <span class="concern-cta">Lihat Produk &rarr;</span>
          </button>
          <button type="button" class="concern-card" data-concern-jump="kusam">
            <span class="concern-icon trust-icon--rose" aria-hidden="true">☀</span>
            <h3 class="concern-title">Kusam &amp; Flek</h3>
            <p class="concern-sub">Brightening &amp; Glow</p>
            <span class="concern-cta">Lihat Produk &rarr;</span>
          </button>
          <button type="button" class="concern-card" data-concern-jump="barrier">
            <span class="concern-icon trust-icon--mint" aria-hidden="true">💧</span>
            <h3 class="concern-title">Barrier &amp; Hidrasi</h3>
            <p class="concern-sub">Ceramide Recovery</p>
            <span class="concern-cta">Lihat Produk &rarr;</span>
          </button>
          <button type="button" class="concern-card" data-concern-jump="sensitif">
            <span class="concern-icon trust-icon--sage" aria-hidden="true">🛡</span>
            <h3 class="concern-title">Kulit Sensitif</h3>
            <p class="concern-sub">Calming &amp; Kemerahan</p>
            <span class="concern-cta">Lihat Produk &rarr;</span>
          </button>
          <button type="button" class="concern-card" data-concern-jump="aging">
            <span class="concern-icon trust-icon--stone" aria-hidden="true">✦</span>
            <h3 class="concern-title">Penuaan Dini</h3>
            <p class="concern-sub">Bakuchiol &amp; Peptide</p>
            <span class="concern-cta">Lihat Produk &rarr;</span>
          </button>
        </div>
      </div>
    </section>

    <!-- 4. Flash Sale -->
    <section class="section section-soft">
      <div class="container">
        <div class="section-header section-header--split">
          <div>
            <span class="section-kicker">Flash Sale Terbatas</span>
            <h2 class="section-title" style="margin-top: 0.25rem;">Promo Spesial Hari Ini</h2>
            <p class="section-subtitle">Harga hemat khusus sebelum kuota promo harian berakhir.</p>
          </div>

          <div class="countdown-box" aria-label="Hitung mundur promo">
            <span style="font-size: var(--text-xs); font-weight: 600; color: var(--color-text-muted); margin-right: 0.25rem;">
              Berakhir dalam:
            </span>
            <span id="cd-hours" class="countdown-digit">${String(countdownState.hours).padStart(2, '0')}</span>
            <strong>:</strong>
            <span id="cd-minutes" class="countdown-digit">${String(countdownState.minutes).padStart(2, '0')}</span>
            <strong>:</strong>
            <span id="cd-seconds" class="countdown-digit">${String(countdownState.seconds).padStart(2, '0')}</span>
          </div>
        </div>

        <div class="products-grid">
          ${flashItems.map((p) => createProductCardHtml(p, { showFlashMeta: true })).join('')}
        </div>
      </div>
    </section>

    <!-- 5. Bestsellers Filterable Grid -->
    <section class="section">
      <div class="container">
        <div class="section-header section-header--split">
          <div>
            <span class="section-kicker section-kicker--sage">Koleksi Terfavorit</span>
            <h2 class="section-title" style="margin-top: 0.25rem;">Produk Andalan Skincareku</h2>
            <p class="section-subtitle">Formula unggulan untuk rutinitas pagi dan malam yang praktis.</p>
          </div>

          <div class="filter-tabs" role="tablist" aria-label="Filter kategori produk unggulan">
            ${[
              { id: 'all', label: 'Semua' },
              { id: 'serum', label: 'Serum & Essence' },
              { id: 'moisturizer', label: 'Moisturizer' },
              { id: 'sunscreen', label: 'Sunscreen' },
            ]
              .map(
                (tab) => `
                <button
                  type="button"
                  class="filter-tab ${homeCategoryFilter === tab.id ? 'is-active' : ''}"
                  data-home-cat="${tab.id}"
                >
                  ${tab.label}
                </button>
              `
              )
              .join('')}
          </div>
        </div>

        <div class="products-grid">
          ${filteredBestsellers.map((p) => createProductCardHtml(p)).join('')}
        </div>

        <div style="text-align: center; margin-top: 2.25rem;">
          <button type="button" class="btn btn-outline-neutral" data-nav="catalog">
            Lihat Seluruh Katalog Produk (${products.length} SKU) &rarr;
          </button>
        </div>
      </div>
    </section>

    <!-- 6. Paket Bundling Hemat -->
    <section class="section section-soft">
      <div class="container">
        <div class="section-header section-header--center">
          <span class="section-kicker">Paket Lebih Hemat</span>
          <h2 class="section-title">Paket Perawatan 3 Langkah Mudah</h2>
          <p class="section-subtitle">
            Rangkaian harian sinergis untuk hasil kulit sehat terawat dengan harga lebih hemat.
          </p>
        </div>

        <div class="bundles-grid">
          ${BUNDLE_PRODUCTS.map(
            (b) => `
            <article class="bundle-card">
              <div>
                <div class="meta-line" style="margin-bottom: 0.4rem;">
                  <span class="status-text status-text--primary">Hemat ${formatRupiah(b.saveAmount)}</span>
                  <span class="meta-sep">·</span>
                  <span>${escapeHtml(b.subtitle)}</span>
                </div>
                <h3 class="font-display" style="font-size: 1.4rem; font-weight: 700;">${escapeHtml(b.name)}</h3>
                <p style="font-size: var(--text-sm); color: var(--color-text-muted); margin-top: 0.5rem;">
                  ${escapeHtml(b.description)}
                </p>
                <div class="meta-line" style="margin-top: 0.9rem; font-weight: 600; color: var(--color-secondary);">
                  ${b.steps.map((s) => `<span>${escapeHtml(s)}</span>`).join('<span class="meta-sep">·</span>')}
                </div>
              </div>

              <div style="display: flex; align-items: center; justify-content: space-between; padding-top: 1rem; border-top: 1px solid var(--color-border-subtle); gap: 1rem;">
                <div>
                  <span class="product-price-old tabular-nums">${formatRupiah(b.originalPrice)}</span>
                  <p class="product-price tabular-nums" style="font-size: 1.35rem;">${formatRupiah(b.price)}</p>
                </div>
                <button type="button" class="btn btn-primary" data-add-bundle="${escapeHtml(b.id)}">
                  Tambah Paket ke Keranjang
                </button>
              </div>
            </article>
          `
          ).join('')}
        </div>
      </div>
    </section>

    <!-- 7. Customer Reviews -->
    <section class="section">
      <div class="container">
        <div class="section-header section-header--center">
          <span class="section-kicker section-kicker--sage">Pengalaman Pengguna</span>
          <h2 class="section-title">Cerita Perubahan Kulit Pelanggan Kami</h2>
        </div>

        <div class="reviews-grid">
          ${REVIEWS.map(
            (rev) => `
            <article class="review-card">
              <div>
                <p style="color: var(--color-star); font-size: var(--text-sm); margin-bottom: 0.65rem;" aria-label="Rating 5 dari 5 bintang">
                  ★★★★★
                </p>
                <p class="review-quote">"${escapeHtml(rev.comment)}"</p>
              </div>
              <div class="review-author">
                <div class="review-avatar" aria-hidden="true">${escapeHtml(rev.initials)}</div>
                <div>
                  <strong style="display: block; font-size: var(--text-xs);">${escapeHtml(rev.name)}</strong>
                  <span style="font-size: 0.72rem; color: var(--color-text-subtle);">${escapeHtml(rev.location)}</span>
                </div>
              </div>
            </article>
          `
          ).join('')}
        </div>
      </div>
    </section>

    <!-- 8. Consultation CTA Banner -->
    <section class="section" style="padding-top: 0;">
      <div class="container">
        <div class="cta-banner">
          <div style="max-width: 560px;">
            <span class="section-kicker section-kicker--sage">Konsultasi Gratis</span>
            <h2 class="section-title" style="margin-top: 0.35rem;">Masih Ragu Memilih Produk yang Tepat?</h2>
            <p style="font-size: var(--text-sm); color: var(--color-text-muted); margin-top: 0.5rem;">
              Gunakan fitur interaktif Cek Kebutuhan Kulitmu atau ajukan pertanyaan langsung melalui layanan Konsultasi Skincareku.
            </p>
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 0.75rem;">
            <button type="button" class="btn btn-primary" data-nav="quiz">Cek Kebutuhan Kulitmu</button>
            <button type="button" class="btn btn-outline" data-nav="consultation">Buka Konsultasi</button>
          </div>
        </div>
      </div>
    </section>
  `;

  mainEl.querySelectorAll('[data-home-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      homeCategoryFilter = btn.getAttribute('data-home-cat');
      renderHomeView();
    });
  });

  mainEl.querySelectorAll('[data-add-bundle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const bundleId = btn.getAttribute('data-add-bundle');
      const bundle = BUNDLE_PRODUCTS.find((b) => b.id === bundleId);
      if (!bundle) return;
      let added = 0;
      bundle.includedProductIds.forEach((pid) => {
        const res = store.addToCart(pid, 1);
        if (res.ok) added += 1;
      });
      if (added > 0) {
        showToast(`${bundle.name} (${added} produk) ditambahkan ke keranjang!`, 'success');
        store.openCart();
      }
    });
  });
};

/* ---------------- CATALOG VIEW ---------------- */
const renderCatalogView = () => {
  const { products, catalogFilter } = store.state;
  const searchLower = catalogFilter.search.trim().toLowerCase();

  let list = products.filter((p) => {
    if (catalogFilter.category !== 'all' && p.category !== catalogFilter.category) return false;
    if (catalogFilter.concern !== 'all' && !p.concernTags.includes(catalogFilter.concern)) return false;
    if (searchLower) {
      const haystack = `${p.name} ${p.activeIngredients} ${p.concernLabel} ${p.benefitSummary}`.toLowerCase();
      if (!haystack.includes(searchLower)) return false;
    }
    return true;
  });

  if (catalogFilter.sort === 'price-asc') {
    list = [...list].sort((a, b) => a.price - b.price);
  } else if (catalogFilter.sort === 'price-desc') {
    list = [...list].sort((a, b) => b.price - a.price);
  } else if (catalogFilter.sort === 'rating') {
    list = [...list].sort((a, b) => b.rating - a.rating);
  }

  mainEl.innerHTML = `
    <div class="container section" style="padding-top: 2.25rem;">
      <div class="section-header">
        <span class="section-kicker section-kicker--sage">BPOM RI &amp; Halal MUI Certified</span>
        <h1 class="section-title">Semua Produk Skincareku</h1>
        <p class="section-subtitle">
          Saring produk berdasarkan kategori atau masalah kulit untuk menemukan formulasi yang sesuai dengan kebutuhan Anda.
        </p>
      </div>

      <div class="catalog-toolbar">
        <div class="catalog-controls-row">
          <div class="filter-tabs" role="tablist" aria-label="Filter kategori produk">
            ${[
              { id: 'all', label: 'Semua Kategori' },
              { id: 'serum', label: 'Serum & Essence' },
              { id: 'moisturizer', label: 'Moisturizer & Krim' },
              { id: 'sunscreen', label: 'Sunscreen' },
              { id: 'cleanser', label: 'Cleanser' },
            ]
              .map(
                (c) => `
                <button
                  type="button"
                  class="filter-tab ${catalogFilter.category === c.id ? 'is-active' : ''}"
                  data-cat-filter="${c.id}"
                >
                  ${c.label}
                </button>
              `
              )
              .join('')}
          </div>

          <div style="display: flex; flex-wrap: wrap; gap: 0.65rem; align-items: center;">
            <div class="catalog-search-box">
              <span class="catalog-search-icon" aria-hidden="true">🔍</span>
              <input
                type="search"
                id="catalog-search-input"
                class="form-control"
                style="min-height: 40px; font-size: var(--text-xs);"
                placeholder="Cari nama produk atau bahan aktif..."
                value="${escapeHtml(catalogFilter.search)}"
                aria-label="Cari produk di katalog"
              />
            </div>

            <select id="catalog-sort-select" class="form-control" style="min-height: 40px; width: auto; font-size: var(--text-xs);" aria-label="Urutkan produk">
              <option value="featured" ${catalogFilter.sort === 'featured' ? 'selected' : ''}>Urutkan: Rekomendasi</option>
              <option value="price-asc" ${catalogFilter.sort === 'price-asc' ? 'selected' : ''}>Harga Terendah</option>
              <option value="price-desc" ${catalogFilter.sort === 'price-desc' ? 'selected' : ''}>Harga Tertinggi</option>
              <option value="rating" ${catalogFilter.sort === 'rating' ? 'selected' : ''}>Rating Tertinggi</option>
            </select>
          </div>
        </div>

        <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.75rem; padding-top: 0.85rem; border-top: 1px solid var(--color-border-subtle);">
          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem;">
            <span style="font-size: var(--text-xs); font-weight: 700; color: var(--color-text-muted); margin-right: 0.3rem;">
              Masalah Kulit:
            </span>
            ${[
              { id: 'all', label: 'Semua' },
              { id: 'jerawat', label: 'Jerawat & Pori' },
              { id: 'kusam', label: 'Kusam / Brightening' },
              { id: 'barrier', label: 'Barrier / Hidrasi' },
              { id: 'sensitif', label: 'Sensitif' },
              { id: 'aging', label: 'Anti-Aging' },
            ]
              .map(
                (cn) => `
                <button
                  type="button"
                  class="btn btn-sm ${catalogFilter.concern === cn.id ? 'btn-sage' : 'btn-outline-neutral'}"
                  data-concern-filter="${cn.id}"
                >
                  ${cn.label}
                </button>
              `
              )
              .join('')}
          </div>

          <span style="font-size: var(--text-xs); color: var(--color-text-subtle);">
            Menampilkan <strong>${list.length}</strong> dari ${products.length} produk
          </span>
        </div>
      </div>

      ${
        list.length === 0
          ? `
            <div class="panel-card" style="text-align: center; padding: 3rem 1.5rem;">
              <h2 class="font-display" style="font-size: 1.35rem; margin-bottom: 0.4rem;">Produk Tidak Ditemukan</h2>
              <p style="font-size: var(--text-sm); color: var(--color-text-muted); margin-bottom: 1.25rem;">
                Tidak ada produk yang cocok dengan filter atau kata kunci "${escapeHtml(catalogFilter.search)}".
              </p>
              <button type="button" class="btn btn-primary btn-sm" id="reset-catalog-filter-btn">
                Reset Semua Filter
              </button>
            </div>
          `
          : `
            <div class="products-grid">
              ${list.map((p) => createProductCardHtml(p)).join('')}
            </div>
          `
      }
    </div>
  `;

  mainEl.querySelectorAll('[data-cat-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.setCatalogFilter({ category: btn.getAttribute('data-cat-filter') });
    });
  });

  mainEl.querySelectorAll('[data-concern-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      store.setCatalogFilter({ concern: btn.getAttribute('data-concern-filter') });
    });
  });

  const searchInput = mainEl.querySelector('#catalog-search-input');
  searchInput?.addEventListener('input', (e) => {
    const pos = e.target.selectionStart;
    store.setCatalogFilter({ search: e.target.value });
    const nextInput = document.getElementById('catalog-search-input');
    if (nextInput) {
      nextInput.focus();
      if (typeof pos === 'number') nextInput.setSelectionRange(pos, pos);
    }
  });

  mainEl.querySelector('#catalog-sort-select')?.addEventListener('change', (e) => {
    store.setCatalogFilter({ sort: e.target.value });
  });

  mainEl.querySelector('#reset-catalog-filter-btn')?.addEventListener('click', () => {
    store.setCatalogFilter({ category: 'all', concern: 'all', search: '', sort: 'featured' });
  });
};

/* ---------------- CONSULTATION VIEW ---------------- */
const buildConsultReply = (skinType, concern, question) => {
  const qLower = question.toLowerCase();
  if (qLower.includes('jerawat') || qLower.includes('komedo') || concern.includes('Jerawat')) {
    return 'Untuk kulit rentan berjerawat, gunakan pembersih lembut pH 5.5 (Mugwort Amino Cleanser), lalu aplikasikan Salicylic Acid 2% BHA Serum 3–4 malam seminggu dan kunci hidrasi dengan Ceramide 5X Barrier Gel agar kulit tidak dehidrasi.';
  }
  if (qLower.includes('flek') || qLower.includes('kusam') || concern.includes('Kusam')) {
    return 'Fokus mencerahkan dapat dimulai dengan Radiance Revival Niacinamide 10% Serum pada pagi dan malam hari, dikombinasikan dengan Watery UV Hybrid Sunscreen SPF 50+ setiap pagi untuk mencegah penggelapan noda.';
  }
  if (qLower.includes('hamil') || qLower.includes('menyusui') || qLower.includes('sensitif') || concern.includes('Sensitif')) {
    return 'Untuk kulit sensitif atau aman bagi ibu hamil/menyusui, pilih formula bebas retinoid & BHA tinggi seperti Ceramide 5X Barrier Recovery Gel, Bakuchiol Night Cream, dan Cica Calming Mineral Sunscreen.';
  }
  return `Untuk kondisi kulit ${skinType} dengan keluhan ${concern}, kami menyarankan menjaga rutinitas dasar 3 langkah: pembersih lembut tanpa SLS, pelembap berbahan Ceramide, dan tabir surya SPF 50+ setiap pagi. Anda juga dapat menjalankan fitur Cek Kebutuhan Kulitmu untuk skor kecocokan produk.`;
};

const renderConsultationView = () => {
  const { consultations } = store.state;

  mainEl.innerHTML = `
    <div class="container section" style="padding-top: 2.25rem;">
      <div class="section-header">
        <span class="section-kicker section-kicker--sage">Layanan Edukasi &amp; Pendampingan</span>
        <h1 class="section-title">Konsultasi Perawatan Kulit</h1>
        <p class="section-subtitle">
          Ajukan pertanyaan mengenai urutan pemakaian, kecocokan bahan aktif, atau keluhan kulit Anda untuk mendapatkan panduan langsung.
        </p>
      </div>

      <div class="consultation-grid">
        <div style="display: flex; flex-direction: column; gap: 1.25rem;">
          <div class="panel-card">
            <div style="display: flex; align-items: center; gap: 0.9rem; margin-bottom: 1rem;">
              <div class="review-avatar" style="width: 52px; height: 52px; font-size: 0.95rem; background: var(--color-secondary-soft); color: var(--color-secondary);">
                AC
              </div>
              <div>
                <h2 class="font-display" style="font-size: 1.15rem; font-weight: 700;">dr. Amanda Clarissa, Sp.D.V.E</h2>
                <p style="font-size: var(--text-xs); color: var(--color-secondary); font-weight: 600;">
                  Dermatology Advisor Skincareku
                </p>
              </div>
            </div>
            <p style="font-size: var(--text-sm); color: var(--color-text-muted); line-height: 1.65;">
              "Kunci kulit sehat bukan banyaknya lapisan produk, melainkan kecocokan bahan aktif dengan kondisi skin barrier serta konsistensi penggunaan tabir surya."
            </p>
            <div style="margin-top: 1.25rem; padding-top: 1rem; border-top: 1px solid var(--color-border-subtle); display: flex; flex-wrap: wrap; gap: 0.65rem;">
              <button type="button" class="btn btn-primary btn-sm" data-nav="quiz">
                Mulai Cek Kebutuhan Kulitmu
              </button>
              <a
                href="https://wa.me/6281234567890"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-outline btn-sm"
              >
                Chat via WhatsApp
              </a>
            </div>
          </div>

          <div class="panel-card" style="background: var(--color-bg-surface-soft);">
            <h3 class="font-display" style="font-size: 1.05rem; margin-bottom: 0.65rem;">Panduan Kombinasi Bahan Aktif</h3>
            <ul style="display: flex; flex-direction: column; gap: 0.5rem; font-size: var(--text-xs); color: var(--color-text-muted);">
              <li>• <strong>Niacinamide + Ceramide:</strong> Aman dipakai bersama pagi &amp; malam untuk mencerahkan sekaligus memperkuat barrier.</li>
              <li>• <strong>Salicylic Acid (BHA):</strong> Gunakan pada malam hari dan selingi dengan pelembap menenangkan.</li>
              <li>• <strong>Bakuchiol + Peptide:</strong> Alternatif anti-aging lembut yang ramah untuk kulit sensitif serta ibu hamil/menyusui.</li>
            </ul>
          </div>
        </div>

        <div class="panel-card">
          <h2 class="font-display" style="font-size: 1.25rem; margin-bottom: 1rem;">Tanya Beauty Advisor</h2>
          <form id="consultation-form" style="display: flex; flex-direction: column; gap: 0.9rem;">
            <div class="form-grid-2">
              <div class="form-group">
                <label class="form-label" for="cons-name">Nama Anda *</label>
                <input id="cons-name" name="name" type="text" class="form-control" placeholder="Contoh: Nadia" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="cons-skin">Jenis Kulit</label>
                <select id="cons-skin" name="skinType" class="form-control">
                  <option value="Kombinasi">Kombinasi</option>
                  <option value="Berminyak">Berminyak</option>
                  <option value="Kering">Kering</option>
                  <option value="Sensitif">Sensitif</option>
                  <option value="Normal">Normal</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="cons-concern">Fokus Keluhan Utama</label>
              <select id="cons-concern" name="concern" class="form-control">
                <option value="Kusam & Flek Hitam">Kusam &amp; Flek Hitam</option>
                <option value="Jerawat & Komedo">Jerawat &amp; Komedo</option>
                <option value="Skin Barrier & Kemerahan">Skin Barrier &amp; Kemerahan</option>
                <option value="Garis Halus & Anti-Aging">Garis Halus &amp; Anti-Aging</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label" for="cons-question">Pertanyaan atau Keluhan Kulit *</label>
              <textarea
                id="cons-question"
                name="question"
                class="form-control"
                placeholder="Ceritakan kondisi kulit Anda atau produk yang ingin dikonsultasikan..."
                required
              ></textarea>
            </div>

            <button type="submit" class="btn btn-sage">
              Kirim Pertanyaan &amp; Dapatkan Saran Instan
            </button>
          </form>

          <div style="margin-top: 1.75rem; padding-top: 1.25rem; border-top: 1px solid var(--color-border-subtle);">
            <h3 class="font-display" style="font-size: 1.05rem;">Riwayat Tanya Jawab (${consultations.length})</h3>
            <div class="consult-history-list">
              ${consultations
                .map(
                  (c) => `
                  <article class="consult-reply-item">
                    <div class="meta-line" style="margin-bottom: 0.35rem;">
                      <strong style="color: var(--color-text-main);">${escapeHtml(c.name)}</strong>
                      <span class="meta-sep">·</span>
                      <span>${escapeHtml(c.skinType)}</span>
                      <span class="meta-sep">·</span>
                      <span>${escapeHtml(c.concern)}</span>
                    </div>
                    <p style="font-size: var(--text-xs); font-weight: 600; color: var(--color-text-main); margin-bottom: 0.45rem;">
                      "${escapeHtml(c.question)}"
                    </p>
                    <p style="font-size: var(--text-xs); color: var(--color-text-muted); line-height: 1.6;">
                      <strong>Saran Advisor:</strong> ${escapeHtml(c.answer)}
                    </p>
                    <span style="display: block; margin-top: 0.4rem; font-size: 0.7rem; color: var(--color-secondary); font-weight: 600;">
                      ${escapeHtml(c.createdAt)}
                    </span>
                  </article>
                `
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  mainEl.querySelector('#consultation-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const name = form.querySelector('[name="name"]').value.trim();
    const skinType = form.querySelector('[name="skinType"]').value;
    const concern = form.querySelector('[name="concern"]').value;
    const question = form.querySelector('[name="question"]').value.trim();

    if (name.length < 2 || question.length < 6) {
      showToast('Mohon isi nama dan pertanyaan minimal 6 karakter.', 'error');
      return;
    }

    const answer = buildConsultReply(skinType, concern, question);
    store.addConsultation({
      id: `cons-${Date.now()}`,
      name,
      skinType,
      concern,
      question,
      answer,
      createdAt: 'Baru saja · Respon Otomatis Terpandu',
    });

    showToast('Pertanyaan terkirim! Saran perawatan telah ditambahkan.', 'success');
  });
};

/* ---------------- PRODUCT DETAIL MODAL ---------------- */
const renderProductDetailModal = () => {
  const { detailProductId } = store.state;
  if (!detailProductId) {
    productModalWrapEl.classList.add('hidden');
    return;
  }

  const product = store.getProductById(detailProductId);
  if (!product) {
    productModalWrapEl.classList.add('hidden');
    return;
  }

  productModalWrapEl.classList.remove('hidden');
  const fallback = getProductFallbackSvg(product.category, product.name);
  let modalQty = 1;

  productModalDialogEl.innerHTML = `
    <button type="button" class="icon-btn modal-close" id="close-detail-modal" aria-label="Tutup detail produk">
      ✕
    </button>

    <div class="product-modal-grid">
      <div>
        <div class="product-card__media" style="border-radius: var(--radius-xl);">
          <img
            src="${escapeHtml(product.image || fallback)}"
            alt="${escapeHtml(product.name)}"
            class="product-card__img"
            onerror="this.onerror=null;this.src='${fallback}';"
          />
        </div>
        <div class="meta-line" style="margin-top: 0.75rem; justify-content: center;">
          <span>${escapeHtml(product.bpomNo)}</span>
          <span class="meta-sep">·</span>
          <span>${escapeHtml(product.halalNo)}</span>
        </div>
      </div>

      <div style="display: flex; flex-direction: column; gap: 0.85rem;">
        <div class="meta-line">
          <span class="status-text status-text--primary">${escapeHtml(product.concernLabel)}</span>
          <span class="meta-sep">·</span>
          <span>${escapeHtml(product.amPm)}</span>
          <span class="meta-sep">·</span>
          <span>★ ${product.rating} (${product.reviewsCount} ulasan)</span>
        </div>

        <h2 class="font-display" style="font-size: 1.5rem; font-weight: 700; line-height: 1.25;">
          ${escapeHtml(product.name)}
        </h2>

        <div class="product-card__price-row">
          <span class="product-price tabular-nums" style="font-size: 1.4rem;">${formatRupiah(product.price)}</span>
          ${
            product.originalPrice
              ? `<span class="product-price-old tabular-nums">${formatRupiah(product.originalPrice)}</span>`
              : ''
          }
          <span style="font-size: var(--text-xs); color: var(--color-text-subtle);">· ${escapeHtml(product.size)}</span>
        </div>

        <p style="font-size: var(--text-sm); color: var(--color-text-muted); line-height: 1.65;">
          ${escapeHtml(product.benefitSummary)}
        </p>

        <div style="background: var(--color-bg-surface-soft); border-radius: var(--radius-md); padding: 0.9rem; font-size: var(--text-xs); display: flex; flex-direction: column; gap: 0.45rem;">
          <div><strong>Bahan Aktif:</strong> ${escapeHtml(product.activeIngredients)}</div>
          <div><strong>Cocok Untuk:</strong> ${escapeHtml(product.skinType)}</div>
          <div><strong>Cara Pakai:</strong> ${escapeHtml(product.usageGuide)}</div>
          <div><strong>Stok Tersedia:</strong> ${product.stock > 0 ? `${product.stock} pcs` : 'Habis'}</div>
        </div>

        <div style="display: flex; align-items: center; gap: 0.75rem; margin-top: 0.35rem; flex-wrap: wrap;">
          <div class="qty-stepper" style="padding: 0.35rem 0.5rem;">
            <button type="button" id="modal-qty-dec" aria-label="Kurangi jumlah">−</button>
            <span id="modal-qty-val" class="tabular-nums" style="min-width: 24px; text-align: center; font-weight: 700;">1</span>
            <button type="button" id="modal-qty-inc" aria-label="Tambah jumlah">+</button>
          </div>
          <button
            type="button"
            class="btn btn-primary"
            id="modal-add-cart-btn"
            style="flex: 1;"
            ${product.stock <= 0 ? 'disabled' : ''}
          >
            ${product.stock <= 0 ? 'Stok Sedang Habis' : 'Tambah ke Keranjang'}
          </button>
        </div>
      </div>
    </div>
  `;

  productModalDialogEl.querySelector('#close-detail-modal')?.addEventListener('click', () => {
    store.closeProductDetail();
  });

  const qtyValEl = productModalDialogEl.querySelector('#modal-qty-val');
  productModalDialogEl.querySelector('#modal-qty-dec')?.addEventListener('click', () => {
    modalQty = Math.max(1, modalQty - 1);
    qtyValEl.textContent = String(modalQty);
  });
  productModalDialogEl.querySelector('#modal-qty-inc')?.addEventListener('click', () => {
    modalQty = Math.min(Math.max(1, product.stock), modalQty + 1);
    qtyValEl.textContent = String(modalQty);
  });

  productModalDialogEl.querySelector('#modal-add-cart-btn')?.addEventListener('click', () => {
    const res = store.addToCart(product.id, modalQty);
    showToast(res.message, res.ok ? 'success' : 'error');
    if (res.ok) {
      store.closeProductDetail();
      store.openCart();
    }
  });
};

/* ---------------- MASTER RENDERER ---------------- */
const renderApp = (state, reason) => {
  cartBadgeEl.textContent = String(store.getCartCount());
  cartBadgeEl.classList.toggle('hidden', store.getCartCount() === 0);

  document.querySelectorAll('.nav-link, .mobile-nav-btn').forEach((el) => {
    const target = el.getAttribute('data-nav');
    el.classList.toggle('is-active', target === state.activeView);
  });

  if (reason !== 'cart-drawer' && reason !== 'product-modal') {
    if (state.activeView === 'home') {
      renderHomeView();
    } else if (state.activeView === 'catalog') {
      renderCatalogView();
    } else if (state.activeView === 'quiz') {
      mainEl.innerHTML = '<div class="container section" style="padding-top: 2.25rem;" id="quiz-mount"></div>';
      renderQuizView({
        container: document.getElementById('quiz-mount'),
        store,
        showToast,
      });
    } else if (state.activeView === 'consultation') {
      renderConsultationView();
    } else if (state.activeView === 'checkout') {
      mainEl.innerHTML = '<div class="container section" style="padding-top: 2.25rem;" id="checkout-mount"></div>';
      renderCheckoutView({
        container: document.getElementById('checkout-mount'),
        store,
        showToast,
      });
    } else if (state.activeView === 'admin') {
      mainEl.innerHTML = '<div class="container section" style="padding-top: 2.25rem;" id="admin-mount"></div>';
      renderAdminView({
        container: document.getElementById('admin-mount'),
        store,
        showToast,
      });
    }
  }

  renderCartDrawer({
    drawerEl: cartDrawerEl,
    backdropEl: cartBackdropEl,
    store,
    showToast,
  });
  renderProductDetailModal();
};

/* ---------------- GLOBAL EVENT WIRING ---------------- */
const initEvents = () => {
  document.getElementById('copy-promo-btn')?.addEventListener('click', async () => {
    const code = 'KULITSEHAT';
    const statusEl = document.getElementById('copy-promo-status');
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const temp = document.createElement('input');
      temp.value = code;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      temp.remove();
    }
    if (statusEl) statusEl.textContent = '(Tersalin!)';
    showToast('Kode promo KULITSEHAT berhasil disalin!', 'success');
    setTimeout(() => {
      if (statusEl) statusEl.textContent = '(Salin)';
    }, 2500);
  });

  document.getElementById('open-cart-btn')?.addEventListener('click', () => store.openCart());
  document.getElementById('footer-open-cart')?.addEventListener('click', () => store.openCart());
  cartBackdropEl?.addEventListener('click', () => store.closeCart());
  productModalBackdropEl?.addEventListener('click', () => store.closeProductDetail());

  mobileMenuBtnEl?.addEventListener('click', () => {
    const isHidden = mobileNavPanelEl.classList.toggle('hidden');
    mobileMenuBtnEl.setAttribute('aria-expanded', String(!isHidden));
  });

  const handleGlobalSearch = (inputEl) => {
    const query = inputEl.value.trim();
    store.state.catalogFilter.search = query;
    store.state.catalogFilter.category = 'all';
    store.state.catalogFilter.concern = 'all';
    mobileNavPanelEl.classList.add('hidden');
    store.setActiveView('catalog');
  };

  document.getElementById('header-search-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    handleGlobalSearch(document.getElementById('header-search-input'));
  });

  document.getElementById('mobile-search-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    handleGlobalSearch(document.getElementById('mobile-search-input'));
  });

  document.body.addEventListener('click', (e) => {
    const navBtn = e.target.closest('[data-nav]');
    if (navBtn) {
      const target = navBtn.getAttribute('data-nav');
      if (target !== 'checkout') resetCheckoutConfirmation();
      mobileNavPanelEl.classList.add('hidden');
      mobileMenuBtnEl?.setAttribute('aria-expanded', 'false');
      store.setActiveView(target);
      return;
    }

    const concernBtn = e.target.closest('[data-concern-jump]');
    if (concernBtn) {
      const concern = concernBtn.getAttribute('data-concern-jump');
      store.state.catalogFilter = { category: 'all', concern, search: '', sort: 'featured' };
      store.setActiveView('catalog');
      return;
    }

    const addCartBtn = e.target.closest('[data-add-cart]');
    if (addCartBtn) {
      const id = addCartBtn.getAttribute('data-add-cart');
      const res = store.addToCart(id, 1);
      showToast(res.message, res.ok ? 'success' : 'error');
      return;
    }

    const detailBtn = e.target.closest('[data-open-detail]');
    if (detailBtn) {
      const id = detailBtn.getAttribute('data-open-detail');
      store.openProductDetail(id);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (store.state.detailProductId) store.closeProductDetail();
      if (store.state.isCartOpen) store.closeCart();
    }
  });

  setInterval(() => {
    if (countdownState.seconds > 0) {
      countdownState.seconds -= 1;
    } else if (countdownState.minutes > 0) {
      countdownState.minutes -= 1;
      countdownState.seconds = 59;
    } else if (countdownState.hours > 0) {
      countdownState.hours -= 1;
      countdownState.minutes = 59;
      countdownState.seconds = 59;
    } else {
      countdownState = { hours: 4, minutes: 28, seconds: 51 };
    }

    const hEl = document.getElementById('cd-hours');
    const mEl = document.getElementById('cd-minutes');
    const sEl = document.getElementById('cd-seconds');
    if (hEl && mEl && sEl) {
      hEl.textContent = String(countdownState.hours).padStart(2, '0');
      mEl.textContent = String(countdownState.minutes).padStart(2, '0');
      sEl.textContent = String(countdownState.seconds).padStart(2, '0');
    }
  }, 1000);
};

/* ---------------- BOOTSTRAP & SYNC FROM MYSQL ---------------- */
const loadProductsFromDatabase = async () => {
  try {
    const res = await fetch('./get_produk.php', { cache: 'no-store' });
    if (!res.ok) return;
    const dbProducts = await res.json();
    if (Array.isArray(dbProducts) && dbProducts.length > 0) {
      store.state.products = dbProducts;
      store.notify('products');
    }
  } catch {
    // Jika gagal mengambil dari server, pertahankan produk awal di store
  }
};

store.subscribe(renderApp);
initEvents();
renderApp(store.state, 'init');
loadProductsFromDatabase();