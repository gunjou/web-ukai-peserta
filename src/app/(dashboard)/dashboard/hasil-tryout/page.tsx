//app/(dashboard)/dashboard/hasil-tryout/page.tsx
"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import Link from "next/link";
import { BarChart3, Trophy } from "lucide-react";

import EmptyState from "@/components/shared/empty-state";
import ResultCard, { ResultCardSkeleton } from "@/components/tryout/result-card";
import { NoResults, Pagination, SearchBox } from "@/components/shared/list-tools";

import { getTryoutResults } from "@/services/tryout.service";
import { TryoutResultItem } from "@/types/tryout";

const PAGE_SIZES = [9, 18, 36];

const navBtn =
  "inline-flex h-[46px] shrink-0 items-center gap-2 rounded-xl border bg-card px-3 text-sm font-medium transition-colors hover:bg-muted sm:px-4";

export default function HasilTryoutPage() {
  const [results, setResults] = useState<TryoutResultItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZES[0]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function fetchResults() {
      try {
        const token = localStorage.getItem("access_token");
        if (!token) return;

        const res = await getTryoutResults(token);
        setResults(res.data ?? []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchResults();
  }, []);

  const filtered = useMemo(() => {
    const keyword = search.toLowerCase().trim();
    return results.filter((item) => (item?.title ?? "").toLowerCase().includes(keyword));
  }, [search, results]);

  // reset ke halaman 1 setiap kali pencarian/jumlah per halaman berubah
  useEffect(() => setPage(1), [search, pageSize]);

  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  function goTo(p: number) {
    setPage(p);
    scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* HEADER */}
      <div className="shrink-0 border-b pb-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Hasil Tryout</h1>
            <p className="text-sm text-muted-foreground">
              Pantau hasil tryout yang sudah kamu kerjakan.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <SearchBox value={search} onChange={setSearch} placeholder="Cari tryout..." />
            <Link href="/dashboard/hasil-tryout/statistik" title="Analytic" className={navBtn}>
              <BarChart3 className="h-4 w-4" />
              <span className="hidden lg:inline">Analytic</span>
            </Link>
            <Link href="/dashboard/hasil-tryout/leaderboard" title="Leaderboard" className={navBtn}>
              <Trophy className="h-4 w-4" />
              <span className="hidden lg:inline">Leaderboard</span>
            </Link>
          </div>
        </div>
      </div>

      {/* KONTEN */}
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto py-4">
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: PAGE_SIZES[0] }).map((_, i) => (
              <ResultCardSkeleton key={i} />
            ))}
          </div>
        ) : results.length === 0 ? (
          <EmptyState
            title="Belum Ada Hasil Tryout"
            description="Hasil tryout belum tersedia untuk akun Anda."
          />
        ) : filtered.length === 0 ? (
          <NoResults
            title="Hasil tidak ditemukan"
            text={`Tidak ada hasil tryout yang cocok dengan "${search}".`}
            actionLabel="Tampilkan semua hasil"
            onReset={() => setSearch("")}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {paged.map((item) => (
              <ResultCard key={item.attempt_token} data={item} />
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
