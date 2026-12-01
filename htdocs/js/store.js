/* ==========================================================================
   CENTRALIZED STATE STORE & LOCALSTORAGE PERSISTENCE
   ========================================================================== */

import {
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  INITIAL_CONSULTATIONS,
  PROMO_CODES,
} from './data.js';

const STORAGE_KEYS = {
  PRODUCTS: 'skincareku_products_v1',
  CART: 'skincareku_cart_v2',
  ORDERS: 'skincareku_orders_v2',
  PROMO: 'skincareku_promo_v2',
  QUIZ: 'skincareku_quiz_v1',
  CONSULTATIONS: 'skincareku_consultations_v1',
};

const clone = (value) => {
  if (typeof structuredClone === 'function') return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
};

const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

const safeLoad = (key, fallback, validator = () => true) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return clone(fallback);
    const parsed = JSON.parse(raw);
    return validator(parsed) ? parsed : clone(fallback);
  } catch {
    return clone(fallback);
  }
};

const isArray = (value) => Array.isArray(value);

const safeSave = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Abaikan jika penyimpanan browser penuh atau mode privat membatasi localStorage
  }
};

const listeners = new Set();

const defaultCart = [];

const defaultQuizState = {
  stepIndex: 0,
  completed: false,
  answers: {
    skinType: 'combination',
    concern: 'kusam',
    targetGoal: 'brightening',
    texturePref: 'watery_gel',
    pregnancySafeOnly: false,
    clientName: '',
    sunExposure: 'sedang',
  },
};

