/* ==========================================================================
   PORTAL ADMIN SKINCAREKU — KELOLA PESANAN, STOK, HARGA & TAMBAH PRODUK
   ========================================================================== */

import { formatRupiah, escapeHtml, getProductFallbackSvg } from './data.js';

let isAuthenticated = false;
let activeAdminTab = 'orders'; // 'orders' | 'inventory' | 'add-product'
let orderStatusFilter = 'all';
let isFetchingOrders = false;
let lastFetchedOrdersKey = '';

const ORDER_STATUSES = [
  'Menunggu Pembayaran',
  'Perlu Dikirim',
  'Sedang Dikirim',
  'Selesai',
];

const syncOrdersFromDatabase = async (store, container, showToast) => {
  if (isFetchingOrders) return;
  isFetchingOrders = true;

  try {
    const res = await fetch('./get_pesanan.php', { cache: 'no-store' });
    if (!res.ok) return;
    const dbOrders = await res.json();
    if (!Array.isArray(dbOrders)) return;

    const nextKey = JSON.stringify(dbOrders);
    if (nextKey !== lastFetchedOrdersKey) {
      lastFetchedOrdersKey = nextKey;
      store.state.orders = dbOrders;
      try {
        localStorage.setItem('skincareku_orders_v2', nextKey);
      } catch {
        // Abaikan jika localStorage tidak tersedia
      }

      if (isAuthenticated && activeAdminTab === 'orders' && container) {
        renderAdminView({ container, store, showToast });
      }
    }
  } catch {
    // Jika gagal memuat dari server, pertahankan data pesanan yang ada di store
  } finally {
    isFetchingOrders = false;
  }
};

const renderLoginScreen = (container, store, showToast) => {
  container.innerHTML = `
    <div class="admin-login-box">
      <div style="text-align: center; margin-bottom: 1.5rem;">
        <span class="section-kicker section-kicker--sage">Manajemen Operasional &amp; Inventori</span>
        <h1 class="font-display" style="font-size: 1.6rem; font-weight: 700; margin-top: 0.35rem;">
          Login Portal Admin Skincareku
        </h1>
        <p style="font-size: var(--text-xs); color: var(--color-text-muted); margin-top: 0.4rem;">
          Kelola pesanan pelanggan, pembaruan stok dan harga produk, serta penambahan katalog baru.
        </p>
      </div>

      <form id="admin-login-form" style="display: flex; flex-direction: column; gap: 1rem;">
        <div class="form-group">
          <label class="form-label" for="admin-username">Username Admin</label>
          <input
            id="admin-username"
            name="username"
            type="text"
            class="form-control"
            placeholder="admin"
            autocomplete="username"
            required
          />
        </div>

        <div class="form-group">
          <label class="form-label" for="admin-password">Password</label>
          <input
            id="admin-password"
            name="password"
            type="password"
            class="form-control"
            placeholder="••••••••"
            autocomplete="current-password"
            required
          />
        </div>

        <button type="submit" class="btn btn-primary btn-block">
          Masuk ke Dashboard Admin →
        </button>
      </form>

      <div class="admin-hint-box">
        <strong>Kredensial Demo:</strong> Username: <code>admin</code> · Password: <code>admin123</code>
      </div>
    </div>
  `;

  container.querySelector('#admin-login-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const u = container.querySelector('#admin-username').value.trim();
    const p = container.querySelector('#admin-password').value;

    if (u === 'admin' && p === 'admin123') {
      isAuthenticated = true;
      showToast('Selamat datang di Portal Admin Skincareku!', 'success');
      renderAdminView({ container, store, showToast });
      syncOrdersFromDatabase(store, container, showToast);
    } else {
      showToast('Username atau password salah. Gunakan admin / admin123.', 'error');
    }
  });
};

