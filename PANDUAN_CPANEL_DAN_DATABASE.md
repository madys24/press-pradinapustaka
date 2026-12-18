# Panduan Produksi: Cloudflare Pages (Gratis), cPanel Rumahweb & Google Drive
## Penerbit Pradina Pustaka (Anggota IKAPI Pusat & Jawa Tengah No. 236/JTE/2022)

Dokumen ini merupakan panduan resmi publikasi website **Pradina Pustaka** menggunakan **Cloudflare Pages (Gratis + Subdomain)** maupun **cPanel Rumahweb (Subdomain Terpisah / `public_html` + PHP & MySQL)**, pengelolaan berkas naskah melalui **Google Drive**, konfigurasi link buku publik `/product/<slug>` untuk syarat pengajuan **ISBN Perpusnas RI**, serta fitur **Backup & Restore JSON**.

---

## 1. Build Statis Produksi (`dist/`)

1. Jalankan perintah berikut di terminal folder proyek:
   ```bash
   npm install
   npm run build:static
   ```
2. Folder **`dist/`** akan terbentuk (~2,4 MB) berisi:
   - `index.html`
   - `assets/` (bundle JS/CSS teroptimasi dan aset gambar lokal)
   - `.htaccess` (untuk hosting Apache/cPanel; otomatis diabaikan oleh Cloudflare Pages)

---

## 2. Opsi A: Publikasi Gratis via Cloudflare Pages (Direkomendasikan untuk Hemat Disk Rumahweb)

Cloudflare Pages cocok bila disk hosting Rumahweb Anda sudah penuh dan Anda ingin memisahkan website baru tanpa menyentuh website lama di Rumahweb:

1. **Upload ke Cloudflare Pages**:
   - Masuk ke **Cloudflare Dashboard -> Workers & Pages -> Create -> Pages**.
   - Pilih **Upload assets** (drag-and-drop isi/folder `dist/`) **atau** hubungkan ke **GitHub repository** dengan konfigurasi:
     - **Build command:** `npm run build:static`
     - **Build output directory:** `dist`
   - Setelah deploy selesai, website langsung aktif dengan HTTPS di alamat `https://<nama-project>.pages.dev`.
2. **Menghubungkan Subdomain Sendiri (Tanpa Mengganggu Domain Utama di Rumahweb)**:
   - Di Cloudflare Pages buka tab **Custom domains -> Set up a custom domain**, masukkan subdomain Anda (contoh: `press.domainanda.com` atau `katalog.domainanda.com`).
   - Buka **Zone Editor** di cPanel Rumahweb (atau DNS Cloudflare bila nameserver sudah di Cloudflare), lalu tambahkan **CNAME record**:
     - **Name:** `press` (atau nama subdomain pilihan Anda)
     - **Target / Value:** `<nama-project>.pages.dev`
   - Website utama di domain root tetap mengarah ke Rumahweb dan tidak terganggu sama sekali.
3. **Link Buku Publik `/product/<slug>` untuk ISBN**:
   - Karena folder `dist/` tidak memakai `404.html`, Cloudflare Pages otomatis mengaktifkan mode **SPA**, sehingga tautan format lama yang sudah sinkron dengan ISBN Perpusnas seperti `https://namadomain.com/product/metode-pengajaran-bahasa-indonesia-di-era-digital` (maupun fallback `/buku/:id`) langsung terbuka normal tanpa error 404.
4. **Catatan Penyimpanan Data**:
   - Tanpa server MySQL/cloud database, Cloudflare Pages berjalan dalam mode **statis + penyimpanan lokal browser** (perubahan katalog baru yang ingin tampil ke semua pembaca perlu diperbarui di data katalog lalu deploy ulang, atau tingkatkan dengan cloud database gratis seperti Firebase Firestore jika dibutuhkan).

---

## 3. Opsi B: Subdomain Terpisah di cPanel Rumahweb (PHP + MySQL Penuh)

