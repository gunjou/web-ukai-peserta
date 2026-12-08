"use client";

import { ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import MateriList from "@/components/materi/materi-list";
import EmptyState from "@/components/shared/empty-state";
import {
  FilterChips,
  NoResults,
  Pagination,
  SearchBox,
  ViewToggle,
  useViewMode,
} from "@/components/shared/list-tools";

import {
  getMateriByModul,
  getOpenedMateriIds,
  getPrivateMateri,
  Materi,
} from "@/services/materi.service";
import { getAccessToken } from "@/lib/auth";

const PAGE_SIZES = [10, 20, 40];

type StatusFilter = "semua" | "belum" | "sudah";

interface Props {
  type: "document" | "video";
  title: string;
  description: ReactNode;
  /** "modul" = isi modul dari URL /[id]; "private" = konten private dari mentor. */
  source?: "modul" | "private";
  /** Label kecil di samping judul, mis. "PRO". */
  badge?: string;
  /** Elemen tambahan di header, mis. tab Materi/Video. */
  headerExtra?: ReactNode;
}

/** Halaman daftar materi/video (isi modul & konten private). */
export default function MateriBrowser({
  type,
  title,
  description,
  source = "modul",
  badge,
  headerExtra,
}: Props) {
  const { id: modulId } = useParams<{ id: string }>();
  const router = useRouter();
  const isVideo = type === "video";
  const noun = isVideo ? "video" : "materi";
  const done = isVideo ? "ditonton" : "dibuka";

  const [items, setItems] = useState<Materi[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("semua");
  const [openedIds, setOpenedIds] = useState<number[]>([]);
  const [view, setView] = useViewMode();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function load() {
      try {
        const token = getAccessToken();
        if (!token) return;
        const result =
          source === "private"
            ? await getPrivateMateri(type, token)
            : await getMateriByModul(modulId, type, token);
        setItems(result.data ?? []);
        setOpenedIds(getOpenedMateriIds());
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [modulId, type, source]);

  const opened = useMemo(() => new Set(openedIds), [openedIds]);
  // nomor urut tetap mengikuti posisi asli di modul, walau sedang difilter
  const nomor = useMemo(() => new Map(items.map((m, i) => [m.id, i + 1])), [items]);

  const searched = useMemo(() => {
    const k = search.toLowerCase().trim();
    return items.filter((m) => (m.title ?? "").toLowerCase().includes(k));
  }, [search, items]);

  const filtered = useMemo(
    () => (status === "semua" ? searched : searched.filter((m) => opened.has(m.id) === (status === "sudah"))),
    [searched, status, opened]
  );

  const statusOptions = [
    { value: "semua" as const, label: "Semua", count: searched.length },
    { value: "belum" as const, label: `Belum ${done}`, count: searched.filter((m) => !opened.has(m.id)).length },
    { value: "sudah" as const, label: `Sudah ${done}`, count: searched.filter((m) => opened.has(m.id)).length },
  ];

  const sudah = items.filter((m) => opened.has(m.id)).length;
  const persen = items.length ? Math.round((sudah / items.length) * 100) : 0;

  useEffect(() => setPage(1), [search, status, pageSize]);

  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  function goTo(p: number) {
    setPage(p);
    scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* HEADER */}
      <div className="shrink-0 space-y-3 border-b pb-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            {source === "modul" && (
            <button
              type="button"
              onClick={() => router.back()}
              aria-label="Kembali"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border bg-card transition-colors hover:bg-muted focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight sm:text-2xl">{title}</h1>
                {badge && (
                  <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary">
                    {badge}
                  </span>
                )}
              </div>
              <div className="text-sm text-muted-foreground">{description}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <SearchBox value={search} onChange={setSearch} placeholder={`Cari ${noun}...`} />
            <ViewToggle value={view} onChange={setView} />
          </div>
        </div>

        {headerExtra}

        {!loading && items.length > 0 && (
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <FilterChips options={statusOptions} value={status} onChange={setStatus} />
            <div className="flex items-center gap-3 md:w-64">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-foreground/10">
                <div className="h-full rounded-full bg-success transition-all" style={{ width: `${persen}%` }} />
              </div>
              <span className="shrink-0 text-xs text-muted-foreground">
                <span className="font-semibold tabular-nums text-foreground">
                  {sudah}/{items.length}
                </span>{" "}
                {done}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* KONTEN */}
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto py-4">
        {loading ? (
          <MateriSkeleton view={view} />
        ) : items.length === 0 ? (
          <EmptyState title={`Belum Ada ${isVideo ? "Video" : "Materi"}`} description={`${isVideo ? "Video" : "Materi"} ${source === "private" ? "dari mentor" : "untuk modul ini"} belum tersedia.`} />
        ) : filtered.length === 0 ? (
          <NoResults
            title={`${isVideo ? "Video" : "Materi"} tidak ditemukan`}
            text={search ? `Tidak ada ${noun} yang cocok dengan "${search}".` : `Tidak ada ${noun} dengan status ini.`}
            actionLabel={`Tampilkan semua ${noun}`}
            onReset={() => {
              setSearch("");
              setStatus("semua");
            }}
          />
        ) : (
          <MateriList
            materi={paged}
            numberOf={(m) => nomor.get(m.id) ?? 0}
            query={search}
            onOpened={() => setOpenedIds(getOpenedMateriIds())}
            view={view}
            kind={type}
          />
        )}
      </div>

      {/* PAGINATION: selalu terlihat di bawah, tidak ikut ter-scroll */}
      {!loading && filtered.length > 0 && (
        <div className="shrink-0 border-t pt-3">
          <Pagination
            page={page}
            pageSize={pageSize}
            total={filtered.length}
            pageSizeOptions={PAGE_SIZES}
            onPageChange={goTo}
            onPageSizeChange={setPageSize}
          />
        </div>
      )}
    </div>
  );
}

function MateriSkeleton({ view }: { view: "grid" | "list" }) {
  const items = Array.from({ length: 10 });
  if (view === "grid") {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
        {items.map((_, i) => (
          <div key={i} className="animate-pulse rounded-2xl border bg-card p-2">
            <div className="aspect-[16/10] rounded-xl bg-muted" />
            <div className="space-y-2 px-2 pb-1.5 pt-3">
              <div className="h-4 w-3/4 rounded bg-muted" />
              <div className="h-3 w-1/2 rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="divide-y overflow-hidden rounded-2xl border bg-card">
      {items.map((_, i) => (
        <div key={i} className="flex animate-pulse items-center gap-3 px-4 py-3.5">
          <div className="h-5 w-5 rounded bg-muted" />
          <div className="h-4 w-1/2 rounded bg-muted" />
          <div className="ml-auto hidden h-3 w-20 rounded bg-muted md:block" />
        </div>
      ))}
    </div>
  );
}
