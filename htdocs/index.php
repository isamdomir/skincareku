<!doctype html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Skincareku — Solusi Kulit Sehat, Cerah &amp; Terawat</title>
    <meta
      name="description"
      content="Skincareku: Platform e-commerce &amp; perawatan kulit personal terintegrasi dengan formula botani klinis bersertifikasi BPOM &amp; Halal, fitur Cek Kebutuhan Kulitmu, dan manajemen bisnis digital."
    />
    <meta name="theme-color" content="#9d3c5e" />
    <meta name="robots" content="index, follow" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="id_ID" />
    <meta property="og:site_name" content="Skincareku" />
    <meta property="og:title" content="Skincareku — Solusi Kulit Sehat, Cerah &amp; Terawat" />
    <meta property="og:description" content="Temukan rekomendasi skincare personal dan belanja produk BPOM &amp; Halal yang sesuai kebutuhan kulitmu." />
    <meta property="og:image" content="./assets/images/hero-banner.jpg" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="Skincareku — Solusi Kulit Sehat, Cerah &amp; Terawat" />
    <meta name="twitter:description" content="Rekomendasi skincare personal dan produk BPOM &amp; Halal untuk kulit sehat." />
    <meta name="twitter:image" content="./assets/images/hero-banner.jpg" />
    <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%239d3c5e'/%3E%3Cpath d='M32 54C20 43 16 34 16 25a16 16 0 1 1 32 0c0 9-4 18-16 29Z' fill='%23fff'/%3E%3Cpath d='M32 24v18M24 32l8-8 8 8' fill='none' stroke='%239d3c5e' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      rel="stylesheet"
      href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
    />
    <link rel="stylesheet" href="./css/variables.css" />
    <link rel="stylesheet" href="./css/global.css" />
    <link rel="stylesheet" href="./css/sections.css" />
  </head>
  <body>
    <a href="#main-content" class="skip-link">Lewati ke konten utama</a>

    <!-- Top Announcement Bar -->
    <aside class="announcement-bar" aria-label="Promosi gratis ongkir">
      <div class="announcement-bar__inner">
        <span>Gratis Ongkir ke seluruh Indonesia min. belanja Rp 150.000 · Gunakan kode promo:</span>
        <button
          type="button"
          id="copy-promo-btn"
          class="promo-copy-btn"
          aria-label="Salin kode promo KULITSEHAT"
          title="Klik untuk menyalin kode promo"
        >
          <span>KULITSEHAT</span>
          <span id="copy-promo-status" style="font-size: 0.68rem; font-weight: 500;">(Salin)</span>
        </button>
      </div>
    </aside>

    <!-- Sticky Header & Navigation -->
    <header class="site-header">
      <div class="site-header__inner">
        <button type="button" class="brand-btn" data-nav="home" aria-label="Kembali ke Beranda Skincareku">
          <span class="brand-mark" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22c4-4 6-8 6-12a6 6 0 1 0-12 0c0 4 2 8 6 12Z" />
              <path d="M12 10v6" />
              <path d="M9.5 13.5 12 11l2.5 2.5" />
            </svg>
          </span>
          <span>
            <span class="brand-name">Skincareku</span>
            <span class="brand-tagline">Botanical &amp; Clinical</span>
          </span>
        </button>

        <nav class="main-nav" aria-label="Navigasi Utama">
          <button type="button" class="nav-link" data-nav="home">Beranda</button>
          <button type="button" class="nav-link" data-nav="catalog">Semua Produk</button>
          <button type="button" class="nav-link" data-nav="quiz">Cek Kebutuhan Kulitmu</button>
          <button type="button" class="nav-link" data-nav="consultation">Konsultasi</button>
        </nav>

        <div class="header-actions">
          <form id="header-search-form" class="header-search-wrap" role="search">
            <input
              type="search"
              id="header-search-input"
              class="header-search-input"
              placeholder="Cari serum, jerawat, ceramide..."
              aria-label="Cari produk skincare"
            />
            <button type="submit" class="header-search-submit" aria-label="Cari produk">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </button>
          </form>

          <button
            type="button"
            class="icon-btn"
            id="open-cart-btn"
            aria-label="Buka keranjang belanja"
            title="Keranjang Belanja"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <path d="M3 6h18" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            <span id="header-cart-badge" class="cart-badge">0</span>
          </button>

          <button
            type="button"
            class="icon-btn mobile-menu-toggle"
            id="mobile-menu-btn"
            aria-expanded="false"
            aria-controls="mobile-nav-panel"
            aria-label="Buka menu navigasi"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>

      <!-- Mobile Navigation Drawer -->
      <div id="mobile-nav-panel" class="mobile-nav-panel hidden">
        <form id="mobile-search-form" style="display: flex; gap: 0.5rem;">
          <input
            type="search"
            id="mobile-search-input"
            class="form-control"
            style="min-height: 40px; font-size: var(--text-xs);"
            placeholder="Cari produk atau masalah kulit..."
            aria-label="Cari produk di mobile"
          />
          <button type="submit" class="btn btn-primary btn-sm">Cari</button>
        </form>
        <div class="mobile-nav-grid">
          <button type="button" class="mobile-nav-btn" data-nav="home">Beranda</button>
          <button type="button" class="mobile-nav-btn" data-nav="catalog">Semua Produk</button>
          <button type="button" class="mobile-nav-btn" data-nav="quiz">Cek Kebutuhan Kulitmu</button>
          <button type="button" class="mobile-nav-btn" data-nav="consultation">Konsultasi Ahli</button>
          <button type="button" class="mobile-nav-btn" data-nav="checkout">Checkout</button>
        </div>
      </div>
    </header>

    <!-- Main Dynamic View Root -->
    <main id="main-content" tabindex="-1"></main>

    <!-- Footer -->
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <div style="display: flex; align-items: center; gap: 0.65rem; margin-bottom: 0.85rem;">
              <span class="brand-mark" style="width: 36px; height: 36px;" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <path d="M12 22c4-4 6-8 6-12a6 6 0 1 0-12 0c0 4 2 8 6 12Z" />
                </svg>
              </span>
              <span class="brand-name" style="font-size: 1.25rem;">Skincareku</span>
            </div>
            <p style="font-size: var(--text-xs); color: var(--color-text-muted); max-width: 38ch; line-height: 1.7;">
              Solusi perawatan kulit botani klinis Indonesia bersertifikasi BPOM &amp; Halal MUI, dirancang untuk kenyamanan iklim tropis harian.
            </p>
            <div class="meta-line" style="margin-top: 0.9rem;">
              <strong>BPOM Resmi</strong>
              <span class="meta-sep">·</span>
              <strong>100% Halal Indonesia</strong>
              <span class="meta-sep">·</span>
              <strong>Dermatologist Tested</strong>
            </div>
          </div>

          <div>
            <h3 class="footer-heading">Navigasi</h3>
            <ul class="footer-links">
              <li><button type="button" data-nav="home">Beranda</button></li>
              <li><button type="button" data-nav="catalog">Semua Produk</button></li>
              <li><button type="button" data-nav="quiz">Cek Kebutuhan Kulitmu</button></li>
              <li><button type="button" data-nav="consultation">Konsultasi Kulit</button></li>
            </ul>
          </div>

          <div>
            <h3 class="footer-heading">Bisnis &amp; Transaksi</h3>
            <ul class="footer-links">
              <li><button type="button" id="footer-open-cart">Keranjang Belanja</button></li>
              <li><button type="button" data-nav="checkout">Checkout Aman</button></li>
            </ul>
          </div>

          <div>
            <h3 class="footer-heading">Layanan Pelanggan</h3>
            <ul class="footer-links">
              <li>Senin – Minggu: 08.00 – 21.00 WIB</li>
              <li>WhatsApp: +62 812-3456-7890</li>
              <li>Email: halo@skincareku.co.id</li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <p>&copy; 2026 Skincareku Indonesia. BPOM &amp; Halal Certified.</p>
          <button type="button" class="footer-admin-login" data-nav="admin" aria-label="Masuk ke Portal Admin">
            <span aria-hidden="true">▣</span>
            Portal Admin
          </button>
          <div class="meta-line">
            <span>QRIS Instant</span>
            <span class="meta-sep">·</span>
            <span>BCA &amp; Mandiri VA</span>
            <span class="meta-sep">·</span>
            <span>J&amp;T · JNE · SiCepat · GoSend</span>
          </div>
        </div>
      </div>
    </footer>

    <!-- Cart Slide-Over Drawer -->
    <div id="cart-backdrop" class="overlay-backdrop hidden" aria-hidden="true"></div>
    <aside
      id="cart-drawer"
      class="drawer hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang Belanja"
    ></aside>

    <!-- Product Detail Modal -->
    <div id="product-modal-wrap" class="modal-wrap hidden" role="dialog" aria-modal="true" aria-label="Detail Produk">
      <div id="product-modal-backdrop" class="overlay-backdrop" style="z-index: 0;"></div>
      <div id="product-modal-dialog" class="modal-dialog" style="z-index: 1;"></div>
    </div>

    <!-- Toast Notification Container -->
    <div id="toast-container" class="toast-container" aria-live="polite" aria-atomic="true"></div>

    <script type="module" src="./js/main.js"></script>
  </body>
</html>
