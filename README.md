# SiPustaka NestJS (REST API)

REST API SiPustaka menggunakan **NestJS (JavaScript) + TypeORM + MySQL/MariaDB + JWT + Multer**.
API ini menggantikan API Laravel SiPustaka (Modul 11), sehingga aplikasi ReactJS `sipustaka_web_nim` (Modul 12)
berjalan **cukup dengan mengubah `VITE_API_URL`**.

## Cara Menjalankan

1. Jalankan **MySQL** pada XAMPP, lalu buka `http://localhost/phpmyadmin` dan buat database **`sipustaka_nest`**
   (tabel dibuat otomatis oleh TypeORM).
2. Salin `.env.example` menjadi `.env`, sesuaikan `DB_PASSWORD` jika MySQL Anda memakai password, dan isi `JWT_SECRET` dengan teks acak yang panjang.
   ```bash
   cp .env.example .env        # Windows CMD: copy .env.example .env
   ```
3. Pasang paket dan jalankan server:
   ```bash
   npm install
   npm run start:dev
   ```
   API aktif di `http://localhost:3000/api`.
4. (Opsional) Isi data contoh: 2 pengguna (`budi@example.com`, `andi@example.com`, password `praktikum123`) dan 3 buku.
   ```bash
   npm run seed
   ```

### Menghubungkan ReactJS SiPustaka (Modul 12)

Pada proyek `sipustaka_web_nim`, ubah `.env` menjadi:

```env
VITE_API_URL=http://localhost:3000/api
```

lalu jalankan ulang `npm run dev` (Vite harus dimulai ulang agar `.env` terbaca). Seluruh halaman dan logika React tidak perlu diubah.

## Endpoint

| Method | Endpoint | Token | Keterangan |
|--------|----------|:-----:|------------|
| POST | `/api/auth/register` | – | Daftar akun (201, 409 jika email sudah ada) |
| POST | `/api/auth/login` | – | Login, mengembalikan `access_token` dan `user` (200 / 401) |
| GET | `/api/auth/me` | Ya | Data pengguna yang login |
| POST | `/api/auth/logout` | Ya | Logout, token tidak berlaku lagi |
| GET | `/api/books` | – | Daftar buku (terbaru di atas) |
| GET | `/api/books/:id` | – | Detail buku (404 jika tidak ada) |
| GET | `/api/books/:id/cover` | – | Menampilkan sampul buku |
| POST | `/api/books` | Ya | Tambah buku, field sampul: `cover` (jpg/jpeg/png, maks. 2 MB) |
| POST | `/api/books/:id` | Ya | Ubah buku dari ReactJS (`_method=PATCH`, `remove_cover=1` untuk hapus sampul) |
| PATCH | `/api/books/:id` | Ya | Ubah buku (misalnya dari Postman) |
| DELETE | `/api/books/:id` | Ya | Hapus buku beserta sampulnya |
| GET | `/api/loans` | Ya | Peminjaman milik pengguna yang login |
| GET | `/api/loans/:id` | Ya | Detail peminjaman milik sendiri (403 jika milik orang lain) |
| POST | `/api/loans` | Ya | Pinjam buku `{ book_id, due_date? }` |
| PATCH | `/api/loans/:id` | Ya | Ubah status menjadi `"Dikembalikan"` (403 jika bukan pemilik) |
| DELETE | `/api/loans/:id` | Ya | Hapus peminjaman milik sendiri (403 jika bukan pemilik) |

### Format data

- **Buku**: `id, title, author, publisher, year, isbn, stock, description, cover_name, cover_url, created_at, updated_at`
- **Peminjaman**: `id, user_id, book_id, borrow_date, due_date, return_date, status, created_at, updated_at, book { id, title, author, isbn }`
- **Login**: `{ message, token_type, access_token, user }`
- **Error validasi (422)**: `{ "message": "Data yang dikirim tidak valid", "errors": { "title": ["Judul wajib diisi"] } }`

### Aturan peminjaman

- Meminjam mengurangi stok buku 1. Stok 0 ditolak dengan **422**.
- Meminjam buku yang sama selagi belum dikembalikan ditolak dengan **409**.
- Mengubah status menjadi `Dikembalikan` menambah stok 1. Mengembalikan dua kali ditolak dengan **409**.
- Menghapus peminjaman yang belum dikembalikan juga mengembalikan stok buku.
- Mengubah atau menghapus peminjaman milik pengguna lain ditolak dengan **403**.
- `due_date` (format `YYYY-MM-DD`) tidak boleh sebelum hari ini. Jika kosong, otomatis 7 hari dari hari ini.

### Kode status yang dipakai

`200/201` berhasil, `401` belum login / token tidak berlaku / password salah, `403` bukan pemilik data, `404` data tidak ditemukan,
`409` data bentrok (email atau ISBN sudah terdaftar, buku sedang dipinjam), `422` validasi gagal atau file tidak sesuai.

## Pengujian dengan Postman

Impor `postman/SiPustaka-NestJS.postman_collection.json` (Postman → Import). Collection berisi 6 folder yang dijalankan **berurutan**
(1. Auth → 2. Books → 3. Upload Cover → 4. Loans → 5. Error Scenarios → 6. Hapus Buku dan Logout). Token dan id tersimpan otomatis
ke variabel collection, dan setiap request sudah memiliki tes status.

Pada request yang memakai file (`Create Book (+ sampul)`, `Update Cover`, `Create Book File Salah`), pilih file pada baris `cover`
di tab Body → form-data. Untuk `Create Book File Salah`, pilih berkas yang tipenya tidak diizinkan, misalnya `.exe` atau `.pdf`.

## Struktur Folder

```
src/
├── auth/       register, login, me, logout (bcrypt + JWT) dan JwtAuthGuard
├── users/      entity dan service pengguna
├── books/      entity, DTO, service, controller, dan upload sampul (Multer)
├── loans/      entity, DTO, service, dan controller peminjaman
├── common/     validation.pipe.js (422 { message, errors }) dan pembersih file upload
├── app.module.js
├── main.js     prefix /api dan CORS
└── seed.js     data contoh (npm run seed)
```

## Catatan

- `synchronize: true` hanya untuk belajar; jangan dipakai di server produksi.
- Daftar token yang sudah logout disimpan di memori, sehingga kosong kembali ketika server dimulai ulang.
- Folder `uploads/` dan berkas `.env` sudah ada di `.gitignore`.
