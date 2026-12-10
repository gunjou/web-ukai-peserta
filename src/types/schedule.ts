export type MeetingType = "online" | "offline";

export type JenisAbsensi = "tepat_waktu" | "susulan";

export type StatusVerifikasi =
  | "tidak_perlu_verifikasi"
  | "menunggu_verifikasi"
  | "disetujui"
  | "ditolak";

export interface Schedule {
  id: number;
  date: string;
  name: string;
  start_time: string;
  end_time: string;
  meeting_type: MeetingType;
  topik?: string | null;
  catatan?: string | null;
  mentor?: string;
  location?: string;
  id_paketkelas?: number;
  id_mentor?: number;
  nickname_mentor?: string;
  original_date?: string;
  original_start_time?: string;
  original_end_time?: string;

  // Attendance
  id_absensi_peserta?: number | null;
  status_kehadiran?: string | null;
  check_in_at?: string | null;
  sudah_absen?: boolean;

  // Late attendance
  jenis_absensi?: JenisAbsensi | null;
  bukti_kehadiran_url?: string | null;
  status_verifikasi?: StatusVerifikasi | null;
  alasan_absensi_susulan?: string | null;
  kehadiran_disahkan?: boolean;
}

export interface ScheduleApiItem {
  id_jadwal: number;
  id_paketkelas: number;
  nama_kelas: string;
  nama_kelompok: string;
  id_booster?: number | null;
  nama_booster?: string | null;
  id_booster_kelompok?: number | null;
  nama_booster_kelompok?: string | null;
  id_mentor: number;
  nama_mentor: string;
  nickname_mentor: string;

  tanggal: string;
  waktu_mulai: string;
  waktu_selesai: string;

  tanggal_reschedule: string | null;
  waktu_mulai_reschedule: string | null;
  waktu_selesai_reschedule: string | null;

  tanggal_efektif: string;
  waktu_mulai_efektif: string;
  waktu_selesai_efektif: string;

  type_pertemuan: string;

  topik?: string | null;
  catatan?: string | null;

  // Attendance
  id_absensi_peserta: number | null;
  status_kehadiran: string | null;
  check_in_at: string | null;
  sudah_absen: boolean;

  // Late attendance
  jenis_absensi?: JenisAbsensi | null;
  bukti_kehadiran_url?: string | null;
  status_verifikasi?: StatusVerifikasi | null;
  alasan_absensi_susulan?: string | null;
  kehadiran_disahkan?: boolean;
}

export type ScheduleDetail = ScheduleApiItem;

export interface AttendanceStatus {
  id_absensi_peserta: number | null;
  id_jadwal: number;
  status_kehadiran: string | null;
  check_in_at: string | null;
  sudah_absen: boolean;
  status_mentor?: "BELUM_MULAI" | "BERLANGSUNG" | "SELESAI";

  // Late attendance
  jenis_absensi?: JenisAbsensi | null;
  bukti_kehadiran_url?: string | null;
  status_verifikasi?: StatusVerifikasi | null;
  alasan_absensi_susulan?: string | null;
  kehadiran_disahkan?: boolean;
}