export const renderAdminView = ({ container, store, showToast }) => {
  if (!isAuthenticated) {
    renderLoginScreen(container, store, showToast);
    return;
  }

  if (activeAdminTab === 'orders' && !isFetchingOrders && lastFetchedOrdersKey === '') {
    syncOrdersFromDatabase(store, container, showToast);
  }

  const { products, orders } = store.state;
  const totalRevenue = orders
    .filter((o) => o.status !== 'Dibatalkan')
    .reduce((sum, o) => sum + (Number(o.total) || 0), 0);
  const needShippingCount = orders.filter((o) => o.status === 'Perlu Dikirim').length;
  const lowStockCount = products.filter((p) => p.stock <= 10).length;

  const filteredOrders =
    orderStatusFilter === 'all'
      ? orders
      : orders.filter((o) => o.status === orderStatusFilter);

  container.innerHTML = `
    <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem; margin-bottom: 1.5rem;">
      <div>
        <span class="section-kicker section-kicker--sage">Panel Kontrol Bisnis</span>
        <h1 class="section-title" style="margin-top: 0.2rem;">Portal Admin Skincareku</h1>
      </div>

      <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
        <button
          type="button"
          class="btn btn-sm ${activeAdminTab === 'orders' ? 'btn-primary' : 'btn-outline-neutral'}"
          data-admin-tab="orders"
        >
          Daftar Pesanan (${orders.length})
        </button>
        <button
          type="button"
          class="btn btn-sm ${activeAdminTab === 'inventory' ? 'btn-primary' : 'btn-outline-neutral'}"
          data-admin-tab="inventory"
        >
          Stok &amp; Harga (${products.length})
        </button>
        <button
          type="button"
          class="btn btn-sm ${activeAdminTab === 'add-product' ? 'btn-sage' : 'btn-outline-neutral'}"
          data-admin-tab="add-product"
        >
          + Tambah Produk Baru
        </button>
        <button type="button" class="btn btn-outline-neutral btn-sm" id="admin-logout-btn">
          Keluar
        </button>
      </div>
    </div>

    <!-- KPI Summary Cards -->
    <div class="admin-kpi-grid" style="margin-bottom: 1.75rem;">
      <div class="panel-card">
        <p style="font-size: var(--text-xs); color: var(--color-text-subtle);">Total Pendapatan Pesanan</p>
        <p class="font-display tabular-nums" style="font-size: 1.5rem; font-weight: 700; color: var(--color-primary); margin-top: 0.25rem;">
          ${formatRupiah(totalRevenue)}
        </p>
      </div>
      <div class="panel-card">
        <p style="font-size: var(--text-xs); color: var(--color-text-subtle);">Perlu Dikirim</p>
        <p class="font-display tabular-nums" style="font-size: 1.5rem; font-weight: 700; color: var(--color-secondary); margin-top: 0.25rem;">
          ${needShippingCount} Pesanan
        </p>
      </div>
      <div class="panel-card">
        <p style="font-size: var(--text-xs); color: var(--color-text-subtle);">Total SKU Produk</p>
        <p class="font-display tabular-nums" style="font-size: 1.5rem; font-weight: 700; margin-top: 0.25rem;">
          ${products.length} Produk
        </p>
      </div>
      <div class="panel-card">
        <p style="font-size: var(--text-xs); color: var(--color-text-subtle);">Stok Menipis (&le; 10 pcs)</p>
        <p class="font-display tabular-nums" style="font-size: 1.5rem; font-weight: 700; color: ${lowStockCount > 0 ? 'var(--color-danger)' : 'var(--color-secondary)'}; margin-top: 0.25rem;">
          ${lowStockCount} SKU
        </p>
      </div>
    </div>

    ${
      activeAdminTab === 'orders'
        ? `
          <div class="panel-card">
            <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.75rem; margin-bottom: 1.25rem;">
              <h2 class="font-display" style="font-size: 1.2rem;">Daftar Pesanan Masuk</h2>
              <div style="display: flex; flex-wrap: wrap; gap: 0.4rem;">
                ${['all', ...ORDER_STATUSES]
                  .map(
                    (st) => `
                    <button
                      type="button"
                      class="btn btn-sm ${orderStatusFilter === st ? 'btn-sage' : 'btn-outline-neutral'}"
                      data-order-filter="${escapeHtml(st)}"
                    >
                      ${st === 'all' ? 'Semua' : escapeHtml(st)}
                    </button>
                  `
                  )
                  .join('')}
              </div>
            </div>

            ${
              filteredOrders.length === 0
                ? `<p style="font-size: var(--text-sm); color: var(--color-text-muted); padding: 1.5rem 0;">Belum ada pesanan pada filter status ini.</p>`
                : `
                  <div class="table-responsive">
                    <table class="data-table">
                      <thead>
                        <tr>
                          <th>ID Pesanan</th>
                          <th>Pelanggan &amp; Pengiriman</th>
                          <th>Item Produk</th>
                          <th>Total</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${filteredOrders
                          .map(
                            (ord) => `
                            <tr>
                              <td>
                                <strong class="tabular-nums" style="display: block; font-size: var(--text-xs);">${escapeHtml(ord.id)}</strong>
                                <span style="font-size: 0.7rem; color: var(--color-text-subtle);">${escapeHtml(ord.createdAt)}</span>
                              </td>
                              <td style="font-size: var(--text-xs);">
                                <strong>${escapeHtml(ord.customerName)}</strong> · ${escapeHtml(ord.phone)}
                                <div style="color: var(--color-text-subtle); margin-top: 0.15rem;">${escapeHtml(ord.address)}</div>
                                <div style="color: var(--color-secondary); margin-top: 0.15rem;">${escapeHtml(ord.courier)} · ${escapeHtml(ord.paymentMethod)}</div>
                              </td>
                              <td style="font-size: var(--text-xs);">
                                ${(ord.items || [])
                                  .map(
                                    (it) =>
                                      `<div>• ${escapeHtml(it.name)} <strong>(×${it.qty})</strong></div>`
                                  )
                                  .join('')}
                              </td>
                              <td class="tabular-nums" style="font-size: var(--text-xs); font-weight: 700; color: var(--color-primary);">
                                ${formatRupiah(ord.total)}
                              </td>
                              <td>
                                <select
                                  class="form-control"
                                  style="min-height: 36px; font-size: var(--text-xs); min-width: 170px;"
                                  data-order-status-select="${escapeHtml(ord.id)}"
                                  aria-label="Status pesanan ${escapeHtml(ord.id)}"
                                >
                                  ${ORDER_STATUSES.map(
                                    (st) =>
                                      `<option value="${escapeHtml(st)}" ${ord.status === st ? 'selected' : ''}>${escapeHtml(st)}</option>`
                                  ).join('')}
                                </select>
                              </td>
                            </tr>
                          `
                          )
                          .join('')}
                      </tbody>
                    </table>
                  </div>
                `
            }
          </div>
        `
        : ''
    }

    ${
      activeAdminTab === 'inventory'
        ? `
          <div class="panel-card">
            <h2 class="font-display" style="font-size: 1.2rem; margin-bottom: 1rem;">Kelola Stok &amp; Harga Produk</h2>
            <div class="table-responsive">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Produk</th>
                    <th>Kategori &amp; BPOM</th>
                    <th>Harga (Rp)</th>
                    <th>Stok (pcs)</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  ${products
                    .map((p) => {
                      const fallback = getProductFallbackSvg(p.category, p.name);
                      return `
                        <tr>
                          <td>
                            <div style="display: flex; align-items: center; gap: 0.65rem;">
                              <img
                                src="${escapeHtml(p.image || fallback)}"
                                alt="${escapeHtml(p.name)}"
                                style="width: 44px; height: 44px; object-fit: cover; border-radius: var(--radius-sm); flex-shrink: 0;"
                                onerror="this.onerror=null;this.src='${fallback}';"
                              />
                              <div>
                                <strong style="display: block; font-size: var(--text-xs);">${escapeHtml(p.name)}</strong>
                                <span style="font-size: 0.7rem; color: var(--color-text-subtle);">${escapeHtml(p.sku)} · ${escapeHtml(p.size)}</span>
                              </div>
                            </div>
                          </td>
                          <td style="font-size: var(--text-xs); color: var(--color-text-muted);">
                            <div>${escapeHtml(p.category)}</div>
                            <div style="font-size: 0.7rem; color: var(--color-text-subtle);">${escapeHtml(p.bpomNo)}</div>
                          </td>
                          <td>
                            <input
                              type="number"
                              min="1000"
                              step="1000"
                              class="form-control tabular-nums"
                              style="min-height: 36px; width: 130px; font-size: var(--text-xs);"
                              data-inv-price="${escapeHtml(p.id)}"
                              value="${p.price}"
                              aria-label="Harga ${escapeHtml(p.name)}"
                            />
                          </td>
                          <td>
                            <input
                              type="number"
                              min="0"
                              step="1"
                              class="form-control tabular-nums"
                              style="min-height: 36px; width: 90px; font-size: var(--text-xs);"
                              data-inv-stock="${escapeHtml(p.id)}"
                              value="${p.stock}"
                              aria-label="Stok ${escapeHtml(p.name)}"
                            />
                          </td>
                          <td>
                            <button
                              type="button"
                              class="btn btn-sage btn-sm"
                              data-save-inv="${escapeHtml(p.id)}"
                            >
                              Simpan
                            </button>
                          </td>
                        </tr>
                      `;
                    })
                    .join('')}
                </tbody>
              </table>
            </div>
          </div>
        `
        : ''
    }

    ${
      activeAdminTab === 'add-product'
        ? `
          <div class="panel-card" style="max-width: 760px;">
            <h2 class="font-display" style="font-size: 1.25rem; margin-bottom: 0.35rem;">Tambah Produk Skincare Baru</h2>
            <p style="font-size: var(--text-xs); color: var(--color-text-muted); margin-bottom: 1.25rem;">
              Produk baru akan langsung tampil pada katalog utama dan dapat direkomendasikan pada fitur Cek Kebutuhan Kulitmu.
            </p>

            <form id="admin-add-product-form" style="display: flex; flex-direction: column; gap: 1rem;">
              <div class="form-grid-2">
                <div class="form-group">
                  <label class="form-label" for="np-name">Nama Produk *</label>
                  <input id="np-name" name="name" type="text" class="form-control" placeholder="Contoh: Centella Cica Soothing Essence" required />
                </div>
                <div class="form-group">
                  <label class="form-label" for="np-sku">Kode SKU</label>
                  <input id="np-sku" name="sku" type="text" class="form-control" placeholder="SKC-ESS-09" />
                </div>
                <div class="form-group">
                  <label class="form-label" for="np-category">Kategori</label>
                  <select id="np-category" name="category" class="form-control">
                    <option value="serum">Serum &amp; Essence</option>
                    <option value="moisturizer">Moisturizer &amp; Krim</option>
                    <option value="sunscreen">Sunscreen</option>
                    <option value="cleanser">Cleanser</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label" for="np-concern">Fokus Masalah Kulit</label>
                  <select id="np-concern" name="concernTag" class="form-control">
                    <option value="kusam">Kusam &amp; Flek Hitam</option>
                    <option value="jerawat">Jerawat &amp; Pori</option>
                    <option value="barrier">Barrier &amp; Hidrasi</option>
                    <option value="sensitif">Kulit Sensitif</option>
                    <option value="aging">Anti-Aging</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label" for="np-price">Harga (Rp) *</label>
                  <input id="np-price" name="price" type="number" min="1000" step="1000" class="form-control" placeholder="115000" required />
                </div>
                <div class="form-group">
                  <label class="form-label" for="np-stock">Stok Awal (pcs) *</label>
                  <input id="np-stock" name="stock" type="number" min="0" step="1" class="form-control" placeholder="25" required />
                </div>
                <div class="form-group">
                  <label class="form-label" for="np-size">Ukuran Kemasan</label>
                  <input id="np-size" name="size" type="text" class="form-control" placeholder="50ml" />
                </div>
                <div class="form-group">
                  <label class="form-label" for="np-bpom">Nomor BPOM</label>
                  <input id="np-bpom" name="bpomNo" type="text" class="form-control" placeholder="BPOM NA18260100450" />
                </div>
              </div>

              <div class="form-group">
                <label class="form-label" for="np-ingredients">Kandungan Bahan Aktif Utama</label>
                <input id="np-ingredients" name="activeIngredients" type="text" class="form-control" placeholder="85% Centella Asiatica Extract + Panthenol B5" />
              </div>

              <div class="form-group">
                <label class="form-label" for="np-benefit">Ringkasan Manfaat Produk *</label>
                <textarea id="np-benefit" name="benefitSummary" class="form-control" placeholder="Jelaskan manfaat utama produk bagi kondisi kulit pengguna..." required></textarea>
              </div>

              <div style="display: flex; justify-content: flex-end; gap: 0.75rem;">
                <button type="submit" class="btn btn-primary">
                  Simpan Produk ke Katalog
                </button>
              </div>
            </form>
          </div>
        `
        : ''
    }
  `;

  container.querySelectorAll('[data-admin-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeAdminTab = btn.getAttribute('data-admin-tab');
      renderAdminView({ container, store, showToast });
      if (activeAdminTab === 'orders') {
        syncOrdersFromDatabase(store, container, showToast);
      }
    });
  });

  container.querySelector('#admin-logout-btn')?.addEventListener('click', () => {
    isAuthenticated = false;
    lastFetchedOrdersKey = '';
    showToast('Anda telah keluar dari Portal Admin.', 'success');
    renderAdminView({ container, store, showToast });
  });

  container.querySelectorAll('[data-order-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      orderStatusFilter = btn.getAttribute('data-order-filter');
      renderAdminView({ container, store, showToast });
    });
  });

  container.querySelectorAll('[data-order-status-select]').forEach((sel) => {
    sel.addEventListener('change', (e) => {
      const orderId = sel.getAttribute('data-order-status-select');
      store.updateOrderStatus(orderId, e.target.value);
      showToast(`Status pesanan ${orderId} diperbarui menjadi "${e.target.value}".`, 'success');
    });
  });

  container.querySelectorAll('[data-save-inv]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const prodId = btn.getAttribute('data-save-inv');
      const priceInput = container.querySelector(`[data-inv-price="${prodId}"]`);
      const stockInput = container.querySelector(`[data-inv-stock="${prodId}"]`);
      const nextPrice = Number(priceInput?.value);
      const nextStock = Number(stockInput?.value);

      store.updateProductStockAndPrice(prodId, { price: nextPrice, stock: nextStock });
      showToast('Harga dan stok produk berhasil diperbarui!', 'success');
    });
  });

  container.querySelector('#admin-add-product-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const name = form.querySelector('[name="name"]').value.trim();
    const price = Number(form.querySelector('[name="price"]').value);
    const stock = Number(form.querySelector('[name="stock"]').value);
    const benefitSummary = form.querySelector('[name="benefitSummary"]').value.trim();

    if (!name || !benefitSummary || Number.isNaN(price) || price < 1000) {
      showToast('Mohon lengkapi nama produk, harga valid, dan ringkasan manfaat.', 'error');
      return;
    }

    const concernTag = form.querySelector('[name="concernTag"]').value;
    const concernMap = {
      kusam: 'Kusam & Flek Hitam',
      jerawat: 'Jerawat & Pori',
      barrier: 'Barrier & Hidrasi',
      sensitif: 'Kulit Sensitif',
      aging: 'Anti-Aging',
    };

    const created = store.addProduct({
      name,
      sku: form.querySelector('[name="sku"]').value.trim() || undefined,
      category: form.querySelector('[name="category"]').value,
      concernTag,
      concernLabel: concernMap[concernTag] || 'Perawatan Harian',
      price,
      stock: Number.isNaN(stock) ? 0 : stock,
      size: form.querySelector('[name="size"]').value.trim() || '30ml',
      bpomNo: form.querySelector('[name="bpomNo"]').value.trim() || 'BPOM NA18260100112',
      activeIngredients:
        form.querySelector('[name="activeIngredients"]').value.trim() ||
        'Botanical Extract + Niacinamide',
      benefitSummary,
    });

    showToast(`Produk "${created.name}" berhasil ditambahkan ke katalog!`, 'success');
    activeAdminTab = 'inventory';
    renderAdminView({ container, store, showToast });
  });
};