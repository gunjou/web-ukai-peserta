import MateriCard from "./materi-card";

import { Materi } from "@/services/materi.service";
import type { ViewMode } from "@/components/shared/list-tools";

interface Props {
  materi: Materi[];
  /** Isi untuk menampilkan nomor urut; nomor = posisi materi di modul. */
  numberOf?: (item: Materi) => number;
  query?: string;
  onOpened?: (id: number) => void;
  view?: ViewMode;
  kind?: "document" | "video";
}

export default function MateriList({ materi, numberOf, query, onOpened, view = "list", kind }: Props) {
  const cards = materi.map((item) => (
    <MateriCard
      key={item.id}
      materi={item}
      index={numberOf?.(item)}
      query={query}
      onOpened={onOpened}
      view={view}
      kind={kind}
    />
  ));

  if (view === "grid") {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
        {cards}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border bg-card">
      <div className="hidden grid-cols-[1fr_140px_auto] gap-4 border-b bg-muted/40 px-4 py-2.5 text-xs font-medium text-muted-foreground md:grid">
        <span className={numberOf ? "pl-9" : ""}>Nama</span>
        <span>Status</span>
        <span className="w-8" />
      </div>
      <div className="divide-y">{cards}</div>
    </div>
  );
}
