import { Modul } from "@/services/modul.service";
import type { ViewMode } from "@/components/shared/list-tools";
import ModulCard, { ModulRow } from "./modul-card";

interface Props {
  modules: Modul[];
  basePath: string;
  query?: string;
  view?: ViewMode;
  unit?: string;
}

export default function ModulGrid({ modules, basePath, query, view = "grid", unit }: Props) {
  if (view === "list") {
    return (
      <div className="overflow-hidden rounded-2xl border bg-card">
        <div className="hidden grid-cols-[1fr_140px_90px_160px_auto] gap-4 border-b bg-muted/40 px-4 py-2.5 text-xs font-medium text-muted-foreground md:grid">
          <span>Nama</span>
          <span>Kategori</span>
          <span>Isi</span>
          <span>Progres</span>
          <span className="w-4" />
        </div>
        <div className="divide-y">
          {modules.map((modul) => (
            <ModulRow key={modul.id} modul={modul} href={`${basePath}/${modul.id}`} query={query} unit={unit} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
      {modules.map((modul) => (
        <ModulCard key={modul.id} modul={modul} href={`${basePath}/${modul.id}`} query={query} unit={unit} />
      ))}
    </div>
  );
}
