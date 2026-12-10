# web-ukai-peserta — aplikasi peserta (Next.js)

Aplikasi peserta UKAI Syndrome: modul materi & video, kelas/jadwal + check-in absensi, tryout & hasil/leaderboard. Konten **booster** (jadwal, modul, tryout) ikut tampil dari respons backend.

## Arsitektur
- Next.js 16 (App Router, `src/app/(dashboard)/dashboard/*`), React 19, TypeScript, TanStack Query, zustand, Tailwind + shadcn.
- Backend: Go `../api-ukaisyndrome-v2` (`NEXT_PUBLIC_API_URL`, `src/lib/api-client.ts`, endpoint di `src/lib/endpoints.ts`).
- Lapisan: `app/` → `hooks/` → `services/` (mapping DTO, mis. `toSchedule`) ; tipe di `types/`.

## Aturan kerja (wajib)
- **Konfirmasi dulu** sebelum apa pun yang mengubah kode/alur/data (edit, commit, uji yang menulis DB). Membaca file boleh.
- Fitur yang sudah jalan tidak boleh berubah perilaku; perubahan baru dibuat sebagai fallback/cabang tambahan.
- Jangan salin kode antar aplikasi (web-ukai-syndrome ↔ web-ukai-mentor ↔ web-ukai-peserta); memanggil API boleh.
- Tidak menambah dependency tanpa persetujuan. Jangan tampilkan isi `.env`.
- Data uji (prefix `__T…`) wajib dihapus permanen setelah uji (sisa 0).
- Respons singkat, Bahasa Indonesia, **setiap respons diakhiri opsi langkah berikutnya** (1/2/3).
- Setelah tiap tugas: perbarui `docs/PROGRESS.md` (Sekarang + Todo).

## Perintah
- Jalan: `npm run dev` (port 3000). Cek: `npx tsc --noEmit -p .` dan `npm run lint`.
- Perhatian: edit `globals.css` kadang tersaji basi oleh HMR — verifikasi & simpan ulang.

## Urutan baca
1. File ini. 2. `docs/PROGRESS.md`. 3. Status bersama fitur booster: `../api-ukai-syndrome/docs/PROGRESS.md`.
