import ModulBrowser from "@/components/modul/modul-browser";

export default function ModulMateriPage() {
  return (
    <ModulBrowser
      type="document"
      basePath="/dashboard/modul-materi"
      title="Modul Materi"
      description="Pilih modul untuk melihat materi pembelajaran."
    />
  );
}
