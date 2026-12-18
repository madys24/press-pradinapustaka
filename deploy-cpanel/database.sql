-- =============================================================================
-- Skema Database MySQL Produksi - Penerbit Pradina Pustaka
-- Kompatibel dengan MySQL 8.0+ / MariaDB 10.4+ (cPanel phpMyAdmin)
-- =============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS portal_users (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  username VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('owner_admin', 'admin_freelance', 'editor', 'author') NOT NULL DEFAULT 'author',
  specialty VARCHAR(180) NULL,
  bank_info VARCHAR(180) NULL,
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATE NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS book_projects (
  id VARCHAR(64) PRIMARY KEY,
  slug VARCHAR(255) NULL,
  title VARCHAR(255) NOT NULL,
  author VARCHAR(180) NOT NULL,
  co_authors_json JSON NULL,
  type ENUM('mandiri', 'kolaborasi') NOT NULL DEFAULT 'mandiri',
  genre VARCHAR(120) NOT NULL,
  cover_image TEXT NULL,
  synopsis TEXT NOT NULL,
  current_step INT NOT NULL DEFAULT 1,
  start_date DATE NOT NULL,
  target_complete_date DATE NOT NULL,
  percentage INT NOT NULL DEFAULT 10,
  editor_note TEXT NULL,
  price_print INT NOT NULL DEFAULT 0,
  price_ebook INT NOT NULL DEFAULT 0,
  isbn_status ENUM('terbit', 'pengajuan', 'tidak') NOT NULL DEFAULT 'pengajuan',
  isbn_number VARCHAR(120) NULL,
  ratings DECIMAL(3,2) NULL DEFAULT 4.80,
  sales_count_print INT NOT NULL DEFAULT 0,
  sales_count_ebook INT NOT NULL DEFAULT 0,
  author_bio TEXT NULL,
  author_photo TEXT NULL,
  author_citations_json JSON NULL,
  preview_pages_json JSON NULL,
  milestones_json JSON NOT NULL,
  updates_log_json JSON NOT NULL,
  comments_json JSON NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS collab_projects (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  genre VARCHAR(150) NOT NULL,
  synopsis TEXT NOT NULL,
  cover_image TEXT NULL,
  editor_name VARCHAR(150) NOT NULL,
  slots_total INT NOT NULL DEFAULT 20,
  slots_filled INT NOT NULL DEFAULT 0,
  fee_per_slot INT NOT NULL DEFAULT 150000,
  benefits_json JSON NOT NULL,
  registered_authors_json JSON NOT NULL,
  status ENUM('open', 'review', 'closed') NOT NULL DEFAULT 'open',
  target_publish_date DATE NOT NULL,
  chapters_json JSON NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS publish_packages (
  id VARCHAR(64) PRIMARY KEY,
  package_name VARCHAR(200) NOT NULL,
  price INT NOT NULL,
  features_json JSON NOT NULL,
  is_popular TINYINT(1) NOT NULL DEFAULT 0,
  target_days INT NOT NULL DEFAULT 30,
  sort_order INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS hki_registrations (
  id VARCHAR(64) PRIMARY KEY,
  book_id VARCHAR(64) NULL,
  title VARCHAR(255) NOT NULL,
  creation_sub_type VARCHAR(100) NOT NULL,
  holder_category VARCHAR(80) NOT NULL,
  holder_name VARCHAR(180) NOT NULL,
  holder_tax_id VARCHAR(80) NULL,
  first_published_date DATE NOT NULL,
  first_published_city VARCHAR(120) NOT NULL,
  description TEXT NOT NULL,
  drive_folder_url TEXT NULL,
  creators_json JSON NOT NULL,
  checklist_json JSON NOT NULL,
  status ENUM('menunggu_verifikasi', 'proses_djki', 'terbit') NOT NULL DEFAULT 'menunggu_verifikasi',
  ec_number VARCHAR(100) NULL,
  submitted_at DATE NOT NULL,
  notes TEXT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sales_transactions (
  id VARCHAR(64) PRIMARY KEY,
  book_id VARCHAR(64) NOT NULL,
  book_title VARCHAR(255) NOT NULL,
  buyer_name VARCHAR(150) NOT NULL,
  type ENUM('cetak', 'ebook') NOT NULL DEFAULT 'cetak',
  amount INT NOT NULL DEFAULT 0,
  tx_date DATE NOT NULL,
  status ENUM('pending', 'success') NOT NULL DEFAULT 'success',
  source VARCHAR(40) NOT NULL DEFAULT 'pradina'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS freelance_assignments (
  id VARCHAR(64) PRIMARY KEY,
  book_id VARCHAR(64) NOT NULL UNIQUE,
  freelancer_user_id VARCHAR(64) NULL,
  freelancer_name VARCHAR(150) NOT NULL,
  freelancer_bank VARCHAR(180) NOT NULL,
  package_name VARCHAR(180) NOT NULL,
  assigned_date DATE NOT NULL,
  deadline_date DATE NOT NULL,
  on_time_bonus INT NOT NULL DEFAULT 20000,
  bonus_status ENUM('pending', 'pending_review', 'paid') NOT NULL DEFAULT 'pending',
  stages_json JSON NOT NULL,
  mou_number VARCHAR(100) NULL,
  turnitin_score INT NULL,
  hki_number VARCHAR(100) NULL,
  print_specs_json JSON NOT NULL,
  publication_channels_json JSON NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS freelance_payouts (
  id VARCHAR(64) PRIMARY KEY,
  assignment_id VARCHAR(64) NOT NULL,
  book_id VARCHAR(64) NOT NULL,
  book_title VARCHAR(255) NOT NULL,
  freelancer_name VARCHAR(150) NOT NULL,
  bank_info VARCHAR(180) NOT NULL,
  stage_key VARCHAR(64) NOT NULL,
  stage_title VARCHAR(180) NOT NULL,
  amount INT NOT NULL,
  requested_at DATE NOT NULL,
  paid_at DATE NULL,
  status ENUM('pending_review', 'paid') NOT NULL DEFAULT 'pending_review',
  transfer_ref VARCHAR(100) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS app_settings (
  setting_key VARCHAR(64) PRIMARY KEY,
  setting_value VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO app_settings (setting_key, setting_value) VALUES
('royalty_percentage', '45'),
('print_base_cost', '35000');

INSERT IGNORE INTO publish_packages (id, package_name, price, features_json, is_popular, target_days, sort_order) VALUES
('PKG-BRONZE', 'Paket Buku Ajar & Monograf (Mahasiswa & Asisten)', 350000, '["ISBN Resmi & Barcode Perpustakaan Nasional RI","Desain Kover Templat Akademi Premium","Layout Sesuai Format Panduan Dikti (.pdf)","E-Sertifikat Kontribusi & Kepengarangan Akademis","Penerbitan Digital E-Book (Google Play Books)","1 Exemplar bukti terbit cetak fisik Softcover"]', 0, 20, 1),
('PKG-SILVER', 'Paket KUM Akademik (Syarat BKD & Kenaikan Pangkat)', 750000, '["ISBN Resmi & Barcode Perpustakaan Nasional RI","Desain Kover Custom Edukatif","Review Kelayakan Ejaan Ringan","Layout Interior Rapi Standar UNESCO (15.5 x 23 cm)","Dashboard Lacak Progres Pelaporan Dosen SIPTA","3 Exemplar bukti terbit cetak Softcover"]', 0, 30, 2),
('PKG-GOLD', 'Paket Hibah Penelitian & HKI (Professional Choice - DRTPM)', 1450000, '["ISBN Resmi & Barcode Perpustakaan Nasional RI","Sertifikat Hak Cipta (HKI Kemenkumham Resmi)","Reviewer Sejawat Eksternal Bergelar Doktor","Full Proofreading & Laporan Turnitin","Indeksasi Google Scholar Akademis","5 Exemplar bukti terbit cetak Softcover Premium"]', 1, 45, 3),
('PKG-PLATINUM', 'Paket Pengukuhan Guru Besar & Institusi', 3900000, '["ISBN Resmi & Barcode Perpustakaan Nasional RI","Sertifikat Hak Cipta HKI Kemenkumham Resmi Instansi","Peer-Review oleh 2 Guru Besar","Kover Spesial Emboss & Hardcover Mewah","15 Exemplar bukti terbit fisik Hardcover Premium","Pengiriman Buku Wajib ke Perpusnas & Kampus Rujukan"]', 0, 60, 4);

SET FOREIGN_KEY_CHECKS = 1;
