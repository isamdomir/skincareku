/* ==========================================================================
   KERANJANG BELANJA (DRAWER), KODE PROMO & CHECKOUT AMAN
   ========================================================================== */

import { PROMO_CODES, formatRupiah, escapeHtml, getProductFallbackSvg } from './data.js';

const COURIERS = [
  { id: 'jnt', name: 'J&T Express EZ', eta: '1–2 hari kerja', fee: 12000 },
  { id: 'jne', name: 'JNE Reguler', eta: '2–3 hari kerja', fee: 14000 },
  { id: 'sicepat', name: 'SiCepat BEST', eta: '1 hari kerja', fee: 18000 },
  { id: 'gosend', name: 'GoSend Instant', eta: '2–4 jam (Jabodetabek)', fee: 30000 },
];

const PAYMENT_METHODS = [
  { id: 'qris', label: 'QRIS Instan (GoPay, OVO, ShopeePay, Dana)' },
  { id: 'bca', label: 'BCA Virtual Account' },
  { id: 'mandiri', label: 'Mandiri / BRI / BNI Virtual Account' },
  { id: 'cod', label: 'Bayar di Tempat (COD)' },
];

let selectedCourierId = 'jnt';
let selectedPaymentId = 'qris';
let confirmedOrderPreview = null;

export const resetCheckoutConfirmation = () => {
  confirmedOrderPreview = null;
};

