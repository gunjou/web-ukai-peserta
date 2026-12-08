"use client";

import { useState } from "react";
import { CheckCircle2, Download, FileText, Play, PlayCircle } from "lucide-react";
import {
  getOpenedMateriIds,
  markMateriAsOpened,
  Materi,
} from "@/services/materi.service";
import ContentViewer from "../viewer/content-viewer";
import { getAccessToken } from "@/lib/auth";
import { Highlight, ViewMode } from "@/components/shared/list-tools";
import { cn } from "@/lib/utils";

interface Props {
  materi: Materi;
  /** Nomor urut materi di modul (opsional). */
  index?: number;
  query?: string;
  onOpened?: (id: number) => void;
  view?: ViewMode;
  kind?: "document" | "video";
}

// ".../file.pdf?x=1" -> "PDF"
function fileExt(url: string) {
  const m = url.split(/[?#]/)[0].match(/\.([a-z0-9]{2,4})$/i);
  return m ? m[1].toUpperCase() : "PDF"; // materi dokumen berupa PDF, URL-nya tanpa ekstensi
}

export default function MateriCard({ materi, index, query, onOpened, view = "list", kind = "document" }: Props) {
  const isVideo = kind === "video";
  const Icon = isVideo ? PlayCircle : FileText;
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState(() =>
    getOpenedMateriIds().includes(materi.id)
  );

  async function handleOpen() {
    setOpen(true);

    const token = getAccessToken();
    if (!token) return;

    try {
      await markMateriAsOpened(materi.id, token);
      setOpened(true);
      onOpened?.(materi.id);
    } catch (error) {
      console.error(error);
    }
  }

  const ext = fileExt(materi.url);
  const download = materi.is_downloadable === 1 && (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        window.open(materi.url, "_blank");
      }}
      aria-label={`Download ${materi.title}`}
      title="Download"
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
    >
      <Download className="h-4 w-4" />
    </button>
  );

  const status = opened ? (
    <span className="inline-flex items-center gap-1 text-success">
      <CheckCircle2 className="h-3.5 w-3.5" /> {isVideo ? "Sudah ditonton" : "Sudah dibuka"}
    </span>
  ) : (
    <span className="text-muted-foreground">{isVideo ? "Belum ditonton" : "Belum dibuka"}</span>
  );

  const viewer = (
    <ContentViewer
      open={open}
      onOpenChange={setOpen}
      url={materi.url}
      title={materi.title}
      type={kind}
    />
  );

  if (view === "grid") {
    return (
      <div className="group relative flex flex-col rounded-2xl border bg-card p-2 transition-colors hover:border-primary/40 hover:bg-muted/40">
        <button
          type="button"
          onClick={handleOpen}
          aria-label={`Buka ${materi.title}`}
          className="flex flex-col text-left focus-visible:outline-none"
        >
          {/* Pratinjau dokumen */}
          <div className="relative flex aspect-[16/10] items-center justify-center rounded-xl bg-foreground/[0.04] transition-colors group-hover:bg-foreground/[0.07]">
            {isVideo ? (
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-card shadow-sm transition-transform group-hover:scale-110 dark:bg-foreground/10">
                <Play className="ml-0.5 h-5 w-5 fill-primary text-primary" />
              </div>
            ) : (
              <div className="relative flex h-16 w-12 items-end justify-center rounded-md border bg-card pb-2 shadow-sm dark:bg-foreground/10 transition-transform group-hover:-translate-y-0.5">
                <span className="absolute right-0 top-0 h-3 w-3 rounded-bl-md border-b border-l bg-background" />
                <span className="rounded bg-primary px-1 text-[9px] font-bold text-primary-foreground">
                  {ext}
                </span>
              </div>
            )}
            {index !== undefined && (
              <span className="absolute left-2 top-2 text-[11px] font-medium tabular-nums text-muted-foreground">
                #{index}
              </span>
            )}
          </div>

          <div className="px-2 pt-3">
            <h3 className="line-clamp-2 text-sm font-semibold leading-snug">
              <Highlight text={materi.title} query={query} />
            </h3>
          </div>
        </button>

        <div className="flex items-center justify-between gap-2 px-2 pb-0.5 pt-1 text-xs">
          {status}
          {download}
        </div>

        {viewer}
      </div>
    );
  }

  // viewer di luar baris: event dari dalam dialog (portal) tetap menggelembung di pohon React
  return (
    <>
    <div
      role="button"
      tabIndex={0}
      onClick={handleOpen}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), handleOpen())}
      className="group grid cursor-pointer grid-cols-[1fr_auto] items-center gap-4 px-4 py-3 transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none md:grid-cols-[1fr_140px_auto]"
    >
      <div className="flex min-w-0 items-center gap-3">
        {index !== undefined && (
          <span className="w-6 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
            {index}
          </span>
        )}
        <Icon className="h-5 w-5 shrink-0 text-primary" strokeWidth={1.75} />
        <div className="min-w-0">
          <p
            className={cn(
              "truncate text-sm group-hover:text-primary",
              opened ? "text-muted-foreground" : "font-medium"
            )}
          >
            <Highlight text={materi.title} query={query} />
          </p>
          <p className="text-xs md:hidden">{status}</p>
        </div>
      </div>

      <span className="hidden text-xs md:block">{status}</span>

      <div className="flex w-8 justify-end">{download}</div>
    </div>
    {viewer}
    </>
  );
}
