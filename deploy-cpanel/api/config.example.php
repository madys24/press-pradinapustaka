<?php
/**
 * Konfigurasi Database MySQL Produksi - Penerbit Pradina Pustaka (cPanel Hosting)
 *
 * PETUNJUK INSTALASI:
 * 1. Salin file ini menjadi `config.php` di folder `api/config.php` pada Document Root subdomain atau `public_html`.
 * 2. Isi kredensial MySQL yang dibuat melalui "MySQL Database Wizard" di cPanel.
 * 3. Jangan pernah membagikan atau mengunggah `config.php` ke repositori publik.
 */

define('DB_HOST', 'localhost');
define('DB_NAME', 'u1234567_pradina_pustaka');
define('DB_USER', 'u1234567_pradina_admin');
define('DB_PASS', 'GANTI_DENGAN_PASSWORD_DATABASE_ANDA');
define('DB_CHARSET', 'utf8mb4');

// Batas maksimum honor Admin Freelance per 1 judul buku (hanya disimpan & dicek di sisi server)
define('MAX_FREELANCE_FEE_PER_BOOK', 200000);

// Domain produksi resmi Anda (kosongkan untuk otomatis mengikuti HTTP_HOST saat ini)
define('APP_ALLOWED_HOST', '');
