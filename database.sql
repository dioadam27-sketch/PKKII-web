
-- Catatan PENTING:
-- 1. Buat database terlebih dahulu di panel hosting Anda (cPanel/phpMyAdmin).
-- 2. Pilih database tersebut.
-- 3. Import file ini.
-- 4. Sesuaikan konfigurasi ($host, $db_name, $username, $password) di file api.php agar sesuai dengan database hosting Anda.

-- 1. Tabel Web Apps
CREATE TABLE IF NOT EXISTS apps (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    icon_name VARCHAR(50) NOT NULL,
    icon_bg_color VARCHAR(50) DEFAULT 'bg-blue-500',
    status ENUM('ACTIVE', 'BETA', 'MAINTENANCE') DEFAULT 'ACTIVE',
    link TEXT DEFAULT NULL, -- Diubah ke TEXT
    logo_url TEXT DEFAULT NULL, -- Diubah ke TEXT
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabel NIP Terverifikasi (Allowed Users)
CREATE TABLE IF NOT EXISTS allowed_nips (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nip VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    is_active TINYINT(1) DEFAULT 1, -- Kolom Baru: 1 = Aktif, 0 = Non-Aktif
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabel Kategori Monev (Opsional)
-- Kategori saat ini disimpan sebagai string langsung di tabel submissions.

-- 4. Tabel Pertanyaan Monev
CREATE TABLE IF NOT EXISTS monev_questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    text TEXT NOT NULL,
    type ENUM('text', 'likert', 'multiple_choice', 'rating') NOT NULL,
    options JSON DEFAULT NULL, -- Menyimpan opsi pilihan ganda sebagai array JSON
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Tabel Hasil Monev (Submissions)
CREATE TABLE IF NOT EXISTS monev_submissions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    nip VARCHAR(50) NOT NULL,
    faculty VARCHAR(100) NOT NULL,
    category VARCHAR(100) NOT NULL,
    rating INT NOT NULL,
    feedback TEXT,
    submission_date DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 6. Tabel Detail Jawaban (Untuk Custom Questions)
CREATE TABLE IF NOT EXISTS monev_answers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    submission_id INT NOT NULL,
    question_id INT NOT NULL,
    question_text TEXT, -- Snapshot teks pertanyaan saat itu
    answer TEXT,
    FOREIGN KEY (submission_id) REFERENCES monev_submissions(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES monev_questions(id) ON DELETE CASCADE
);

-- 7. Tabel Landing Page Sections (BARU: Agar Admin Panel Real-Time)
CREATE TABLE IF NOT EXISTS landing_sections (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    subtitle VARCHAR(255),
    content TEXT,
    
    -- Kolom Bahasa Inggris (Baru)
    title_en VARCHAR(255),
    subtitle_en VARCHAR(255),
    content_en TEXT,
    link_text_en VARCHAR(100),

    variant ENUM('default', 'accent', 'split') DEFAULT 'default',
    video_url TEXT, -- Diubah ke TEXT
    video_url2 TEXT, -- Diubah ke TEXT
    video_url3 TEXT, -- Diubah ke TEXT
    link_url TEXT, -- Diubah ke TEXT
    link_text VARCHAR(100),
    is_visible TINYINT(1) DEFAULT 1,
    display_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. Tabel Hero Slides (BARU: Slider Landing Page)
CREATE TABLE IF NOT EXISTS hero_slides (
    id INT AUTO_INCREMENT PRIMARY KEY,
    image_url TEXT NOT NULL, -- Diubah ke TEXT
    title VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 9. Tabel Gallery Items (BARU: Galeri Foto)
CREATE TABLE IF NOT EXISTS gallery_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    image_url TEXT NOT NULL, -- Diubah ke TEXT
    caption VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 10. Tabel Dashboard Charts (BARU: Visualisasi Kustom)
CREATE TABLE IF NOT EXISTS dashboard_charts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    chart_type ENUM('bar', 'pie', 'line') NOT NULL,
    data_source VARCHAR(50) NOT NULL, -- 'rating', 'faculty', 'category', atau 'question'
    question_id INT DEFAULT NULL, -- Jika data_source adalah 'question'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (question_id) REFERENCES monev_questions(id) ON DELETE SET NULL
);

-- SEED DATA (Data Awal) --

-- Apps Default (Menggunakan Alias untuk menghindari error Duplicate column name)
INSERT INTO apps (title, description, icon_name, icon_bg_color, status)
SELECT * FROM (SELECT 'Helpdesk PDB' AS t, 'Layanan komplain pengajuan izin tidak masuk kuliah.' AS d, 'LifeBuoy' AS i, 'bg-emerald-500' AS c, 'ACTIVE' AS s) AS tmp
WHERE NOT EXISTS (
    SELECT title FROM apps WHERE title = 'Helpdesk PDB'
) LIMIT 1;

INSERT INTO apps (title, description, icon_name, icon_bg_color, status)
SELECT * FROM (SELECT 'Ruang PDB' AS t, 'Pesan Ruang untuk kuliah pengganti.' AS d, 'Building2' AS i, 'bg-orange-500' AS c, 'BETA' AS s) AS tmp
WHERE NOT EXISTS (
    SELECT title FROM apps WHERE title = 'Ruang PDB'
) LIMIT 1;

INSERT INTO apps (title, description, icon_name, icon_bg_color, status)
SELECT * FROM (SELECT 'PKKII Repository' AS t, 'Arsip Digital dokumen.' AS d, 'Archive' AS i, 'bg-purple-600' AS c, 'ACTIVE' AS s) AS tmp
WHERE NOT EXISTS (
    SELECT title FROM apps WHERE title = 'PKKII Repository'
) LIMIT 1;