export const store = {
  state: {
    activeView: 'home', // 'home' | 'catalog' | 'quiz' | 'consultation' | 'checkout' | 'admin'
    products: safeLoad(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS, (value) =>
      isArray(value) && value.every((item) => isRecord(item) && typeof item.id === 'string' && typeof item.name === 'string')
    ),
    cart: safeLoad(STORAGE_KEYS.CART, defaultCart, (value) =>
      isArray(value) && value.every((item) => isRecord(item) && typeof item.productId === 'string' && Number.isFinite(item.qty) && item.qty > 0)
    ),
    orders: safeLoad(STORAGE_KEYS.ORDERS, INITIAL_ORDERS, isArray),
    appliedPromoCode: safeLoad(STORAGE_KEYS.PROMO, '', (value) =>
      typeof value === 'string' && (value === '' || Object.prototype.hasOwnProperty.call(PROMO_CODES, value))
    ),
    quiz: safeLoad(STORAGE_KEYS.QUIZ, defaultQuizState, (value) =>
      isRecord(value) && isRecord(value.answers) && Number.isInteger(value.stepIndex)
    ),
    consultations: safeLoad(STORAGE_KEYS.CONSULTATIONS, INITIAL_CONSULTATIONS, isArray),
    catalogFilter: {
      category: 'all',
      concern: 'all',
      search: '',
      sort: 'featured',
    },
    isCartOpen: false,
    detailProductId: null,
  },

  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },

  notify(reason = 'update') {
    listeners.forEach((fn) => fn(this.state, reason));
  },

  setActiveView(view) {
    this.state.activeView = view;
    this.notify('navigation');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  setCatalogFilter(patch) {
    this.state.catalogFilter = { ...this.state.catalogFilter, ...patch };
    this.notify('catalog');
  },

  openCart() {
    this.state.isCartOpen = true;
    this.notify('cart-drawer');
  },

  closeCart() {
    this.state.isCartOpen = false;
    this.notify('cart-drawer');
  },

  openProductDetail(productId) {
    this.state.detailProductId = productId;
    this.notify('product-modal');
  },

  closeProductDetail() {
    this.state.detailProductId = null;
    this.notify('product-modal');
  },

  getProductById(productId) {
    return this.state.products.find((p) => p.id === productId) || null;
  },

  /* ---------------- CART ACTIONS ---------------- */
  getCartItemsDetailed() {
    return this.state.cart
      .map((entry) => {
        const product = this.getProductById(entry.productId);
        if (!product) return null;
        return {
          product,
          qty: entry.qty,
          lineTotal: product.price * entry.qty,
        };
      })
      .filter(Boolean);
  },

  getCartCount() {
    return this.state.cart.reduce((sum, item) => sum + item.qty, 0);
  },

  addToCart(productId, qty = 1) {
    const product = this.getProductById(productId);
    if (!product) return { ok: false, message: 'Produk tidak ditemukan.' };
    if (product.stock <= 0) {
      return { ok: false, message: `Stok "${product.name}" sedang habis.` };
    }

    const existing = this.state.cart.find((item) => item.productId === productId);
    const currentQty = existing ? existing.qty : 0;
    const nextQty = currentQty + qty;

    if (nextQty > product.stock) {
      return {
        ok: false,
        message: `Maksimal stok tersedia untuk "${product.name}" adalah ${product.stock} pcs.`,
      };
    }

    if (existing) {
      existing.qty = nextQty;
    } else {
      this.state.cart.push({ productId, qty });
    }

    safeSave(STORAGE_KEYS.CART, this.state.cart);
    this.notify('cart');
    return { ok: true, message: `"${product.name}" ditambahkan ke keranjang.` };
  },

  updateCartQty(productId, nextQty) {
    if (nextQty <= 0) {
      this.removeFromCart(productId);
      return { ok: true };
    }
    const product = this.getProductById(productId);
    if (!product) return { ok: false };

    const clampedQty = Math.min(nextQty, Math.max(1, product.stock));
    this.state.cart = this.state.cart.map((item) =>
      item.productId === productId ? { ...item, qty: clampedQty } : item
    );
    safeSave(STORAGE_KEYS.CART, this.state.cart);
    this.notify('cart');
    return { ok: true, clamped: nextQty > product.stock, maxStock: product.stock };
  },

  removeFromCart(productId) {
    this.state.cart = this.state.cart.filter((item) => item.productId !== productId);
    safeSave(STORAGE_KEYS.CART, this.state.cart);
    this.notify('cart');
  },

  clearCart() {
    this.state.cart = [];
    safeSave(STORAGE_KEYS.CART, this.state.cart);
    this.notify('cart');
  },

  applyPromoCode(rawCode) {
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code) {
      this.state.appliedPromoCode = '';
      safeSave(STORAGE_KEYS.PROMO, '');
      this.notify('cart');
      return { ok: true, message: 'Kode promo dihapus.' };
    }
    const promo = PROMO_CODES[code];
    if (!promo) {
      return { ok: false, message: 'Kode promo tidak valid. Coba KULITSEHAT, GLOW50, atau BEBASONGKIR.' };
    }
    const subtotal = this.getCartItemsDetailed().reduce((s, i) => s + i.lineTotal, 0);
    if (subtotal < promo.minSubtotal) {
      return {
        ok: false,
        message: `Kode ${code} membutuhkan minimal belanja Rp ${promo.minSubtotal.toLocaleString('id-ID')}.`,
      };
    }
    this.state.appliedPromoCode = code;
    safeSave(STORAGE_KEYS.PROMO, code);
    this.notify('cart');
    return { ok: true, message: `Kode promo ${code} berhasil diterapkan!` };
  },

  calculatePricing(courierFee = 15000) {
    const detailed = this.getCartItemsDetailed();
    const subtotal = detailed.reduce((s, i) => s + i.lineTotal, 0);
    const promo = this.state.appliedPromoCode ? PROMO_CODES[this.state.appliedPromoCode] : null;
    const promoEligible = promo && subtotal >= promo.minSubtotal;

    const freeShippingByMinSpend = subtotal >= 150000;
    const freeShippingByPromo = Boolean(promoEligible && promo.freeShipping);
    const effectiveShipping =
      detailed.length === 0 ? 0 : freeShippingByMinSpend || freeShippingByPromo ? 0 : courierFee;

    const discount = promoEligible ? promo.discount : 0;
    const total = Math.max(0, subtotal + effectiveShipping - discount);

    return {
      subtotal,
      shippingFee: effectiveShipping,
      discount,
      total,
      promoCode: promoEligible ? promo.code : '',
      freeShippingUnlocked: freeShippingByMinSpend || freeShippingByPromo,
    };
  },

  /* ---------------- ORDERS & CHECKOUT ---------------- */
  async createOrder(payload, notifyStore = true) {
    const detailed = this.getCartItemsDetailed();
    if (detailed.length === 0) {
      return { ok: false, message: 'Keranjang belanja masih kosong.' };
    }

    const now = new Date();
    const orderId = `SKC-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;
    const dateFmt = now.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
    const timeFmt = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';

    const newOrder = {
      id: orderId,
      createdAt: `${dateFmt}, ${timeFmt}`,
      customerName: payload.customerName,
      phone: payload.phone,
      email: payload.email,
      address: payload.address,
      courier: payload.courierName,
      paymentMethod: payload.paymentMethod,
      promoCode: payload.promoCode,
      subtotal: payload.subtotal,
      discount: payload.discount,
      shippingFee: payload.shippingFee,
      total: payload.total,
      status: payload.paymentMethod.includes('COD') ? 'Menunggu Pembayaran' : 'Perlu Dikirim',
      items: detailed.map((i) => ({
        id: i.product.id,
        name: i.product.name,
        price: i.product.price,
        qty: i.qty,
      })),
    };

    try {
      const resp = await fetch('./simpan_pesanan.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOrder),
      });
      const data = await resp.json();
      if (!resp.ok || !data.ok) {
        return { ok: false, message: data.message || 'Gagal menyimpan pesanan ke database.' };
      }
    } catch {
      return { ok: false, message: 'Koneksi ke server gagal saat menyimpan pesanan.' };
    }

    // Kurangi stok produk sesuai jumlah pembelian
    this.state.products = this.state.products.map((prod) => {
      const bought = detailed.find((i) => i.product.id === prod.id);
      if (!bought) return prod;
      return { ...prod, stock: Math.max(0, prod.stock - bought.qty) };
    });

    this.state.orders = [newOrder, ...this.state.orders];
    this.state.cart = [];

    safeSave(STORAGE_KEYS.PRODUCTS, this.state.products);
    safeSave(STORAGE_KEYS.ORDERS, this.state.orders);
    safeSave(STORAGE_KEYS.CART, this.state.cart);

    if (notifyStore) this.notify('order-created');
    return { ok: true, order: newOrder };
  },

  updateOrderStatus(orderId, newStatus) {
    this.state.orders = this.state.orders.map((ord) =>
      ord.id === orderId ? { ...ord, status: newStatus } : ord
    );
    safeSave(STORAGE_KEYS.ORDERS, this.state.orders);
    this.notify('admin');
  },

  /* ---------------- ADMIN PRODUCT MANAGEMENT ---------------- */
  async updateProductStockAndPrice(productId, { stock, price }) {
    const existing = this.getProductById(productId);
    const nextStock = Math.max(0, Number(stock) || 0);
    const nextPrice = Math.max(1000, Number(price) || existing?.price || 1000);

    this.state.products = this.state.products.map((prod) => {
      if (prod.id !== productId) return prod;
      return {
        ...prod,
        stock: nextStock,
        price: nextPrice,
      };
    });
    safeSave(STORAGE_KEYS.PRODUCTS, this.state.products);
    this.notify('products');

    try {
      await fetch('./kelola_produk.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update_stock_price',
          id: productId,
          price: nextPrice,
          stock: nextStock,
        }),
      });
    } catch {
      // Tetap pertahankan pembaruan lokal jika jaringan bermasalah
    }
  },

  async addProduct(productInput) {
    const id = `prod-${Date.now()}`;
    const newProduct = {
      id,
      sku: productInput.sku || `SKC-NEW-${Math.floor(10 + Math.random() * 89)}`,
      name: productInput.name,
      size: productInput.size || '30ml',
      category: productInput.category || 'serum',
      concernTags: [productInput.concernTag || 'kusam'],
      concernLabel: productInput.concernLabel || 'Perawatan Harian',
      skinType: productInput.skinType || 'Semua Jenis Kulit',
      activeIngredients: productInput.activeIngredients || 'Botanical Complex + Niacinamide',
      price: Number(productInput.price) || 99000,
      originalPrice: null,
      discountPercent: 0,
      stock: Math.max(0, Number(productInput.stock) || 10),
      bpomNo: productInput.bpomNo || 'BPOM NA18260100112',
      halalNo: 'Halal MUI Tersertifikasi',
      rating: 4.9,
      reviewsCount: 1,
      isFlashSale: false,
      amPm: productInput.amPm || 'Pagi & Malam',
      pregnancySafe: true,
      texture: 'watery_gel',
      image: '',
      benefitSummary:
        productInput.benefitSummary || 'Membantu menjaga kelembapan dan kesehatan skin barrier.',
      clinicalRationale: 'Formula botani seimbang yang dirancang untuk kulit iklim tropis.',
      usageGuide: 'Gunakan secara rutin pagi dan malam sesuai urutan skincare Anda.',
    };

    this.state.products = [newProduct, ...this.state.products];
    safeSave(STORAGE_KEYS.PRODUCTS, this.state.products);
    this.notify('products');

    try {
      await fetch('./kelola_produk.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add_product',
          product: newProduct,
        }),
      });
    } catch {
      // Tetap pertahankan produk baru secara lokal jika jaringan bermasalah
    }

    return newProduct;
  },

  /* ---------------- QUIZ & CONSULTATION ---------------- */
  saveQuizState(updater, silent = false) {
    this.state.quiz = typeof updater === 'function' ? updater(this.state.quiz) : updater;
    safeSave(STORAGE_KEYS.QUIZ, this.state.quiz);
    if (!silent) this.notify('quiz');
  },

  addConsultation(entry) {
    this.state.consultations = [entry, ...this.state.consultations];
    safeSave(STORAGE_KEYS.CONSULTATIONS, this.state.consultations);
    this.notify('consultation');
  },

  resetDemoData() {
    this.state.products = clone(INITIAL_PRODUCTS);
    this.state.orders = clone(INITIAL_ORDERS);
    this.state.cart = clone(defaultCart);
    this.state.quiz = clone(defaultQuizState);
    this.state.consultations = clone(INITIAL_CONSULTATIONS);
    this.state.appliedPromoCode = '';

    safeSave(STORAGE_KEYS.PRODUCTS, this.state.products);
    safeSave(STORAGE_KEYS.ORDERS, this.state.orders);
    safeSave(STORAGE_KEYS.CART, this.state.cart);
    safeSave(STORAGE_KEYS.QUIZ, this.state.quiz);
    safeSave(STORAGE_KEYS.CONSULTATIONS, this.state.consultations);
    safeSave(STORAGE_KEYS.PROMO, '');
    this.notify('reset');
  },
};