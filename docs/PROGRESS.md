# Progres — web-ukai-peserta

## Sekarang
- Status: **dukungan Booster selesai** & lolos uji browser 2026-12-10 (peserta uji, data uji 0).
- Di-commit 2026-12-10 (lokal, belum push). File yang sengaja tidak di-commit user tetap dibiarkan.
- Langkah persis berikutnya: push & deploy (dengan izin).

## Todo
- [x] Commit 2026-12-10
- [ ] Push & deploy (dengan izin)
- [ ] Ditunda, hanya bila client minta: leaderboard tryout booster (backend Go `GetLeaderboard` sengaja tidak diubah)

## Selesai
- 2026-12-10 Nama jadwal booster (`toSchedule` fallback `nama_booster_kelompok` → `nama_booster`); modul & tryout booster tampil otomatis dari Go

## Keputusan
- Nama booster hanya fallback setelah nama kelas/kelompok → tampilan lama identik.
