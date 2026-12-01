/* ==========================================================================
   DATA KATALOG, KUIS KULIT, PAKET BUNDLE, ULASAN & CONTOH PESANAN
   ========================================================================== */

export const formatRupiah = (amount) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })
    .format(num)
    .replace('Rp', 'Rp ');
};

export const escapeHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const getProductFallbackSvg = (category = 'serum', title = 'Skincareku') => {
  const palette = {
    serum: { bg: '#f7edf1', accent: '#9d3c5e', bottle: '#e27396' },
    moisturizer: { bg: '#edf5f2', accent: '#3f665c', bottle: '#8ab9ab' },
    sunscreen: { bg: '#fdf3e7', accent: '#9a5b13', bottle: '#eab676' },
    cleanser: { bg: '#eef4f0', accent: '#43664d', bottle: '#7a9f82' },
  }[category] || { bg: '#f7edf1', accent: '#9d3c5e', bottle: '#e27396' };

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 480 480">
      <rect width="480" height="480" fill="${palette.bg}" />
      <circle cx="240" cy="230" r="145" fill="#ffffff" opacity="0.72" />
      <rect x="195" y="128" width="90" height="32" rx="8" fill="${palette.accent}" />
      <rect x="172" y="160" width="136" height="196" rx="22" fill="#ffffff" stroke="${palette.accent}" stroke-width="4" />
      <rect x="190" y="205" width="100" height="96" rx="10" fill="${palette.bottle}" opacity="0.22" />
      <text x="240" y="248" text-anchor="middle" font-family="Georgia, serif" font-size="18" font-weight="bold" fill="${palette.accent}">SKINCAREKU</text>
      <text x="240" y="274" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#544246">${escapeHtml(category.toUpperCase())}</text>
      <text x="240" y="405" text-anchor="middle" font-family="sans-serif" font-size="13" fill="#544246">${escapeHtml(title.slice(0, 32))}</text>
    </svg>
  `.trim();

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

export const PROMO_CODES = {
  KULITSEHAT: {
    code: 'KULITSEHAT',
    label: 'Diskon Rp 20.000 (Min. belanja Rp 100.000)',
    discount: 20000,
    minSubtotal: 100000,
    freeShipping: false,
  },
  GLOW50: {
    code: 'GLOW50',
    label: 'Diskon Rp 50.000 (Min. belanja Rp 250.000)',
    discount: 50000,
    minSubtotal: 250000,
    freeShipping: false,
  },
  BEBASONGKIR: {
    code: 'BEBASONGKIR',
    label: 'Gratis Ongkos Kirim hingga Rp 20.000',
    discount: 0,
    minSubtotal: 0,
    freeShipping: true,
  },
};

export const INITIAL_PRODUCTS = [
  {
    id: 'prod-1',
    sku: 'SKC-SRM-01',
    name: 'Radiance Revival Niacinamide 10% Serum',
    size: '30ml',
    category: 'serum',
    concernTags: ['kusam', 'barrier'],
    concernLabel: 'Kusam & Flek Hitam',
    skinType: 'Berminyak, Kombinasi, Normal',
    activeIngredients: '10% Niacinamide + Ceramide Complex + Alpha Arbutin',
    price: 129000,
    originalPrice: 159000,
    discountPercent: 19,
    stock: 28,
    bpomNo: 'BPOM NA18211902231',
    halalNo: 'Halal MUI LPPOM-00150098',
    rating: 4.9,
    reviewsCount: 1240,
    isFlashSale: true,
    flashStockLeft: 8,
    flashProgress: 86,
    amPm: 'Pagi & Malam',
    pregnancySafe: false,
    texture: 'watery_gel',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCGyIX_OzxEFV4Rx67Nh5rrNpVZ5pePdXVl3EfVzsv9IaCdE_ReThaL8o_Y4BGQTFxI-CtP-_tquigOdBpLZgG36QmlZ6qLV6SYkncH3zYK1qykfI07Ci99X7BNQlQIvYfVVioLSSD1EKIszkns8GUD7-oAQdMfVY66Jq4USsg78wqstxuLFaNiJ3Lrsz70twNHcSXghs62rMOI2H0VyEcy9eXmd5AfnF_Ne5hybDfe3v-AcZj4O0Oa',
    benefitSummary:
      'Mencerahkan noda hitam bekas jerawat, meratakan warna kulit, dan menyamarkan tampilan pori dalam 14 hari.',
    clinicalRationale:
      'Menghambat transfer melanosit secara terukur untuk memudarkan noda PIH tanpa sensasi perih.',
    usageGuide:
      'Teteskan 2–3 tetes pada wajah bersih setelah toner, tepuk perlahan hingga meresap sebelum pelembap.',
  },
  {
    id: 'prod-2',
    sku: 'SKC-MST-02',
    name: 'Ceramide 5X Barrier Recovery Gel',
    size: '50g',
    category: 'moisturizer',
    concernTags: ['barrier', 'sensitif'],
    concernLabel: 'Barrier Rusak & Kemerahan',
    skinType: 'Sensitif, Kering, Kombinasi',
    activeIngredients: '5X Ceramide + Centella Asiatica + Marine Algae',
    price: 118000,
    originalPrice: 158000,
    discountPercent: 25,
    stock: 19,
    bpomNo: 'BPOM NA18220108342',
    halalNo: 'Halal MUI LPPOM-00150102',
    rating: 5.0,
    reviewsCount: 890,
    isFlashSale: true,
    flashStockLeft: 6,
    flashProgress: 90,
    amPm: 'Pagi & Malam',
    pregnancySafe: true,
    texture: 'watery_gel',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBuC7nz6lI3qRn5HpuVvTCQaT3uL5ut6A1ltKjF8sepK1QNtxiJZzVDL6IDLr3JGA8gM3wzywzgI5gVTjBAjyYAuKYK3ZzQ-5z83tyVeI79ZkvCt6YGcEwIhFPeHwxt8o67hYHBrj20hca-TqLKHrIJi4-UqKM14ub3ZadnS6FtXTqxcmJg2xB6kB4BjSiGu_objjrGHCr1DwXkIZt2BqqeYnCYhKxqSTSdFVad1sTWr7C585aBo3cW',
    benefitSummary:
      'Mengunci kelembapan hingga 48 jam, meredakan kemerahan, dan memulihkan skin barrier yang terkelupas.',
    clinicalRationale:
      'Komposisi ceramide bio-identik mengisi kembali celah lipid epidermis yang melemah akibat iritasi.',
    usageGuide:
      'Oleskan merata seukuran dua biji jagung pada wajah dan leher setiap pagi dan malam hari.',
  },
  {
    id: 'prod-3',
    sku: 'SKC-SUN-03',
    name: 'Watery UV Hybrid Sunscreen SPF 50+ PA++++',
    size: '40ml',
    category: 'sunscreen',
    concernTags: ['kusam', 'barrier'],
    concernLabel: 'Proteksi UV & Cegah Kusam',
    skinType: 'Semua Jenis Kulit, Berminyak, Sensitif',
    activeIngredients: 'Hybrid UV Filters + Hyaluronic Acid + Centella Asiatica',
    price: 92000,
    originalPrice: 115000,
    discountPercent: 20,
    stock: 42,
    bpomNo: 'BPOM NA18221700419',
    halalNo: 'Halal MUI LPPOM-00150114',
    rating: 4.9,
    reviewsCount: 2400,
    isFlashSale: true,
    flashStockLeft: 14,
    flashProgress: 72,
    amPm: 'Pagi Hari',
    pregnancySafe: true,
    texture: 'watery_gel',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuD3xsYDHKjHHjPwqPPneZYfO794wrpytPh5Q_29mCk9sXT3fVnMtDtlOtk9lAv-w5iLSrvJPX4dpX882WHGTcxK4RhjmJJUhpnrW7eVsgMvYsJHo3GRmyKj421iYcYpZvAfd-4TQ3xmqbjH3r0FNEwKBgJkhdQ7Q53JMsfdDAJ8mFVRWlHoMNOaKeil9M0zlh6I57_0SpXfwsoC4pD5iFH8MJZgcb-0o18gpXvGcZQxsRpNJOOxV-ep',
    benefitSummary:
      'Tabir surya berbasis air yang cepat meresap tanpa whitecast, bebas lengket, dan wudhu-friendly.',
    clinicalRationale:
      'Mencegah hiperpigmentasi akibat paparan UVA/UVB dan menjaga hidrasi di iklim tropis lembap.',
    usageGuide:
      'Gunakan sebanyak dua ruas jari pada tahap akhir skincare pagi, 15 menit sebelum beraktivitas.',
  },
  {
    id: 'prod-4',
    sku: 'SKC-SRM-04',
    name: 'Salicylic Acid 2% BHA Clarifying Serum',
    size: '30ml',
    category: 'serum',
    concernTags: ['jerawat'],
    concernLabel: 'Jerawat & Pori Tersumbat',
    skinType: 'Berminyak, Berjerawat, Kombinasi',
    activeIngredients: '2% Encapsulated Salicylic Acid + Tea Tree Hydrosol + Zinc PCA',
    price: 104000,
    originalPrice: 149000,
    discountPercent: 30,
    stock: 12,
    bpomNo: 'BPOM NA18210103491',
    halalNo: 'Halal MUI LPPOM-00150076',
    rating: 4.8,
    reviewsCount: 940,
    isFlashSale: true,
    flashStockLeft: 5,
    flashProgress: 93,
    amPm: 'Malam Hari',
    pregnancySafe: false,
    texture: 'watery_gel',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAc9d9ZfgwPDgGapfRb6z8Nm5FoWDk_0zj7s3Cd6Lb2eJUzAYdaeziT2TCaWWjT9kk2dfzljg1soBLV3qB8mK5i9krf_Y-VUJnLSQoubildDZ7dmVPbGrG4VFGIjCoNoS2GcxPrHhLeKeyHyD-nLvl65gi0F4v9xsfeSh9hjIjaZyV6pU0uRxqJ-oFEfg541JE9imZvu4GCv1loy-COYHhg1_UuFIzD7MV-IRWl3amu39jds3FVGhd1',
    benefitSummary:
      'Membersihkan komedo, mengontrol sebum berlebih, dan meredakan jerawat aktif dengan pelepasan lembut.',
    clinicalRationale:
      'Teknologi enkapsulasi time-release menembus pori tanpa membuat permukaan kulit kering mengelupas.',
    usageGuide:
      'Gunakan 3–4 malam per minggu pada area berjerawat atau T-Zone sebelum pelembap.',
  },
  {
    id: 'prod-5',
    sku: 'SKC-MST-05',
    name: 'Bakuchiol & Peptide Firming Night Cream',
    size: '50ml',
    category: 'moisturizer',
    concernTags: ['aging', 'barrier'],
    concernLabel: 'Garis Halus & Elastisitas',
    skinType: 'Normal, Kering, Sensitif',
    activeIngredients: '1% Bakuchiol + Multi-Peptide Complex + Botanical Squalane',
    price: 135000,
    originalPrice: 175000,
    discountPercent: 23,
    stock: 16,
    bpomNo: 'BPOM NA18222000301',
    halalNo: 'Halal MUI LPPOM-00150129',
    rating: 4.9,
    reviewsCount: 620,
    isFlashSale: false,
    amPm: 'Malam Hari',
    pregnancySafe: true,
    texture: 'rich_cream',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuBlunNNOp_pgt9JmOA6ZlzrZDWfLN5sipOeUGZABIrgD1XoFjCJn3dN7LkmO72CBvh_FwicdB2GCvQaLe0b4OPZ13iOyTllwpSJWAr9z99n0Oua0LOQ51uBB-ukERzfL3lkJbuSibNjoEB7wZFvEc1bqDo7Ru9qCiUQJEF-JEOz7BCT9hGjIsn2CZZyej_lk3jKGEQpPA4xLu5pVENWl2nxIX2aUfGNV7pYnSRjSYqmKmpur23CwOo4',
    benefitSummary:
      'Alternatif retinol botani yang aman untuk ibu hamil & menyusui, membantu mengencangkan dan menyamarkan garis halus.',
    clinicalRationale:
      'Bakuchiol menstimulasi sintesis kolagen tipe I, III, dan IV tanpa risiko iritasi retinoid.',
    usageGuide:
      'Aplikasikan sebagai krim malam penutup setelah serum untuk menjaga kekenyalan kulit saat tidur.',
  },
  {
    id: 'prod-6',
    sku: 'SKC-SUN-06',
    name: 'Cica Calming Mineral Sunscreen SPF 50+ PA++++',
    size: '40ml',
    category: 'sunscreen',
    concernTags: ['sensitif', 'jerawat'],
    concernLabel: 'Sensitif & Kemerahan',
    skinType: 'Sensitif, Berjerawat, Berminyak',
    activeIngredients: '100% Non-Nano Zinc Oxide + Madecassoside + Heartleaf',
    price: 98000,
    originalPrice: 125000,
    discountPercent: 21,
    stock: 24,
    bpomNo: 'BPOM NA18221700582',
    halalNo: 'Halal MUI LPPOM-00150135',
    rating: 4.9,
    reviewsCount: 1420,
    isFlashSale: false,
    amPm: 'Pagi Hari',
    pregnancySafe: true,
    texture: 'watery_gel',
    image:
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80',
    benefitSummary:
      'Physical sunscreen non-nano yang menenangkan kulit reaktif, kemerahan, dan aman untuk kulit rentan jerawat.',
    clinicalRationale:
      'Filter mineral murni memantulkan sinar UV di permukaan tanpa memicu panas pada kulit sensitif.',
    usageGuide:
      'Kocok ringan lalu ratakan di wajah sebelum paparan sinar matahari; ulangi tiap 3–4 jam bila di luar ruangan.',
  },
  {
    id: 'prod-7',
    sku: 'SKC-CLN-07',
    name: 'Mugwort Amino Gentle Gel Cleanser',
    size: '100ml',
    category: 'cleanser',
    concernTags: ['sensitif', 'jerawat', 'barrier'],
    concernLabel: 'Sensitif & Barrier Aman',
    skinType: 'Semua Jenis Kulit, Sensitif, Berjerawat',
    activeIngredients: 'Amino Acid Surfactant + Korean Mugwort + Panthenol B5',
    price: 79000,
    originalPrice: 95000,
    discountPercent: 17,
    stock: 35,
    bpomNo: 'BPOM NA18231201104',
    halalNo: 'Halal MUI LPPOM-00150144',
    rating: 4.9,
    reviewsCount: 780,
    isFlashSale: false,
    amPm: 'Pagi & Malam',
    pregnancySafe: true,
    texture: 'watery_gel',
    image:
      'https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=800&q=80',
    benefitSummary:
      'Pembersih wajah pH seimbang (5.5) tanpa SLS dan parfum sintetis yang membersihkan tanpa rasa kulit tertarik.',
    clinicalRationale:
      'Surfaktan asam amino mempertahankan keutuhan mantel asam (acid mantle) kulit.',
    usageGuide:
      'Busakan dengan air di telapak tangan, pijat lembut selama 30 detik, lalu bilas hingga bersih.',
  },
  {
    id: 'prod-8',
    sku: 'SKC-SRM-08',
    name: 'Tranexamic & Vitamin C Brightening Essence',
    size: '50ml',
    category: 'serum',
    concernTags: ['kusam', 'aging'],
    concernLabel: 'Kusam, Flek & Tekstur',
    skinType: 'Normal, Kering, Kombinasi',
    activeIngredients: '3% Tranexamic Acid + Ethyl Ascorbic Acid + Licorice Root',
    price: 142000,
    originalPrice: 179000,
    discountPercent: 21,
    stock: 15,
    bpomNo: 'BPOM NA18231900412',
    halalNo: 'Halal MUI LPPOM-00150158',
    rating: 4.8,
    reviewsCount: 510,
    isFlashSale: false,
    amPm: 'Pagi & Malam',
    pregnancySafe: true,
    texture: 'mist_essence',
    image:
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80',
    benefitSummary:
      'Essence pencerah generasi baru dengan turunan Vitamin C stabil untuk kulit tampak bening bercahaya.',
    clinicalRationale:
      'Sinergi Tranexamic Acid dan Licorice menghambat jalur inflamasi pemicu melasma dan noda gelap.',
    usageGuide:
      'Tuang ke telapak tangan lalu tekan lembut ke seluruh wajah setelah mencuci muka.',
  },
];

export const BUNDLE_PRODUCTS = [
  {
    id: 'bundle-1',
    name: 'Paket Glowing Glass Skin',
    subtitle: '3 Langkah Pagi & Malam',
    description:
      'Kombinasi Niacinamide 10% Serum + Ceramide 5X Barrier Gel + Hybrid Sunscreen SPF 50+. Efektif mencerahkan rona kulit dan menjaga barrier tetap kenyal.',
    steps: ['1. Nutrisi Serum', '2. Kunci Kelembapan', '3. Proteksi UV'],
    price: 289000,
    originalPrice: 339000,
    saveAmount: 50000,
    includedProductIds: ['prod-1', 'prod-2', 'prod-3'],
  },
  {
    id: 'bundle-2',
    name: 'Paket Acne & Barrier Defense',
    subtitle: '3 Langkah Redakan Jerawat',
    description:
      'Kombinasi Mugwort Gentle Cleanser + BHA 2% Clarifying Serum + Ceramide 5X Barrier Gel untuk membersihkan pori tanpa membuat kulit kering atau perih.',
    steps: ['1. Pembersih pH 5.5', '2. Eksfoliasi BHA', '3. Pulihkan Barrier'],
    price: 259000,
    originalPrice: 301000,
    saveAmount: 42000,
    includedProductIds: ['prod-7', 'prod-4', 'prod-2'],
  },
];

export const REVIEWS = [
  {
    id: 'rev-1',
    name: 'Nadira Anindya',
    location: 'Jakarta Selatan · Hasil 14 hari',
    initials: 'NA',
    comment:
      'Kulitku tadinya gampang merah dan perih kalau kena panas matahari. Semenjak rutin pakai Ceramide Barrier Gel dan Cica Sunscreen Skincareku, kemerahan jauh mereda dan riasan jadi jauh lebih menempel.',
  },
  {
    id: 'rev-2',
    name: 'Rania Safitri',
    location: 'Surabaya · Hasil 21 hari',
    initials: 'RS',
    comment:
      'Serum Niacinamide 10%-nya nyaman sekali! Bekas jerawat gelap yang sudah berbulan-bulan mulai memudar. Teksturnya ringan, cepat meresap, dan tidak lengket di cuaca lembap.',
  },
  {
    id: 'rev-3',
    name: 'Fathia Ramadhani',
    location: 'Bandung · Hasil 7 hari',
    initials: 'FR',
    comment:
      'Fitur Cek Kebutuhan Kulitmu sangat membantu karena aku sedang menyusui. Rekomendasinya langsung menyaring bahan yang aman dan jelas aturan pakai pagi serta malamnya.',
  },
];

export const QUIZ_QUESTIONS = [
  {
    id: 'skinType',
    stepLabel: 'Jenis Kulit',
    title: 'Bagaimana karakter dasar kulit wajah Anda sehari-hari?',
    subtitle: 'Pilih kondisi yang paling mendekati keadaan kulit 2–3 jam setelah mencuci muka.',
    type: 'single',
    options: [
      { id: 'normal', title: 'Normal & Seimbang', desc: 'Tidak terlalu berminyak maupun kering, tekstur cukup halus.' },
      { id: 'oily', title: 'Berminyak (Oily)', desc: 'Kilap cepat muncul di T-Zone dan pipi, pori tampak jelas.' },
      { id: 'dry', title: 'Kering & Dehidrasi', desc: 'Terasa kencang atau tertarik setelah cuci muka, tampak kusam.' },
      { id: 'combination', title: 'Kombinasi', desc: 'Area dahi dan hidung berminyak, sementara pipi terasa kering.' },
      { id: 'sensitive', title: 'Sensitif & Mudah Reaktif', desc: 'Mudah kemerahan, terasa hangat, atau perih terhadap zat aktif kuat.' },
    ],
  },
  {
    id: 'concern',
    stepLabel: 'Masalah Utama',
    title: 'Apa masalah kulit utama yang paling ingin Anda atasi?',
    subtitle: 'Menentukan konsentrasi bahan aktif botani dan klinis yang paling tepat.',
    type: 'single',
    options: [
      { id: 'kusam', title: 'Kulit Kusam & Flek Hitam (PIH)', desc: 'Warna kulit tidak merata dan noda bekas jerawat membandel.' },
      { id: 'jerawat', title: 'Jerawat Aktif, Komedo & Pori', desc: 'Bruntusan berulang, sebum berlebih, dan pori tersumbat.' },
      { id: 'barrier', title: 'Skin Barrier Rusak & Kering', desc: 'Kulit terasa kasar, mengelupas, dan mudah dehidrasi di ruangan ber-AC.' },
      { id: 'sensitif', title: 'Kemerahan & Iritasi Tropis', desc: 'Kulit mudah memerah akibat paparan matahari atau ketidakcocokan produk.' },
      { id: 'aging', title: 'Garis Halus & Penuaan Dini', desc: 'Kulit mulai kehilangan kekenyalan dan muncul kerutan halus.' },
    ],
  },
  {
    id: 'targetGoal',
    stepLabel: 'Target Hasil',
    title: 'Hasil utama apa yang Anda harapkan dalam 30 hari pemakaian?',
    subtitle: 'Kami akan menyusun urutan rutinitas Pagi & Malam berdasarkan fokus Anda.',
    type: 'single',
    options: [
      { id: 'brightening', title: 'Wajah Lebih Cerah & Rona Merata', desc: 'Fokus pencerahan aman tanpa pengelupasan ekstrem.' },
      { id: 'acne_control', title: 'Pori Lebih Bersih & Jerawat Tenang', desc: 'Mengontrol minyak sambil menjaga kelembapan kulit.' },
      { id: 'barrier_repair', title: 'Skin Barrier Kuat & Bebas Perih', desc: 'Memulihkan ketahanan kulit agar lembap tahan lama.' },
      { id: 'firming', title: 'Kulit Kenyal, Plump & Awet Muda', desc: 'Mendukung elastisitas dan regenerasi kulit di malam hari.' },
    ],
  },
  {
    id: 'texturePref',
    stepLabel: 'Tekstur & Keamanan',
    title: 'Tekstur apa yang paling nyaman digunakan di iklim tropis?',
    subtitle: 'Serta konfirmasi keamanan formula jika Anda sedang hamil atau menyusui.',
    type: 'texture_safety',
    options: [
      { id: 'watery_gel', title: 'Watery Gel Ringan', desc: 'Cepat meresap, sejuk, dan bebas rasa lengket sepanjang hari.' },
      { id: 'mist_essence', title: 'Essence Cair Menyegarkan', desc: 'Lapisan hidrasi ringan yang mudah ditumpuk sebelum sunscreen.' },
      { id: 'rich_cream', title: 'Rich Cream Kaya Nutrisi', desc: 'Tekstur krim lembut untuk mengunci kelembapan ekstra saat tidur.' },
    ],
  },
  {
    id: 'profile',
    stepLabel: 'Personalisasi',
    title: 'Lengkapi profil singkat untuk merangkum resep perawatan Anda',
    subtitle: 'Data ini digunakan untuk memberi nama personal pada hasil analisis kulit Anda.',
    type: 'profile',
  },
];

export const INITIAL_ORDERS = [];

export const INITIAL_CONSULTATIONS = [
  {
    id: 'cons-1',
    name: 'Salsa Kirana',
    skinType: 'Kombinasi',
    concern: 'Kusam & Flek Hitam',
    question: 'Apakah serum Niacinamide 10% aman dipakai bersamaan dengan pelembap Ceramide di pagi hari?',
    answer:
      'Ya, kombinasi Niacinamide dan Ceramide sangat sinergis untuk pagi hari. Gunakan Radiance Revival Niacinamide 10% Serum terlebih dahulu, lanjutkan dengan Ceramide 5X Barrier Recovery Gel, lalu tutup dengan Sunscreen SPF 50+.',
    createdAt: 'Hari ini · Dijawab oleh dr. Amanda Clarissa, Sp.D.V.E',
  },
];
