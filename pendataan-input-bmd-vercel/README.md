# Pendataan Input BMD Kecamatan / Sekolah

Web pendataan kecamatan/sekolah yang **sudah input** dan **belum input**.
Data: 47 kecamatan Kabupaten Sukabumi, 1.131 sekolah (dari data BOS).

Isi folder ini:
- `index.html` — halaman web
- `style.css` — tampilan
- `app.js` — fungsi web (progress, filter, pencarian, form, unduh CSV)
- `data.js` — daftar 47 kecamatan dan 1.131 sekolah
- `vercel.json` — pengaturan Vercel

## Cara deploy ke Vercel (tanpa coding)

1. Buka https://vercel.com lalu daftar / masuk (bisa pakai akun Google atau GitHub).
2. Di halaman utama Vercel, klik **Add New…** lalu **Project**.
3. Pilih cara upload folder ini:
   - Paling gampang: seret (drag & drop) folder `pendataan-input-bmd-vercel` ini ke area upload Vercel, **atau**
   - Upload folder ini ke GitHub dulu, lalu di Vercel pilih **Import** repositori tersebut.
4. Pengaturan deploy biarkan apa adanya:
   - Framework Preset: **Other**
   - Build Command: kosongkan
   - Output Directory: kosongkan / `.`
5. Klik **Deploy**, tunggu sebentar.
6. Selesai — Vercel memberi link seperti `https://pendataan-input-bmd.vercel.app` yang bisa dibagikan.

Kalau mau ganti nama link: di Vercel buka Project → **Settings** → **Domains**, tambahkan nama yang diinginkan.

## Cara pakai web-nya

- Tab **Progress**: lihat jumlah sekolah yang sudah input, saring Semua / Sudah Input / Belum Input, cari sekolah/kecamatan/NPSN, klik nama kecamatan untuk membuka daftar sekolahnya, tandai sekolah satu-satu atau tandai semua per kecamatan, unduh rekap CSV.
- Tab **Isi Form**: pilih kecamatan, pilih sekolah, isi nama penginput dan catatan, klik Simpan.

## Penting: status tersimpan di browser

Versi ini web statis. Tanda Sudah/Belum Input tersimpan di **browser perangkat yang dipakai** (localStorage),
jadi tidak hilang saat halaman di-refresh, **tetapi tidak tersinkron antar orang/perangkat**.
Artinya tanda yang dibuat di HP A tidak terlihat di HP B.

Kalau nanti mau statusnya sama untuk semua pengguna, web ini perlu database
(misalnya Vercel KV / Postgres). Itu langkah berikutnya — bilang saja ke Densu.
