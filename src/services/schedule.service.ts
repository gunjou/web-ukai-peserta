import { apiClient } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/lib/endpoints";
import type { Materi } from "@/services/materi.service";
import type {
  AttendanceStatus,
  Schedule,
  ScheduleApiItem,
  ScheduleDetail,
} from "@/types/schedule";

interface ScheduleListResponse {
  status: string;
  message: string;
  data: ScheduleApiItem[];
}

interface ScheduleDetailResponse {
  status: string;
  message: string;
  data: ScheduleDetail;
}

interface AttendanceResponse {
  status: string;
  message: string;
  data: AttendanceStatus;
}

export interface CheckInPayload {
  id_jadwal: number;
  latitude?: number;
  location_accuracy?: number;
  longitude?: number;
}

export interface CekLokasiResult {
  siap: boolean;
  kode: "SIAP" | "OUTSIDE_RADIUS" | "GPS_ACCURACY_LOW";
  pesan: string;
}

export interface AbsensiSusulanPayload {
  id_jadwal: number;
  file: File;
  alasan_absensi_susulan?: string;
}

export function toSchedule(item: ScheduleApiItem): Schedule {
  return {
    id: item.id_jadwal,
    date: item.tanggal_efektif,
    name:
      item.nama_kelas ||
      item.nama_kelompok ||
      item.nama_booster_kelompok ||
      item.nama_booster ||
      "",

    start_time: item.waktu_mulai_efektif.slice(0, 5),
    end_time: item.waktu_selesai_efektif.slice(0, 5),

    meeting_type:
      item.type_pertemuan.toLowerCase() === "online" ? "online" : "offline",

    topik: item.topik,
    catatan: item.catatan,

    mentor: item.nickname_mentor || item.nama_mentor,

    location:
      item.type_pertemuan.toLowerCase() === "online"
        ? "Pertemuan online"
        : "Offline",

    id_paketkelas: item.id_paketkelas,
    id_mentor: item.id_mentor,
    nickname_mentor: item.nickname_mentor,

    original_date: item.tanggal,
    original_start_time: item.waktu_mulai,
    original_end_time: item.waktu_selesai,

    // Attendance
    id_absensi_peserta: item.id_absensi_peserta,
    status_kehadiran: item.status_kehadiran,
    check_in_at: item.check_in_at,
    sudah_absen: item.sudah_absen,

    // Late attendance
    jenis_absensi: item.jenis_absensi ?? null,
    bukti_kehadiran_url: item.bukti_kehadiran_url ?? null,
    status_verifikasi: item.status_verifikasi ?? null,
    alasan_absensi_susulan: item.alasan_absensi_susulan ?? null,
    kehadiran_disahkan: item.kehadiran_disahkan ?? false,
  };
}

export async function getSchedules(token: string) {
  return apiClient.get<ScheduleListResponse>(API_ENDPOINTS.SCHEDULE.LIST, {
    token,
  });
}

export async function getScheduleDetail(scheduleId: number, token: string) {
  return apiClient.get<ScheduleDetailResponse>(
    API_ENDPOINTS.SCHEDULE.DETAIL(scheduleId),
    { token }
  );
}

// Lampiran materi jadwal: { "<id_jadwal>": jumlah }
export async function getScheduleMateriSummary(token: string) {
  return apiClient.get<{ data: Record<string, number> }>(
    API_ENDPOINTS.SCHEDULE.MATERI_SUMMARY,
    { token }
  );
}

export async function getScheduleMateri(scheduleId: number, token: string) {
  return apiClient.get<{ data: Materi[] }>(
    API_ENDPOINTS.SCHEDULE.MATERI(scheduleId),
    { token }
  );
}

export async function getAttendanceStatus(scheduleId: number, token: string) {
  return apiClient.get<AttendanceResponse>(
    API_ENDPOINTS.SCHEDULE.ATTENDANCE(scheduleId),
    { token }
  );
}

export async function checkIn(payload: CheckInPayload, token: string) {
  return apiClient.post<{ status: string; message: string }>(
    API_ENDPOINTS.SCHEDULE.CHECK_IN,
    payload,
    { token }
  );
}

export async function cekLokasiCheckIn(payload: CheckInPayload, token: string) {
  return apiClient.post<{ status: string; data: CekLokasiResult }>(
    API_ENDPOINTS.SCHEDULE.CEK_LOKASI,
    payload,
    { token }
  );
}

export async function submitAbsensiSusulan(
  payload: AbsensiSusulanPayload,
  token: string
) {
  const formData = new FormData();

  formData.append("id_jadwal", String(payload.id_jadwal));
  formData.append("file", payload.file, payload.file.name);

  if (payload.alasan_absensi_susulan?.trim()) {
    formData.append(
      "alasan_absensi_susulan",
      payload.alasan_absensi_susulan.trim()
    );
  }

  return apiClient.post<{ status: string; message: string }>(
    API_ENDPOINTS.SCHEDULE.ABSENSI_SUSULAN,
    formData,
    { token }
  );
}
