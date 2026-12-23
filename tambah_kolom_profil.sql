-- Kolom tambahan untuk halaman profil pengguna. Jalankan sekali pada database bakaran_ayam_db.
ALTER TABLE users
  ADD COLUMN jabatan VARCHAR(100) NULL AFTER role,
  ADD COLUMN lokasi VARCHAR(150) NULL AFTER jabatan,
  ADD COLUMN keahlian VARCHAR(255) NULL AFTER lokasi,
  ADD COLUMN foto_profil VARCHAR(255) NULL AFTER keahlian,
  ADD COLUMN foto_cover VARCHAR(255) NULL AFTER foto_profil;
