"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import ModulGrid from "@/components/modul/modul-grid";
import { getModulStatus, ModulStatus } from "@/components/modul/modul-card";
import EmptyState from "@/components/shared/empty-state";
import {
  FilterChips,
  NoResults,
  Pagination,
  SearchBox,
  ViewToggle,
  useViewMode,
} from "@/components/shared/list-tools";

import { getModulPeserta, Modul } from "@/services/modul.service";
import { getMateriProgressByType } from "@/services/materi.service";
import { getAccessToken } from "@/lib/auth";

const PAGE_SIZES = [10, 20, 40];

interface Props {
  type: "document" | "video";
  basePath: string;
  title: string;
  description: string;
}

/** Halaman daftar modul (dipakai Modul Materi & Modul Video). */
export default function ModulBrowser({ type, basePath, title, description }: Props) {
  const [modules, setModules] = useState<Modul[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"semua" | ModulStatus>("semua");
  const [view, setView] = useViewMode();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function load() {
      try {
        const token = getAccessToken();
        if (!token) return;

        const result = await getModulPeserta(token);
        // API bisa mengirim data: null bila peserta belum punya modul
        const list = result.data ?? [];
        setModules(list);

        // progres gagal dimuat tidak boleh menyembunyikan daftar modul
        try {
          const progress = await getMateriProgressByType(
            list.map((m) => m.id),
            type,
            token
          );
          setModules(
            list.map((m) => {
              const it = progress.get(m.id);
              if (!it) return m;
              return {
                ...m,
                progress: {
                  total_materi: it.total,
                  materi_dibuka: it.opened,
                  materi_belum_dibuka: it.total - it.opened,
                  progress_percentage:
                    it.total > 0 ? Math.round((it.opened / it.total) * 100) : 0,
                },
              };
            })
          );
        } catch (e) {
          console.error("Gagal memuat progres:", e);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [type]);

  const searched = useMemo(() => {
    const k = search.toLowerCase().trim();
    return modules.filter((m) => (m.title ?? "").toLowerCase().includes(k));
  }, [search, modules]);

  const filtered = useMemo(
    () => (status === "semua" ? searched : searched.filter((m) => getModulStatus(m) === status)),
    [searched, status]
  );

  const count = (s: ModulStatus) => searched.filter((m) => getModulStatus(m) === s).length;
  const statusOptions = [
    { value: "semua" as const, label: "Semua", count: searched.length },
    { value: "sedang" as const, label: "Sedang dipelajari", count: count("sedang") },
    { value: "belum" as const, label: "Belum dibuka", count: count("belum") },
    { value: "selesai" as const, label: "Selesai", count: count("selesai") },
  ];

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
          <div>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">{title}</h1>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
          <div className="flex items-center gap-2">
            <SearchBox value={search} onChange={setSearch} placeholder="Cari modul atau topik..." />
            <ViewToggle value={view} onChange={setView} />
          </div>
        </div>

        {!loading && modules.length > 0 && (
          <FilterChips options={statusOptions} value={status} onChange={setStatus} />
        )}
      </div>

      {/* KONTEN */}
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto py-4">
        {loading ? (
          <ModulSkeleton view={view} />
        ) : modules.length === 0 ? (
          <EmptyState title="Belum Ada Modul" description="Modul belum tersedia untuk akun Anda." />
        ) : filtered.length === 0 ? (
          <NoResults
            title="Modul tidak ditemukan"
            text={search ? `Tidak ada modul yang cocok dengan "${search}".` : "Belum ada modul dengan status ini."}
            actionLabel="Tampilkan semua modul"
            onReset={() => {
              setSearch("");
              setStatus("semua");
            }}
          />
        ) : (
          <ModulGrid modules={paged} basePath={basePath} query={search} view={view} unit={type === "video" ? "video" : "file"} />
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

function ModulSkeleton({ view }: { view: "grid" | "list" }) {
  const items = Array.from({ length: 10 });
  if (view === "list") {
    return (
      <div className="divide-y overflow-hidden rounded-2xl border bg-card">
        {items.map((_, i) => (
          <div key={i} className="flex animate-pulse items-center gap-3 px-4 py-3.5">
            <div className="h-5 w-5 rounded bg-muted" />
            <div className="h-4 w-1/3 rounded bg-muted" />
            <div className="ml-auto hidden h-1.5 w-40 rounded-full bg-muted md:block" />
          </div>
        ))}
      </div>
    );
  }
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
