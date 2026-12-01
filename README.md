# Koptan Makmur Jaya — Aplikasi Koperasi Tani

Aplikasi manajemen **Koperasi Kelompok Tani** berbasis **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, dan **SQLite + Prisma**.

## Fitur Utama
- **Full Autentikasi & Hak Akses:** Login, Daftar Akun, Logout, hashing `scrypt`, session cookie `HttpOnly` bertanda tangan HMAC, serta pembatasan peran (`PENGURUS` vs `PETUGAS`).
- **Beranda Eksekutif:** Ringkasan anggota, total simpanan, sisa pinjaman modal, grafik simpanan anggota, dan peringatan stok pupuk menipis.
- **Anggota Petani:** CRUD lengkap (Tambah, Edit, Hapus, Cari) + Export PDF.
- **Simpan Pinjam:** Catat setoran simpanan & cicilan pinjaman 1-klik (otomatis *Lunas*) + Export PDF.
- **Penyaluran Pupuk & Bibit:** Manajemen stok gudang, restock, dan pencatatan pengambilan anggota (otomatis potong stok) + filter tanggal & Export PDF.
- **Setoran Hasil Panen & Buku Kas:** Pencatatan panen anggota, transaksi kas masuk/keluar, filter tanggal, dan Export PDF ber-kop surat resmi + tanda tangan pengurus.
- **Pembagian SHU Otomatis:** Kalkulasi Sisa Hasil Usaha berdasarkan Jasa Modal (simpanan) dan Jasa Usaha (transaksi panen & pupuk).
- **Backup & Restore Database:** Unduh seluruh data koperasi ke `.json` (`/api/backup`) dan pulihkan kembali 1-klik di menu Pengaturan.
- **Mobile Native UI:** Navigasi bawah (*bottom navbar*) dan *bottom sheet* khusus layar HP.

## Cara Menjalankan
1. Salin `.env.example` menjadi `.env`:
   ```bash
   cp .env.example .env
   ```
2. Pasang dependensi & siapkan database:
   ```bash
   npm install
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```
3. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
4. Buka `http://localhost:3000`.

### Akun Demo
- **Pengurus Koperasi (Akses Penuh):** `pengurus@koptan.id` / `koptan123`
- **Petugas Gudang:** `gudang@koptan.id` / `koptan123`
