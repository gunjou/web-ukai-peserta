"use client";

import Link from "next/link";
import { TryoutResultItem } from "@/types/tryout";
import { ArrowUpRight, CalendarDays } from "lucide-react";

interface Props {
  data: TryoutResultItem;
}

// Kelas ditulis lengkap agar terbaca oleh Tailwind
const TONE = {
  success: { stub: "bg-success/10", text: "text-success" },
  warning: { stub: "bg-warning/10", text: "text-warning" },
  destructive: { stub: "bg-destructive/10", text: "text-destructive" },
};

function formatDate(dateString: string) {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateString));
}

export default function ResultCard({ data }: Props) {
  const tone =
    TONE[data.score >= 75 ? "success" : data.score >= 50 ? "warning" : "destructive"];

  const total = data.benar + data.salah + data.kosong;
  const pct = (n: number) => (total > 0 ? (n / total) * 100 : 0);
  const akurasi = Math.round(pct(data.benar));

  const stats = [
    { label: "benar", value: data.benar, dot: "bg-success" },
    { label: "salah", value: data.salah, dot: "bg-destructive" },
    { label: "kosong", value: data.kosong, dot: "bg-muted-foreground/40" },
    { label: "ragu", value: data.ragu_ragu, dot: "bg-warning" },
  ];

  return (
    <Link
      href={`/dashboard/hasil-tryout/${data.attempt_token}`}
      className="
        group relative flex h-full overflow-hidden
        rounded-2xl border bg-card
        transition-all
        hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg
      "
    >
      {/* STUB SKOR */}
      <div
        className={`flex w-24 shrink-0 flex-col items-center justify-center gap-1 px-2 py-5 ${tone.stub}`}
      >
        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Skor
        </span>
        <span className={`text-4xl font-black leading-none tabular-nums ${tone.text}`}>
          {data.score}
        </span>
        <span className="mt-1 rounded-full bg-card px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
          #{data.attempt_ke}
        </span>
      </div>

      {/* PERFORASI */}
      <div className="relative border-l-2 border-dashed">
        <span className="absolute -left-[9px] -top-2 h-4 w-4 rounded-full border bg-background" />
        <span className="absolute -bottom-2 -left-[9px] h-4 w-4 rounded-full border bg-background" />
      </div>

      {/* DETAIL */}
      <div className="flex min-w-0 flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="line-clamp-1 font-semibold transition-colors group-hover:text-primary">
              {data.title}
            </h3>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarDays className="h-3.5 w-3.5 shrink-0" />
              {formatDate(data.tanggal)}
            </p>
          </div>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
        </div>

        {/* AKURASI */}
        <div>
          <div className="mb-1.5 flex items-baseline justify-between text-xs">
            <span className="text-muted-foreground">Akurasi</span>
            <span className="font-semibold tabular-nums">{akurasi}%</span>
          </div>
          <div className="flex h-1.5 gap-0.5 overflow-hidden rounded-full bg-foreground/10">
            <div style={{ width: `${pct(data.benar)}%` }} className="bg-success" />
            <div style={{ width: `${pct(data.salah)}%` }} className="bg-destructive" />
          </div>
        </div>

        {/* STATISTIK */}
        <div className="mt-auto grid grid-cols-4 gap-2 border-t pt-3">
          {stats.map((s) => (
            <div key={s.label}>
              <p className="text-sm font-semibold tabular-nums leading-none">{s.value}</p>
              <p className="mt-1 flex items-center gap-1 text-[11px] capitalize text-muted-foreground">
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${s.dot}`} />
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </Link>
  );
}

export function ResultCardSkeleton() {
  return (
    <div className="flex h-[176px] animate-pulse overflow-hidden rounded-2xl border bg-card">
      <div className="flex w-24 shrink-0 flex-col items-center justify-center gap-2 bg-muted/60">
        <div className="h-2 w-8 rounded bg-muted" />
        <div className="h-9 w-12 rounded-lg bg-muted" />
        <div className="h-4 w-10 rounded-full bg-muted" />
      </div>
      <div className="border-l-2 border-dashed" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="h-4 w-2/3 rounded bg-muted" />
        <div className="h-3 w-1/2 rounded bg-muted" />
        <div className="mt-1 h-1.5 w-full rounded-full bg-muted" />
        <div className="mt-auto grid grid-cols-4 gap-2 border-t pt-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-1.5">
              <div className="h-3.5 w-4 rounded bg-muted" />
              <div className="h-2.5 w-10 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
