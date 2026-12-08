// component/tryout/tryout-skeleton.tsx
// Skeleton umum (dipakai Leaderboard & Statistik)
export default function TryoutSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="animate-pulse rounded-2xl border bg-card p-5">
          <div className="h-5 w-1/3 rounded bg-muted" />
          <div className="mt-3 h-4 w-1/2 rounded bg-muted" />
          <div className="mt-5 space-y-2">
            <div className="h-4 w-2/3 rounded bg-muted" />
            <div className="h-4 w-2/3 rounded bg-muted" />
          </div>
          <div className="mt-5 h-10 w-32 rounded-xl bg-muted" />
        </div>
      ))}
    </div>
  );
}

// Bentuk mengikuti TryoutItem (judul+status, chip info, jadwal, tombol)
export function TryoutGridSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 9 }).map((_, i) => (
        <div key={i} className="flex animate-pulse flex-col gap-3 rounded-2xl border bg-card p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="h-5 w-2/3 rounded bg-muted" />
            <div className="h-5 w-16 rounded-full bg-muted" />
          </div>
          <div className="flex gap-2">
            <div className="h-6 w-16 rounded-lg bg-muted" />
            <div className="h-6 w-20 rounded-lg bg-muted" />
            <div className="h-6 w-24 rounded-lg bg-muted" />
          </div>
          <div className="h-8 rounded-lg bg-muted" />
          <div className="h-9 rounded-lg bg-muted" />
        </div>
      ))}
    </div>
  );
}
