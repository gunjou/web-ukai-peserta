"use client";

import Link from "next/link";
import { CheckCircle2, ChevronRight, Folder } from "lucide-react";
import { Modul } from "@/services/modul.service";
import { Highlight } from "@/components/shared/list-tools";
import { cn } from "@/lib/utils";

interface Props {
  modul: Modul;
  href: string;
  query?: string;
  /** Satuan isi modul, mis. "file" atau "video". */
  unit?: string;
}

export type ModulStatus = "belum" | "sedang" | "selesai";

export function getModulStatus(modul: Modul): ModulStatus {
  const p = modul.progress;
  if (!p || p.materi_dibuka === 0) return "belum";
  return p.materi_dibuka >= p.total_materi ? "selesai" : "sedang";
}

// "11 - Industri : CPOB" -> { kategori: "Industri", nama: "CPOB" }
// Awalan angka = nomor batch (sama untuk semua peserta di batch), jadi tidak ditampilkan.
export function parseModulTitle(title: string) {
  const rest = title.replace(/^\s*\d+\s*[-.]\s*/, "");
  const [kategori, ...nama] = rest.split(" : ");
  return nama.length
    ? { kategori: kategori.trim(), nama: nama.join(" : ").trim() }
    : { kategori: undefined, nama: rest.trim() };
}

/** Tampilan thumbnail: folder seperti di Google Drive. */
export default function ModulCard({ modul, href, query, unit = "file" }: Props) {
  const { kategori, nama } = parseModulTitle(modul.title);
  const selesai = getModulStatus(modul) === "selesai";
  const p = modul.progress;

  return (
    <Link
      href={href}
      title={nama}
      className="group flex flex-col rounded-2xl border bg-card p-2 transition-colors hover:border-primary/40 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
    >
      {/* Pratinjau folder */}
      <div className="relative flex aspect-[16/10] items-center justify-center rounded-xl bg-foreground/[0.04] transition-colors group-hover:bg-foreground/[0.07]">
        <Folder
          className="h-14 w-14 fill-primary/15 text-primary transition-transform group-hover:scale-105"
          strokeWidth={1.5}
        />
        {p && (
          <span className="absolute bottom-2 right-2 rounded-md bg-card px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-muted-foreground shadow-sm">
            {p.total_materi} {unit}
          </span>
        )}
      </div>

      <div className="px-2 pb-1.5 pt-3">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug">
          <Highlight text={nama} query={query} />
        </h3>
        <p className="mt-1 flex items-center gap-1 truncate text-xs text-muted-foreground">
          {selesai && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-success" />}
          {kategori && <Highlight text={kategori} query={query} />}
          {kategori && p && <span aria-hidden>·</span>}
          {p && `${p.materi_dibuka}/${p.total_materi} dibuka`}
        </p>
      </div>
    </Link>
  );
}

/** Tampilan list: baris seperti Windows Explorer (mode Details). */
export function ModulRow({ modul, href, query, unit = "file" }: Props) {
  const { kategori, nama } = parseModulTitle(modul.title);
  const status = getModulStatus(modul);
  const p = modul.progress;
  const persen =
    p && p.total_materi > 0 ? Math.round((p.materi_dibuka / p.total_materi) * 100) : 0;

  return (
    <Link
      href={href}
      title={nama}
      className="group grid grid-cols-[1fr_auto] items-center gap-4 px-4 py-3 transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none md:grid-cols-[1fr_140px_90px_160px_auto]"
    >
      <div className="flex min-w-0 items-center gap-3">
        <Folder className="h-5 w-5 shrink-0 fill-primary/15 text-primary" strokeWidth={1.75} />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium group-hover:text-primary">
            <Highlight text={nama} query={query} />
          </p>
          {kategori && (
            <p className="truncate text-xs text-muted-foreground md:hidden">{kategori}</p>
          )}
        </div>
      </div>

      <span className="hidden truncate text-sm text-muted-foreground md:block">
        {kategori ? <Highlight text={kategori} query={query} /> : "—"}
      </span>

      <span className="hidden text-sm tabular-nums text-muted-foreground md:block">
        {p ? `${p.total_materi} ${unit}` : "—"}
      </span>

      <div className="hidden items-center gap-2 md:flex">
        {p ? (
          <>
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-foreground/10">
              <div
                className={cn(
                  "h-full rounded-full",
                  status === "selesai" ? "bg-success" : "bg-primary"
                )}
                style={{ width: `${persen}%` }}
              />
            </div>
            <span className="w-9 text-right text-xs tabular-nums text-muted-foreground">
              {persen}%
            </span>
          </>
        ) : (
          <span className="text-sm text-muted-foreground">—</span>
        )}
      </div>

      <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}
