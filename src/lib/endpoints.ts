// lib/endpoints.ts
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/api/v2/auth/login",
    LOGOUT: "/api/v2/auth/logout",
  },

  USER: {
    ME: "/api/v2/user/me",
    CHANGE_PASSWORD: "/api/v2/user/change-password",
  },

  MODUL: {
    MODUL_PESERTA: "/api/v2/modul/peserta",
  },

  MATERI: {
    BY_MODUL: (modulId: string, type: "document" | "video") =>
      `/api/v2/materi/peserta/${modulId}?type=${type}`,
    PRIVATE: (type: "document" | "video") =>
      `/api/v2/materi/peserta/private?type=${type}`,
    PROGRESS_MONITORING: "/api/v2/materi/peserta/progress/monitoring",
    PROGRESS: (materiId: number) =>
      `/api/v2/materi/peserta/${materiId}/progress`,
  },

  SCHEDULE: {
    LIST: "/api/v2/jadwal",
    DETAIL: (scheduleId: number) => `/api/v2/jadwal/${scheduleId}`,
    MATERI_SUMMARY: "/api/v2/jadwal/materi-summary",
    MATERI: (scheduleId: number) => `/api/v2/jadwal/${scheduleId}/materi`,
    CHECK_IN: "/api/v2/absensi/peserta/me/check-in",
    CEK_LOKASI: "/api/v2/absensi/peserta/me/check-in/cek-lokasi",
    ABSENSI_SUSULAN: "/api/v2/absensi/peserta/me/absensi-susulan",
    ATTENDANCE: (scheduleId: number) =>
      `/api/v2/absensi/peserta/me/jadwal/${scheduleId}`,
  },

  TRYOUT: {
    LIST: "/api/v2/tryout/peserta",
    ARREARS: "/api/v2/tryout/peserta/tunggakan",
    START: (tryoutId: number) => `/api/v2/tryout/${tryoutId}/start`,
    ATTEMPT: (attemptToken: string) => `/api/v2/tryout/attempt/${attemptToken}`,
    ANSWERS: (attemptToken: string) =>
      `/api/v2/tryout/attempt/${attemptToken}/answers`,
    SUBMIT: (attemptToken: string) =>
      `/api/v2/tryout/attempt/${attemptToken}/submit`,
    RESUME: (attemptToken: string) =>
      `/api/v2/tryout/attempt/${attemptToken}/resume`,
    REPORT: (attemptToken: string) => `/api/v2/tryout/report/${attemptToken}`,
    RESULTS: "/api/v2/tryout/report",
    LEADERBOARD_CLASS: (tryoutId: number | string) =>
      `/api/v2/tryout/${tryoutId}/leaderboard/class`,
    IS_ONGOING: "/api/v2/tryout/is_ongoing",
  },
};
