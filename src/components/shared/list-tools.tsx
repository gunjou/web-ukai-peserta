"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, LayoutGrid, List, Search, SearchX, X } from "lucide-react";
import { cn } from "@/lib/utils";

/** Kotak pencarian: ikon, tombol hapus, shortcut "/" untuk fokus, Esc untuk mengosongkan. */
export function SearchBox({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement;
      if (e.key !== "/" || t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName)) return;
      e.preventDefault();
      ref.current?.focus();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="group relative w-full min-w-0 md:w-80">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary" />
      <input
        ref={ref}
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && onChange("")}
        className="w-full rounded-xl border bg-card py-3 pl-10 pr-12 text-sm shadow-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 [&::-webkit-search-cancel-button]:hidden"
      />
      {value ? (
        <button
          type="button"
          aria-label="Hapus pencarian"
          onClick={() => {
            onChange("");
            ref.current?.focus();
          }}
          className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      ) : (
        <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border bg-muted px-1.5 py-0.5 font-sans text-[11px] text-muted-foreground md:block">
          /
        </kbd>
      )}
    </div>
  );
}

/** Menyorot bagian teks yang cocok dengan kata kunci. */
export function Highlight({ text, query }: { text: string; query?: string }) {
  const q = query?.trim();
  if (!q) return <>{text}</>;
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-sm bg-primary/25 text-inherit">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

/** Chip filter dengan jumlah item per pilihan. */
export function FilterChips<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string; count: number }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div role="tablist" className="flex gap-2 overflow-x-auto pb-1">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={cn(
              "inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
              active ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
            )}
          >
            {o.label}
            <span
              className={cn(
                "rounded-full px-1.5 text-xs tabular-nums",
                active ? "bg-primary-foreground/20" : "bg-muted",
              )}
            >
              {o.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export type ViewMode = "grid" | "list";

const VIEW_MODE_KEY = "view-mode";

/**
 * Mode tampilan (thumbnail/list) yang berlaku untuk SEMUA halaman daftar.
 * Disimpan di localStorage; `initial` hanya dipakai sebelum user pernah memilih.
 */
export function useViewMode(initial: ViewMode = "grid") {
  const [mode, setMode] = useState<ViewMode>(initial);

  useEffect(() => {
    const saved = localStorage.getItem(VIEW_MODE_KEY);
    if (saved === "grid" || saved === "list") setMode(saved);
  }, []);

  function update(m: ViewMode) {
    setMode(m);
    localStorage.setItem(VIEW_MODE_KEY, m);
  }

  return [mode, update] as const;
}

/** Tombol pengalih tampilan thumbnail / list. */
export function ViewToggle({ value, onChange }: { value: ViewMode; onChange: (v: ViewMode) => void }) {
  const items = [
    { v: "grid" as const, icon: LayoutGrid, label: "Tampilan thumbnail" },
    { v: "list" as const, icon: List, label: "Tampilan list" },
  ];
  return (
    <div role="radiogroup" aria-label="Mode tampilan" className="inline-flex shrink-0 rounded-xl border bg-card p-1">
      {items.map(({ v, icon: Icon, label }) => (
        <button
          key={v}
          role="radio"
          aria-checked={value === v}
          aria-label={label}
          title={label}
          onClick={() => onChange(v)}
          className={cn(
            "flex h-8 w-9 items-center justify-center rounded-lg transition-colors",
            value === v ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Icon className="h-4 w-4" />
        </button>
      ))}
    </div>
  );
}

/**
 * Pagination: rentang data, pilihan jumlah per halaman, dan navigasi halaman.
 * Di HP nomor halaman diganti "2 / 5" agar tidak meluber.
 */
export function Pagination({
  page,
  pageSize,
  total,
  pageSizeOptions,
  onPageChange,
  onPageSizeChange,
}: {
  page: number;
  pageSize: number;
  total: number;
  pageSizeOptions: number[];
  onPageChange: (p: number) => void;
  onPageSizeChange: (s: number) => void;
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  // 1 … 4 5 6 … 10
  const pages: (number | "...")[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) pages.push(i);
    else if (pages[pages.length - 1] !== "...") pages.push("...");
  }

  const navBtn =
    "flex h-9 min-w-9 items-center justify-center rounded-lg border bg-card px-2 text-sm transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-40";

  return (
    <nav aria-label="Navigasi halaman" className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <span className="tabular-nums">
          <span className="font-medium text-foreground">
            {from}–{to}
          </span>{" "}
          dari {total}
        </span>
        <select
          aria-label="Jumlah per halaman"
          value={pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
          className="hidden h-9 rounded-lg border bg-card px-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 sm:block"
        >
          {pageSizeOptions.map((o) => (
            <option key={o} value={o}>
              {o} / halaman
            </option>
          ))}
        </select>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center gap-1">
          <button aria-label="Halaman sebelumnya" onClick={() => onPageChange(page - 1)} disabled={page === 1} className={navBtn}>
            <ChevronLeft className="h-4 w-4" />
          </button>

          <span className="px-2 text-sm tabular-nums sm:hidden">
            {page} / {totalPages}
          </span>

          <div className="hidden items-center gap-1 sm:flex">
            {pages.map((p, i) =>
              p === "..." ? (
                <span key={`e${i}`} className="w-6 select-none text-center text-sm text-muted-foreground">
                  …
                </span>
              ) : (
                <button
                  key={p}
                  aria-label={`Halaman ${p}`}
                  aria-current={p === page ? "page" : undefined}
                  onClick={() => onPageChange(p)}
                  className={cn(navBtn, p === page && "border-primary bg-primary text-primary-foreground hover:bg-primary")}
                >
                  {p}
                </button>
              ),
            )}
          </div>

          <button aria-label="Halaman berikutnya" onClick={() => onPageChange(page + 1)} disabled={page === totalPages} className={navBtn}>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </nav>
  );
}

/** Pesan saat pencarian/filter tidak menemukan apa pun. */
export function NoResults({ title, text, actionLabel, onReset }: { title: string; text: string; actionLabel: string; onReset: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-card px-6 py-14 text-center">
      <SearchX className="mb-3 h-10 w-10 text-muted-foreground/60" />
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{text}</p>
      <button onClick={onReset} className="mt-4 rounded-xl border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted">
        {actionLabel}
      </button>
    </div>
  );
}
