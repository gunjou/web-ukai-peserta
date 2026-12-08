import ModulBrowser from "@/components/modul/modul-browser";

export default function ModulVideoPage() {
  return (
    <ModulBrowser
      type="video"
      basePath="/dashboard/modul-video"
      title="Modul Video"
      description="Pilih modul untuk menonton video pembelajaran."
    />
  );
}