export const renderCartDrawer = ({ drawerEl, backdropEl, store, showToast }) => {
  const { isCartOpen, appliedPromoCode } = store.state;
  const items = store.getCartItemsDetailed();
  const pricing = store.calculatePricing(15000);

  if (!isCartOpen) {
    drawerEl.classList.add('hidden');
    backdropEl.classList.add('hidden');
    return;
  }

  drawerEl.classList.remove('hidden');
  backdropEl.classList.remove('hidden');

  const remainingForFreeShip = Math.max(0, 150000 - pricing.subtotal);

  drawerEl.innerHTML = `
    <div class="drawer__header">
      <div>
        <h2 class="font-display" style="font-size: 1.2rem; font-weight: 700;">Keranjang Belanja</h2>
        <span style="font-size: var(--text-xs); color: var(--color-text-subtle);">
          ${store.getCartCount()} item dipilih
        </span>
      </div>
      <button type="button" class="icon-btn" id="close-cart-btn" aria-label="Tutup keranjang">
        ✕
      </button>
    </div>

    <div class="drawer__shipping-bar">
      ${
        items.length === 0
          ? 'Belanja min. <strong>Rp 150.000</strong> untuk mendapatkan Gratis Ongkir.'
          : pricing.freeShippingUnlocked
          ? 'Selamat! Pesanan Anda memenuhi syarat <strong>Gratis Ongkir</strong>.'
          : `Tambah <strong>${formatRupiah(remainingForFreeShip)}</strong> lagi untuk Gratis Ongkir.`
      }
    </div>

    <div class="drawer__body">
      ${
        items.length === 0
          ? `
            <div style="text-align: center; padding: 3rem 1rem; display: flex; flex-direction: column; gap: 0.85rem; align-items: center;">
              <p class="font-display" style="font-size: 1.15rem; font-weight: 700;">Keranjang Anda Masih Kosong</p>
              <p style="font-size: var(--text-xs); color: var(--color-text-muted); max-width: 26ch;">
                Jelajahi produk skincare BPOM &amp; Halal kami atau ikuti fitur Cek Kebutuhan Kulitmu.
              </p>
              <button type="button" class="btn btn-primary btn-sm" id="cart-empty-catalog-btn">
                Lihat Semua Produk
              </button>
            </div>
          `
          : items
              .map(({ product, qty, lineTotal }) => {
                const fallback = getProductFallbackSvg(product.category, product.name);
                return `
                  <div class="cart-item">
                    <img
                      src="${escapeHtml(product.image || fallback)}"
                      alt="${escapeHtml(product.name)}"
                      class="cart-item__img"
                      onerror="this.onerror=null;this.src='${fallback}';"
                    />
                    <div style="flex: 1; min-width: 0;">
                      <h3 style="font-size: var(--text-xs); font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                        ${escapeHtml(product.name)}
                      </h3>
                      <p style="font-size: 0.7rem; color: var(--color-text-subtle);">
                        ${escapeHtml(product.size)} · ${formatRupiah(product.price)}
                      </p>
                      <div style="display: flex; align-items: center; justify-content: space-between; margin-top: 0.45rem; gap: 0.5rem;">
                        <div class="qty-stepper">
                          <button type="button" data-cart-dec="${escapeHtml(product.id)}" aria-label="Kurangi jumlah">−</button>
                          <span class="tabular-nums" style="min-width: 20px; text-align: center; font-size: var(--text-xs); font-weight: 700;">${qty}</span>
                          <button type="button" data-cart-inc="${escapeHtml(product.id)}" aria-label="Tambah jumlah">+</button>
                        </div>
                        <span class="tabular-nums" style="font-size: var(--text-xs); font-weight: 700; color: var(--color-primary);">
                          ${formatRupiah(lineTotal)}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      class="icon-btn"
                      style="width: 32px; height: 32px; color: var(--color-danger);"
                      data-cart-remove="${escapeHtml(product.id)}"
                      aria-label="Hapus ${escapeHtml(product.name)}"
                      title="Hapus item"
                    >
                      🗑
                    </button>
                  </div>
                `;
              })
              .join('')
      }
    </div>

    ${
      items.length > 0
        ? `
          <div class="drawer__footer">
            <form id="drawer-promo-form" style="display: flex; gap: 0.5rem;">
              <input
                type="text"
                id="drawer-promo-input"
                class="form-control"
                style="min-height: 38px; font-size: var(--text-xs); text-transform: uppercase;"
                placeholder="Kode promo (KULITSEHAT / GLOW50)"
                value="${escapeHtml(appliedPromoCode)}"
              />
              <button type="submit" class="btn btn-outline-neutral btn-sm">Terapkan</button>
            </form>

            <div style="display: flex; flex-direction: column; gap: 0.35rem; font-size: var(--text-xs);">
              <div style="display: flex; justify-content: space-between;">
                <span style="color: var(--color-text-muted);">Subtotal</span>
                <strong class="tabular-nums">${formatRupiah(pricing.subtotal)}</strong>
              </div>
              ${
                pricing.discount > 0
                  ? `
                    <div style="display: flex; justify-content: space-between; color: var(--color-primary);">
                      <span>Diskon (${escapeHtml(pricing.promoCode)})</span>
                      <strong class="tabular-nums">−${formatRupiah(pricing.discount)}</strong>
                    </div>
                  `
                  : ''
              }
              <div style="display: flex; justify-content: space-between; color: var(--color-secondary);">
                <span>Estimasi Ongkos Kirim</span>
                <strong class="tabular-nums">${pricing.shippingFee === 0 ? 'Gratis' : formatRupiah(pricing.shippingFee)}</strong>
              </div>
              <div style="display: flex; justify-content: space-between; padding-top: 0.5rem; border-top: 1px solid var(--color-border-subtle); font-size: var(--text-sm);">
                <strong>Total Pembayaran</strong>
                <strong class="tabular-nums" style="color: var(--color-primary); font-family: var(--font-display); font-size: 1.1rem;">
                  ${formatRupiah(pricing.total)}
                </strong>
              </div>
            </div>

            <button type="button" class="btn btn-primary btn-block" id="proceed-checkout-btn">
              Lanjut ke Checkout Aman →
            </button>
          </div>
        `
        : ''
    }
  `;

  drawerEl.querySelector('#close-cart-btn')?.addEventListener('click', () => store.closeCart());
  drawerEl.querySelector('#cart-empty-catalog-btn')?.addEventListener('click', () => {
    store.closeCart();
    store.setActiveView('catalog');
  });

  drawerEl.querySelectorAll('[data-cart-inc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-cart-inc');
      const current = store.state.cart.find((c) => c.productId === id);
      const res = store.updateCartQty(id, (current?.qty || 0) + 1);
      if (res.clamped) {
        showToast(`Maksimal stok tersedia: ${res.maxStock} pcs.`, 'error');
      }
    });
  });

  drawerEl.querySelectorAll('[data-cart-dec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-cart-dec');
      const current = store.state.cart.find((c) => c.productId === id);
      store.updateCartQty(id, (current?.qty || 1) - 1);
    });
  });

  drawerEl.querySelectorAll('[data-cart-remove]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-cart-remove');
      store.removeFromCart(id);
      showToast('Item dihapus dari keranjang.', 'success');
    });
  });

  drawerEl.querySelector('#drawer-promo-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = drawerEl.querySelector('#drawer-promo-input').value;
    const res = store.applyPromoCode(val);
    showToast(res.message, res.ok ? 'success' : 'error');
  });

  drawerEl.querySelector('#proceed-checkout-btn')?.addEventListener('click', () => {
    confirmedOrderPreview = null;
    store.closeCart();
    store.setActiveView('checkout');
  });
};

