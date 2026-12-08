"use client";

import {
  Download,
  ExternalLink,
  FileText,
  Paperclip,
  Video,
} from "lucide-react";
import { useEffect, useState } from "react";

import ContentViewer from "@/components/viewer/content-viewer";
import type { Materi } from "@/services/materi.service";
import { getScheduleMateri } from "@/services/schedule.service";

interface Props {
  scheduleId: number;
  token: string;
}

// Lampiran materi jadwal. Sengaja tidak mencatat progress materi.
export default function ScheduleMateriList({ scheduleId, token }: Props) {
  const [items, setItems] = useState<Materi[] | null>(null);
  const [viewing, setViewing] = useState<Materi | null>(null);

  useEffect(() => {
    let cancelled = false;
    setItems(null);
    getScheduleMateri(scheduleId, token)
      .then(
        (res) =>
          !cancelled && setItems(Array.isArray(res.data) ? res.data : []),
      )
      .catch(() => !cancelled && setItems([]));
    return () => {
      cancelled = true;
    };
  }, [scheduleId, token]);

  if (!items?.length) return null;

  return (
    <div className="space-y-2">
      <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <Paperclip className="h-3.5 w-3.5" /> Materi Pertemuan ({items.length})
      </p>

      {items.map((m) => {
        const isVideo = m.type === "video";
        return (
          <div
            key={m.id}
            className="flex items-center gap-3 rounded-xl border p-2.5"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              {isVideo ? (
                <Video className="h-4 w-4" />
              ) : (
                <FileText className="h-4 w-4" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-sm font-medium">{m.title}</p>
              <p className="text-xs text-muted-foreground">
                {isVideo ? "Video" : "Dokumen"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setViewing(m)}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-primary px-2.5 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Lihat
            </button>
            {m.is_downloadable === 1 && (
              <button
                type="button"
                onClick={() => window.open(m.url, "_blank")}
                aria-label="Download"
                className="shrink-0 rounded-lg border p-1.5 hover:bg-muted"
              >
                <Download className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        );
      })}

      <ContentViewer
        open={viewing !== null}
        onOpenChange={(o) => !o && setViewing(null)}
        url={viewing?.url ?? ""}
        title={viewing?.title ?? ""}
        type={viewing?.type === "video" ? "video" : "document"}
      />
    </div>
  );
}
