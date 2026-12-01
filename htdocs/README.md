# Skincareku — Static Web App

Prototype e-commerce skincare berbasis HTML5, CSS3, dan JavaScript ES6 modular. Versi ini belum terhubung ke backend/payment gateway dan menggunakan `localStorage` pada browser.

## Struktur

- `index.html` — entry point, metadata, header, footer, drawer, dan modal.
- `css/` — variabel, reset/utilitas, serta gaya halaman.
- `js/data.js` — seed produk, kuis, promo, konsultasi, dan pesanan awal.
- `js/store.js` — state aplikasi, validasi `localStorage`, persisten data, stok, keranjang, promo, dan pesanan.
- `js/main.js` — routing tampilan serta event global.
- `js/quiz.js` — alur kuis multi-tahap dan rekomendasi.
- `js/cart-checkout.js` — keranjang, promo, checkout, ekspedisi, dan pembayaran simulasi.
- `js/admin.js` — manajemen stok/harga, pesanan, penambahan produk, dan reset demo.
- `assets/images/` — aset visual lokal.

## Jalankan Lokal

Aplikasi harus dijalankan melalui HTTP server karena menggunakan JavaScript ES modules.

### VS Code Live Server

1. Buka `index.html`.
2. Klik `Go Live` atau klik kanan `index.html` lalu pilih `Open with Live Server`.
3. Gunakan alamat yang ditampilkan Live Server.

Jika port `5500` dipakai aplikasi lain, atur port lain pada `.vscode/settings.json`.

## Upload ke Hosting

1. Siapkan hosting statis atau hosting cPanel.
2. Upload isi folder proyek ke folder publik, biasanya `public_html/` atau `www/`.
3. Pastikan nama folder dan huruf besar/kecil cocok, terutama pada Windows dan Linux.
4. Pastikan file di server:
   - `index.html`
   - `css/variables.css`
   - `css/global.css`
   - `css/sections.css`
   - `js/main.js` beserta seluruh module dalam `js/`
   - `assets/images/hero-banner.jpg`
5. Buka URL domain, lalu lakukan hard refresh untuk menghapus cache lama.
6. Jika halaman tidak dijalankan dari root domain, semua file module harus tetap berada pada jalur relatif yang sama.

## Checklist Sebelum Rilis

- [ ] Semua halaman utama dapat dibuka: Beranda, Katalog, Kuis, Konsultasi, Checkout, dan Admin.
- [ ] Pencarian, filter, dan pengurutan menghasilkan produk yang benar.
- [ ] Tidak dapat menambah kuantitas melebihi stok.
- [ ] Promo hanya aktif sesuai minimal belanja.
- [ ] Checkout menolak nama, telepon, kota, alamat, dan email yang tidak valid.
- [ ] Checkout mengurangi stok dan mencatat pesanan hanya sekali.
- [ ] Halaman tetap bagus pada viewport mobile dan desktop.
- [ ] Tidak ada error 404 pada CSS, JavaScript, favicon, atau gambar.
- [ ] Tidak ada error JavaScript pada Console browser.
- [ ] Fitur reset Portal Admin berhasil mengembalikan produk, pesanan, keranjang, kuis, dan konsultasi.
- [ ] Gambar eksternal dipilih dari sumber terpercaya dan memiliki fallback SVG.

## Penyimpanan dan Batas Data

Data aplikasi saat ini disimpan pada `localStorage` browser/perangkat. Artinya:

- Keranjang, pesanan, stok admin, promo, kuis, dan konsultasi tidak sinkron antar-browser atau antar-perangkat.
- Menghapus data situs pada browser akan menghapus seluruh perubahan demo.
- Browser mode privat dapat membatasi atau menghapus penyimpanan.
- Hosting statis tidak menyediakan database. Integrasi backend REST API/database diperlukan untuk transaksi nyata.

Gunakan tombol `Reset Data Demo` pada Portal Admin untuk mengembalikan seluruh seed dan menghapus perubahan demo.

## Integrasi Backend Selanjutnya

Lapisan `store.js` dapat diganti secara bertahap:

1. Ganti seed/local read dengan `fetch()` dari REST API.
2. Tambahkan autentikasi pada endpoint Admin dan Checkout.
3. Pindahkan perhitungan stok, promo, ongkir, dan total ke server.
4. Simpan pesanan pada database dan gunakan payment gateway untuk pembayaran nyata.
5. Pertahankan escape HTML pada seluruh nilai data yang berasal dari pengguna atau backend.

## Aset Gambar

Lihat `assets/images/README.md` untuk daftar aset lokal dan format yang disarankan.
