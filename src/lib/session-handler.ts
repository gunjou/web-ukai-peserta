import { notify } from "@/components/shared/notify";
import { clearAuth } from "./auth";

let isHandling = false;

export function handleSessionInvalid() {
  if (isHandling) return;
  isHandling = true;

  clearAuth();

  notify.warning("Session Berakhir", "Akun Anda login di perangkat lain").then(() => {
    window.location.href = "/login";
  });
}