Gunakan opsi ini jika disk cPanel Rumahweb sudah dilonggarkan dan Anda ingin database **MySQL + PHP API** berjalan langsung di server Anda:

### A. Buat Subdomain Terpisah (Tanpa Mengganggu `public_html`)
1. Pastikan kuota **Disk Usage** dan **Inodes** di cPanel Rumahweb memiliki ruang kosong (bersihkan `error_log`, `~/.trash`, atau file backup lama yang sudah diunduh).
2. Buka menu **Domains** di cPanel Rumahweb -> klik **Create A New Domain** -> masukkan nama subdomain (contoh: `press.domainanda.com`).
3. **Penting:** **Hilangkan centang** pada opsi *"Share document root (/home/username/public_html)"* agar folder subdomain terpisah dari website utama.
4. Jalankan **SSL/TLS Status -> Run AutoSSL** agar `https://press.domainanda.com` aktif.

### B. Upload Frontend & Backend PHP (`deploy-cpanel/`)
1. Unggah isi folder `dist/` (pastikan *Show Hidden Files* aktif agar `.htaccess` ikut terunggah) ke **folder Document Root subdomain**.
2. Di **MySQL Databases** cPanel Rumahweb, buat database + user baru, berikan **All Privileges**, lalu impor **`deploy-cpanel/database.sql`** lewat **phpMyAdmin**.
3. Buat folder **`api/`** di dalam folder Document Root subdomain, lalu unggah seluruh isi **`deploy-cpanel/api/`** ke dalamnya:
   - `.htaccess` (memblokir akses HTTP langsung ke `config.php` dan file `.sql`)
   - `config.example.php` -> salin/rename menjadi **`config.php`** dan isi `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS`
   - `helpers.php`, `health.php`, `auth.php`, `sync.php`
4. Panggil endpoint inisialisasi awal satu kali (`POST /api/auth.php?action=setup_owner`) untuk membuat akun Owner produksi secara aman.

---

## 4. SOP Penyimpanan Naskah di Google Drive

Agar kuota hosting tetap ringan dan aman, seluruh berkas naskah disimpan di **Google Drive** resmi Pradina Pustaka:
1. Buat folder utama **`PRADINA-PUSTAKA-NASKAH`** di Google Drive.
2. Untuk setiap pengajuan buku baru, buat subfolder sesuai ID Proyek SIPTA, misalnya **`PP-2026-001 - Judul Buku/`**, berisi:
   - `01-Naskah-Mentah` (`.docx` / `.pdf` dari penulis)
   - `02-Editing-Layout` (hasil sunting & layout siap cetak)
   - `03-Cover-HighRes` (`.png` / `.pdf` cover & spine)
   - `04-Legalitas-ISBN-HKI` (Surat Keaslian, MoU, LoA, Surat Keterangan Terbit, Sertifikat HKI)
3. Setel akses tautan sesuai kebutuhan dan tempelkan URL Google Drive tersebut pada formulir **Kirim Naskah** atau **Portal Peran**.

---

## 5. Backup & Restore Data (Portal Owner)

Masuk ke **Portal Peran -> Owner -> tab Produksi & Backup** untuk mengunduh cadangan seluruh data dalam format `.json` serta memulihkannya kapan saja saat berpindah perangkat atau domain.

---

## 6. Pengamanan Backend (`deploy-cpanel/api/`)

- **Query Terparameterisasi (PDO)**: Seluruh endpoint PHP di `deploy-cpanel/api/` menggunakan prepared statements PDO untuk mencegah SQL Injection.
- **Kredensial Terisolasi**: File `config.php` diblokir akses HTTP langsungnya melalui `deploy-cpanel/api/.htaccess`.
- **Autentikasi & Otorisasi Server-Side**: Kata sandi di-hash di server (`password_hash`/`password_verify`), sesi memakai cookie `HttpOnly` + `SameSite=Lax`, dan batas pagu honor internal dijaga di sisi server.
