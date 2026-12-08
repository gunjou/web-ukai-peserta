"use client";

import { useEffect } from "react";
import { create } from "zustand";
import { Dialog as DialogPrimitive } from "radix-ui";
import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "success" | "error" | "warning" | "info";

interface Item {
  kind: "alert" | "confirm";
  variant: Variant;
  title: string;
  text?: string;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
  timer?: number;
  resolve: (ok: boolean) => void;
}

// shortcut: satu item sekaligus (item baru menutup yang lama), tambah antrean kalau nanti perlu
const useNotifyStore = create<{ item: Item | null; open: (i: Item) => void; close: (ok: boolean) => void }>((set, get) => ({
  item: null,
  open: (i) => {
    get().item?.resolve(false);
    set({ item: i });
  },
  close: (ok) => {
    get().item?.resolve(ok);
    set({ item: null });
  },
}));

const STYLE: Record<Variant, { icon: typeof Info; ring: string; text: string; bar: string }> = {
  success: { icon: CheckCircle2, ring: "bg-success/10 ring-success/20", text: "text-success", bar: "bg-success" },
  error: { icon: XCircle, ring: "bg-destructive/10 ring-destructive/20", text: "text-destructive", bar: "bg-destructive" },
  warning: { icon: AlertTriangle, ring: "bg-warning/10 ring-warning/20", text: "text-warning", bar: "bg-warning" },
  info: { icon: Info, ring: "bg-info/10 ring-info/20", text: "text-info", bar: "bg-info" },
};

function alertFn(variant: Variant) {
  return (title: string, text?: string, opts: { timer?: number } = {}) =>
    new Promise<void>((resolve) =>
      useNotifyStore.getState().open({
        kind: "alert",
        variant,
        title,
        text,
        timer: opts.timer ?? (variant === "success" ? 1500 : undefined),
        resolve: () => resolve(),
      }),
    );
}

/** Pengganti Swal untuk pesan sukses/gagal. Contoh: await notify.success("Login Berhasil") */
export const notify = {
  success: alertFn("success"),
  error: alertFn("error"),
  warning: alertFn("warning"),
  info: alertFn("info"),
};

/** Pengganti Swal konfirmasi. Mengembalikan true jika user menekan tombol konfirmasi. */
export function confirmDialog(opts: {
  title: string;
  text?: string;
  confirmText?: string;
  cancelText?: string;
  variant?: Variant;
  danger?: boolean;
}) {
  return new Promise<boolean>((resolve) =>
    useNotifyStore.getState().open({ kind: "confirm", variant: opts.variant ?? "warning", ...opts, resolve }),
  );
}

/** Pasang sekali (nanti di Providers). Untuk preview dipasang di halaman preview saja. */
export function NotifyHost() {
  const { item, close } = useNotifyStore();

  useEffect(() => {
    if (!item?.timer) return;
    const t = setTimeout(() => close(true), item.timer);
    return () => clearTimeout(t);
  }, [item, close]);

  const s = item ? STYLE[item.variant] : STYLE.info;
  const Icon = s.icon;

  return (
    <DialogPrimitive.Root open={!!item} onOpenChange={(o) => !o && close(false)}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
        <DialogPrimitive.Content
          className="fixed left-1/2 top-1/2 z-[100] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-3xl border bg-card text-center text-card-foreground shadow-2xl outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95"
        >
          {item && (
            <>
              <div className="px-6 pb-6 pt-7">
                <div className={cn("mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full ring-8", s.ring)}>
                  <Icon className={cn("h-8 w-8", s.text)} />
                </div>

                <DialogPrimitive.Title className="text-lg font-semibold">{item.title}</DialogPrimitive.Title>
                <DialogPrimitive.Description className={cn("mt-1.5 text-sm text-muted-foreground", !item.text && "sr-only")}>
                  {item.text ?? item.title}
                </DialogPrimitive.Description>

                {item.kind === "confirm" ? (
                  <div className="mt-6 flex gap-3">
                    <button
                      type="button"
                      onClick={() => close(false)}
                      className="flex-1 rounded-xl border bg-background px-4 py-2.5 text-sm font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50 hover:bg-muted"
                    >
                      {item.cancelText ?? "Batal"}
                    </button>
                    <button
                      type="button"
                      autoFocus
                      onClick={() => close(true)}
                      className={cn(
                        "flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                        item.danger
                          ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          : "bg-primary text-primary-foreground hover:bg-primary/90",
                      )}
                    >
                      {item.confirmText ?? "Ya, lanjutkan"}
                    </button>
                  </div>
                ) : item.timer ? (
                  <div className="mt-5 h-1 overflow-hidden rounded-full bg-muted">
                    <div
                      className={cn("h-full rounded-full", s.bar)}
                      style={{ animation: `notify-timer ${item.timer}ms linear forwards` }}
                    />
                  </div>
                ) : (
                  <button
                    type="button"
                    autoFocus
                    onClick={() => close(true)}
                    className="mt-6 w-full rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50 hover:bg-primary/90"
                  >
                    OK
                  </button>
                )}
              </div>
              <style>{`@keyframes notify-timer{from{width:100%}to{width:0}}`}</style>
            </>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
