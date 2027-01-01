-- Jalankan sekali di Supabase: SQL Editor > New query > tempel semua > Run.
-- Versi per KIB: satu sekolah punya status KIB B dan KIB E sendiri-sendiri.
create table if not exists public.status_input_bmd (
  npsn text not null,
  kib text not null check (kib in ('B','E')),
  sudah boolean not null default true,
  waktu timestamptz not null default now(),
  penginput text not null default '',
  catatan text not null default '',
  primary key (npsn, kib)
);
-- Kalau tabel lama (tanpa kolom kib) sudah terlanjur dibuat, hapus dulu tabelnya
-- di Table Editor, lalu jalankan ulang file ini.

alter table public.status_input_bmd enable row level security;

drop policy if exists "baca status input bmd" on public.status_input_bmd;
create policy "baca status input bmd"
  on public.status_input_bmd for select
  to anon using (true);

drop policy if exists "tambah status input bmd" on public.status_input_bmd;
create policy "tambah status input bmd"
  on public.status_input_bmd for insert
  to anon with check (true);

drop policy if exists "ubah status input bmd" on public.status_input_bmd;
create policy "ubah status input bmd"
  on public.status_input_bmd for update
  to anon using (true) with check (true);

drop policy if exists "hapus status input bmd" on public.status_input_bmd;
create policy "hapus status input bmd"
  on public.status_input_bmd for delete
  to anon using (true);
