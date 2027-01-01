# Pendataan Input BMD Kecamatan / Sekolah — Versi Sinkron

Data tetap sama: 47 kecamatan, 1.131 sekolah dari data BOS.
Bedanya dari versi sebelumnya: tanda Sudah/Belum Input disimpan di database
Supabase, jadi **semua orang yang membuka link melihat status yang sama** dan
statusnya diperbarui otomatis tiap 15 detik.

## Pasang sekali saja (tanpa coding)

### 1. Buat database gratis di Supabase
1. Buka https://supabase.com lalu masuk (bisa pakai akun GitHub).
2. Klik **New project**, beri nama misalnya `pendataan-input-bmd`,
   buat password database (simpan sendiri), pilih region terdekat, klik
   **Create new project**. Tunggu sampai project selesai dibuat.
3. Di menu kiri klik **SQL Editor**, klik **New query**.
4. Buka file `supabase.sql` di folder ini, salin **seluruh isinya**,
   tempel ke SQL Editor, klik **Run**.
   Kalau muncul tulisan sukses, tabelnya sudah jadi.

### 2. Ambil alamat dan kunci publik
1. Di Supabase buka **Project Settings** (ikon gerigi) > **API**.
2. Salin **Project URL**.
3. Salin kunci **anon public**.
   Jangan pakai kunci `service_role`.

### 3. Isi config.js
Buka file `config.js` di folder ini, isi dua barisnya, contoh:

```js
window.SUPABASE_URL = "https://abcdefgh.supabase.co";
window.SUPABASE_ANON_KEY = "isi-kunci-anon-public-di-sini";
```

Simpan file-nya.

### 4. Deploy ulang ke Vercel
Upload folder ini ke repository GitHub yang sama
(`pendataan-input-bmd`), lalu Vercel akan deploy ulang sendiri.
Atau buat project Vercel baru dari folder ini seperti sebelumnya:
Framework **Other**, Build Command kosong, Output Directory kosong / `.`.

Setelah jadi, buka link-nya. Di atas halaman harus tertulis:
**“Status tersinkron untuk semua pengguna.”**

Kalau tertulis “Mode lokal”, berarti `config.js` belum terisi.
Kalau tertulis “Gagal memuat status sinkron”, cek lagi Project URL,
kunci anon public, dan apakah `supabase.sql` sudah dijalankan.

## Cara pakai
Sama seperti sebelumnya:
- Tab **Progress**: filter Semua / Sudah Input / Belum Input, pencarian,
  tandai per sekolah atau per kecamatan, unduh rekap CSV.
- Tab **Isi Form**: pilih kecamatan dan sekolah, isi nama penginput,
  catatan, lalu Simpan.

## Catatan keamanan
Form ini terbuka: siapa pun yang punya link bisa menandai atau membatalkan
status, sama seperti form pendataan terbuka pada umumnya. Bagikan link-nya
hanya ke orang yang memang bertugas menginput. Kunci `anon public` memang
boleh tampil di web; yang tidak boleh dibagikan adalah kunci `service_role`
dan password database Supabase.
