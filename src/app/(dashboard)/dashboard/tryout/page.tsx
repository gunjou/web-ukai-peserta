"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import Link from "next/link";
import { AlertCircle } from "lucide-react";

import EmptyState from "@/components/shared/empty-state";
import TryoutItem from "@/components/tryout/tryout-item";
import { TryoutGridSkeleton } from "@/components/tryout/tryout-skeleton";
import {
  FilterChips,
  NoResults,
  Pagination,
  SearchBox,
} from "@/components/shared/list-tools";

import { APP_ROUTES } from "@/lib/app-routes";
import { getTryouts } from "@/services/tryout.service";
import { Tryout } from "@/types/tryout";

const PAGE_SIZES = [9, 18, 36];

type StatusFilter = "all" | "done" | "not_done";

// Sudah dikerjakan jika sisa attempt < max attempt
const isDone = (t: Tryout) => (t?.remaining_attempt ?? 0) < (t?.max_attempt ?? 0);

export default function TryoutPage() {
  const [tryouts, setTryouts] = useState<Tryout[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZES[0]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function fetchTryouts() {
      try {
        const token = localStorage.getItem("access_token");
        if (!token) return;

        const res = await getTryouts(token);
        setTryouts(res.data ?? []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchTryouts();
  }, []);

  const searched = useMemo(() => {
    const keyword = search.toLowerCase().trim();
    return tryouts.filter((t) => (t?.title ?? "").toLowerCase().includes(keyword));
  }, [search, tryouts]);

  const filtered = useMemo(
    () =>
      statusFilter === "all"
        ? searched
        : searched.filter((t) => isDone(t) === (statusFilter === "done")),
    [searched, statusFilter]
  );

  const statusOptions = [
    { value: "all" as const, label: "Semua", count: searched.length },
    { value: "not_done" as const, label: "Belum Dikerjakan", count: searched.filter((t) => !isDone(t)).length },
    { value: "done" as const, label: "Sudah Dikerjakan", count: searched.filter(isDone).length },
  ];

  // reset ke halaman 1 setiap kali pencarian/filter/jumlah per halaman berubah
  useEffect(() => setPage(1), [search, statusFilter, pageSize]);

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
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Tryout</h1>
            <p className="text-sm text-muted-foreground">
              Kerjakan tryout untuk mengukur kemampuan.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <SearchBox value={search} onChange={setSearch} placeholder="Cari tryout..." />
            <Link
              href={APP_ROUTES.TRYOUT.ARREARS}
              title="Lihat Tunggakan"
              className="inline-flex h-[46px] shrink-0 items-center gap-2 rounded-xl border border-warning/30 bg-warning/10 px-3 text-sm font-medium text-warning transition-colors hover:bg-warning/15 sm:px-4"
            >
              <AlertCircle className="h-4 w-4" />
              <span className="hidden sm:inline">Tunggakan</span>
            </Link>
          </div>
        </div>

        {!loading && tryouts.length > 0 && (
          <FilterChips options={statusOptions} value={statusFilter} onChange={setStatusFilter} />
        )}
      </div>

      {/* KONTEN */}
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto py-4">
        {loading ? (
          <TryoutGridSkeleton />
        ) : tryouts.length === 0 ? (
          <EmptyState title="Belum Ada Tryout" description="Tryout belum tersedia untuk akun Anda." />
        ) : filtered.length === 0 ? (
          <NoResults
            title="Tryout tidak ditemukan"
            text={
              search
                ? `Tidak ada tryout yang cocok dengan "${search}".`
                : statusFilter === "done"
                  ? "Belum ada tryout yang sudah kamu kerjakan."
                  : "Semua tryout sudah kamu kerjakan."
            }
            actionLabel="Tampilkan semua tryout"
            onReset={() => {
              setSearch("");
              setStatusFilter("all");
            }}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {paged.map((item) => (
              <TryoutItem key={item.id} data={item} />
            ))}
          </div>
        )}
      </div>

      {/* PAGINATION: selalu terlihat di bawah */}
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
