# Progres — web-ukai-peserta

## Sekarang
- **2026-12-11: kelompok booster dihapus** — field `id_booster_kelompok`/`nama_booster_kelompok` dihapus dari `types/schedule.ts` & `schedule.service.ts`. `tsc` OK. Di-commit & push 2026-12-11.
- Status: **dukungan Booster selesai** & lolos uji browser 2026-12-10 (peserta uji, data uji 0).
- Di-commit 2026-12-10 (sudah di-push ke origin/main 2026-12-10). File yang sengaja tidak di-commit user tetap dibiarkan.
- Langkah persis berikutnya: deploy manual oleh user setelah backend.

## Todo
- [x] Commit 2026-12-10
- [x] Push 2026-12-10
- [ ] Deploy (manual oleh user)
- [ ] Ditunda, hanya bila client minta: leaderboard tryout booster (backend Go `GetLeaderboard` sengaja tidak diubah)

## Selesai
- 2026-12-10 Nama jadwal booster (`toSchedule` fallback `nama_booster_kelompok` → `nama_booster`); modul & tryout booster tampil otomatis dari Go

## Keputusan
- Nama booster hanya fallback setelah nama kelas/kelompok → tampilan lama identik.
