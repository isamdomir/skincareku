# Panduan Aset Gambar Skincareku

Folder ini digunakan untuk menyimpan aset gambar lokal proyek **Skincareku**.

## Daftar Aset yang Dibutuhkan

| Nama file | Kegunaan | Rekomendasi | Status |
|---|---|---|---|
| `hero-banner.jpg` | Latar Hero Section dan Open Graph | JPG/WebP, landscape 1600×900 atau lebih, maksimal 300 KB | Wajib ada |
| `favicon.svg` | Ikon browser dan bookmark opsional | SVG 64×64 | Belum diperlukan; favicon inline sudah tersedia |
| `serum-niacinamide.webp` | Gambar produk lokal opsional | WebP 800×800, maksimal 150 KB | Siapkan bila mengganti URL eksternal |
| `moisturizer-ceramide.webp` | Gambar produk lokal opsional | WebP 800×800, maksimal 150 KB | Siapkan bila mengganti URL eksternal |
| `sunscreen.webp` | Gambar produk lokal opsional | WebP 800×800, maksimal 150 KB | Siapkan bila mengganti URL eksternal |

## Penyiapan Aset

1. Gunakan nama file huruf kecil dan pisahkan kata dengan `-` agar konsisten pada server Linux.
2. Optimalkan gambar dengan format WebP/JPEG. Hindari PNG besar bila tidak memerlukan transparansi.
3. Untuk produk lokal, ubah nilai `image` pada item terkait di `js/data.js`, misalnya:

   ```js
   image: './assets/images/serum-niacinamide.webp'
   ```

4. Jalur aset CSS tetap relatif dari file CSS, misalnya `../assets/images/hero-banner.jpg`.
5. Setelah upload, uji URL aset langsung pada browser dan periksa tab Network untuk memastikan tidak ada status 404.

Jika gambar eksternal atau lokal gagal dimuat, aplikasi menampilkan ilustrasi SVG botani otomatis sesuai kategori produk.