export const renderCheckoutView = ({ container, store, showToast }) => {
  if (confirmedOrderPreview) {
    const ord = confirmedOrderPreview;
    const itemRows = ord.items
      .map(
        (item) => `
          <div class="order-success__item">
            <div>
              <strong>${escapeHtml(item.name)}</strong>
              <span>${item.qty} × ${formatRupiah(item.price)}</span>
            </div>
            <strong class="tabular-nums">${formatRupiah(item.qty * item.price)}</strong>
          </div>
        `
      )
      .join('');

    container.innerHTML = `
      <div class="order-success">
        <div class="order-success__banner">
          <div class="order-success__icon" aria-hidden="true">✓</div>
          <span class="section-kicker section-kicker--sage">Transaksi Berhasil</span>
          <h1 class="font-display section-title">Pesanan Berhasil Dibuat</h1>
          <p>
            Terima kasih, <strong>${escapeHtml(ord.customerName)}</strong>. Pesananmu sudah tercatat dan akan diproses sesuai metode pembayaran yang dipilih.
          </p>
        </div>

        <div class="order-success__grid">
          <section class="panel-card order-success__card">
            <div class="order-success__card-header">
              <h2>Informasi Pesanan</h2>
              <span class="order-success__status">${escapeHtml(ord.status)}</span>
            </div>

            <div class="order-success__details">
              <div>
                <span>Nomor Pesanan</span>
                <strong>${escapeHtml(ord.id)}</strong>
              </div>
              <div>
                <span>Waktu Transaksi</span>
                <strong>${escapeHtml(ord.createdAt)}</strong>
              </div>
              <div>
                <span>Kurir Pengiriman</span>
                <strong>${escapeHtml(ord.courier)}</strong>
              </div>
              <div>
                <span>Metode Pembayaran</span>
                <strong>${escapeHtml(ord.paymentMethod)}</strong>
              </div>
            </div>
          </section>

          <section class="panel-card order-success__card">
            <h2>Data Penerima</h2>
            <div class="order-success__details">
              <div>
                <span>Nama Penerima</span>
                <strong>${escapeHtml(ord.customerName)}</strong>
              </div>
              <div>
                <span>Nomor WhatsApp</span>
                <strong>${escapeHtml(ord.phone)}</strong>
              </div>
              <div>
                <span>Email</span>
                <strong>${escapeHtml(ord.email)}</strong>
              </div>
              <div>
                <span>Alamat Pengiriman</span>
                <strong>${escapeHtml(ord.address)}</strong>
              </div>
            </div>
          </section>

          <section class="panel-card order-success__card order-success__card--full">
            <h2>Ringkasan Belanja</h2>
            <div class="order-success__items">${itemRows}</div>

            <div class="order-success__totals">
              <div><span>Subtotal</span><strong class="tabular-nums">${formatRupiah(ord.subtotal)}</strong></div>
              ${ord.discount > 0 ? `<div class="order-success__discount"><span>Diskon ${ord.promoCode ? `(${escapeHtml(ord.promoCode)})` : ''}</span><strong class="tabular-nums">−${formatRupiah(ord.discount)}</strong></div>` : ''}
              <div><span>Ongkos Kirim</span><strong class="tabular-nums">${ord.shippingFee === 0 ? 'Gratis' : formatRupiah(ord.shippingFee)}</strong></div>
              <div class="order-success__grand-total">
                <strong>Total Pembayaran</strong>
                <strong class="tabular-nums">${formatRupiah(ord.total)}</strong>
              </div>
            </div>
          </section>
        </div>

        <div class="order-success__actions">
          <button type="button" class="btn btn-outline-neutral" id="order-back-home">Kembali ke Beranda</button>
          <button type="button" class="btn btn-sage" id="order-print">Cetak Ringkasan</button>
        </div>
      </div>
    `;

    container.querySelector('#order-back-home')?.addEventListener('click', () => {
      confirmedOrderPreview = null;
      store.setActiveView('home');
    });
    container.querySelector('#order-print')?.addEventListener('click', () => {
      window.print();
    });
    return;
  }

  const items = store.getCartItemsDetailed();
  if (items.length === 0) {
    container.innerHTML = `
      <div class="panel-card" style="max-width: 520px; margin: 0 auto; text-align: center; padding: 2.5rem;">
        <h1 class="font-display" style="font-size: 1.5rem; margin-bottom: 0.5rem;">Keranjang Belanja Kosong</h1>
        <p style="font-size: var(--text-sm); color: var(--color-text-muted); margin-bottom: 1.5rem;">
          Silakan pilih produk skincare favorit Anda terlebih dahulu sebelum melakukan checkout.
        </p>
        <div style="display: flex; gap: 0.75rem; justify-content: center; flex-wrap: wrap;">
          <button type="button" class="btn btn-primary" data-nav="catalog">Jelajahi Katalog Produk</button>
          <button type="button" class="btn btn-outline" data-nav="quiz">Cek Kebutuhan Kulitmu</button>
        </div>
      </div>
    `;
    return;
  }

  const selectedCourier = COURIERS.find((c) => c.id === selectedCourierId) || COURIERS[0];
  const pricing = store.calculatePricing(selectedCourier.fee);

  container.innerHTML = `
    <div style="margin-bottom: 1.5rem; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem;">
      <div>
        <span class="section-kicker section-kicker--sage">Transaksi Aman Terenkripsi</span>
        <h1 class="section-title" style="margin-top: 0.25rem;">Checkout Pesanan</h1>
      </div>
      <button type="button" class="btn btn-outline-neutral btn-sm" data-nav="catalog">
        ← Kembali Belanja
      </button>
    </div>

    <div class="checkout-grid">
      <form id="checkout-form" novalidate style="display: flex; flex-direction: column; gap: 1.5rem;">
        <div class="panel-card">
          <h2 class="font-display" style="font-size: 1.15rem; margin-bottom: 1rem;">1. Data Penerima &amp; Alamat Pengiriman</h2>
          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label" for="co-name">Nama Lengkap *</label>
              <input id="co-name" name="name" type="text" class="form-control" placeholder="Contoh: Clara Anindita" required />
              <span class="form-error hidden" data-error-for="name"></span>
            </div>
            <div class="form-group">
              <label class="form-label" for="co-phone">No. WhatsApp / HP *</label>
              <input id="co-phone" name="phone" type="tel" class="form-control" placeholder="0812-3456-7890" required />
              <span class="form-error hidden" data-error-for="phone"></span>
            </div>
            <div class="form-group">
              <label class="form-label" for="co-email">Email (untuk konfirmasi)</label>
              <input id="co-email" name="email" type="email" class="form-control" placeholder="nama@email.com" />
            </div>
            <div class="form-group">
              <label class="form-label" for="co-city">Kota / Kabupaten *</label>
              <input id="co-city" name="city" type="text" class="form-control" placeholder="Contoh: Jakarta Selatan" required />
              <span class="form-error hidden" data-error-for="city"></span>
            </div>
            <div class="form-group" style="grid-column: 1 / -1;">
              <label class="form-label" for="co-address">Alamat Lengkap *</label>
              <textarea id="co-address" name="address" class="form-control" placeholder="Nama jalan, nomor rumah, RT/RW, kecamatan, kode pos" required></textarea>
              <span class="form-error hidden" data-error-for="address"></span>
            </div>
          </div>
        </div>

        <div class="panel-card">
          <h2 class="font-display" style="font-size: 1.15rem; margin-bottom: 1rem;">2. Pilih Ekspedisi Pengiriman</h2>
          <div class="option-radio-list">
            ${COURIERS.map((c) => {
              const selected = c.id === selectedCourierId;
              const isFree = pricing.subtotal >= 150000 || PROMO_CODES[store.state.appliedPromoCode]?.freeShipping;
              return `
                <label class="option-radio-card ${selected ? 'is-selected' : ''}">
                  <span style="display: flex; align-items: center; gap: 0.7rem;">
                    <input type="radio" name="courier" value="${c.id}" ${selected ? 'checked' : ''} />
                    <span>
                      <strong style="display: block; font-size: var(--text-xs);">${escapeHtml(c.name)}</strong>
                      <span style="font-size: 0.72rem; color: var(--color-text_subtle);">Estimasi ${escapeHtml(c.eta)}</span>
                    </span>
                  </span>
                  <strong class="tabular-nums" style="font-size: var(--text-xs); color: ${isFree ? 'var(--color-secondary)' : 'var(--color-text-main)'};">
                    ${isFree ? 'Gratis' : formatRupiah(c.fee)}
                  </strong>
                </label>
              `;
            }).join('')}
          </div>
        </div>

        <div class="panel-card">
          <h2 class="font-display" style="font-size: 1.15rem; margin-bottom: 1rem;">3. Metode Pembayaran</h2>
          <div class="option-radio-list">
            ${PAYMENT_METHODS.map((pm) => {
              const selected = pm.id === selectedPaymentId;
              return `
                <label class="option-radio-card ${selected ? 'is-selected' : ''}">
                  <span style="display: flex; align-items: center; gap: 0.7rem;">
                    <input type="radio" name="payment" value="${pm.id}" ${selected ? 'checked' : ''} />
                    <strong style="font-size: var(--text-xs);">${escapeHtml(pm.label)}</strong>
                  </span>
                </label>
              `;
            }).join('')}
          </div>
        </div>
      </form>

      <aside class="panel-card" style="position: sticky; top: 96px;">
        <h2 class="font-display" style="font-size: 1.2rem; margin-bottom: 1rem;">Ringkasan Pesanan</h2>

        <div style="display: flex; flex-direction: column; gap: 0.75rem; padding-bottom: 1rem; border-bottom: 1px solid var(--color-border-subtle); margin-bottom: 1rem;">
          ${items
            .map(
              ({ product, qty, lineTotal }) => `
              <div style="display: flex; justify-content: space-between; gap: 0.75rem; font-size: var(--text-xs);">
                <div>
                  <strong style="display: block;">${escapeHtml(product.name)}</strong>
                  <span style="color: var(--color-text-subtle);">${qty} × ${formatRupiah(product.price)}</span>
                </div>
                <strong class="tabular-nums">${formatRupiah(lineTotal)}</strong>
              </div>
            `
            )
            .join('')}
        </div>

        <form id="checkout-promo-form" style="display: flex; gap: 0.5rem; margin-bottom: 1rem;">
          <input
            type="text"
            id="checkout-promo-input"
            class="form-control"
            style="min-height: 38px; font-size: var(--text-xs); text-transform: uppercase;"
            placeholder="Kode promo (KULITSEHAT)"
            value="${escapeHtml(store.state.appliedPromoCode)}"
          />
          <button type="submit" class="btn btn-outline-neutral btn-sm">Pakai</button>
        </form>

        <div style="display: flex; flex-direction: column; gap: 0.5rem; font-size: var(--text-xs); margin-bottom: 1.25rem;">
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--color-text-muted);">Subtotal Produk</span>
            <strong class="tabular-nums">${formatRupiah(pricing.subtotal)}</strong>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span style="color: var(--color-text-muted);">Ongkos Kirim (${escapeHtml(selectedCourier.name)})</span>
            <strong class="tabular-nums" style="color: var(--color-secondary);">
              ${pricing.shippingFee === 0 ? 'Gratis' : formatRupiah(pricing.shippingFee)}
            </strong>
          </div>
          ${
            pricing.discount > 0
              ? `
                <div style="display: flex; justify-content: space-between; color: var(--color-primary);">
                  <span>Potongan Promo (${escapeHtml(pricing.promoCode)})</span>
                  <strong class="tabular-nums">−${formatRupiah(pricing.discount)}</strong>
                </div>
              `
              : ''
          }
          <div style="display: flex; justify-content: space-between; padding-top: 0.75rem; border-top: 1px solid var(--color-border-subtle); font-size: var(--text-base);">
            <strong>Total Tagihan</strong>
            <strong class="tabular-nums" style="font-family: var(--font-display); font-size: 1.35rem; color: var(--color-primary);">
              ${formatRupiah(pricing.total)}
            </strong>
          </div>
        </div>

        <button type="submit" id="checkout-submit-btn" form="checkout-form" class="btn btn-primary btn-block">
          Konfirmasi &amp; Buat Pesanan (${formatRupiah(pricing.total)})
        </button>
      </aside>
    </div>
  `;

  container.querySelectorAll('input[name="courier"]').forEach((radio) => {
    radio.addEventListener('change', (e) => {
      selectedCourierId = e.target.value;
      renderCheckoutView({ container, store, showToast });
    });
  });

  container.querySelectorAll('input[name="payment"]').forEach((radio) => {
    radio.addEventListener('change', (e) => {
      selectedPaymentId = e.target.value;
      renderCheckoutView({ container, store, showToast });
    });
  });

  container.querySelector('#checkout-promo-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = container.querySelector('#checkout-promo-input').value;
    const res = store.applyPromoCode(val);
    showToast(res.message, res.ok ? 'success' : 'error');
  });

  const form = container.querySelector('#checkout-form');
  const submitBtn = container.querySelector('#checkout-submit-btn');

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = form.querySelector('[name="name"]').value.trim();
    const phone = form.querySelector('[name="phone"]').value.trim();
    const email = form.querySelector('[name="email"]').value.trim();
    const city = form.querySelector('[name="city"]').value.trim();
    const address = form.querySelector('[name="address"]').value.trim();

    const errors = {};
    if (name.length < 2) errors.name = 'Nama penerima minimal 2 karakter.';
    if (phone.replace(/\D/g, '').length < 9) errors.phone = 'Masukkan nomor HP/WhatsApp yang valid.';
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast('Format email tidak valid.', 'error');
      const emailInput = form.querySelector('[name="email"]');
      emailInput?.classList.add('is-invalid');
      emailInput?.focus();
      return;
    }
    if (city.length < 2) errors.city = 'Kota/Kabupaten wajib diisi.';
    if (address.length < 8) errors.address = 'Mohon lengkapi alamat pengiriman Anda.';

    form.querySelectorAll('[data-error-for]').forEach((el) => {
      const key = el.getAttribute('data-error-for');
      const input = form.querySelector(`[name="${key}"]`);
      if (errors[key]) {
        el.textContent = errors[key];
        el.classList.remove('hidden');
        input?.classList.add('is-invalid');
      } else {
        el.textContent = '';
        el.classList.add('hidden');
        input?.classList.remove('is-invalid');
      }
    });

    if (Object.keys(errors).length > 0) {
      showToast('Mohon lengkapi data pengiriman yang ditandai merah.', 'error');
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Menyimpan Pesanan...';
    }

    const paymentObj = PAYMENT_METHODS.find((p) => p.id === selectedPaymentId) || PAYMENT_METHODS[0];
    const result = await store.createOrder({
      customerName: name,
      phone,
      email: email || '-',
      address: `${address}, ${city}`,
      courierName: selectedCourier.name,
      paymentMethod: paymentObj.label,
      promoCode: pricing.promoCode,
      subtotal: pricing.subtotal,
      discount: pricing.discount,
      shippingFee: pricing.shippingFee,
      total: pricing.total,
    }, false);

    if (result.ok) {
      confirmedOrderPreview = result.order;
      renderCheckoutView({ container, store, showToast });
      showToast(`Pesanan ${result.order.id} berhasil dibuat!`, 'success');
      store.notify('order-created');
    } else {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = `Konfirmasi & Buat Pesanan (${formatRupiah(pricing.total)})`;
      }
      showToast(result.message, 'error');
    }
  });
};